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
@allure.sub_suite("G00_01_09")
@allure.feature("Creative Reel")
class Test_SFT_Scenario_G00_01_09:
    @pytest.fixture(scope="class", autouse=True)
    @classmethod
    def initial(cls):
        # ---- local mode ---- #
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
        # ---- local mode > end ---- #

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

            cls.pic_base = ""
            cls.template_before_swipe = ""  # active template name recorded before the next/prev swipes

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

    # -----------------  what this scenario needs  ----------------- #
    # Written from the run of 2026-11-17 (20.19.0, Test Server). On the phone: the room's "Don't show again" never
    # ticked, "Test server" on, at least 70 credits, and the albums "Sample Photos" (8 photos) and
    # "00PHDa_Testing_Material_Avatar" (10 photos). The last section ticks "Don't show again": clear the app's data
    # before the next run. The spec's own Creative template "Top 5 of My Year" (5 - 15 photos) was not on the server:
    # the stand-ins below take its place, with their own photo ranges.

    CREATIVE = 'single-color-fastcut'  # Creative template, 1 - 30 photos
    CREATIVE_RANGE = 'cinematic-grade'  # Creative template, 15 - 40 photos
    TRANSITION = 'Selfie Shake'  # AI Transition template, 4 photos
    CINEMATIC = 'Micro Cinema'  # Cinematic template, 1 photo
    SAMPLE_ALBUM = 'Sample Photos'
    AVATAR_ALBUM = '00PHDa_Testing_Material_Avatar'
    VIDEO_FOLDER = '/sdcard/DCIM/PhotoDirector/Video'

    # kept from one method for a later one
    files_before = []
    balance_before = None
    price_on_button = None
    balance_after = None
    hint_tapped = False

    # -----------------  helpers  ----------------- #

    def screen(self):
        """Every element of the page as it is now: rid, text, desc, x1, y1, x2, y2 (one page source, no waiting)."""
        import re
        import xml.etree.ElementTree as ET
        from types import SimpleNamespace
        nodes = []
        for e in ET.fromstring(self.driver.driver.page_source.encode('utf-8')).iter():
            box = re.findall(r'-?\d+', e.get('bounds') or '')
            if len(box) == 4:
                x1, y1, x2, y2 = map(int, box)
                text = re.sub(r'[‎‏⁦-⁩]', '', e.get('text') or '').strip()
                nodes.append(SimpleNamespace(rid=e.get('resource-id') or '', text=text, desc=e.get('content-desc') or '',
                                             x1=x1, y1=y1, x2=x2, y2=y2))
        return nodes

    def find_text(self, pattern, timeout=5):
        """The first element whose text holds the pattern (regular expression, any case), else None."""
        import re
        end = time.time() + timeout
        while True:
            for n in self.screen():
                if n.text and re.search(pattern, n.text, re.I):
                    logger(f'[find_text] "{pattern}" -> "{n.text}"')
                    return n
            if time.time() > end:
                logger(f'[find_text] "{pattern}" is not on the page')
                return None
            time.sleep(0.5)

    def is_red(self, node):
        """Whether the text of an element is drawn in red (the app's orange has far more green in it)."""
        import cv2
        crop = cv2.imread(self.driver.save_pic())[node.y1:node.y2, node.x1:node.x2].astype(int)
        red = (crop[:, :, 2] > 170) & (crop[:, :, 1] < 95) & (crop[:, :, 0] < 110)
        logger(f'[is_red] "{node.text}": {int(red.sum())} red pixels')
        return int(red.sum()) >= 20

    def is_moving(self, locator):
        """Whether the picture of an element changes by itself: a video plays there."""
        pic_base = self.driver.save_pic(locator)
        time.sleep(2)
        pic_after = self.driver.save_pic(locator)
        return not CompareImage(pic_base, pic_after, 7).mix_compare('different', tr_number)

    def scroll_to(self, locator):
        """Scroll the room down, then up, until the element is on the page."""
        for swipe in [None] + [self.driver.swipe_up] * 4 + [self.driver.swipe_down] * 6:
            if swipe:
                swipe()
                time.sleep(1)
            if self.edit.is_exist(locator, 1):
                return True
        return False

    def launch(self):
        self.driver.start_app(self.main.package_name)
        self.main.close_ad()
        self.edit.exist_click(L.main.iap.x_button, 2)
        self.edit.exist_click(L.main.main_ui.content_dialog_close, 2)
        return self.edit.is_exist(L.main.main_ui.home, 10)

    def tap_shortcut(self):
        self.main.enter_mode(L.main.main_ui.cinematic_reel_creator, mode_name='creative_reel_mode')
        self.edit.exist_click(L.main.permission.allow_all, 2)  # photo access, first entry only

    def in_room(self, timeout=10):
        return self.edit.is_exist(L.edit.creative_reel.go_artwork_btn, timeout)

    def enter_room(self):
        self.tap_shortcut()
        self.edit.exist_click(L.edit.creative_reel.try_now)
        return self.in_room()

    def back_to_room(self):
        for _ in range(8):
            if self.in_room(2):
                return True
            self.driver.driver.back()
            time.sleep(1.5)
        return self.in_room(2)

    def card(self, name):
        return ('xpath', f'//*[contains(@text,"{name}") or contains(@content-desc,"{name}")]')

    def open_card(self, name):
        self.scroll_to(self.card(name))
        self.edit.click(self.card(name))
        return self.edit.is_exist(L.edit.creative_reel.preview_back_btn, 15)

    def use_template(self):
        self.edit.click(L.edit.creative_reel.use_template_btn)
        result = self.edit.is_exist(L.edit.creative_reel.picker_next, 20)
        time.sleep(2)
        return result

    def pick(self, first, last):
        """Tap the photos first..last (from 1) of the album shown in the picker."""
        for i in range(first, last + 1):
            self.edit.click(('xpath', L.edit.creative_reel.photo_item % i))
            time.sleep(1)

    def numbers(self):
        """The numbers on the picked photos of the album shown, in grid order ("01" or "1" -> 1)."""
        time.sleep(1)
        badges = [n for n in self.screen() if n.rid.endswith(L.edit.creative_reel.photo_badge) and n.text.isdigit()]
        found = [int(n.text) for n in sorted(badges, key=lambda n: (n.y1, n.x1))]
        logger(f'numbers on the picked photos: {found}')
        return found

    def next_does_nothing(self):
        """Tap "Next" and stay in the picker. Its enabled attribute is not read: the run judged it by the tap."""
        self.edit.click(L.edit.creative_reel.picker_next)
        entered = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn, 10)
        return not entered and self.edit.is_exist(L.edit.creative_reel.picker_next)

    def go_next(self):
        """Tap "Next" and wait for the confirm page (the first one took 2.5 minutes in the run)."""
        self.edit.click(L.edit.creative_reel.picker_next)
        result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn, 240)
        time.sleep(2)
        return result

    def photo_tiles(self, count):
        """The number elements "1".."count" of the confirm page's photos, None when one is missing."""
        nodes = self.screen()
        tiles = [next((n for n in nodes if n.text == str(i)), None) for i in range(1, count + 1)]
        return tiles if all(tiles) else None

    def drag_photos(self, count, moves):
        """Long-press and drag photos of the confirm page by their numbers; whether the photos' picture changed."""
        import cv2

        def picture(tiles):
            half = abs(tiles[1].x1 - tiles[0].x1) // 2  # half a tile, so a part of every photo is in the picture
            top, bottom = min(t.y1 for t in tiles), max(t.y2 for t in tiles)
            left, right = min(t.x1 for t in tiles), max(t.x2 for t in tiles)
            return cv2.imread(self.driver.save_pic())[max(top - half, 0):bottom + half, max(left - half, 0):right + half]

        tiles = self.photo_tiles(count)
        assert tiles, f'The photos are not numbered 1 to {count}'
        before = picture(tiles[:4])
        for start, end in moves:
            a, b = tiles[start - 1], tiles[end - 1]
            self.edit.w3c_long_press_and_drag((a.x1 + a.x2) / 2, (a.y1 + a.y2) / 2, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2, 1500)
            time.sleep(2)
        difference = cv2.absdiff(before, picture(tiles[:4])).mean()
        logger(f'picture of the photos changed by {difference:.2f}')
        return difference > 5

    def price(self):
        """The number on the "Generate" button, None when there is none."""
        import re
        button = self.find_text('^Generate')
        if not button:
            return None
        inside = re.search(r'\d+', button.text)
        if inside:
            return int(inside.group())
        middle = (button.y1 + button.y2) / 2
        row = [n for n in self.screen() if n.text.isdigit() and n.y1 <= middle <= n.y2]
        return int(row[0].text) if len(row) == 1 else None

    def balance(self):
        if not self.edit.is_exist(L.edit.creative_reel.credit_remain):
            return None
        digits = (self.edit.get_text(L.edit.creative_reel.credit_remain) or '').replace(',', '').strip()
        logger(f'credit balance: "{digits}"')
        return int(digits) if digits.isdigit() else None

    def top_card(self):
        """The texts of the first card of My AI Artwork: all above the second card's date."""
        import re
        nodes = sorted((n for n in self.screen() if n.text), key=lambda n: n.y1)
        dates = [n for n in nodes if re.fullmatch(r'\d{4}/\d{1,2}/\d{1,2}', n.text)]
        texts = [n.text for n in nodes if len(dates) < 2 or n.y1 < dates[1].y1]
        logger(f'first card: {texts}')
        return texts

    def files_in(self, folder):
        try:
            return self.main.get_file_list(folder)
        except Exception as e:
            logger(f'{folder} cannot be listed: {e}')
            return []

    def new_file(self, folder, timeout=60):
        """The files of the folder that were not there when files_before was read."""
        end = time.time() + timeout
        while time.time() < end:
            new = [f for f in self.files_in(folder) if f not in type(self).files_before and '.' in f]
            if new:
                return new
            time.sleep(3)
        return []

    # -----------------  Test Scenario 1: Reel Creator from launcher  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Intro Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_intro_page(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator"
            # [Verify] Enter the intro page
            # Cases: TC-128
            # needs a phone where "Don't show again" was never ticked
            self.tap_shortcut()
            result = self.edit.is_exist(L.edit.creative_reel.intro_page, 10)
            assert result, "The intro page is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Intro Demo Video")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_intro_demo_video(self):  # AI Generated
        try:
            # [Verify] Check the demo video → Is playing
            # Cases: TC-128
            # the rest of the intro page stands still, so a changed picture is the video
            result = self.is_moving(L.edit.creative_reel.intro_page)
            assert result, "The demo video is not playing"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Intro Title")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_intro_title(self):  # AI Generated
        try:
            # [Verify] Check the title → Title is "Reel Creator"
            # Cases: TC-128
            result = self.find_text(r'^Reel Creator$') is not None
            assert result, "The title is not \"Reel Creator\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Intro Description")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_intro_description(self):  # AI Generated
        try:
            # [Verify] Check the description → Show "Turn photos into post-worthy videos with trendy transitions, cinematic styles, and creative effects!"
            # Cases: TC-128
            result = self.find_text(r'^Turn photos into post-worthy videos with trendy transitions, cinematic styles, and creative effects!$') is not None
            assert result, "The description is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Try Now Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_try_now_button(self):  # AI Generated
        try:
            # [Verify] Check the button → Show "Try Now" button
            # Cases: TC-128
            result = self.edit.is_exist(L.edit.creative_reel.try_now)
            assert result, "\"Try Now\" button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Dont Show Again Unticked")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_dont_show_again_unticked(self):  # AI Generated
        try:
            # [Verify] Check "Don't show again" → Is not ticked
            # Cases: TC-128
            checkbox = self.edit.el(L.edit.creative_reel.dont_show_again_checkbox)
            result = bool(checkbox) and checkbox.get_attribute('checked') == 'false'
            assert result, "\"Don't show again\" is ticked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Intro Back Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_intro_back_button(self):  # AI Generated
        try:
            # [Verify] Check the back button of the intro page → Is at the top left
            # Cases: TC-128
            size = self.driver.driver.get_window_size()
            button = self.edit.el(L.edit.creative_reel.top_back_btn)
            result = bool(button) and button.rect['x'] < size['width'] / 4 and button.rect['y'] < size['height'] / 8
            assert result, "The back button is not at the top left"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Try Now")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_try_now(self):  # AI Generated
        try:
            # [Action] Tap "Try Now"
            # [Verify] Enter the Reel Creator room
            # Cases: TC-005
            self.edit.click(L.edit.creative_reel.try_now)
            self.edit.exist_click(L.main.permission.allow_all, 2)
            result = self.in_room() and not self.edit.is_exist(L.edit.creative_reel.intro_page, 1)
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Room Back Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_room_back_button(self):  # AI Generated
        try:
            # [Verify] Check the back button of the room → Is shown
            # Cases: TC-005
            result = self.edit.is_exist(L.edit.creative_reel.top_back_btn)
            assert result, "The back button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Room Credit Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_room_credit_button(self):  # AI Generated
        try:
            # [Verify] Check the credit button → Show the credit balance
            # Cases: TC-005
            result_button = self.edit.is_exist(L.edit.creative_reel.credit_btn)
            result_balance = self.balance() is not None
            result = result_button and result_balance
            assert result, "The credit button does not show the balance"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Room History Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_room_history_button(self):  # AI Generated
        try:
            # [Verify] Check the history button → Is shown
            # Cases: TC-005
            result = self.edit.is_exist(L.edit.creative_reel.go_artwork_btn)
            assert result, "The history button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Cinematic Styles Section")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_cinematic_styles_section(self):  # AI Generated
        try:
            # [Verify] Check the "Cinematic Styles" section → Section title is shown
            # Cases: TC-006
            # Fails on 20.19.0: the header was the raw key "ReelCreator_Category_Cinestory" (right on build 202611181947)
            result = self.scroll_to(self.card('Cinematic Styles')) and self.in_room()
            assert result, "The \"Cinematic Styles\" section is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Year End Recap Section")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_year_end_recap_section(self):  # AI Generated
        try:
            # [Verify] Check the "Year-End Recap" section → Section title is shown
            # Cases: TC-006
            # Fails on 20.19.0: the header was the raw key "ReelCreator_Category_CreativeR" (right on build 202611181947)
            result = self.scroll_to(self.card('Year-End Recap')) and self.in_room()
            assert result, "The \"Year-End Recap\" section is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Cool Transition Section")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_cool_transition_section(self):  # AI Generated
        try:
            # [Verify] Check the "Cool Transition" section → Section title is shown
            # Cases: TC-006
            # Fails on 20.19.0: the header was the raw key "ReelCreator_Category_AITransit" (right on build 202611181947)
            result = self.scroll_to(self.card('Cool Transition')) and self.in_room()
            assert result, "The \"Cool Transition\" section is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Top 5 Card")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_top_5_card(self):  # AI Generated
        try:
            # [Verify] Check the "Top 5 of My Year" card → Card is shown
            # Cases: TC-023
            # Fails on 20.19.0: the template is not on the server yet (comes later: user, 2026-11-19)
            result = self.scroll_to(self.card('Top 5 of My Year'))
            assert result, "The \"Top 5 of My Year\" card is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Enter Preview")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_enter_preview(self):  # AI Generated
        try:
            # [Action] Tap the "single-color-fastcut" card
            # [Verify] Enter the template Preview
            # Cases: TC-023
            result = self.open_card(self.CREATIVE)
            assert result, "Did not enter the template Preview"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Preview Demo Plays")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_preview_demo_plays(self):  # AI Generated
        try:
            # [Verify] Check the demo of the Preview → Plays without a tap
            # Cases: TC-023
            result = self.is_moving(L.edit.creative_reel.preview_video)
            assert result, "The demo does not play"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Preview Demo Full Screen")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_preview_demo_full_screen(self):  # AI Generated
        try:
            # [Verify] Check the demo area → Fills the screen
            # Cases: TC-023
            size = self.driver.driver.get_window_size()
            rect = self.edit.el(L.edit.creative_reel.preview_video).rect
            logger(f'demo {rect}, window {size}')
            result = rect['width'] >= size['width'] * 0.98 and rect['height'] >= size['height'] * 0.8
            assert result, "The demo does not fill the screen"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Preview Demo Loops")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_preview_demo_loops(self):  # AI Generated
        try:
            # [Verify] Check the demo after its end → Plays again
            # Cases: TC-023
            # the demo of the stand-in is 27 seconds long: after 35 seconds it has ended once
            for _ in range(7):
                time.sleep(5)
            result = self.is_moving(L.edit.creative_reel.preview_video)
            assert result, "The demo does not play again after its end"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Photo Tips Sheet")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_photo_tips_sheet(self):  # AI Generated
        try:
            # [Action] Tap the info icon at the top left
            # [Verify] "Photo tips" sheet opens
            # Cases: TC-033
            # Fails on 20.19.0: a Creative Preview has no way to open the tips (ISS-CR-07, on hold)
            # TODO: locator not recorded (the info icon of build 202611181947, pressed by position): the chip below is what
            # 202611131730 showed on the Cinematic Previews; add the icon when a Creative Preview has it
            self.edit.click(L.edit.creative_reel.preview_tips_chip)
            result = self.find_text(r'^Photo tips$') is not None
            assert result, "\"Photo tips\" sheet does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Photo Tips Recommended")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_photo_tips_recommended(self):  # AI Generated
        try:
            # [Verify] Check the recommended part → Show "Recommended"
            # Cases: TC-033
            # Fails on 20.19.0: the sheet cannot be opened on a Creative Preview (ISS-CR-07)
            result = self.find_text(r'Recommended$', 2) is not None
            assert result, "\"Recommended\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Photo Tips Portrait Bullet")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_photo_tips_portrait_bullet(self):  # AI Generated
        try:
            # [Verify] Check the recommended list → Show "Portrait (vertical) photos work best"
            # Cases: TC-033
            # Fails on 20.19.0: the sheet cannot be opened on a Creative Preview (ISS-CR-07)
            result = self.find_text(r'Portrait \(vertical\) photos work best', 2) is not None
            assert result, "The portrait photo hint is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Photo Tips Avoid")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_photo_tips_avoid(self):  # AI Generated
        try:
            # [Verify] Check the part to avoid → Show "Avoid"
            # Cases: TC-033
            # Fails on 20.19.0: the sheet cannot be opened on a Creative Preview (ISS-CR-07)
            result = self.find_text(r'Avoid$', 2) is not None
            assert result, "\"Avoid\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Photo Tips Got It")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_photo_tips_got_it(self):  # AI Generated
        try:
            # [Verify] Check the button of the sheet → Show "Got it" button
            # Cases: TC-033
            # Fails on 20.19.0: the sheet cannot be opened on a Creative Preview (ISS-CR-07)
            result = self.find_text(r'^Got it$', 2) is not None
            assert result, "\"Got it\" button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Close Photo Tips")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_close_photo_tips(self):  # AI Generated
        try:
            # [Action] Tap "Got it"
            # [Verify] Back to the Preview
            self.edit.exist_click(('xpath', '//*[@text="Got it"]'), 2)
            time.sleep(1)
            result = self.edit.is_exist(L.edit.creative_reel.use_template_btn) and not self.find_text('^Photo tips$', 1)
            assert result, "Did not go back to the Preview"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Next Template")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_next_template(self):  # AI Generated
        try:
            # [Action] Swipe up
            # [Verify] Show the next template "cinematic-grade"
            # Cases: TC-026
            size = self.driver.driver.get_window_size()
            # a slow swipe does not turn the page
            self.driver.driver.swipe(size['width'] // 2, int(size['height'] * 0.65), size['width'] // 2, int(size['height'] * 0.25), 250)
            time.sleep(3)
            result_next = self.find_text(f'^{self.CREATIVE_RANGE}$') is not None
            result_left = self.find_text(f'^{self.CREATIVE}$', 1) is None
            result = result_next and result_left
            assert result, "The next template is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Next Template Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_next_template_count(self):  # AI Generated
        try:
            # [Verify] Check the photo count of the next template → Show "15 - 40 Photos"
            # Cases: TC-026
            result = self.find_text(r'\b15\s*[-–]\s*40 photos') is not None
            assert result, "The photo count is not \"15 - 40 Photos\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from launcher")
    @allure.title("Previous Template")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_launcher_previous_template(self):  # AI Generated
        try:
            # [Action] Swipe down
            # [Verify] Show "single-color-fastcut" again
            # Cases: TC-026
            size = self.driver.driver.get_window_size()
            # a slow swipe does not turn the page
            self.driver.driver.swipe(size['width'] // 2, int(size['height'] * 0.3), size['width'] // 2, int(size['height'] * 0.7), 250)
            time.sleep(3)
            result_back = self.find_text(f'^{self.CREATIVE}$') is not None
            result_left = self.find_text(f'^{self.CREATIVE_RANGE}$', 1) is None
            result = result_back and result_left
            assert result, "The first template is not shown again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Reel Creator from edit room  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Enter Media Picker")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_enter_media_picker(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Verify] Enter media picker
            self.main.enter_edit_mode()
            result = self.edit.is_exist(L.main.library.top_camera)
            assert result, "Did not enter media picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Enter Edit Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_enter_edit_room(self):  # AI Generated
        try:
            # [Action] Select a photo of "Sample Photos"
            # [Verify] Enter Edit Room
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.main.select_a_photo_of_album(8, 'edit')
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.effects_tab, 10)
            assert result, "Did not enter Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Jump Dialog")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_jump_dialog(self):  # AI Generated
        try:
            # [Action] Tap "Effects"
            # [Action] Apply "Vignette"
            # [Action] Tap "Reel Creator"
            # [Verify] Pop up the jump dialog
            # Cases: TC-010
            self.edit.click(L.edit.edit_menu.bottom_bar.effects_tab)
            time.sleep(2)
            self.edit.click(L.edit.creative_reel.effects_vignette)
            time.sleep(3)
            self.edit.click(L.edit.creative_reel.effects_apply)
            time.sleep(3)
            self.edit.click(L.edit.creative_reel.effects_entry)
            result_title = self.find_text('^Turn Your Photo into Video$') is not None
            result_continue = self.edit.is_exist(L.edit.creative_reel.jump_continue)
            result = result_title and result_continue
            assert result, "The jump dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Jump Dialog Message")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_jump_dialog_message(self):  # AI Generated
        try:
            # [Verify] Check the message of the dialog → Ask to continue using the Reel Creator feature
            # Cases: TC-010
            result = self.find_text(r'continue using the Reel Creator feature') is not None
            assert result, "The dialog does not ask to continue with Reel Creator"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Jump To Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_jump_to_room(self):  # AI Generated
        try:
            # [Action] Tap "Continue"
            # [Verify] Enter the Reel Creator room
            # Cases: TC-012
            type(self).files_before = self.files_in(self.main.phd_snapshot_path)
            self.edit.click(L.edit.creative_reel.jump_continue)
            self.edit.exist_click(L.edit.creative_reel.try_now)
            result = self.in_room(20)
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Photo Saved")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_photo_saved(self):  # AI Generated
        try:
            # [Verify] Check the "PhotoDirector" folder of the Gallery → One new photo is saved
            # Cases: TC-012
            new = self.new_file(self.main.phd_snapshot_path, 30)
            logger(f'new files: {new}')
            result = len(new) == 1
            assert result, "Not exactly one new photo is saved"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Cinematic Not Preselected")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_cinematic_not_preselected(self):  # AI Generated
        try:
            # [Action] Tap the "Horror Movie" card
            # [Action] Tap "Use Template"
            # [Verify] Enter the picker with no photo picked
            # Cases: TC-013
            self.open_card('Horror Movie')
            result_open = self.use_template()
            result_none = self.numbers() == []
            result_next = self.next_does_nothing()
            result = result_open and result_none and result_next
            assert result, "A photo is picked already"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Back To Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_back_to_room(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator from edit room")
    @allure.title("Creative Not Preselected")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_from_edit_room_creative_not_preselected(self):  # AI Generated
        try:
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Verify] Enter the picker with no photo picked
            # Cases: TC-013
            self.open_card(self.CREATIVE)
            result_open = self.use_template()
            result_none = self.numbers() == []
            result_next = self.next_does_nothing()
            result = result_open and result_none and result_next
            assert result, "A photo is picked already"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Reel Creator photo picker  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Enter Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_enter_room(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator" (and "Try Now" on the intro page)
            # [Verify] Enter the Reel Creator room
            result = self.enter_room()
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Enter Picker")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_enter_picker(self):  # AI Generated
        try:
            # [Action] Tap the "cinematic-grade" card
            # [Action] Tap "Use Template"
            # [Verify] Enter the photo picker
            # Cases: TC-037
            self.open_card(self.CREATIVE_RANGE)
            result = self.use_template()
            assert result, "Did not enter the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Picker Title")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_picker_title(self):  # AI Generated
        try:
            # [Verify] Check the title → Title is "Add photos"
            # Cases: TC-037
            # Fails on 20.19.0: the picker has no title (ISS-CR-09, on hold)
            result = self.find_text(r'^Add photos$') is not None
            assert result, "The title is not \"Add photos\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Picker Back Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_picker_back_button(self):  # AI Generated
        try:
            # [Verify] Check the back button of the picker → Is shown
            # Cases: TC-037
            result = self.edit.is_exist(L.edit.creative_reel.picker_back_btn)
            assert result, "The back button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Album Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_album_button(self):  # AI Generated
        try:
            # [Verify] Check the album button → Is shown
            # Cases: TC-037
            result = self.edit.is_exist(L.main.library.album_expand)
            assert result, "The album button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Tray Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_tray_text(self):  # AI Generated
        try:
            # [Verify] Check the tray → Show "Select 15 to 40 photos to continue."
            # Cases: TC-037
            # Fails on 20.19.0: it read "Select 15–40 photos" (right on build 202611181947)
            result = self.find_text(r'^Select 15 to 40 photos to continue\.$') is not None
            assert result, "The tray text did not match"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("No Zero Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_no_zero_count(self):  # AI Generated
        try:
            # [Verify] Check the photo count → "0/40" is not shown
            # Cases: TC-037
            result = self.edit.is_exist(L.edit.creative_reel.picker_next) and self.find_text(r'\b0/40\b', 1) is None
            assert result, "\"0/40\" is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Next Disabled (None)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_next_disabled_none(self):  # AI Generated
        try:
            # [Verify] Check "Next" with no photo picked → Nothing happens when it is tapped
            # Cases: TC-037
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Pick 3 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_pick_3_photos(self):  # AI Generated
        try:
            # [Action] Select 3 photos
            # [Verify] Photos are numbered 1, 2, 3 in pick order
            # Cases: TC-038
            self.main.select_an_album(self.AVATAR_ALBUM)
            self.pick(1, 3)
            result = self.numbers() == [1, 2, 3]
            assert result, "The photos are not numbered 1, 2, 3"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Tray Thumbnails")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_tray_thumbnails(self):  # AI Generated
        try:
            # [Verify] Check the tray thumbnails → 3 thumbnails with a remove button
            # Cases: TC-038
            # Fails on 20.19.0: no remove button on any thumbnail (right on build 202611181947)
            result = len(self.driver.driver.find_elements(*L.edit.creative_reel.picker_thumb_remove)) == 3
            assert result, "The tray does not show 3 thumbnails with a remove button"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Red Minimum Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_red_minimum_text(self):  # AI Generated
        try:
            # [Verify] Check the tray text below the minimum → Show "Select at least 15 photos (12 more)" in red
            # Cases: TC-038
            # Fails on 20.19.0: the tray never shows it (only the PM draws it, Q-30)
            text = self.find_text(r'Select at least 15 photos \(12 more\)')
            result = text is not None and self.is_red(text)
            assert result, "The red minimum text is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Next Disabled (3 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_next_disabled_3_photos(self):  # AI Generated
        try:
            # [Verify] Check "Next" with 3 photos picked → Nothing happens when it is tapped
            # Cases: TC-038
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Pick 15 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_pick_15_photos(self):  # AI Generated
        try:
            # [Action] Select photos up to 15
            # [Verify] "Select at least" text is gone
            # Cases: TC-040
            self.pick(4, 10)
            result_first = self.numbers() == list(range(1, 11))
            # the AT albums hold 10 portraits at most, so the last 5 come from a second album
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.pick(1, 5)
            result_last = self.numbers() == list(range(11, 16))
            result_gone = self.find_text('Select at least', 1) is None
            result = result_first and result_last and result_gone
            assert result, "\"Select at least\" is still shown or not all are picked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Next Enabled (15 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_next_enabled_15_photos(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page with 15 photos
            # Cases: TC-040
            result_page = self.go_next()
            result_count = self.find_text(r'\b15/40\b') is not None
            result = result_page and result_count
            assert result, "Did not enter the confirm page with 15 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Remove Below Minimum")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_remove_below_minimum(self):  # AI Generated
        try:
            # [Action] Tap the remove button of photo 1
            # [Verify] Photo count is "14/40"
            # Cases: TC-066
            type(self).balance_before = self.balance()
            # TODO: locator not recorded (the remove button of photo 1 on the confirm page, pressed by position in the run)
            # then: result = self.find_text(r'\b14/40\b') is not None
            result = None  # TODO: implement
            assert result, "Photo count is not \"14/40\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Red Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_red_count(self):  # AI Generated
        try:
            # [Verify] Check the photo count below the minimum → "14/40" is in red
            # Cases: TC-066
            # Fails on 20.19.0: PHA262026P0135, the count below the minimum is not red
            count = self.find_text(r'\b14/40\b')
            result = count is not None and self.is_red(count)
            assert result, "\"14/40\" is not in red"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Generate Disabled")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_generate_disabled(self):  # AI Generated
        try:
            # [Verify] Check "Generate" below the minimum → Is disabled
            # Cases: TC-066
            result_count = self.find_text(r'\b14/40\b') is not None
            result = result_count and not self.edit.check_element_enabled(L.edit.creative_reel.generate)
            assert result, "\"Generate\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Upload Hint")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_upload_hint(self):  # AI Generated
        try:
            # [Action] Tap the disabled "Generate"
            # [Verify] Show "Please upload at least 15 photos"
            # Cases: TC-067
            # with 15 photos or more this tap would start a generation and spend credits: only tap a disabled button
            assert self.find_text(r'\b14/40\b'), 'Not at 14 photos, "Generate" is not tapped'
            assert not self.edit.check_element_enabled(L.edit.creative_reel.generate), '"Generate" is enabled, it is not tapped'
            button = self.edit.el(L.edit.creative_reel.generate).rect
            self.edit.w3c_tap(button['x'] + button['width'] / 2, button['y'] + button['height'] / 2)
            type(self).hint_tapped = True
            result = self.edit.is_exist(L.edit.creative_reel.confirm_upload_hint) and self.find_text('^Please upload at least 15 photos', 2) is not None
            assert result, "\"Please upload at least 15 photos\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Stay On Confirm Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_stay_on_confirm_page(self):  # AI Generated
        try:
            # [Verify] Check the page after the tap → Stay on the confirm page
            # Cases: TC-067
            time.sleep(3)
            result = type(self).hint_tapped and self.edit.is_exist(L.edit.creative_reel.confirm_back_btn)
            assert result, "Did not stay on the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Balance Not Changed")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_balance_not_changed(self):  # AI Generated
        try:
            # [Verify] Check the credit balance after the tap → Is not changed
            # Cases: TC-067
            balance = self.balance()
            result = type(self).hint_tapped and balance is not None and balance == type(self).balance_before
            assert result, "The credit balance changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator photo picker")
    @allure.title("Add Tile Keeps Picks")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_photo_picker_add_tile_keeps_picks(self):  # AI Generated
        try:
            # [Action] Tap the "+" tile
            # [Verify] 14 photos are picked and numbered 1 to 14
            # Cases: TC-068
            self.edit.click(L.edit.creative_reel.confirm_add)
            self.edit.is_exist(L.edit.creative_reel.picker_next, 20)
            self.main.select_an_album(self.AVATAR_ALBUM)
            picked = self.numbers()
            self.main.select_an_album(self.SAMPLE_ALBUM)
            picked += self.numbers()
            result = sorted(picked) == list(range(1, 15))
            assert result, "The 14 photos are not picked and numbered 1 to 14"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 4: Reel Creator import and confirm page  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Enter Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_enter_room(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator" (and "Try Now" on the intro page)
            # [Verify] Enter the Reel Creator room
            result = self.enter_room()
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Page (7 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_page_7_photos(self):  # AI Generated
        try:
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Action] Select 7 photos
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page with 7 photos
            # Cases: TC-053
            self.open_card(self.CREATIVE)
            self.use_template()
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.pick(1, 7)
            result_page = self.go_next()
            result_count = self.find_text(r'\b7/30\b') is not None
            result = result_page and result_count
            assert result, "Did not enter the confirm page with 7 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Back To Room (After 7 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_back_to_room_after_7_photos(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Prompt")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_prompt(self):  # AI Generated
        try:
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Verify] Show "Use the 7 photos you picked last time?"
            # Cases: TC-054
            self.open_card(self.CREATIVE)
            self.use_template()
            result_prompt = self.edit.is_exist(L.edit.creative_reel.import_banner)
            result_text = self.find_text(r'^Use the 7 photos you picked last time\?$') is not None
            result = result_prompt and result_text
            assert result, "The import prompt is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Prompt More Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_prompt_more_count(self):  # AI Generated
        try:
            # [Verify] Check the third thumbnail of the prompt → Show "+4"
            # Cases: TC-054
            # Fails on 20.19.0: the third thumbnail had no "+4" (right on build 202611181947)
            result = self.find_text(r'^\+\s*4$') is not None
            assert result, "\"+4\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_button(self):  # AI Generated
        try:
            # [Verify] Check the "Import" button → Is shown
            # Cases: TC-054
            result = self.edit.is_exist(L.edit.creative_reel.import_btn) and self.find_text('^Import$') is not None
            assert result, "\"Import\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Close Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_close_button(self):  # AI Generated
        try:
            # [Verify] Check the close button of the prompt → Is shown
            # Cases: TC-054
            result = self.edit.is_exist(L.edit.creative_reel.import_close)
            assert result, "The close button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Nothing Picked")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_nothing_picked(self):  # AI Generated
        try:
            # [Verify] Check the photo grid → No photo is picked
            # Cases: TC-054
            self.main.select_an_album(self.SAMPLE_ALBUM)
            result = self.edit.is_exist(L.edit.creative_reel.picker_next) and self.numbers() == []
            assert result, "A photo is picked already"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Next Disabled (Before Import)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_next_disabled_before_import(self):  # AI Generated
        try:
            # [Verify] Check "Next" before the import → Nothing happens when it is tapped
            # Cases: TC-054
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import 7 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_7_photos(self):  # AI Generated
        try:
            # [Action] Tap "Import"
            # [Verify] 7 photos are picked and numbered 1 to 7
            # Cases: TC-055
            self.edit.click(L.edit.creative_reel.import_btn)
            time.sleep(2)
            self.main.select_an_album(self.SAMPLE_ALBUM)
            result = self.numbers() == list(range(1, 8))
            assert result, "The 7 photos are not picked and numbered 1 to 7"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Stay In Picker")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_stay_in_picker(self):  # AI Generated
        try:
            # [Verify] Check the page after the import → Stay in the photo picker
            # Cases: TC-055
            result = self.edit.is_exist(L.edit.creative_reel.picker_next) and not self.edit.is_exist(L.edit.creative_reel.confirm_back_btn, 2)
            assert result, "Did not stay in the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Page (Imported)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_page_imported(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page
            result = self.go_next()
            assert result, "Did not enter the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Template Name")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_template_name(self):  # AI Generated
        try:
            # [Verify] Check the template name → Show "single-color-fastcut"
            # Cases: TC-063
            result = self.find_text(f'^{self.CREATIVE}$') is not None
            assert result, "The template name is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Template Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_template_count(self):  # AI Generated
        try:
            # [Verify] Check the template photo count → Show "1 - 30 Photos"
            # Cases: TC-063
            result = self.find_text(r'\b1\s*[-–]\s*30 photos') is not None
            assert result, "The photo count of the template is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Ratio")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_ratio(self):  # AI Generated
        try:
            # [Verify] Check the ratio → Show "9:16"
            # Cases: TC-063
            # Fails on 20.19.0: PHA262026P0134, no ratio on the confirm page
            result = self.find_text(r'\b9:16\b') is not None
            assert result, "\"9:16\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Back Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_back_button(self):  # AI Generated
        try:
            # [Verify] Check the back button of the confirm page → Is shown
            # Cases: TC-063
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn)
            assert result, "The back button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Credit Button")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_credit_button(self):  # AI Generated
        try:
            # [Verify] Check the credit button of the confirm page → Show the credit balance
            # Cases: TC-063
            result_button = self.edit.is_exist(L.edit.creative_reel.credit_btn)
            result_balance = self.balance() is not None
            result = result_button and result_balance
            assert result, "The credit button does not show the balance"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Photo Title")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_photo_title(self):  # AI Generated
        try:
            # [Verify] Check the photo title → Show "Your photos (7/30)"
            # Cases: TC-063
            # Fails on 20.19.0: the count stood apart from the title (right on build 202611181947)
            result = self.find_text(r'^Your photos\s*\(7/30\)') is not None
            assert result, "\"Your photos (7/30)\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Reorder Hint")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_reorder_hint(self):  # AI Generated
        try:
            # [Verify] Check the hint → Show "Long-press to reorder" and "to remove"
            # Cases: TC-063
            # Fails on 20.19.0: PHA262026P0134, no reorder hint
            result = self.find_text(r'Long-press to reorder.*to remove') is not None
            assert result, "The reorder hint is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Photo Numbers")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_photo_numbers(self):  # AI Generated
        try:
            # [Verify] Check the photos → Are numbered 1 to 7
            # Cases: TC-063
            result = self.photo_tiles(7) is not None
            assert result, "The photos are not numbered 1 to 7"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Add Tile First")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_add_tile_first(self):  # AI Generated
        try:
            # [Verify] Check the "+" tile → Is before photo 1
            # Cases: TC-063
            # Fails on 20.19.0: the "+" tile was the last one (right on build 202611181947)
            tiles = self.photo_tiles(7)
            assert tiles, 'The photos are not numbered 1 to 7'
            add = self.edit.el(L.edit.creative_reel.confirm_add).rect
            first = tiles[0]
            result = add['y'] < first.y2 and add['x'] + add['width'] / 2 < (first.x1 + first.x2) / 2
            assert result, "The \"+\" tile is not before photo 1"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Text Language Bar")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_text_language_bar(self):  # AI Generated
        try:
            # [Verify] Check the "Text Language" bar → Show "English"
            # Cases: TC-063, TC-075
            # Fails on 20.19.0: no "Text Language" bar on any confirm page (ISS-CR-16, on hold)
            bar = self.find_text('Text Language')
            result = bar is not None and any('English' in n.text and n.y1 < bar.y2 + (bar.y2 - bar.y1) and n.y2 > bar.y1 - (bar.y2 - bar.y1)
                                              for n in self.screen())
            assert result, "The \"Text Language\" bar with \"English\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Creative Price")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_creative_price(self):  # AI Generated
        try:
            # [Verify] Check the price → "Generate" shows "60"
            # Cases: TC-063
            # Fails on 20.19.0: the button reads 70 (ISS-CR-18, on hold)
            cost = self.price()
            logger(f'price on the button: {cost}')
            result = cost == 60
            assert result, "The price is not 60"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Language Sheet")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_language_sheet(self):  # AI Generated
        try:
            # [Action] Tap the "Text Language" bar
            # [Verify] Language sheet opens
            # Cases: TC-075
            # Fails on 20.19.0: no "Text Language" bar on any confirm page (ISS-CR-16, on hold)
            self.edit.click(('xpath', '//*[contains(@text,"Text Language")]'))
            result = self.find_text('Device Language') is not None
            assert result, "The language sheet does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("First Language")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_first_language(self):  # AI Generated
        try:
            # [Verify] Check the first language → Is "English" with "Device Language"
            # Cases: TC-075
            # Fails on 20.19.0: no "Text Language" bar on any confirm page (ISS-CR-16, on hold)
            device = self.find_text('Device Language', 2)
            other = self.find_text(r'Chinese \(Traditional\)', 2)
            result = device is not None and other is not None and device.y1 < other.y1 and any(
                'English' in n.text and abs(n.y1 - device.y1) < other.y1 - device.y1 for n in self.screen())
            assert result, "\"English\" with \"Device Language\" is not the first language"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Language List")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_language_list(self):  # AI Generated
        try:
            # [Verify] Check the language list → The 7 languages of the spec follow in order
            # Cases: TC-075
            # Fails on 20.19.0: no "Text Language" bar on any confirm page (ISS-CR-16, on hold)
            names = ['Chinese (Traditional)', 'Chinese (Simplified)', 'Japanese', 'Korean', 'Spanish', 'French', 'German']
            nodes = self.screen()
            rows = [next((n.y1 for n in nodes if name in n.text), None) for name in names]
            logger(f'language rows: {rows}')
            result = None not in rows and rows == sorted(rows)
            assert result, "The languages are not listed in the order of the spec"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("More Languages")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_more_languages(self):  # AI Generated
        try:
            # [Action] Scroll the language list
            # [Verify] Show "Italiano"
            # Cases: TC-075
            # Fails on 20.19.0: no "Text Language" bar on any confirm page (ISS-CR-16, on hold)
            assert self.find_text(r'Chinese \(', 2), 'The language sheet is not open'
            self.driver.swipe_up()
            time.sleep(1)
            result = self.find_text(r'Italiano') is not None
            assert result, "\"Italiano\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Close Language Sheet")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_close_language_sheet(self):  # AI Generated
        try:
            # [Action] Tap back button to close the sheet
            # [Verify] Back to the confirm page
            if self.find_text('Device Language|Italiano', 2):
                self.driver.driver.back()
                time.sleep(1)
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn) and self.find_text('Device Language|Italiano', 1) is None
            assert result, "Did not go back to the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Reorder Photo")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_reorder_photo(self):  # AI Generated
        try:
            # [Action] Long-press photo 3 and drag it to position 1
            # [Verify] The photos change places
            # Cases: TC-064
            result = self.drag_photos(7, [(3, 1)])
            assert result, "The photos did not change places"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Reorder Numbers")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_reorder_numbers(self):  # AI Generated
        try:
            # [Action] Tap the "+" tile
            # [Verify] The moved photo is number 1 and the others follow
            # Cases: TC-064
            # the picker numbers its photos in the order of the confirm page: grid photos 1 - 7 were picked 1 - 7
            self.edit.click(L.edit.creative_reel.confirm_add)
            self.edit.is_exist(L.edit.creative_reel.picker_next, 20)
            self.main.select_an_album(self.SAMPLE_ALBUM)
            result = self.numbers() == [2, 3, 1, 4, 5, 6, 7]
            assert result, "The numbers do not follow the new order"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Page (Reordered)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_page_reordered(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page
            result = self.go_next()
            assert result, "Did not enter the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Remove Photo")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_remove_photo(self):  # AI Generated
        try:
            # [Action] Tap the remove button of photo 7
            # [Verify] Photo count is "6/30"
            # Cases: TC-065
            # TODO: locator not recorded (the remove button of photo 7 on the confirm page, pressed by position in the run)
            # then: result = self.find_text(r'\b6/30\b') is not None
            result = None  # TODO: implement
            assert result, "Photo count is not \"6/30\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Leave Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_leave_room(self):  # AI Generated
        try:
            # [Action] Tap back button until the room is left
            # [Verify] Back to launcher
            # Cases: TC-134
            self.back_to_room()
            self.edit.click(L.edit.creative_reel.top_back_btn)
            result = self.edit.is_exist(L.main.main_ui.home, 10)
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Memory Cleared")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_memory_cleared(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator"
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Verify] No import prompt is shown
            # Cases: TC-134
            # not enter_room(): it may relaunch the app, which would clear the memory too
            self.main.find_shortcut(L.main.main_ui.cinematic_reel_creator)
            self.edit.click(L.main.main_ui.cinematic_reel_creator)
            self.edit.exist_click(L.edit.creative_reel.try_now)
            self.open_card(self.CREATIVE)
            result_open = self.use_template()
            result_none = not self.edit.is_exist(L.edit.creative_reel.import_banner)
            result = result_open and result_none
            assert result, "The import prompt is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Back To Room (Memory Cleared)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_back_to_room_memory_cleared(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_count(self):  # AI Generated
        try:
            # [Action] Tap the "Selfie Shake" card
            # [Verify] Show "4 Photos"
            # Cases: TC-098
            result_open = self.open_card(self.TRANSITION)
            result_count = self.find_text(r'^4 photos$') is not None
            result = result_open and result_count
            assert result, "\"4 Photos\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Tray Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_tray_text(self):  # AI Generated
        try:
            # [Action] Tap "Use Template"
            # [Verify] Show "Select 4 photos"
            # Cases: TC-098
            result_open = self.use_template()
            result_tray = self.find_text(r'^Select 4 photos\b') is not None
            result = result_open and result_tray
            assert result, "\"Select 4 photos\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Next Disabled (None)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_next_disabled_none(self):  # AI Generated
        try:
            # [Verify] Check "Next" of the empty tray → Nothing happens when it is tapped
            # Cases: TC-098
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition 3 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_3_photos(self):  # AI Generated
        try:
            # [Action] Select 3 photos
            # [Verify] Photos are numbered 1 to 3
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.pick(1, 3)
            result = self.numbers() == [1, 2, 3]
            assert result, "The photos are not numbered 1 to 3"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Next Disabled (3 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_next_disabled_3_photos(self):  # AI Generated
        try:
            # [Verify] Check "Next" with 3 of 4 photos → Nothing happens when it is tapped
            # Cases: TC-099
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition 4 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_4_photos(self):  # AI Generated
        try:
            # [Action] Select the 4th photo
            # [Verify] Photos are numbered 1 to 4
            # Cases: TC-099
            self.pick(4, 4)
            result = self.numbers() == [1, 2, 3, 4]
            assert result, "The photos are not numbered 1 to 4"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition 5th Photo Refused")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_5th_photo_refused(self):  # AI Generated
        try:
            # [Action] Select a 5th photo
            # [Verify] Is not picked
            # Cases: TC-099
            self.pick(5, 5)
            result = self.numbers() == [1, 2, 3, 4]
            assert result, "The 5th photo is picked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Next Enabled")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_next_enabled(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page
            # Cases: TC-099
            result = self.go_next()
            assert result, "Did not enter the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Photo Title")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_photo_title(self):  # AI Generated
        try:
            # [Verify] Check the photo title of the 4 photos → Show "Your photos (4/4)"
            # Cases: TC-100
            # Fails on 20.19.0: the count stood apart from the title (right on build 202611181947)
            result = self.find_text(r'^Your photos\s*\(4/4\)') is not None
            assert result, "\"Your photos (4/4)\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Reorder Hint")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_reorder_hint(self):  # AI Generated
        try:
            # [Verify] Check the hint of the 4 photos → Show "Long-press to reorder"
            # Cases: TC-100
            # Fails on 20.19.0: PHA262026P0134, no reorder hint
            result = self.find_text(r'Long-press to reorder') is not None
            assert result, "The reorder hint is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Price")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_price(self):  # AI Generated
        try:
            # [Verify] Check the price of the AI Transition template → "Generate" shows a price
            # Cases: TC-100
            cost = self.price()
            logger(f'price on the button: {cost}')
            result = cost is not None and cost > 0
            assert result, "No price is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition No Text Language")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_no_text_language(self):  # AI Generated
        try:
            # [Verify] Check for a "Text Language" bar (AI Transition) → Is not shown
            # Cases: TC-100
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn) and self.find_text('Text Language', 1) is None
            assert result, "The \"Text Language\" bar is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Reorder")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_reorder(self):  # AI Generated
        try:
            # [Action] Long-press and drag the photos to the order 4, 3, 2, 1
            # [Verify] The photos change places
            # Cases: TC-101
            result = self.drag_photos(4, [(4, 1), (4, 2), (4, 3)])
            assert result, "The photos did not change places"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Transition Generate Enabled")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_transition_generate_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Generate" of the AI Transition template → Is enabled
            # Cases: TC-101
            # not tapped: the one generation is the Creative reel
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn) and self.edit.check_element_enabled(L.edit.creative_reel.generate)
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Back To Room (After 4 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_back_to_room_after_4_photos(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import 4 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_4_photos(self):  # AI Generated
        try:
            # [Action] Tap the "cinematic-grade" card
            # [Action] Tap "Use Template"
            # [Action] Tap "Import"
            # [Verify] 4 photos are picked and numbered 1 to 4
            # Cases: TC-057
            # they may come back in the order of the confirm page, which was changed
            self.open_card(self.CREATIVE_RANGE)
            self.use_template()
            self.edit.click(L.edit.creative_reel.import_btn)
            time.sleep(2)
            self.main.select_an_album(self.SAMPLE_ALBUM)
            result = sorted(self.numbers()) == [1, 2, 3, 4]
            assert result, "The 4 photos are not picked and numbered 1 to 4"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Below Minimum Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_below_minimum_text(self):  # AI Generated
        try:
            # [Verify] Check the tray text after importing 4 → Show "Select at least 15 photos (11 more)" in red
            # Cases: TC-057
            # Fails on 20.19.0: PHA262026P0132, no red text after an import below the minimum
            text = self.find_text(r'Select at least 15 photos \(11 more\)')
            result = text is not None and self.is_red(text)
            assert result, "The red minimum text is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Next Disabled (4 Imported)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_next_disabled_4_imported(self):  # AI Generated
        try:
            # [Verify] Check "Next" after importing 4 → Nothing happens when it is tapped
            # Cases: TC-057
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Confirm Page (10 Photos)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_confirm_page_10_photos(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Action] Select 10 photos
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page with 10 photos
            self.back_to_room()
            self.open_card(self.CREATIVE)
            self.use_template()
            self.edit.exist_click(L.edit.creative_reel.import_close, 2)
            self.main.select_an_album(self.AVATAR_ALBUM)
            self.pick(1, 10)
            result_page = self.go_next()
            result_count = self.find_text(r'\b10/30\b') is not None
            result = result_page and result_count
            assert result, "Did not enter the confirm page with 10 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import 10 Photos")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_10_photos(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Action] Tap the "Selfie Shake" card
            # [Action] Tap "Use Template"
            # [Action] Tap "Import"
            # [Verify] 10 photos are picked and numbered 1 to 10
            # Cases: TC-058
            # Fails on 20.19.0: the 10th imported photo is in the tray but not ticked on the grid (see PHA262026P0133)
            self.back_to_room()
            self.open_card(self.TRANSITION)
            self.use_template()
            self.edit.click(L.edit.creative_reel.import_btn)
            time.sleep(2)
            self.main.select_an_album(self.AVATAR_ALBUM)
            result = self.numbers() == list(range(1, 11))
            assert result, "The 10 photos are not picked and numbered 1 to 10"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Import Above Maximum Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_import_above_maximum_text(self):  # AI Generated
        try:
            # [Verify] Check the tray text after importing 10 → Is in red
            # Cases: TC-058
            # Fails on 20.19.0: PHA262026P0132, the tray text stays white above the maximum
            text = self.find_text('^Select ')
            result = text is not None and self.is_red(text)
            assert result, "The tray text is not in red"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Next Disabled (10 Imported)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_next_disabled_10_imported(self):  # AI Generated
        try:
            # [Verify] Check "Next" after importing 10 → Nothing happens when it is tapped
            # Cases: TC-058
            result = self.next_does_nothing()
            assert result, "\"Next\" leaves the picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Next Enabled (4 Left)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_next_enabled_4_left(self):  # AI Generated
        try:
            # [Action] Tap the picked photos until 4 are left
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page with 4 photos
            # Cases: TC-058
            # a tap on a picked photo unpicks it
            for i in range(10, 4, -1):
                self.pick(i, i)
            result_page = self.go_next()
            result_count = self.find_text(r'\b4/4\b') is not None
            result = result_page and result_count
            assert result, "Did not enter the confirm page with 4 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Back To Room (After Import)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_back_to_room_after_import(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_count(self):  # AI Generated
        try:
            # [Action] Tap the "Micro Cinema" card
            # [Verify] Show "1 Photo"
            # Cases: TC-092
            result_open = self.open_card(self.CINEMATIC)
            result_count = self.find_text(r'^1 photo$') is not None
            result = result_open and result_count
            assert result, "\"1 Photo\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Tray Text")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_tray_text(self):  # AI Generated
        try:
            # [Action] Tap "Use Template"
            # [Verify] Show "Select 1 photo"
            # Cases: TC-092
            result_open = self.use_template()
            result_tray = self.find_text(r'^Select (1|a) photo\b') is not None
            result = result_open and result_tray
            assert result, "\"Select 1 photo\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Confirm Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_confirm_page(self):  # AI Generated
        try:
            # [Action] Select a photo
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page
            # Cases: TC-094
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.pick(1, 1)
            result = self.go_next()
            assert result, "Did not enter the confirm page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Template Name")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_template_name(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic template name → Show "Micro Cinema"
            # Cases: TC-094
            result = self.find_text(f'^{self.CINEMATIC}$') is not None
            assert result, "The template name is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Template Count")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_template_count(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic template count → Show "1 Photo"
            # Cases: TC-094
            result = self.find_text(r'^1 photo$') is not None
            assert result, "\"1 Photo\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Ratio")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_ratio(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic ratio → Show "9:16"
            # Cases: TC-094
            # Fails on 20.19.0: PHA262026P0134, no ratio on the confirm page
            result = self.find_text(r'\b9:16\b') is not None
            assert result, "\"9:16\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Photo Title")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_photo_title(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic photo title → Show "Your photos (1/1)"
            # Cases: TC-094
            # Fails on 20.19.0: the count stood apart from the title
            result = self.find_text(r'^Your photos\s*\(1/1\)') is not None
            assert result, "\"Your photos (1/1)\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Replace Hint")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_replace_hint(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic hint → Show "Tap the photo to replace"
            # Cases: TC-094
            result = self.find_text(r'Tap the photo to replace') is not None
            assert result, "\"Tap the photo to replace\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Price")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_price(self):  # AI Generated
        try:
            # [Verify] Check the Cinematic price → "Generate" shows "40"
            # Cases: TC-094
            # Fails on 20.19.0: the button reads 48 (ISS-CR-19, on hold)
            cost = self.price()
            logger(f'price on the button: {cost}')
            result = cost == 40
            assert result, "The price is not 40"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic No Text Language")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_no_text_language(self):  # AI Generated
        try:
            # [Verify] Check for a "Text Language" bar (Cinematic) → Is not shown
            # Cases: TC-094
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn) and self.find_text('Text Language', 1) is None
            assert result, "The \"Text Language\" bar is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator import and confirm page")
    @allure.title("Cinematic Generate Enabled")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_import_and_confirm_page_cinematic_generate_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Generate" of the Cinematic template → Is enabled
            # Cases: TC-096
            # not tapped: the one generation is the Creative reel
            result = self.edit.is_exist(L.edit.creative_reel.confirm_back_btn) and self.edit.check_element_enabled(L.edit.creative_reel.generate)
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 5: Reel Creator generation  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Enter Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_enter_room(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator" (and "Try Now" on the intro page)
            # [Verify] Enter the Reel Creator room
            result = self.enter_room()
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Confirm Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_confirm_page(self):  # AI Generated
        try:
            # [Action] Tap the "single-color-fastcut" card
            # [Action] Tap "Use Template"
            # [Action] Select 7 photos
            # [Action] Tap "Next"
            # [Verify] Enter the confirm page with 7 photos
            self.open_card(self.CREATIVE)
            self.use_template()
            self.main.select_an_album(self.SAMPLE_ALBUM)
            self.pick(1, 7)
            result_page = self.go_next()
            result_count = self.find_text(r'\b7/30\b') is not None
            result = result_page and result_count
            assert result, "Did not enter the confirm page with 7 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_generate(self):  # AI Generated
        try:
            # [Action] Tap "Generate" 3 times quickly
            # [Verify] Enter My AI Artwork
            # Cases: TC-085, TC-117
            # the one generation of this file: it costs credits and takes about 10 minutes
            type(self).balance_before = self.balance()
            type(self).price_on_button = self.price()
            button = self.edit.el(L.edit.creative_reel.generate).rect
            x, y = int(button['x'] + button['width'] / 2), int(button['y'] + button['height'] / 2)
            # one gesture of 3 taps: separate calls are too slow to land before the page changes
            actions, pointer = self.edit._get_touch_action()
            for _ in range(3):
                pointer.move_to_location(x=x, y=y)
                pointer.pointer_down()
                pointer.pointer_up()
                pointer.pause(0.05)
            actions.perform()
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.artwork_title, 60)
            assert result, "Did not enter My AI Artwork"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Artwork Tab")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_artwork_tab(self):  # AI Generated
        try:
            # [Verify] Check the selected tab → "Reel Creator" is selected
            # Cases: TC-085
            result = self.edit.check_element_selected(L.edit.creative_reel.artwork_tab)
            assert result, "\"Reel Creator\" tab is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Card Processing")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_card_processing(self):  # AI Generated
        try:
            # [Verify] Check the new card → Show "Processing..."
            # Cases: TC-085
            result = any('Processing' in text for text in self.top_card())
            assert result, "\"Processing...\" is not shown on the new card"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("One Job")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_one_job(self):  # AI Generated
        try:
            # [Verify] Check the number of processing cards → Is 1
            # Cases: TC-117
            count = len([n for n in self.screen() if 'Processing' in n.text])
            logger(f'processing cards: {count}')
            result = count == 1
            assert result, "Not exactly one card is processing"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Card Name")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_card_name(self):  # AI Generated
        try:
            # [Verify] Check the name of the new card → Show "single-color-fastcut"
            # Cases: TC-085
            result = self.CREATIVE in self.top_card()
            assert result, "The template name is not on the new card"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Card Date")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_card_date(self):  # AI Generated
        try:
            # [Verify] Check the date of the new card → Is today
            # Cases: TC-085
            result = time.strftime('%Y/%m/%d') in self.top_card()
            assert result, "The date of the new card is not today"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Card Time Estimate")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_card_time_estimate(self):  # AI Generated
        try:
            # [Verify] Check the time estimate → Show "minutes remaining"
            # Cases: TC-085
            # Fails on 20.19.0: PHA262026P0137, a Creative card reads "Almost Done" at once
            result = any('remaining' in text for text in self.top_card())
            assert result, "\"minutes remaining\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Back To Room")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_back_to_room(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Verify] Back to the Reel Creator room
            result = self.back_to_room()
            assert result, "Did not go back to the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Charged Once")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_charged_once(self):  # AI Generated
        try:
            # [Verify] Check the credit balance → Drops once by the price on the button
            # Cases: TC-117
            # read before the Credit Shop is opened: that page can add the daily bonus
            type(self).balance_after = self.balance()
            logger(f'{type(self).balance_before} -> {type(self).balance_after}, price {type(self).price_on_button}')
            assert None not in (type(self).balance_before, type(self).balance_after, type(self).price_on_button), 'Balance or price could not be read'
            result = type(self).balance_before - type(self).balance_after == type(self).price_on_button > 0
            assert result, "The credits were not charged exactly once"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Amount Charged")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_amount_charged(self):  # AI Generated
        try:
            # [Verify] Check the credits spent → Is 60
            # Cases: TC-074
            # Fails on 20.19.0: 70 are charged (ISS-CR-18, on hold)
            assert None not in (type(self).balance_before, type(self).balance_after), 'Balance could not be read'
            result = type(self).balance_before - type(self).balance_after == 60
            assert result, "The credits spent are not 60"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Wait For Generation Finish")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Tap the history button
            # [Action] Wait for the generation to finish
            # [Verify] "Processing..." is gone from the card
            # Cases: TC-086
            self.edit.click(L.edit.creative_reel.go_artwork_btn)
            result_page = self.edit.is_exist(L.main.main_ui.my_ai_artwork.artwork_title, 10)
            for _ in range(6):  # 18 minutes at most
                if self.edit.is_not_exist(L.edit.creative_reel.processing, timeout=180):
                    break
                # an open page may not show the finished reel: open it again
                self.back_to_room()
                self.edit.click(L.edit.creative_reel.go_artwork_btn)
                time.sleep(5)
            card = self.top_card()
            result = result_page and bool(card) and not any('Processing' in text or text == 'Retry' for text in card)
            assert result, "The generation did not finish"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Finished Card Name")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_finished_card_name(self):  # AI Generated
        try:
            # [Verify] Check the name of the finished card → Show "single-color-fastcut"
            # Cases: TC-086, TC-090
            result = self.CREATIVE in self.top_card()
            assert result, "The template name is not on the finished card"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Finished Card Date")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_finished_card_date(self):  # AI Generated
        try:
            # [Verify] Check the date of the finished card → Is today
            # Cases: TC-086, TC-090
            result = time.strftime('%Y/%m/%d') in self.top_card()
            assert result, "The date of the finished card is not today"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Open Finished Reel")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_open_finished_reel(self):  # AI Generated
        try:
            # [Action] Tap the finished card
            # [Verify] Enter the page with "Save"
            # Cases: TC-086
            self.edit.click(L.main.main_ui.my_ai_artwork.pack_1)
            result = self.edit.is_exist(L.edit.creative_reel.save, 15)
            assert result, "The page with \"Save\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Reel Plays")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_reel_plays(self):  # AI Generated
        try:
            # [Action] Tap the play button
            # [Verify] The reel plays
            # Cases: TC-086
            # TODO: locator not recorded (the play button on the finished reel, pressed by position in the run)
            result = None  # TODO: implement
            assert result, "The reel does not play"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Saved Video Ratio")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_saved_video_ratio(self):  # AI Generated
        try:
            # [Action] Tap "Save"
            # [Verify] Saved video file is 9:16
            # Cases: TC-086
            import base64
            import cv2
            import os
            import tempfile
            type(self).files_before = self.files_in(self.VIDEO_FOLDER)
            self.edit.click(L.edit.creative_reel.save)
            new = self.new_file(self.VIDEO_FOLDER, 90)
            assert new, 'No video file was saved'
            path = os.path.join(tempfile.gettempdir(), 'creative_reel_saved_video')
            with open(path, 'wb') as f:
                f.write(base64.b64decode(self.driver.driver.pull_file(f'{self.VIDEO_FOLDER}/{new[0]}')))
            video = cv2.VideoCapture(path)
            width, height = video.get(cv2.CAP_PROP_FRAME_WIDTH), video.get(cv2.CAP_PROP_FRAME_HEIGHT)
            video.release()
            os.remove(path)
            logger(f'{new[0]}: {width} x {height}')
            result = width > 0 and width * 16 == height * 9
            assert result, "The saved video is not 9:16"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Buy Credit Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_buy_credit_page(self):  # AI Generated
        try:
            # [Action] Tap back button until the room shows
            # [Action] Tap credit button
            # [Verify] Enter Buy Credit page
            # Cases: TC-118
            self.back_to_room()
            self.edit.click(L.edit.creative_reel.credit_btn)
            result = self.find_text('^My Credits$', 20) is not None
            # the first visit of a day gives free credits in a dialog, then offers a backup
            if self.find_text('Free Credits Have Been Issued', 3):
                self.edit.click(L.main.main_ui.credit_system.credit_ok)
                time.sleep(1)
            self.edit.exist_click(L.edit.creative_reel.later, 2)
            assert result, "Did not enter Buy Credit page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Newest Credit Entry")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_newest_credit_entry(self):  # AI Generated
        try:
            # [Action] Tap "Detail"
            # [Verify] Newest entry is "Reel Creator"
            # Cases: TC-118
            import re
            self.edit.click(L.edit.creative_reel.credit_detail)
            self.find_text(r'^[-+]\d+$', 15)
            amounts = sorted((n for n in self.screen() if re.fullmatch(r'[-+]\d+', n.text)), key=lambda n: n.y1)
            assert amounts, 'No credit entry is listed'
            # the names above the second amount belong to the newest entry
            limit = amounts[1].y1 if len(amounts) > 1 else amounts[0].y2 * 2
            result = any(n.text == 'Reel Creator' and n.y1 < limit for n in self.screen())
            assert result, "The newest entry is not \"Reel Creator\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator generation")
    @allure.title("Newest Credit Amount")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_generation_newest_credit_amount(self):  # AI Generated
        try:
            # [Verify] Check the amount of the newest entry → Show "-60"
            # Cases: TC-118
            # Fails on 20.19.0: it reads -70 (ISS-CR-18, on hold)
            import re
            amounts = sorted((n for n in self.screen() if re.fullmatch(r'[-+]\d+', n.text)), key=lambda n: n.y1)
            logger(f'amounts: {[n.text for n in amounts]}')
            result = bool(amounts) and amounts[0].text == '-60'
            assert result, "The newest entry is not -60"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 6: Reel Creator intro turned off  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self.launch()
            assert result, "The launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("Intro Page")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_intro_page(self):  # AI Generated
        try:
            # [Action] Tap shortcut "Reel Creator"
            # [Verify] Enter the intro page
            # needs a phone where "Don't show again" was never ticked
            self.tap_shortcut()
            result = self.edit.is_exist(L.edit.creative_reel.intro_page, 10)
            assert result, "The intro page is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("Dont Show Again Ticked")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_dont_show_again_ticked(self):  # AI Generated
        try:
            # [Action] Tap "Don't show again"
            # [Verify] Is ticked
            # Cases: TC-130
            # this setting stays: clear the app's data before the next run
            self.edit.click(L.edit.creative_reel.dont_show_again_checkbox)
            time.sleep(1)
            checkbox = self.edit.el(L.edit.creative_reel.dont_show_again_checkbox)
            result = bool(checkbox) and checkbox.get_attribute('checked') == 'true'
            assert result, "\"Don't show again\" is not ticked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("Try Now")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_try_now(self):  # AI Generated
        try:
            # [Action] Tap "Try Now"
            # [Verify] Enter the Reel Creator room
            # Cases: TC-130
            self.edit.click(L.edit.creative_reel.try_now)
            self.edit.exist_click(L.main.permission.allow_all, 2)
            result = self.in_room() and not self.edit.is_exist(L.edit.creative_reel.intro_page, 1)
            assert result, "Did not enter the Reel Creator room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("No Intro (Re-entry)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_no_intro_re_entry(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap shortcut "Reel Creator"
            # [Verify] Enter the room without the intro page
            # Cases: TC-130
            self.edit.click(L.edit.creative_reel.top_back_btn)
            self.edit.is_exist(L.main.main_ui.home, 10)
            self.tap_shortcut()
            result = self.in_room() and not self.edit.is_exist(L.edit.creative_reel.intro_page, 2)
            assert result, "The intro page is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reel Creator intro turned off")
    @allure.title("No Intro (Relaunch)")
    @report.exception_screenshot
    def test_G00_01_09_reel_creator_intro_turned_off_no_intro_relaunch(self):  # AI Generated
        try:
            # [Action] Force-stop and launch AP
            # [Action] Tap shortcut "Reel Creator"
            # [Verify] Enter the room without the intro page
            # Cases: TC-130
            self.driver.stop_app(self.main.package_name)
            self.launch()
            self.tap_shortcut()
            result = self.in_room() and not self.edit.is_exist(L.edit.creative_reel.intro_page, 2)
            assert result, "The intro page is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
