import sys
import pytest
import time
from os.path import dirname as _dir

sys.path.insert(0, (_dir(_dir(__file__))))

import allure
from pages.page_factory import PageFactory
from pages.locator import locator as L
from pages.locator.locator_type import *
from ATFramework.drivers.driver_factory import DriverFactory
from ATFramework.utils.log import logger
from configs import app_config
from configs import driver_config
from .conftest import REPORT_INSTANCE
from .conftest import PACKAGE_FILE_PATH
from ATFramework.utils.compare_Mac import CompareImage

package_path = PACKAGE_FILE_PATH

from .conftest import REPORT_INSTANCE, PACKAGE_FILE_PATH, PACKAGE_NAME, TEST_MATERIAL_FOLDER, DRIVER_DESIRED_CAPS, tr_number

report = REPORT_INSTANCE

app_package = PACKAGE_NAME
test_material_folder = TEST_MATERIAL_FOLDER
album_name = test_material_folder

# prices on the phone's Google Play country (Taiwan), read on 20.19.0: change them when the phone or the store changes
REGULAR_MONTHLY = "NT$199/month"
REGULAR_YEARLY = "NT$650/year"
XMAS_500_PRICE = "NT$2090"  # the 500-credit pack in the Xmas Sale of the run: change it too when its discount is corrected (TC-060)
MONTHLY_SKU = "monthly_subscription_2026_xmas_newyear"
CREDIT_SKU = "phd_500_credit_freeuser_summer_sale"


