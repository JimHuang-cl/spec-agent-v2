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
from .conftest import REPORT_INSTANCE, PACKAGE_FILE_PATH, PACKAGE_NAME, TEST_MATERIAL_FOLDER, DRIVER_DESIRED_CAPS, tr_number, device_info, release_driver
from ATFramework.utils.compare_Mac import CompareImage

report = REPORT_INSTANCE
package_path = PACKAGE_FILE_PATH
app_package = PACKAGE_NAME
test_material_folder = TEST_MATERIAL_FOLDER
album_name = test_material_folder
fail_result_path = f"{_dir(__file__)}\\report\\{device_info}{tr_number}"

@allure.suite("SFT Scenario GAI")
@allure.sub_suite("G03_01")
@allure.feature("My AI Artwork")
class Test_SFT_Scenario_G03_01:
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
        cls.driver = None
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

        if not cls.driver:
            raise Exception("create driver fail after 3 retries")

        # The session exists from here on, so every failure below must still
        # release it before propagating - otherwise the orphaned session keeps
        # its systemPort forward alive and poisons the next run.
        try:
            cls.report.set_driver(cls.driver)
            cls.driver.start_app(app_package)

            cls.main = PageFactory().get_page_object("main_page", cls.driver)
            cls.import_media = PageFactory().get_page_object("import_media", cls.driver)
            cls.produce = PageFactory().get_page_object("produce", cls.driver)
            cls.edit = PageFactory().get_page_object("edit", cls.driver)

            cls.driver.activate_app(cls.main.package_name)
            cls.driver.implicit_wait(5)
        except Exception as e:
            logger(f'\n============<Setup failed, release driver>============\n{e}', log_level="error")
            release_driver(cls.driver)
            raise

        try:
            yield
        finally:
            # teardown
            logger('\n============<Teardown>============')
            release_driver(cls.driver)

    ########## Image to Video ##########

    category_rows = None  # what the "All categories" sheet lists, read once and compared with the tab bar

    def read_category_rows(self, max_swipe=12):
        """The names of the "All categories" sheet from top to bottom; the list is left at its end."""
        names, still = [], 0
        for _ in range(max_swipe):
            before = len(names)
            for row in self.edit.els(L.main.main_ui.my_ai_artwork.all_categories_rows) or []:
                if row.text and row.text not in names:
                    names.append(row.text)
            still = still + 1 if len(names) == before else 0
            if still == 2:  # nothing new after two swipes: this is the end of the list
                break
            self.driver.driver.swipe(540, 1900, 540, 1200, 800)
            time.sleep(0.5)
        return names

    def read_category_tabs(self, max_swipe=25):
        """The names of the tab bar from the first tab to the last; the bar is left at its end."""
        rect = self.edit.el(L.main.main_ui.my_ai_artwork.tab_bar).rect
        y = rect['y'] + rect['height'] / 2
        x_left, x_right = rect['x'] + rect['width'] * 0.25, rect['x'] + rect['width'] * 0.6
        names, still = [], 0
        for _ in range(max_swipe):
            before = len(names)
            for tab in self.edit.els(L.main.main_ui.my_ai_artwork.category_tabs) or []:
                name = tab.get_attribute('content-desc')
                if name and name not in names:
                    names.append(name)
            still = still + 1 if len(names) == before else 0
            if still == 2:  # nothing new after two swipes: this is the end of the bar
                break
            self.driver.driver.swipe(x_right, y, x_left, y, 800)
            time.sleep(0.5)
        return names

    def select_category(self, name, max_swipe=6):
        """Open the "All categories" sheet and tap the row `name`, scrolling the sheet to it."""
        row = ('xpath', f'//*[@resource-id="{app_package}:id/all_categories_item_name" and @text="{name}"]')
        self.edit.click(L.main.main_ui.my_ai_artwork.all_categories)
        assert self.edit.is_exist(L.main.main_ui.my_ai_artwork.all_categories_title), "All categories sheet does not pop up"
        for y1, y2 in ((1900, 1200), (1200, 1900)):
            for _ in range(max_swipe):
                if self.edit.is_exist(row, 1):
                    self.edit.click(row)
                    time.sleep(2)  # the sheet closes and the page slides to the category
                    return
                self.driver.driver.swipe(540, y1, 540, y2, 800)
                time.sleep(0.5)
        raise Exception(f'"{name}" is not in the All categories sheet')

    # -----------------  Test Scenario 1: All Categories  ----------------- #
    # Precondition: the account has works under "AI Art" and "AI Creative Studio" (the blocks above use the same ones).
    # The app is in English: the A to Z order is checked in English only. Nothing is generated or deleted.

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G03_01_all_categories_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.stop_app(app_package)
            self.driver.start_app(app_package)
            self.main.close_ad()
            self.edit.exist_click(L.main.iap.x_button)
            self.edit.exist_click(L.main.main_ui.content_dialog_close)
            result = self.edit.is_exist(L.main.main_ui.ai_photos)
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Enter My AI Artwork")
    @report.exception_screenshot
    def test_G03_01_all_categories_enter_my_ai_artwork(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "My Artwork"
            # [Verify] Enter "My AI Artwork"
            # Cases: TC-001
            self.main.enter_ai_photos(L.main.main_ui.ai_magic.my_ai_artwork)
            time.sleep(4)  # the page renders another category first, then settles on "Recent"
            result = self.edit.check_text_match(L.main.main_ui.my_ai_artwork.artwork_title, 'My AI Artwork')
            assert result, "Did not enter My AI Artwork"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Recent Is Selected")
    @report.exception_screenshot
    def test_G03_01_all_categories_recent_is_selected(self):  # AI Generated
        try:
            # [Verify] Check the selected tab → "Recent" is selected
            # Cases: TC-001
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.recent_tab)
            assert result, "Recent is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Recent Is First Tab")
    @report.exception_screenshot
    def test_G03_01_all_categories_recent_is_first_tab(self):  # AI Generated
        try:
            # [Verify] Check the first tab of the tab bar → It is "Recent"
            # Cases: TC-001
            tabs = self.edit.els(L.main.main_ui.my_ai_artwork.category_tabs) or []
            first = min(tabs, key=lambda tab: tab.rect['x']).get_attribute('content-desc') if tabs else None
            assert first == 'Recent', f"The first tab is {first}, not Recent"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("All Categories Button")
    @report.exception_screenshot
    def test_G03_01_all_categories_all_categories_button(self):  # AI Generated
        try:
            # [Verify] Check all categories button → At the far right of the tab bar
            # Cases: TC-001
            button = self.edit.el(L.main.main_ui.my_ai_artwork.all_categories)
            assert button, "All categories button is not shown"
            rect, bar = button.rect, self.edit.el(L.main.main_ui.my_ai_artwork.tab_bar).rect
            width = self.driver.driver.get_window_size()['width']
            result_right = rect['x'] + rect['width'] / 2 > width * 0.85
            result_row = rect['y'] < bar['y'] + bar['height'] and bar['y'] < rect['y'] + rect['height']
            assert result_right, "All categories button is not at the far right"
            assert result_row, "All categories button is not in the row of the tab bar"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Open All Categories")
    @report.exception_screenshot
    def test_G03_01_all_categories_open_all_categories(self):  # AI Generated
        try:
            # [Action] Tap all categories button
            # [Verify] Pop up "All categories" sheet
            # Cases: TC-006
            self.edit.click(L.main.main_ui.my_ai_artwork.all_categories)
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.all_categories_title)
            assert result, "All categories sheet does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Close Button")
    @report.exception_screenshot
    def test_G03_01_all_categories_close_button(self):  # AI Generated
        try:
            # [Verify] Check the close button → At the top right of the sheet
            # Cases: TC-006
            close = self.edit.el(L.main.main_ui.my_ai_artwork.all_categories_close)
            assert close, "The close button is not shown"
            rect, title = close.rect, self.edit.el(L.main.main_ui.my_ai_artwork.all_categories_title).rect
            width = self.driver.driver.get_window_size()['width']
            result_right = rect['x'] + rect['width'] / 2 > width * 0.85
            result_row = rect['y'] < title['y'] + title['height'] and title['y'] < rect['y'] + rect['height']
            assert result_right, "The close button is not at the right of the sheet"
            assert result_row, "The close button is not in the row of the title"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Recent Is First Row")
    @report.exception_screenshot
    def test_G03_01_all_categories_recent_is_first_row(self):  # AI Generated
        try:
            # [Verify] Check the first row of the sheet → It is "Recent"
            # Cases: TC-006
            rows = self.edit.els(L.main.main_ui.my_ai_artwork.all_categories_rows) or []
            first = rows[0].text if rows else None
            assert first == 'Recent', f"The first row is {first}, not Recent"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Rows From A to Z")
    @report.exception_screenshot
    def test_G03_01_all_categories_rows_from_a_to_z(self):  # AI Generated
        try:
            # [Action] Scroll the sheet to its last row
            # [Verify] Check the order of the rows → "Recent" first, the others from A to Z
            # Cases: TC-007
            type(self).category_rows = self.read_category_rows()
            logger(f'category rows: {self.category_rows}')
            others = self.category_rows[1:]
            assert self.category_rows and self.category_rows[0] == 'Recent', "Recent is not the first row"
            assert others, "No category is listed after Recent"
            assert others == sorted(others, key=str.lower), f"The rows are not in alphabetical order: {others}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Close All Categories")
    @report.exception_screenshot
    def test_G03_01_all_categories_close_all_categories(self):  # AI Generated
        try:
            # [Action] Tap the close button
            # [Verify] The sheet closes
            self.edit.click(L.main.main_ui.my_ai_artwork.all_categories_close)
            result = self.edit.is_not_exist(L.main.main_ui.my_ai_artwork.all_categories_title, 5)
            assert result, "The sheet does not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Same as Tab Bar")
    @report.exception_screenshot
    def test_G03_01_all_categories_same_as_tab_bar(self):  # AI Generated
        try:
            # [Action] Swipe the tab bar to its last tab
            # [Verify] Check the tabs against the rows of the sheet → Same names in the same order
            # Cases: TC-007
            tabs = self.read_category_tabs()
            logger(f'category tabs: {tabs}')
            assert self.category_rows, "The rows of the sheet were not read"
            assert self.category_rows == tabs, f"The sheet lists {self.category_rows}, the tab bar {tabs}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Back to Recent (AI Creative Studio)")
    @report.exception_screenshot
    def test_G03_01_all_categories_back_to_recent_ai_creative_studio(self):  # AI Generated
        try:
            # [Action] Tap all categories button
            # [Action] Tap "Recent" in the sheet (before "AI Creative Studio")
            # [Verify] "Recent" is selected
            self.select_category('Recent')
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.recent_tab)
            assert result, "Recent is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Choose AI Creative Studio")
    @report.exception_screenshot
    def test_G03_01_all_categories_choose_ai_creative_studio(self):  # AI Generated
        try:
            # [Action] Tap all categories button
            # [Action] Tap "AI Creative Studio" in the sheet
            # [Verify] The sheet closes
            # Cases: TC-013
            self.select_category('AI Creative Studio')
            result = self.edit.is_not_exist(L.main.main_ui.my_ai_artwork.all_categories_title, 5)
            assert result, "The sheet does not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Creative Studio Is Selected")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_creative_studio_is_selected(self):  # AI Generated
        try:
            # [Verify] Check the selected tab after "AI Creative Studio" → "AI Creative Studio" is selected
            # Cases: TC-013
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.ai_feature.ai_creative_studio)
            assert result, "AI Creative Studio is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Creative Studio Tab in View")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_creative_studio_tab_in_view(self):  # AI Generated
        try:
            # [Verify] Check the tab bar after "AI Creative Studio" → "AI Creative Studio" tab is in view
            # Cases: TC-013
            tab = self.edit.el(L.main.main_ui.my_ai_artwork.ai_feature.ai_creative_studio)
            assert tab, "AI Creative Studio tab is not in the tab bar"
            center = tab.rect['x'] + tab.rect['width'] / 2
            bar = self.edit.el(L.main.main_ui.my_ai_artwork.tab_bar).rect
            button = self.edit.el(L.main.main_ui.my_ai_artwork.all_categories).rect
            assert bar['x'] < center < button['x'], "AI Creative Studio tab is not in view"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Creative Studio Works")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_creative_studio_works(self):  # AI Generated
        try:
            # [Verify] Check the works of "AI Creative Studio" → The works are listed
            # Cases: TC-013
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.image_1, 10)
            result_empty = self.edit.is_exist(L.main.main_ui.my_ai_artwork.nothing_yet, 1)
            assert result, "No work of AI Creative Studio is listed"
            assert not result_empty, "AI Creative Studio shows Nothing yet"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Back to Recent (AI Art)")
    @report.exception_screenshot
    def test_G03_01_all_categories_back_to_recent_ai_art(self):  # AI Generated
        try:
            # [Action] Tap all categories button
            # [Action] Tap "Recent" in the sheet (before "AI Art")
            # [Verify] "Recent" is selected
            self.select_category('Recent')
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.recent_tab)
            assert result, "Recent is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("Choose AI Art")
    @report.exception_screenshot
    def test_G03_01_all_categories_choose_ai_art(self):  # AI Generated
        try:
            # [Action] Tap all categories button
            # [Action] Tap "AI Art" in the sheet
            # [Verify] The sheet closes
            # Cases: TC-014
            self.select_category('AI Art')
            result = self.edit.is_not_exist(L.main.main_ui.my_ai_artwork.all_categories_title, 5)
            assert result, "The sheet does not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Art Is Selected")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_art_is_selected(self):  # AI Generated
        try:
            # [Verify] Check the selected tab after "AI Art" → "AI Art" is selected
            # Cases: TC-014
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.ai_feature.ai_art)
            assert result, "AI Art is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Art Tab in View")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_art_tab_in_view(self):  # AI Generated
        try:
            # [Verify] Check the tab bar after "AI Art" → "AI Art" tab is in view
            # Cases: TC-014
            tab = self.edit.el(L.main.main_ui.my_ai_artwork.ai_feature.ai_art)
            assert tab, "AI Art tab is not in the tab bar"
            center = tab.rect['x'] + tab.rect['width'] / 2
            bar = self.edit.el(L.main.main_ui.my_ai_artwork.tab_bar).rect
            button = self.edit.el(L.main.main_ui.my_ai_artwork.all_categories).rect
            assert bar['x'] < center < button['x'], "AI Art tab is not in view"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("All Categories")
    @allure.title("AI Art Works")
    @report.exception_screenshot
    def test_G03_01_all_categories_ai_art_works(self):  # AI Generated
        try:
            # [Verify] Check the works of "AI Art" → The works are listed
            # Cases: TC-014
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.image_1, 10)
            result_empty = self.edit.is_exist(L.main.main_ui.my_ai_artwork.nothing_yet, 1)
            assert result, "No work of AI Art is listed"
            assert not result_empty, "AI Art shows Nothing yet"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