@allure.suite("SFT Scenario")
@allure.sub_suite("07_02")
@allure.feature("Xmas NY Sale")
class Test_SFT_Scenario_07_02:
    @pytest.fixture(scope="class", autouse=True)
    @classmethod
    def initial(cls):
        # ---- local mode ---
        global report
        print('Init. driver session')
        print('DRIVER_CAPS=', DRIVER_DESIRED_CAPS)
        print('REPORT_INSTANCE=', REPORT_INSTANCE)
        desired_caps = {}
        desired_caps.update(driver_config.android_device)
        desired_caps.update(app_config.prod_cap)
        desired_caps.update(DRIVER_DESIRED_CAPS)
        print('desired_caps=', desired_caps)
        cls.report = report
        # ---- local mode > end ----

        # retry 3 time if create driver fail
        retry = 3
        while retry:
            try:
                cls.driver = DriverFactory().get_mobile_driver_object("appium u2", driver_config, app_config, 'local', desired_caps)
                if cls.driver:
                    logger("driver created!")
                    break
                else:
                    raise Exception("create driver fail")
            except Exception as e:
                logger(e)
                retry -= 1

        cls.report.set_driver(cls.driver)
        cls.driver.start_app(app_package)

        cls.main = PageFactory().get_page_object("main_page", cls.driver)
        cls.import_media = PageFactory().get_page_object("import_media", cls.driver)
        cls.produce = PageFactory().get_page_object("produce", cls.driver)
        cls.edit = PageFactory().get_page_object("edit", cls.driver)

        cls.driver.activate_app(cls.main.package_name)
        cls.driver.implicit_wait(5)
                
        yield

        # teardown
        logger('\n============<Teardown>============')
        cls.driver.stop_driver()

    # what one method reads for a later one to judge
    interstitial_shown = None
    sale_monthly = None
    regular_500 = None
    offer_500 = None
    sku_before = None

    def phone_time(self):
        """The phone's own local date and time, as 2026-12-15T10:00 (the sale follows the phone's clock)."""
        return self.driver.driver.device_time[:16]

    def skip_unless_phone_time(self, start, end):
        """The sale shows by date and this test never moves the phone's clock: outside its dates a block proves nothing."""
        now = self.phone_time()
        if (start and now < start) or (end and now > end):
            pytest.skip(f'Blocked: the phone reads {now}, this block needs {start or "any earlier time"} to {end or "any later time"}')

    def wait_phone_time(self, target, timeout=900):
        """Stay on the screen until the phone's clock reaches `target`."""
        start = time.time()
        while self.phone_time() < target:
            assert time.time() - start < timeout, f'The phone did not reach {target} in {timeout} s'
            time.sleep(2)

    def launch_to_launcher(self):
        """Restart the app, note whether a campaign interstitial showed, and close whatever covers the launcher."""
        self.driver.stop_app(app_package)
        self.driver.start_app(app_package)
        self.main.close_ad()
        type(self).interstitial_shown = self.main.is_exist(L.main.iap.x_button_2)
        self.main.exist_click(L.main.iap.x_button_2, 1)
        self.edit.iap.close_iap()
        self.main.exist_click(L.main.main_ui.content_dialog_close, 2)
        return self.main.is_exist(L.main.main_ui.edit, 10)

    def open_iap_page(self):
        if self.main.is_exist(L.main.main_ui.sale_purchase):
            self.main.click(L.main.main_ui.sale_purchase)
        else:
            self.main.click(L.main.main_ui.purchase)
        return self.main.is_exist(L.main.iap.monthly_price, 15)

    def get_monthly_prices(self):
        """The prices of the Monthly plan from top to bottom: the regular one, then the sale one when there is a sale."""
        prices = self.main.els(L.main.iap.monthly_price) or []
        return [e.text for e in sorted(prices, key=lambda e: e.rect['y'])]

    def price_number(self, price):
        """'NT$2,090' -> 2090.0, 'NT$169/month' -> 169.0"""
        return float(''.join(c for c in price.split('/')[0] if c.isdigit() or c == '.'))

    def open_credit_page(self):
        self.main.click(L.main.main_ui.mine)
        self.main.click(L.main.main_ui.credit_system.buy_now_text)
        return self.main.is_exist(L.main.main_ui.credit_system.get_credits, 20)

    def get_pack_price(self):
        """The price on "Get 500 Credits for <price>", None when the button names another pack."""
        if not self.main.is_exist(L.main.main_ui.credit_system.get_credits):
            return None
        text = self.main.get_text(L.main.main_ui.credit_system.get_credits)
        return text.split(' for ')[1].strip() if text.startswith('Get 500 Credits for ') else None

    def google_play_shows(self, price):
        """Whether the Google Play sheet shows this price ('NT$2090' there reads 'NT$2,090.00')."""
        number = f'{self.price_number(price):g}'
        texts = [e.text.replace(',', '') for e in self.main.els(L.main.iap.any_text) or []]
        logger(f'Google Play sheet: {texts}')
        return any(f'${number}' in text for text in texts)

    def leave_google_play(self):
        """Close the Google Play sheet with Back, never with one of its buy buttons, and decline what it offers next."""
        for _ in range(3):
            if self.driver.driver.current_package != 'com.android.vending':
                break
            if not self.main.exist_click(L.main.iap.google_no_thanks, 2):
                self.main.back()
            time.sleep(2)

    def count_in_app_log(self, text):
        """How often the app's event log (logcat tag [PHD-A][Mixpanel]) names `text`."""
        log = self.main.shell_typeIII('adb logcat -d -s [PHD-A][Mixpanel]:I')
        return log[0].count(text) if log else 0

    def set_subscriber(self, is_on):
        """Turn "Set to subscriber" on or off in the debug dialog of Settings > About; it counts after a relaunch."""
        self.main.open_settings_page()
        for _ in range(6):
            if self.main.is_exist(L.main.settings.about_btn, 1):
                break
            self.driver.driver.swipe(540, 1700, 540, 900, 600)
        self.main.click(L.main.settings.about_btn)
        for _ in range(15):
            if self.main.is_exist(L.main.settings.debug_list, 1):
                break
            self.main.click(L.main.settings.backdoor)
        if is_on:
            self.main.enable_subscriber()
        else:
            self.main.disable_subscriber()
        self.main.click(L.main.settings.ok)

    # -----------------  Test Scenario 1: Before the Sale (until Dec 10)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # The phone's date must be 2026-12-10 or earlier: the test does not set the clock, and skips every method on another date.

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("No Interstitial")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_no_interstitial(self):  # AI Generated
        try:
            # [Verify] Check the launch → No sale interstitial popped up
            # Cases: TC-001
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            result = self.interstitial_shown
            assert result is not None, "The app was not launched"
            assert not result, "A sale interstitial popped up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("Regular IAP Icon")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_regular_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → The regular IAP icon shows
            # Cases: TC-001
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            result_regular = self.main.is_exist(L.main.main_ui.purchase)
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase, 1)
            assert result_regular, "The regular IAP icon is not shown"
            assert not result_sale, "The sale IAP icon is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-001
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("Open IAP Page")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_open_iap_page(self):  # AI Generated
        try:
            # [Action] Tap the IAP icon
            # [Verify] Enter IAP page
            # Cases: TC-001
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            result = self.open_iap_page()
            assert result, "Did not enter IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Before the Sale (until Dec 10)")
    @allure.title("Regular Monthly Price")
    @report.exception_screenshot
    def test_07_02_before_the_sale_until_dec_10_regular_monthly_price(self):  # AI Generated
        try:
            # [Verify] Check the Monthly plan → Show only the regular price "NT$199/month"
            # Cases: TC-001
            self.skip_unless_phone_time(None, '2026-12-10T23:59')
            prices = self.get_monthly_prices()
            assert prices == [REGULAR_MONTHLY], f"The Monthly plan shows {prices}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Xmas Sale (Dec 11 to 24)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # The phone's date must be 2026-12-11 to 2026-12-24 (more than 72 hours left): the test does not set the clock, and
    # skips every method on another date. The Google Play sheets are opened, read and closed with Back: nothing is bought.

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Sale IAP Icon")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_sale_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → The sale IAP icon replaces the regular one
            # Cases: TC-030
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase)
            result_regular = self.main.is_exist(L.main.main_ui.purchase, 1)
            assert result_sale, "The sale IAP icon is not shown"
            assert not result_regular, "The regular IAP icon is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-030
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Open IAP Page")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_open_iap_page(self):  # AI Generated
        try:
            # [Action] Tap the IAP icon
            # [Verify] Enter IAP page
            # Cases: TC-012
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.open_iap_page()
            assert result, "Did not enter IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Sale Monthly Price")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_sale_monthly_price(self):  # AI Generated
        try:
            # [Verify] Check the Monthly plan → Show the regular price above the sale price
            # Cases: TC-012
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            prices = self.get_monthly_prices()
            assert len(prices) == 2, f"The Monthly plan does not show two prices: {prices}"
            assert prices[0] == REGULAR_MONTHLY, f"The upper price is {prices[0]}, not the regular one"
            assert self.price_number(prices[1]) < self.price_number(prices[0]), f"The lower price {prices[1]} is not a sale price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Monthly 15 Percent Off")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_monthly_15_percent_off(self):  # AI Generated
        try:
            # [Verify] Check the sale price → 15% below the regular price
            # Cases: TC-012
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            prices = self.get_monthly_prices()
            assert len(prices) == 2, f"The Monthly plan does not show two prices: {prices}"
            ratio = self.price_number(prices[1]) / self.price_number(prices[0])
            assert abs(ratio - 0.85) <= 0.01, f"The sale price is {(1 - ratio) * 100:.1f}% below the regular price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Regular Yearly Price")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_regular_yearly_price(self):  # AI Generated
        try:
            # [Verify] Check the Yearly plan → Show the regular price "NT$650/year"
            # Cases: TC-012
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            prices = [e.text for e in self.main.els(L.main.iap.yearly_price) or []]
            assert prices == [REGULAR_YEARLY], f"The Yearly plan shows {prices}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Yearly Save Tag")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_yearly_save_tag(self):  # AI Generated
        try:
            # [Verify] Check the tag of the Yearly plan → Show "SAVE …%"
            # Cases: TC-012
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.main.is_exist(L.main.iap.save_tag)
            assert result, "The SAVE tag is not shown"
            logger(f'yearly tag: {self.main.get_text(L.main.iap.save_tag)}')
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Select Monthly Plan")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_select_monthly_plan(self):  # AI Generated
        try:
            # [Action] Tap the Monthly plan
            # [Verify] The button reads "Continue" with the sale price
            # Cases: TC-018
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            prices = self.get_monthly_prices()
            assert len(prices) == 2, f"The Monthly plan does not show two prices: {prices}"
            type(self).sale_monthly = prices[1]
            self.main.click(('xpath', f'//*[@text="{self.sale_monthly}"]'))
            time.sleep(1)
            result = self.main.is_exist(L.main.iap.continue_btn)
            assert result, "The button does not read Continue"
            assert self.sale_monthly in self.main.get_text(L.main.iap.continue_btn), "The button does not show the sale price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Monthly Checkout Sheet")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_monthly_checkout_sheet(self):  # AI Generated
        try:
            # [Action] Tap "Continue"
            # [Verify] Pop up Google Play sheet of a monthly subscription
            # Cases: TC-018
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            type(self).sku_before = self.count_in_app_log(MONTHLY_SKU)
            self.main.click(L.main.iap.continue_btn)
            result_sheet = self.main.is_exist(L.main.iap.google_monthly, 20)
            assert result_sheet, "Google Play does not offer the monthly subscription"
            assert self.driver.driver.current_package == 'com.android.vending', "The sheet is not Google Play's"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Monthly Checkout Price")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_monthly_checkout_price(self):  # AI Generated
        try:
            # [Verify] Check the price on Google Play sheet → Same as the sale price
            # Cases: TC-018
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.google_play_shows(self.sale_monthly)
            assert result, f"Google Play does not show {self.sale_monthly}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Monthly SKU")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_monthly_sku(self):  # AI Generated
        try:
            # [Verify] Check the log of the purchase → Name SKU "monthly_subscription_2026_xmas_newyear"
            # Cases: TC-018
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            assert self.sku_before is not None, "Continue was not tapped"
            result = self.count_in_app_log(MONTHLY_SKU) > self.sku_before
            assert result, f"The log does not name {MONTHLY_SKU}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Close Monthly Checkout")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_close_monthly_checkout(self):  # AI Generated
        try:
            # [Action] Tap Back to close Google Play sheet without buying
            # [Verify] Back to IAP page
            # Cases: TC-018
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            self.leave_google_play()
            result_page = self.main.is_exist(L.main.iap.continue_btn)
            result_price = self.get_monthly_prices()[-1:] == [self.sale_monthly]
            assert result_page, "Did not go back to IAP page"
            assert result_price, "IAP page does not offer the sale price any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Close IAP Page")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_close_iap_page(self):  # AI Generated
        try:
            # [Action] Tap close button of IAP page
            # [Verify] Back to launcher
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            self.edit.iap.close_iap()
            result = self.main.is_exist(L.main.main_ui.edit)
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Open Credit IAP Page")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_open_credit_iap_page(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Action] Tap "Buy Now" of "My Credits"
            # [Verify] Enter Credit IAP page
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            result = self.open_credit_page()
            assert result, "Did not enter Credit IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Santa Bonus Pack")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_santa_bonus_pack(self):  # AI Generated
        try:
            # [Verify] Check the offer card → Show the Santa bonus tag
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            # the mockup's tag is 'SANTA BONUS OFFER', the pack's name 'santa bonus pack'; the app writes 'Santa's bonus pack'
            result = self.main.is_exist(L.main.main_ui.credit_system.santa_pack)
            assert result, "The Santa bonus pack is not offered"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Regular 500 Pack")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_regular_500_pack(self):  # AI Generated
        try:
            # [Action] Tap the regular 500-credit pack
            # [Verify] The button reads "Get 500 Credits for …"
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            self.main.click(L.main.main_ui.credit_system.last_500_credits)
            time.sleep(1)
            type(self).regular_500 = self.get_pack_price()
            assert self.regular_500, "The button does not name 500 credits"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Select Santa Pack")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_select_santa_pack(self):  # AI Generated
        try:
            # [Action] Tap the offer card
            # [Verify] The button names 500 credits and the price of the card
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            self.main.click(L.main.main_ui.credit_system.santa_pack)
            time.sleep(1)
            type(self).offer_500 = self.get_pack_price()
            assert self.offer_500, "The button does not name 500 credits"
            assert self.offer_500 != self.regular_500, "The regular pack is still chosen"
            result = self.main.is_exist(('xpath', f'//*[@text="{self.offer_500}"]'))
            assert result, f"The card does not show {self.offer_500}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Santa Pack 20 Percent Off")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_santa_pack_20_percent_off(self):  # AI Generated
        try:
            # [Verify] Check the price of the offer → 20% below the regular 500-credit pack
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            # Fails on 20.19.0.v202611181947: NT$2090 against NT$2350 is 11.1% off
            assert self.offer_500 and self.regular_500, "The two prices were not read"
            ratio = self.price_number(self.offer_500) / self.price_number(self.regular_500)
            assert abs(ratio - 0.8) <= 0.01, f"The offer is {(1 - ratio) * 100:.1f}% below the regular pack"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Credit Checkout Sheet")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_credit_checkout_sheet(self):  # AI Generated
        try:
            # [Action] Tap the purchase button
            # [Verify] Pop up Google Play sheet with the price of the card
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            assert self.offer_500, "The offer card was not chosen"
            type(self).sku_before = self.count_in_app_log(CREDIT_SKU)
            self.main.click(L.main.main_ui.credit_system.get_credits)
            result_sheet = self.main.is_exist(L.main.main_ui.credit_system.google_500_credits, 20)
            assert result_sheet, "Google Play does not offer 500 credits"
            assert self.driver.driver.current_package == 'com.android.vending', "The sheet is not Google Play's"
            assert self.google_play_shows(self.offer_500), f"Google Play does not show {self.offer_500}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Credit SKU")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_credit_sku(self):  # AI Generated
        try:
            # [Verify] Check the log of the credit purchase → Name SKU "phd_500_credit_freeuser_summer_sale"
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            assert self.sku_before is not None, "The purchase button was not tapped"
            result = self.count_in_app_log(CREDIT_SKU) > self.sku_before
            assert result, f"The log does not name {CREDIT_SKU}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale (Dec 11 to 24)")
    @allure.title("Close Credit Checkout")
    @report.exception_screenshot
    def test_07_02_xmas_sale_dec_11_to_24_close_credit_checkout(self):  # AI Generated
        try:
            # [Action] Tap Back to close Google Play sheet without buying (credits)
            # [Verify] Back to Credit IAP page
            # Cases: TC-060
            self.skip_unless_phone_time('2026-12-11T00:00', '2026-12-24T23:59')
            self.leave_google_play()
            result = self.main.is_exist(L.main.main_ui.credit_system.get_credits)
            assert result, "Did not go back to Credit IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Xmas Sale Last 72 Hours (Dec 24 midnight)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # Start it between 23:50 and 23:57 on 2026-12-24 by the phone's clock: it waits on the launcher for midnight. The test
    # does not set the clock, and skips every method outside 23:50 to 00:15.

    # @pytest.mark.skip
    @allure.story("Xmas Sale Last 72 Hours (Dec 24 midnight)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_xmas_sale_last_72_hours_dec_24_midnight_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2026-12-24T23:50', '2026-12-25T00:15')
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale Last 72 Hours (Dec 24 midnight)")
    @allure.title("No Bubble Before Midnight")
    @report.exception_screenshot
    def test_07_02_xmas_sale_last_72_hours_dec_24_midnight_no_bubble_before_midnight(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-033
            self.skip_unless_phone_time('2026-12-24T23:50', '2026-12-25T00:15')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale Last 72 Hours (Dec 24 midnight)")
    @allure.title("Bubble at Midnight")
    @report.exception_screenshot
    def test_07_02_xmas_sale_last_72_hours_dec_24_midnight_bubble_at_midnight(self):  # AI Generated
        try:
            # [Action] Stay on launcher until 2026-12-25 00:00:00
            # [Verify] A countdown bubble shows
            # Cases: TC-033
            self.skip_unless_phone_time('2026-12-24T23:50', '2026-12-25T00:15')
            # Fails on 20.19.0.v202611181947: the open launcher never adds the bubble, only a relaunch does
            self.wait_phone_time('2026-12-25T00:00')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble, 10)
            assert result, "The countdown bubble does not show at midnight"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale Last 72 Hours (Dec 24 midnight)")
    @allure.title("Countdown Value")
    @report.exception_screenshot
    def test_07_02_xmas_sale_last_72_hours_dec_24_midnight_countdown_value(self):  # AI Generated
        try:
            # [Verify] Check the countdown → "72:00:00" or just under it
            # Cases: TC-033
            self.skip_unless_phone_time('2026-12-24T23:50', '2026-12-25T00:15')
            # Fails on 20.19.0.v202611181947 with the method above: no bubble to read
            assert self.main.is_exist(L.main.main_ui.countdown_text), "The countdown is not shown"
            first = self.main.get_text(L.main.main_ui.countdown_text)
            time.sleep(3)
            second = self.main.get_text(L.main.main_ui.countdown_text)
            assert first == '72:00:00' or first.startswith('71:5'), f"The countdown starts at {first}"
            assert second < first, f"The countdown does not count down: {first}, then {second}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 4: Xmas Sale as a Paid User (Dec 25 to 27)  ----------------- #
    # Precondition: Test server on. The block turns "Set to subscriber" on itself and off again in its last method.
    # The phone's date must be 2026-12-25 to 2026-12-27 (under 72 hours left): the test does not set the clock, and skips every method on another date.

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("Enter Launcher as Paid User")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_enter_launcher_as_paid_user(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Action] Set "Set to subscriber" on in the debug dialog of "About"
            # [Action] Launch AP again
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            self.launch_to_launcher()
            self.set_subscriber(True)
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("No Interstitial")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_no_interstitial(self):  # AI Generated
        try:
            # [Verify] Check the launch → No sale interstitial popped up
            # Cases: TC-036
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            result = self.interstitial_shown
            assert result is not None, "The app was not launched"
            assert not result, "A sale interstitial popped up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("No Sale IAP Icon")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_no_sale_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → No sale IAP icon
            # Cases: TC-036
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            # on 20.19.0 a paid user's launcher has no IAP icon at all, only the gear
            result_launcher = self.main.is_exist(L.main.main_ui.edit)
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase)
            assert result_launcher, "The launcher is not shown"
            assert not result_sale, "The sale IAP icon is shown to a paid user"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-036
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("Paid State in Mine")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_paid_state_in_mine(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Verify] Show "Hello VIP!"
            # Cases: TC-036
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            self.main.click(L.main.main_ui.mine)
            result = self.main.is_exist(L.main.main_ui.hello_vip)
            assert result, "Mine does not show the paid state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Xmas Sale as a Paid User (Dec 25 to 27)")
    @allure.title("Restore Free User")
    @report.exception_screenshot
    def test_07_02_xmas_sale_as_a_paid_user_dec_25_to_27_restore_free_user(self):  # AI Generated
        try:
            # [Action] Set "Set to subscriber" off in the debug dialog of "About"
            # [Action] Launch AP again
            # [Action] Tap "Mine" after the switch is off
            # [Verify] "Hello VIP!" is gone
            self.skip_unless_phone_time('2026-12-25T00:00', '2026-12-27T23:59')
            self.launch_to_launcher()
            self.set_subscriber(False)
            self.launch_to_launcher()
            self.main.click(L.main.main_ui.mine)
            time.sleep(2)
            result = self.main.is_exist(L.main.main_ui.hello_vip)
            assert not result, "Still a paid user: turn Set to subscriber off by hand"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 5: NY Sale (Dec 28 to Jan 2)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # The phone's date must be 2026-12-28 to 2027-01-02 (more than 72 hours left): the test does not set the clock, and
    # skips every method on another date.

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Sale IAP Icon")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_sale_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → The sale IAP icon replaces the regular one
            # Cases: TC-004, TC-031
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            # Fails on 20.19.0.v202611181947: PHA262026P0152, the regular crown stays
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase)
            result_regular = self.main.is_exist(L.main.main_ui.purchase, 1)
            assert result_sale, "The sale IAP icon is not shown"
            assert not result_regular, "The regular IAP icon is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-031
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Open IAP Page")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_open_iap_page(self):  # AI Generated
        try:
            # [Action] Tap the IAP icon
            # [Verify] Enter IAP page
            # Cases: TC-004
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.open_iap_page()
            assert result, "Did not enter IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Sale Monthly Price")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_sale_monthly_price(self):  # AI Generated
        try:
            # [Verify] Check the Monthly plan → Show the regular price above the sale price
            # Cases: TC-004
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            prices = self.get_monthly_prices()
            assert len(prices) == 2, f"The Monthly plan does not show two prices: {prices}"
            assert prices[0] == REGULAR_MONTHLY, f"The upper price is {prices[0]}, not the regular one"
            assert self.price_number(prices[1]) < self.price_number(prices[0]), f"The lower price {prices[1]} is not a sale price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Close IAP Page")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_close_iap_page(self):  # AI Generated
        try:
            # [Action] Tap close button of IAP page
            # [Verify] Back to launcher
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            self.edit.iap.close_iap()
            result = self.main.is_exist(L.main.main_ui.edit)
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Open Credit IAP Page")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_open_credit_iap_page(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Action] Tap "Buy Now" of "My Credits"
            # [Verify] Enter Credit IAP page
            # Cases: TC-061
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.open_credit_page()
            assert result, "Did not enter Credit IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Year End Sale Pack")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_year_end_sale_pack(self):  # AI Generated
        try:
            # [Verify] Check the offer card → Show "Year End Sale"
            # Cases: TC-061
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.main.is_exist(L.main.main_ui.credit_system.year_end_pack)
            assert result, "The Year End Sale pack is not offered"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("No Santa Pack")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_no_santa_pack(self):  # AI Generated
        try:
            # [Verify] Check the tag of the Xmas Sale → No Santa bonus tag
            # Cases: TC-061
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            result = self.main.is_exist(L.main.main_ui.credit_system.santa_pack)
            assert not result, "The Santa bonus pack is still offered"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale (Dec 28 to Jan 2)")
    @allure.title("Select Year End Pack")
    @report.exception_screenshot
    def test_07_02_ny_sale_dec_28_to_jan_2_select_year_end_pack(self):  # AI Generated
        try:
            # [Action] Tap the offer card
            # [Verify] The button reads "Get 500 Credits for NT$2090", the price of the Xmas Sale
            # Cases: TC-061
            self.skip_unless_phone_time('2026-12-28T00:00', '2027-01-02T23:59')
            self.main.click(L.main.main_ui.credit_system.year_end_pack)
            time.sleep(1)
            price = self.get_pack_price()
            assert price, "The button does not name 500 credits"
            assert price == XMAS_500_PRICE, f"The pack costs {price}, {XMAS_500_PRICE} in the Xmas Sale"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 6: NY Sale Last 72 Hours (Jan 2 midnight)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # Start it between 23:50 and 23:57 on 2027-01-02 by the phone's clock: it waits on the launcher for midnight. The test
    # does not set the clock, and skips every method outside 23:50 to 00:15.

    # @pytest.mark.skip
    @allure.story("NY Sale Last 72 Hours (Jan 2 midnight)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_ny_sale_last_72_hours_jan_2_midnight_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2027-01-02T23:50', '2027-01-03T00:15')
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale Last 72 Hours (Jan 2 midnight)")
    @allure.title("Sale IAP Icon")
    @report.exception_screenshot
    def test_07_02_ny_sale_last_72_hours_jan_2_midnight_sale_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → The sale IAP icon shows
            # Cases: TC-035
            self.skip_unless_phone_time('2027-01-02T23:50', '2027-01-03T00:15')
            # Fails on 20.19.0.v202611181947: PHA262026P0152, the regular crown stays
            result = self.main.is_exist(L.main.main_ui.sale_purchase)
            assert result, "The sale IAP icon is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale Last 72 Hours (Jan 2 midnight)")
    @allure.title("No Bubble Before Midnight")
    @report.exception_screenshot
    def test_07_02_ny_sale_last_72_hours_jan_2_midnight_no_bubble_before_midnight(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-035
            self.skip_unless_phone_time('2027-01-02T23:50', '2027-01-03T00:15')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale Last 72 Hours (Jan 2 midnight)")
    @allure.title("Bubble at Midnight")
    @report.exception_screenshot
    def test_07_02_ny_sale_last_72_hours_jan_2_midnight_bubble_at_midnight(self):  # AI Generated
        try:
            # [Action] Stay on launcher until 2027-01-03 00:00:00
            # [Verify] A countdown bubble shows
            # Cases: TC-035
            self.skip_unless_phone_time('2027-01-02T23:50', '2027-01-03T00:15')
            # Fails on 20.19.0.v202611181947: the open launcher never adds the bubble, only a relaunch does
            self.wait_phone_time('2027-01-03T00:00')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble, 10)
            assert result, "The countdown bubble does not show at midnight"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale Last 72 Hours (Jan 2 midnight)")
    @allure.title("Countdown Value")
    @report.exception_screenshot
    def test_07_02_ny_sale_last_72_hours_jan_2_midnight_countdown_value(self):  # AI Generated
        try:
            # [Verify] Check the countdown → "72:00:00" or just under it
            # Cases: TC-035
            self.skip_unless_phone_time('2027-01-02T23:50', '2027-01-03T00:15')
            # Fails on 20.19.0.v202611181947 with the method above: no bubble to read
            assert self.main.is_exist(L.main.main_ui.countdown_text), "The countdown is not shown"
            first = self.main.get_text(L.main.main_ui.countdown_text)
            time.sleep(3)
            second = self.main.get_text(L.main.main_ui.countdown_text)
            assert first == '72:00:00' or first.startswith('71:5'), f"The countdown starts at {first}"
            assert second < first, f"The countdown does not count down: {first}, then {second}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 7: NY Sale as a Paid User (Jan 3 to 5)  ----------------- #
    # Precondition: Test server on. The block turns "Set to subscriber" on itself and off again in its last method.
    # The phone's date must be 2027-01-03 to 2027-01-05 (under 72 hours left): the test does not set the clock, and skips every method on another date.

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("Enter Launcher as Paid User")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_enter_launcher_as_paid_user(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Action] Set "Set to subscriber" on in the debug dialog of "About"
            # [Action] Launch AP again
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            self.launch_to_launcher()
            self.set_subscriber(True)
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("No Interstitial")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_no_interstitial(self):  # AI Generated
        try:
            # [Verify] Check the launch → No sale interstitial popped up
            # Cases: TC-037
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            result = self.interstitial_shown
            assert result is not None, "The app was not launched"
            assert not result, "A sale interstitial popped up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("No Sale IAP Icon")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_no_sale_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → No sale IAP icon
            # Cases: TC-037
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            # on 20.19.0 a paid user's launcher has no IAP icon at all, only the gear
            result_launcher = self.main.is_exist(L.main.main_ui.edit)
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase)
            assert result_launcher, "The launcher is not shown"
            assert not result_sale, "The sale IAP icon is shown to a paid user"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-037
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("Paid State in Mine")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_paid_state_in_mine(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Verify] Show "Hello VIP!"
            # Cases: TC-037
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            self.main.click(L.main.main_ui.mine)
            result = self.main.is_exist(L.main.main_ui.hello_vip)
            assert result, "Mine does not show the paid state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("NY Sale as a Paid User (Jan 3 to 5)")
    @allure.title("Restore Free User")
    @report.exception_screenshot
    def test_07_02_ny_sale_as_a_paid_user_jan_3_to_5_restore_free_user(self):  # AI Generated
        try:
            # [Action] Set "Set to subscriber" off in the debug dialog of "About"
            # [Action] Launch AP again
            # [Action] Tap "Mine" after the switch is off
            # [Verify] "Hello VIP!" is gone
            self.skip_unless_phone_time('2027-01-03T00:00', '2027-01-05T23:59')
            self.launch_to_launcher()
            self.set_subscriber(False)
            self.launch_to_launcher()
            self.main.click(L.main.main_ui.mine)
            time.sleep(2)
            result = self.main.is_exist(L.main.main_ui.hello_vip)
            assert not result, "Still a paid user: turn Set to subscriber off by hand"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 8: After the Sale (from Jan 6)  ----------------- #
    # Precondition: free user ("Set to subscriber" off), Test server on, Google Play country Taiwan (the prices below).
    # The phone's date must be 2027-01-06 or later: the test does not set the clock, and skips every method on another date.

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result = self.launch_to_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("No Interstitial")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_no_interstitial(self):  # AI Generated
        try:
            # [Verify] Check the launch → No sale interstitial popped up
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result = self.interstitial_shown
            assert result is not None, "The app was not launched"
            assert not result, "A sale interstitial popped up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Regular IAP Icon")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_regular_iap_icon(self):  # AI Generated
        try:
            # [Verify] Check the IAP icon → The regular IAP icon shows
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result_regular = self.main.is_exist(L.main.main_ui.purchase)
            result_sale = self.main.is_exist(L.main.main_ui.sale_purchase, 1)
            assert result_regular, "The regular IAP icon is not shown"
            assert not result_sale, "The sale IAP icon is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("No Countdown Bubble")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_no_countdown_bubble(self):  # AI Generated
        try:
            # [Verify] Check the countdown bubble → No countdown bubble shows
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result = self.main.is_exist(L.main.main_ui.countdown_bubble)
            assert not result, "A countdown bubble is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Open IAP Page")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_open_iap_page(self):  # AI Generated
        try:
            # [Action] Tap the IAP icon
            # [Verify] Enter IAP page
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result = self.open_iap_page()
            assert result, "Did not enter IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Regular Monthly Price")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_regular_monthly_price(self):  # AI Generated
        try:
            # [Verify] Check the Monthly plan → Show only the regular price "NT$199/month"
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            prices = self.get_monthly_prices()
            assert prices == [REGULAR_MONTHLY], f"The Monthly plan shows {prices}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Close IAP Page")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_close_iap_page(self):  # AI Generated
        try:
            # [Action] Tap close button of IAP page
            # [Verify] Back to launcher
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            self.edit.iap.close_iap()
            result = self.main.is_exist(L.main.main_ui.edit)
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Open Credit IAP Page")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_open_credit_iap_page(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Action] Tap "Buy Now" of "My Credits"
            # [Verify] Enter Credit IAP page
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result = self.open_credit_page()
            assert result, "Did not enter Credit IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("Regular Credit Packs")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_regular_credit_packs(self):  # AI Generated
        try:
            # [Verify] Check the packs → The regular packs are listed
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result_button = self.main.is_exist(L.main.main_ui.credit_system.get_credits)
            result_500 = self.main.is_exist(L.main.main_ui.credit_system.last_500_credits)
            assert result_button, "The purchase button is not shown"
            assert result_500, "The regular 500-credit pack is not listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("After the Sale (from Jan 6)")
    @allure.title("No Sale Credit Pack")
    @report.exception_screenshot
    def test_07_02_after_the_sale_from_jan_6_no_sale_credit_pack(self):  # AI Generated
        try:
            # [Verify] Check the sale packs → No discount pack of the sale
            # Cases: TC-005
            self.skip_unless_phone_time('2027-01-06T00:00', None)
            result_santa = self.main.is_exist(L.main.main_ui.credit_system.santa_pack)
            result_year_end = self.main.is_exist(L.main.main_ui.credit_system.year_end_pack, 1)
            assert not result_santa, "The Santa bonus pack is still offered"
            assert not result_year_end, "The Year End Sale pack is still offered"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
