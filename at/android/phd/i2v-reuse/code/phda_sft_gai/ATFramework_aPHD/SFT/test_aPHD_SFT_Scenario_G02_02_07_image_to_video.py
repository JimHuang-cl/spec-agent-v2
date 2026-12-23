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
from .conftest import REPORT_INSTANCE, PACKAGE_FILE_PATH, PACKAGE_NAME, TEST_MATERIAL_FOLDER, DRIVER_DESIRED_CAPS, tr_number, release_driver
from ATFramework.utils.compare_Mac import CompareImage

report = REPORT_INSTANCE
package_path = PACKAGE_FILE_PATH
app_package = PACKAGE_NAME
test_material_folder = TEST_MATERIAL_FOLDER
album_name = test_material_folder

# the videos the two Reuse blocks need in My AI Artwork (see their preconditions)
PROMPT_A = "Fixture A: the woman smiles and waves at the camera, gentle breeze in her hair"
PROMPT_B = "Fixture B: the woman turns her head slowly and laughs"
PROMPT_C = "Fixture C: the man looks around and smiles as the scene changes"
TEMPLATE_VIDEO = "Elegance"

@allure.suite("SFT Scenario GAI")
@allure.sub_suite("G02_02_07")
@allure.feature("Image to Video")
class Test_SFT_Scenario_G02_02_07:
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
            # name of the model the current 3rd party model block managed to select -
            # the rest of that block is meaningless (and skipped) when it is not this one
            cls.selected_custom_model = None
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

    def enter_image_to_video(self, tab=None):
        """Enter Image To Video and pass the intro / step pages, then open `tab`.

        20.19.0 opens Image To Video on a [Custom] / [Templates] tab bar, on
        [Custom]; the template list (and the 1-person / duo import areas) now
        live on the [Templates] tab. tab: 'templates', 'custom' or None.
        """
        self.main.enter_image_to_video_mode()
        if self.edit.is_exist(L.edit.image_to_video.launcher_wait_cursor):
            self.edit.is_not_exist(L.edit.image_to_video.launcher_wait_cursor)
        self.edit.exist_click(L.edit.image_to_video.continue_btn)
        self.edit.exist_click(L.edit.image_to_video.continue_btn)
        if tab == 'templates':
            self.edit.click(L.edit.image_to_video.tab_templates)
        elif tab == 'custom':
            self.edit.click(L.edit.image_to_video.tab_custom)
        time.sleep(1)

    def import_custom_photo(self, photo_index=8):
        """Import a "Sample Photos" photo as the [Custom] tab's image (8 = the city photo).

        The picker's top bar holds a single back button, so the shared
        L.library.first..tenth locators (which count two header images) are off
        by one photo here - pick by the photo grid's own resource-id instead.
        """
        self.edit.click(L.edit.image_to_video.custom_image_import)
        self.edit.exist_click(L.edit.image_to_video.photo_picker_continue, 2)
        self.main.select_an_album("Sample Photos")
        self.edit.click(('xpath', f'(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[{photo_index}]'))
        return self.edit.is_exist(L.edit.image_to_video.custom_image, 10)

    def enter_custom_tab_with_photo(self):
        """Restart into the [Custom] tab with a photo imported, whatever the app was doing."""
        self.driver.stop_app(app_package)
        self.driver.start_app(app_package)
        self.enter_image_to_video('custom')
        if not self.edit.is_exist(L.edit.image_to_video.custom_image, 2):
            self.import_custom_photo()

    def skip_if_model_not_selected(self, name):
        if type(self).selected_custom_model != name:
            pytest.skip(f'Blocked: "{name}" could not be selected on the [Custom] tab')

    # what one Reuse method reads for a later one to compare with
    reuse_toast_shown = None
    create_more_toast_shown = None
    reused_price = None
    balance_before = None
    detail_before = None

    def find_artwork_video(self, text, max_swipe=40):
        """Scroll the My AI Artwork list to the finished video whose tile shows `text`.

        A tile that is still "Processing..." is skipped: tapping it does nothing. A tile that
        only peeks in at the bottom sits under [Create More], so it is scrolled up first.
        """
        rid = f'{app_package}:id/'
        tile = ('xpath', f'//*[@resource-id="{rid}pack_content"][.//*[contains(@text, "{text}")]]'
                         f'[not(.//*[@resource-id="{rid}processing_text_view"])]')
        bottom = self.driver.driver.get_window_size()['height'] * 0.8
        origin_wait = self.driver.implicit_wait()
        self.driver.implicit_wait(0)  # the list is already rendered; don't wait 5s per look
        try:
            # down the list first, then back up in case it was left scrolled past the video
            for y1, y2 in ((1700, 900), (900, 1700)):
                for _ in range(max_swipe):
                    if self.edit.is_exist(tile, 1):
                        rect = self.edit.el(tile).rect
                        if rect['y'] + rect['height'] / 2 < bottom:
                            return tile
                    self.driver.driver.swipe(540, y1, 540, y2, 800)
                    time.sleep(0.5)
        finally:
            self.driver.implicit_wait(origin_wait)
        return None

    def open_artwork_video(self, text):
        """Open the "Save & Share" page of a video of My AI Artwork, from the list or from another video's page."""
        if self.edit.is_exist(L.edit.image_to_video.save, 2):
            self.edit.click(L.edit.image_to_video.save_back)
            time.sleep(1)
        tile = self.find_artwork_video(text)
        assert tile, f'No finished video "{text}" in My AI Artwork: prepare it first (see the precondition of the block)'
        self.edit.click(tile)
        return self.edit.is_exist(L.edit.image_to_video.save, 10)

    def get_screen_texts(self):
        return [e.text for e in self.edit.els(L.edit.image_to_video.any_text) or [] if e.text]

    def get_generate_price(self):
        """The credits drawn on [Generate]. The number has no recorded id, so take the number inside the button's box."""
        box = self.edit.el(L.edit.image_to_video.generate).rect
        for e in self.edit.els(L.edit.image_to_video.any_text) or []:
            digits = ''.join(c for c in e.text if c.isdigit())
            x, y = e.rect['x'] + e.rect['width'] / 2, e.rect['y'] + e.rect['height'] / 2
            if digits and box['x'] <= x <= box['x'] + box['width'] and box['y'] <= y <= box['y'] + box['height']:
                return int(digits)
        return None

    def get_credit_balance(self):
        """Open "My Credits" with the room's credit button and read the balance; the page stays open."""
        self.edit.image_to_video.scroll_custom_tab('top')
        self.edit.click(L.edit.image_to_video.credit)
        if not self.edit.is_exist(L.edit.ai_cine_story.credit_page_remain, 20):
            return None
        time.sleep(2)  # the number is filled in after the page shows
        digits = ''.join(c for c in self.edit.get_text(L.edit.ai_cine_story.credit_page_remain) if c.isdigit())
        return int(digits) if digits else None

    # -----------------  Test Scenario 1: Reuse on prepared videos  ----------------- #
    # Precondition, prepared once by hand: the account's My AI Artwork > "Image to Video" holds four finished videos, made
    # on a build that records the settings. They are found by their prompt (PROMPT_A / _B / _C) or template name:
    #   A  Custom, Kling 2.6, 10, Pro, Generate Background Sound On, Start / End Off, PROMPT_A
    #   B  Custom, Kling 2.5 Turbo, 5, Standard, Generate Background Sound Off, PROMPT_B
    #   C  Custom, Kling 3.0, "Specify Video Start / End" On, PROMPT_C
    #   T  any video of the "Elegance" template (the "1 person style" block above makes one)
    # Nothing is generated in this block.

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_enter_launcher(self):  # AI Generated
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
    @allure.story("Reuse on prepared videos")
    @allure.title("Enter My AI Artwork")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_enter_my_ai_artwork(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "My Artwork"
            # [Verify] Enter "My AI Artwork"
            self.main.enter_ai_photos(L.main.main_ui.ai_magic.my_ai_artwork)
            time.sleep(4)  # the page renders another category first, then settles on "Recent"
            result = self.edit.check_text_match(L.main.main_ui.my_ai_artwork.artwork_title, 'My AI Artwork')
            assert result, "Did not enter My AI Artwork"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Open Video from Recent")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_open_video_from_recent(self):  # AI Generated
        try:
            # [Action] Tap "Video" filter of "Recent"
            # [Action] Tap video A in "Recent"
            # [Verify] Enter "Save & Share" page
            # Cases: TC-003
            self.edit.click(L.edit.image_to_video.recent_video_filter)
            time.sleep(1)
            result = self.open_artwork_video(PROMPT_A)
            assert result, "Did not enter Save & Share page from Recent"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Settings Section (Recent)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_settings_section_recent(self):  # AI Generated
        try:
            # [Verify] Check the settings section (from "Recent") → Show "Prompts & Settings"
            # Cases: TC-003
            result = self.edit.is_exist(L.edit.image_to_video.settings_title)
            assert result, "Prompts & Settings is not shown on the page opened from Recent"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reuse Button (Recent)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reuse_button_recent(self):  # AI Generated
        try:
            # [Verify] Check the settings card (from "Recent") → Show "Reuse"
            # Cases: TC-003
            result = self.edit.is_exist(L.edit.image_to_video.reuse_settings)
            assert result, "Reuse is not shown on the page opened from Recent"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Select Image to Video Tab")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_select_image_to_video_tab(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap "Image to Video" tab
            # [Verify] "Image to Video" is selected
            self.edit.click(L.edit.image_to_video.save_back)
            time.sleep(1)
            self.main.my_ai_artwork.select_item_by_swipe_bar(L.main.main_ui.my_ai_artwork.ai_feature.image_to_video)
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.ai_feature.image_to_video)
            assert result, "Image to Video tab is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Open Video A")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_open_video_a(self):  # AI Generated
        try:
            # [Action] Tap video A
            # [Verify] Enter "Save & Share" page
            # Cases: TC-002
            result = self.open_artwork_video(PROMPT_A)
            assert result, "Did not enter Save & Share page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Settings Section")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_settings_section(self):  # AI Generated
        try:
            # [Verify] Check the settings section → Show "Prompts & Settings"
            # Cases: TC-002, TC-006
            result = self.edit.is_exist(L.edit.image_to_video.settings_title)
            assert result, "Prompts & Settings is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Card Model")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_card_model(self):  # AI Generated
        try:
            # [Verify] Check the model → Show "Kling 2.6"
            # Cases: TC-006
            result = self.edit.is_exist(L.edit.image_to_video.card_kling_2_6)
            assert result, "The card does not show Kling 2.6"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reuse Beside Model")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reuse_beside_model(self):  # AI Generated
        try:
            # [Verify] Check "Reuse" in the card → At the right of the model, in the same row
            # Cases: TC-002, TC-006
            model = self.edit.el(L.edit.image_to_video.card_kling_2_6).rect
            reuse = self.edit.el(L.edit.image_to_video.reuse_settings).rect
            result_right = reuse['x'] >= model['x'] + model['width']
            result_row = reuse['y'] < model['y'] + model['height'] and model['y'] < reuse['y'] + reuse['height']
            assert result_right, "Reuse is not at the right of the model"
            assert result_row, "Reuse is not in the model's row"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Only One Reuse")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_only_one_reuse(self):  # AI Generated
        try:
            # [Verify] Check the number of "Reuse" → Only one "Reuse" on the page
            # Cases: TC-006
            count = len(self.edit.els(L.edit.image_to_video.reuse_text) or [])
            assert count == 1, f"The page does not have exactly one Reuse, got {count}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Duration Chip")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_duration_chip(self):  # AI Generated
        try:
            # [Verify] Check the duration chip → Show "10s"
            # Cases: TC-006
            result = self.edit.is_exist(L.edit.image_to_video.chip_10s)
            assert result, "The duration chip does not show 10s"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Quality Chip")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_quality_chip(self):  # AI Generated
        try:
            # [Verify] Check the quality chip → Show "Pro"
            # Cases: TC-006
            # Fails on 20.19.0.v202611181947: the chip reads 'pro' in lower case
            result = self.edit.is_exist(L.edit.image_to_video.chip_pro)
            assert result, "The quality chip does not show Pro"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Sound Chip")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_sound_chip(self):  # AI Generated
        try:
            # [Verify] Check the sound chip → Show "Sound on"
            # Cases: TC-006
            result = self.edit.is_exist(L.edit.image_to_video.chip_sound_on)
            assert result, "The sound chip does not show Sound on"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Card Prompt")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_card_prompt(self):  # AI Generated
        try:
            # [Verify] Check the prompt of the card → Show the prompt of video A
            # Cases: TC-006
            result = self.edit.is_exist(('xpath', f'//*[@text="{PROMPT_A}"]'))
            assert result, "The card does not show the prompt of video A"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reuse Video A")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reuse_video_a(self):  # AI Generated
        try:
            # [Action] Tap "Reuse"
            # [Verify] Enter "Custom" tab of "Image to Video"
            # Cases: TC-010
            self.edit.click(L.edit.image_to_video.reuse_settings)
            # the toast is gone after a few seconds: look for it right after the tap, the "Check the toast" method judges it
            type(self).reuse_toast_shown = self.edit.is_exist(L.edit.image_to_video.settings_applied_toast, 5)
            self.edit.is_exist(L.edit.image_to_video.tab_custom, 10)
            result = self.edit.check_element_selected(L.edit.image_to_video.tab_custom)
            assert result, "Image to Video did not open on the Custom tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Settings Applied Toast")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_settings_applied_toast(self):  # AI Generated
        try:
            # [Verify] Check the toast after "Reuse" → Show "Settings applied"
            # Cases: TC-010
            # Fails on 20.19.0.v202611181947: PHA262026P0141, no toast after "Reuse"
            result = self.reuse_toast_shown
            assert result, "Settings applied toast did not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Model")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_model(self):  # AI Generated
        try:
            # [Verify] Check the model of the room → Show "Kling 2.6"
            # Cases: TC-010
            result = self.edit.check_text_match(L.edit.image_to_video.selected_model, 'Kling 2.6')
            assert result, "The model is not Kling 2.6"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Start End Off")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_start_end_off(self):  # AI Generated
        try:
            # [Verify] Check "Specify Video Start / End" → It is Off
            # Cases: TC-010
            # the switch's own state was not recorded: when it is On the room has a second, last frame box
            result_switch = self.edit.is_exist(L.edit.image_to_video.start_end_switch)
            result_last_frame = self.edit.is_exist(L.edit.image_to_video.last_frame_box, 2)
            assert result_switch, "Specify Video Start / End is not shown"
            assert not result_last_frame, "Specify Video Start / End is On"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Image Is Empty")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_image_is_empty(self):  # AI Generated
        try:
            # [Verify] Check "Add your image" → It is empty
            # Cases: TC-010
            result_empty = self.edit.is_exist(L.edit.image_to_video.custom_image_import)
            result_image = self.edit.is_exist(L.edit.image_to_video.custom_image, 2)
            assert result_empty, "Add your image is not shown"
            assert not result_image, "A photo is already set"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Prompt")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_prompt(self):  # AI Generated
        try:
            # [Verify] Check the prompt box → Show the prompt of video A
            # Cases: TC-010
            result = self.edit.check_text_match(L.edit.image_to_video.input_edit_text, PROMPT_A)
            assert result, "The prompt box does not hold the prompt of video A"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Prompt Counter")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_prompt_counter(self):  # AI Generated
        try:
            # [Verify] Check the prompt counter → Show the length of the prompt ("78/2,500")
            # Cases: TC-010
            # the row gives the counter as an example; the thousands comma is asserted on "Create More" (TC-028)
            count = len(PROMPT_A)
            result = self.edit.is_exist(('xpath', f'//*[@text="{count}/2,500" or @text="{count}/2500"]'))
            assert result, "The counter does not show the length of the prompt"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Duration")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_duration(self):  # AI Generated
        try:
            # [Action] Scroll to the settings of the model
            # [Verify] Check "Duration" → "10" is selected
            # Cases: TC-011
            self.edit.image_to_video.scroll_custom_tab('options')
            result = self.edit.check_element_selected(L.edit.image_to_video.time_10s)
            assert result, "Duration 10 is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Quality")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_quality(self):  # AI Generated
        try:
            # [Verify] Check "Video Quality" → "Pro" is selected
            # Cases: TC-011
            result = self.edit.check_element_selected(L.edit.image_to_video.quality_pro)
            assert result, "Pro is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Sound")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_sound(self):  # AI Generated
        try:
            # [Verify] Check "Generate Background Sound" → "On" is selected
            # Cases: TC-011
            result = self.edit.check_element_selected(L.edit.image_to_video.bgm_on)
            assert result, "Generate Background Sound On is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Price")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_price(self):  # AI Generated
        try:
            # [Verify] Check the price on "Generate" → Show the credits
            # Cases: TC-018
            type(self).reused_price = self.get_generate_price()
            assert self.reused_price, "Generate does not show a price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Credit Balance")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_credit_balance(self):  # AI Generated
        try:
            # [Action] Tap credit button
            # [Verify] Show the balance on "My Credits" page
            # Cases: TC-017
            type(self).balance_before = self.get_credit_balance()
            assert self.balance_before is not None, "My Credits does not show the balance"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Credit Detail")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_credit_detail(self):  # AI Generated
        try:
            # [Action] Tap "Detail"
            # [Verify] Show "Credits Details"
            # Cases: TC-017
            self.edit.click(L.edit.image_to_video.credit_detail)
            result = self.edit.is_exist(L.edit.image_to_video.credit_detail_title, 20)
            time.sleep(3)  # the records are listed after the title
            type(self).detail_before = self.get_screen_texts()
            assert result, "Credits Details is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Back from Reused Room")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_back_from_reused_room(self):  # AI Generated
        try:
            # [Action] Tap back button twice
            # [Action] Tap back button of the room
            # [Verify] Back to the "Save & Share" page of video A
            # Cases: TC-020
            # Fails on 20.19.0.v202611181947: PHA262026P0143, the room goes back to the My AI Artwork list
            self.edit.back()
            self.edit.back()
            self.edit.click(L.edit.image_to_video.back)
            result_page = self.edit.is_exist(L.edit.image_to_video.save)
            result_video = self.edit.is_exist(L.edit.image_to_video.settings_title)
            assert result_page, "Did not go back to Save & Share page"
            assert result_video, "Save & Share page does not show Prompts & Settings"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Open Video B")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_open_video_b(self):  # AI Generated
        try:
            # [Action] Go back to "My AI Artwork" (when "Save & Share" page shows)
            # [Action] Tap video B
            # [Verify] Enter "Save & Share" page
            # Cases: TC-012
            result = self.open_artwork_video(PROMPT_B)
            assert result, "Did not enter Save & Share page of video B"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Card Model (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_card_model_video_b(self):  # AI Generated
        try:
            # [Verify] Check the model of video B → Show "Kling 2.5 Turbo"
            # Cases: TC-012
            result = self.edit.is_exist(L.edit.image_to_video.card_kling_2_5_turbo)
            assert result, "The card does not show Kling 2.5 Turbo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Duration Chip (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_duration_chip_video_b(self):  # AI Generated
        try:
            # [Verify] Check the duration chip of video B → Show "5s"
            # Cases: TC-012
            result = self.edit.is_exist(L.edit.image_to_video.chip_5s)
            assert result, "The duration chip does not show 5s"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Quality Chip (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_quality_chip_video_b(self):  # AI Generated
        try:
            # [Verify] Check the quality chip of video B → Show the Standard quality
            # Cases: TC-012
            # the row asks for a chip and names no wording; the app writes 'std' (its letter case is asserted on video A, TC-006)
            result = self.edit.is_exist(L.edit.image_to_video.chip_standard)
            assert result, "The quality chip of video B is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Sound Chip (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_sound_chip_video_b(self):  # AI Generated
        try:
            # [Verify] Check the sound chip of video B → Show "Sound off"
            # Cases: TC-012
            result = self.edit.is_exist(L.edit.image_to_video.chip_sound_off)
            assert result, "The sound chip does not show Sound off"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Model (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_model_video_b(self):  # AI Generated
        try:
            # [Action] Tap "Reuse" of video B
            # [Verify] The model of the room is "Kling 2.5 Turbo"
            # Cases: TC-012
            self.edit.click(L.edit.image_to_video.reuse_settings)
            self.edit.is_exist(L.edit.image_to_video.selected_model, 10)
            result = self.edit.check_text_match(L.edit.image_to_video.selected_model, 'Kling 2.5 Turbo')
            assert result, "The model is not Kling 2.5 Turbo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Duration (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_duration_video_b(self):  # AI Generated
        try:
            # [Action] Scroll to the settings of the model
            # [Verify] Check "Duration" of video B → "5" is selected
            # Cases: TC-012
            self.edit.image_to_video.scroll_custom_tab('options')
            result = self.edit.check_element_selected(L.edit.image_to_video.time_5s)
            assert result, "Duration 5 is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Quality (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_quality_video_b(self):  # AI Generated
        try:
            # [Verify] Check "Video Quality" of video B → "Standard" is selected
            # Cases: TC-012
            result = self.edit.check_element_selected(L.edit.image_to_video.quality_standard)
            assert result, "Standard is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Sound (Video B)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_sound_video_b(self):  # AI Generated
        try:
            # [Verify] Check "Generate Background Sound" of video B → "Off" is selected
            # Cases: TC-012
            result = self.edit.check_element_selected(L.edit.image_to_video.bgm_off)
            assert result, "Generate Background Sound Off is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Open Video C")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_open_video_c(self):  # AI Generated
        try:
            # [Action] Tap back button of the room
            # [Action] Go back to "My AI Artwork" (when "Save & Share" page shows)
            # [Action] Tap video C
            # [Verify] Enter "Save & Share" page
            self.edit.click(L.edit.image_to_video.back)
            result = self.open_artwork_video(PROMPT_C)
            assert result, "Did not enter Save & Share page of video C"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reuse Video C")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reuse_video_c(self):  # AI Generated
        try:
            # [Action] Tap "Reuse" of video C
            # [Verify] Enter "Custom" tab of "Image to Video"
            # Cases: TC-013
            self.edit.click(L.edit.image_to_video.reuse_settings)
            # the toast is gone after a few seconds: look for it right after the tap, the "Check the toast" method judges it
            type(self).reuse_toast_shown = self.edit.is_exist(L.edit.image_to_video.settings_applied_toast, 5)
            self.edit.is_exist(L.edit.image_to_video.tab_custom, 10)
            result = self.edit.check_element_selected(L.edit.image_to_video.tab_custom)
            assert result, "Image to Video did not open on the Custom tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Settings Applied Toast (Video C)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_settings_applied_toast_video_c(self):  # AI Generated
        try:
            # [Verify] Check the toast after "Reuse" of video C → Show "Settings applied"
            # Cases: TC-013
            # Fails on 20.19.0.v202611181947: PHA262026P0141, no toast after "Reuse"
            result = self.reuse_toast_shown
            assert result, "Settings applied toast did not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Start End On")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_start_end_on(self):  # AI Generated
        try:
            # [Verify] Check "Specify Video Start / End" of video C → It is On
            # Cases: TC-013
            # the switch's own state was not recorded: the last frame box is only there when it is On
            result = self.edit.is_exist(L.edit.image_to_video.last_frame_box)
            assert result, "Specify Video Start / End is not On"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("First Frame Is Empty")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_first_frame_is_empty(self):  # AI Generated
        try:
            # [Verify] Check the start photo slot → Show "Add a first frame image"
            # Cases: TC-013
            result = self.edit.is_exist(L.edit.image_to_video.first_frame_empty)
            assert result, "The start photo slot is not empty"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Last Frame Is Empty")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_last_frame_is_empty(self):  # AI Generated
        try:
            # [Verify] Check the end photo slot → Show "Add a last frame image"
            # Cases: TC-013
            result = self.edit.is_exist(L.edit.image_to_video.last_frame_empty)
            assert result, "The end photo slot is not empty"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Model (Video C)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_model_video_c(self):  # AI Generated
        try:
            # [Verify] Check the model of video C → Show "Kling 3.0"
            # Cases: TC-013
            result = self.edit.check_text_match(L.edit.image_to_video.selected_model, 'Kling 3.0')
            assert result, "The model is not Kling 3.0"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Reused Prompt (Video C)")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_reused_prompt_video_c(self):  # AI Generated
        try:
            # [Verify] Check the prompt box of video C → Show the prompt of video C
            # Cases: TC-013
            result = self.edit.check_text_match(L.edit.image_to_video.input_edit_text, PROMPT_C)
            assert result, "The prompt box does not hold the prompt of video C"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Balance Unchanged")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_balance_unchanged(self):  # AI Generated
        try:
            # [Action] Tap credit button after two more "Reuse"
            # [Verify] The balance is unchanged
            # Cases: TC-017
            balance = self.get_credit_balance()
            assert self.balance_before is not None, "The balance was not read before the Reuse taps"
            assert balance == self.balance_before, f"The balance changed from {self.balance_before} to {balance}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("No New Credit Entry")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_no_new_credit_entry(self):  # AI Generated
        try:
            # [Action] Tap "Detail" after two more "Reuse"
            # [Verify] No new entry is listed
            # Cases: TC-017
            self.edit.click(L.edit.image_to_video.credit_detail)
            result = self.edit.is_exist(L.edit.image_to_video.credit_detail_title, 20)
            time.sleep(3)  # the records are listed after the title
            detail = self.get_screen_texts()
            assert result, "Credits Details is not shown"
            assert self.detail_before, "Credits Details was not read before the Reuse taps"
            assert detail == self.detail_before, "Credits Details lists a new entry"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Open Template Video")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_open_template_video(self):  # AI Generated
        try:
            # [Action] Tap back button twice
            # [Action] Tap back button of the room
            # [Action] Go back to "My AI Artwork" (when "Save & Share" page shows)
            # [Action] Tap the Template video
            # [Verify] Enter "Save & Share" page with "Save"
            # Cases: TC-007
            self.edit.back()
            self.edit.back()
            self.edit.click(L.edit.image_to_video.back)
            result = self.open_artwork_video(TEMPLATE_VIDEO)
            assert result, "Did not enter Save & Share page of the Template video"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Template Share Row")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_template_share_row(self):  # AI Generated
        try:
            # [Verify] Check the share row of the Template video → Show "Share to"
            # Cases: TC-007
            result_title = self.edit.is_exist(L.edit.image_to_video.share_to_title)
            result_row = self.edit.is_exist(L.edit.image_to_video.share_row)
            assert result_title, "Share to is not shown"
            assert result_row, "The share apps are not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("No Settings for Template")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_no_settings_for_template(self):  # AI Generated
        try:
            # [Verify] Check the settings section of the Template video → No "Prompts & Settings"
            # Cases: TC-007
            result = self.edit.is_exist(L.edit.image_to_video.settings_title)
            assert not result, "Prompts & Settings is shown for a Template video"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("No Reuse for Template")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_no_reuse_for_template(self):  # AI Generated
        try:
            # [Verify] Check "Reuse" of the Template video → No "Reuse"
            # Cases: TC-007
            result_button = self.edit.is_exist(L.edit.image_to_video.reuse_settings)
            result_text = self.edit.is_exist(L.edit.image_to_video.reuse_text, 1)
            assert not result_button and not result_text, "Reuse is shown for a Template video"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Template Recommendations")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_template_recommendations(self):  # AI Generated
        try:
            # [Action] Scroll down "Save & Share" page
            # [Verify] Check the recommendations of the Template video → Show "You might also like"
            # Cases: TC-007
            for _ in range(4):
                if self.edit.is_exist(L.edit.image_to_video.might_also_like, 1):
                    break
                self.driver.driver.swipe(540, 1700, 540, 1000, 800)
            result = self.edit.is_exist(L.edit.image_to_video.might_also_like)
            assert result, "You might also like is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Create More")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_create_more(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap "Create More"
            # [Action] Tap "Try now" and "Continue" of the intro (when shown)
            # [Verify] Enter "Custom" tab of "Image to Video"
            # Cases: TC-028
            self.edit.click(L.edit.image_to_video.save_back)
            self.edit.click(L.main.main_ui.my_ai_artwork.create_more)
            self.edit.exist_click(L.edit.image_to_video.continue_btn)
            self.edit.exist_click(L.edit.image_to_video.continue_btn)
            type(self).create_more_toast_shown = self.edit.is_exist(L.edit.image_to_video.settings_applied_toast, 3)
            self.edit.is_exist(L.edit.image_to_video.tab_custom, 10)
            result = self.edit.check_element_selected(L.edit.image_to_video.tab_custom)
            assert result, "Create More did not open on the Custom tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Default Model")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_default_model(self):  # AI Generated
        try:
            # [Verify] Check the default model → Show "Kling 3.0"
            # Cases: TC-028
            result = self.edit.check_text_match(L.edit.image_to_video.selected_model, 'Kling 3.0')
            assert result, "The default model is not Kling 3.0"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Prompt Placeholder")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_prompt_placeholder(self):  # AI Generated
        try:
            # [Verify] Check the empty prompt box → Show the placeholder "Describe the subject, action, and overall scene, …"
            # Cases: TC-028
            # Fails on 20.19.0.v202611181947: reads 'Describe the subject and how they move in the scene, e.g. A dancer spins ...'
            result = self.edit.check_text_match(L.edit.image_to_video.input_edit_text, 'Describe the subject, action, and overall scene, e.g. A woman walking in a park on a sunny afternoon.')
            assert result, "The placeholder did not match"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Empty Prompt Counter")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_empty_prompt_counter(self):  # AI Generated
        try:
            # [Verify] Check the counter of the empty prompt box → Show "0/2,500"
            # Cases: TC-028
            # Fails on 20.19.0.v202611181947: reads '0/2500', without the comma
            result = self.edit.is_exist(L.edit.image_to_video.counter_empty)
            assert result, "The counter does not show 0/2,500"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("No Settings Applied")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_no_settings_applied(self):  # AI Generated
        try:
            # [Verify] Check the toast after "Create More" → No "Settings applied"
            # Cases: TC-028
            result = self.create_more_toast_shown
            assert result is not None, "Create More was not walked"
            assert not result, "Settings applied showed after Create More"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("No Videos to Reuse")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_no_videos_to_reuse(self):  # AI Generated
        try:
            # [Verify] Check the room after "Create More" → No list of videos to reuse
            # Cases: TC-028
            result_button = self.edit.is_exist(L.edit.image_to_video.reuse_settings)
            result_text = self.edit.is_exist(L.edit.image_to_video.reuse_text, 1)
            assert not result_button and not result_text, "A video to reuse is listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Select Kling Model")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_select_kling_model(self):  # AI Generated
        try:
            # [Action] Select model "Kling 2.6"
            # [Verify] "Kling 2.6" is selected
            self.edit.image_to_video.select_custom_model(L.edit.image_to_video.kling_2_6)
            result = self.edit.check_text_match(L.edit.image_to_video.selected_model, 'Kling 2.6')
            assert result, "Kling 2.6 is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Select 10s Duration")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_select_10s_duration(self):  # AI Generated
        try:
            # [Action] Tap "10" of "Duration"
            # [Verify] "10" is selected
            self.edit.image_to_video.scroll_custom_tab('options')
            self.edit.click(L.edit.image_to_video.time_10s)
            result = self.edit.check_element_selected(L.edit.image_to_video.time_10s)
            assert result, "Duration 10 is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Select Sound On")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_select_sound_on(self):  # AI Generated
        try:
            # [Action] Tap "On" of "Generate Background Sound"
            # [Verify] "On" is selected
            self.edit.click(L.edit.image_to_video.bgm_on)
            result = self.edit.check_element_selected(L.edit.image_to_video.bgm_on)
            assert result, "Generate Background Sound On is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reuse on prepared videos")
    @allure.title("Same Price")
    @report.exception_screenshot
    def test_G02_02_07_reuse_on_prepared_videos_same_price(self):  # AI Generated
        try:
            # [Verify] Check the price in the fresh room → Same price as in the reused room
            # Cases: TC-018
            price = self.get_generate_price()
            assert self.reused_price, "The price of the reused room was not read"
            assert price == self.reused_price, f"The fresh room shows {price}, the reused room {self.reused_price}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Generate from Reuse  ----------------- #
    # Precondition: video A of the block above, and enough credits for one Kling 2.6 video (80 on 20.19.0).
    # The one generation of the two Reuse blocks: it took about 17 minutes on the Test Server.

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_enter_launcher(self):  # AI Generated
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
    @allure.story("Generate from Reuse")
    @allure.title("Enter My AI Artwork")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_enter_my_ai_artwork(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "My Artwork"
            # [Verify] Enter "My AI Artwork"
            self.main.enter_ai_photos(L.main.main_ui.ai_magic.my_ai_artwork)
            time.sleep(4)  # the page renders another category first, then settles on "Recent"
            result = self.edit.check_text_match(L.main.main_ui.my_ai_artwork.artwork_title, 'My AI Artwork')
            assert result, "Did not enter My AI Artwork"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Select Image to Video Tab")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_select_image_to_video_tab(self):  # AI Generated
        try:
            # [Action] Tap "Image to Video" tab
            # [Verify] "Image to Video" is selected
            self.main.my_ai_artwork.select_item_by_swipe_bar(L.main.main_ui.my_ai_artwork.ai_feature.image_to_video)
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.ai_feature.image_to_video)
            assert result, "Image to Video tab is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Reuse Video A")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_reuse_video_a(self):  # AI Generated
        try:
            # [Action] Tap video A
            # [Action] Tap "Reuse"
            # [Verify] Enter "Custom" tab of "Image to Video"
            result_page = self.open_artwork_video(PROMPT_A)
            assert result_page, "Did not enter Save & Share page"
            self.edit.click(L.edit.image_to_video.reuse_settings)
            self.edit.is_exist(L.edit.image_to_video.tab_custom, 10)
            result = self.edit.check_element_selected(L.edit.image_to_video.tab_custom)
            assert result, "Image to Video did not open on the Custom tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Balance Before Generate")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_balance_before_generate(self):  # AI Generated
        try:
            # [Action] Tap credit button
            # [Verify] Show the balance on "My Credits" page
            # Cases: TC-023
            type(self).balance_before = self.get_credit_balance()
            assert self.balance_before is not None, "My Credits does not show the balance"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Add a Photo")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_add_a_photo(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap "Add your image"
            # [Action] Select a photo of "Sample Photos"
            # [Verify] The photo is added
            # Cases: TC-023
            self.edit.back()
            result = self.import_custom_photo()
            assert result, "The photo is not added"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Price Before Generate")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_price_before_generate(self):  # AI Generated
        try:
            # [Verify] Check the price on "Generate" → Show the credits
            # Cases: TC-023
            type(self).reused_price = self.get_generate_price()
            assert self.reused_price, "Generate does not show a price"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_generate(self):  # AI Generated
        try:
            # [Action] Tap "Generate"
            # [Verify] Enter "My AI Artwork"
            # Cases: TC-023
            self.edit.click(L.edit.image_to_video.generate)
            if self.edit.is_exist(L.edit.image_to_video.waiting_cursor):
                self.edit.is_not_exist(L.edit.image_to_video.waiting_cursor)
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.create_more)
            assert result, "Did not go to My AI Artwork"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Processing")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_processing(self):  # AI Generated
        try:
            # [Verify] Check the new video → Show "Processing..."
            # Cases: TC-023
            result_new = self.edit.is_exist(L.edit.image_to_video.newest_pack_processing, 10)
            result_text = self.edit.get_text(L.edit.image_to_video.newest_pack_processing) if result_new else ''
            assert result_new, "The newest video is not processing"
            assert result_text.startswith('Processing'), f"The newest video shows '{result_text}'"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Video A Still Listed")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_video_a_still_listed(self):  # AI Generated
        try:
            # [Verify] Check video A in the list → Video A is still listed
            # Cases: TC-023
            result = self.find_artwork_video(PROMPT_A)  # skips the tile that is still processing
            assert result, "Video A is not listed any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Balance After Generate")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_balance_after_generate(self):  # AI Generated
        try:
            # [Action] Tap "Create More"
            # [Action] Tap "Try now" and "Continue" of the intro (when shown)
            # [Action] Tap credit button of the room
            # [Verify] The balance dropped by the price of "Generate"
            # Cases: TC-023
            self.edit.click(L.main.main_ui.my_ai_artwork.create_more)
            self.edit.exist_click(L.edit.image_to_video.continue_btn)
            self.edit.exist_click(L.edit.image_to_video.continue_btn)
            balance = self.get_credit_balance()
            assert self.balance_before is not None and self.reused_price, "The balance or the price was not read before Generate"
            assert balance == self.balance_before - self.reused_price, f"The balance went from {self.balance_before} to {balance}, the price was {self.reused_price}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Wait for Generation Finish")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap artwork button
            # [Action] Wait for the video to finish
            # [Verify] "Processing..." disappears
            # Cases: TC-024
            self.edit.back()
            self.edit.click(L.edit.image_to_video.artwork)
            self.edit.is_exist(L.main.main_ui.my_ai_artwork.create_more, 10)
            for _ in range(15):  # the list may still be scrolled down to video A
                if self.edit.is_exist(L.edit.image_to_video.newest_pack_processing, 1):
                    break
                self.driver.driver.swipe(540, 900, 540, 1700, 400)
            result = self.edit.image_to_video.wait_artwork_ready(timeout=1500)
            assert result, "The video is still processing"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Open New Video")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_open_new_video(self):  # AI Generated
        try:
            # [Action] Tap the new video
            # [Verify] Enter "Save & Share" page
            # Cases: TC-024
            self.edit.click(L.main.main_ui.my_ai_artwork.pack_1)
            result = self.edit.is_exist(L.edit.image_to_video.save, 10)
            assert result, "Did not enter Save & Share page of the new video"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Model")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_model(self):  # AI Generated
        try:
            # [Verify] Check the model of the new video → Show "Kling 2.6"
            # Cases: TC-024
            result = self.edit.is_exist(L.edit.image_to_video.card_kling_2_6)
            assert result, "The card does not show Kling 2.6"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Duration Chip")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_duration_chip(self):  # AI Generated
        try:
            # [Verify] Check the duration chip of the new video → Show "10s"
            # Cases: TC-024
            result = self.edit.is_exist(L.edit.image_to_video.chip_10s)
            assert result, "The duration chip does not show 10s"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Quality Chip")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_quality_chip(self):  # AI Generated
        try:
            # [Verify] Check the quality chip of the new video → Show "Pro"
            # Cases: TC-024
            # Fails on 20.19.0.v202611181947: the chip reads 'pro' in lower case
            result = self.edit.is_exist(L.edit.image_to_video.chip_pro)
            assert result, "The quality chip does not show Pro"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Sound Chip")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_sound_chip(self):  # AI Generated
        try:
            # [Verify] Check the sound chip of the new video → Show "Sound on"
            # Cases: TC-024
            result = self.edit.is_exist(L.edit.image_to_video.chip_sound_on)
            assert result, "The sound chip does not show Sound on"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("New Video Prompt")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_new_video_prompt(self):  # AI Generated
        try:
            # [Verify] Check the prompt of the new video → Show the prompt of video A
            # Cases: TC-024
            result = self.edit.is_exist(('xpath', f'//*[@text="{PROMPT_A}"]'))
            assert result, "The card does not show the prompt of video A"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Play New Video")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_play_new_video(self):  # AI Generated
        try:
            # [Action] Tap play button of the new video
            # [Verify] The player shows the length "00:10"
            # Cases: TC-024
            self.edit.click(L.edit.image_to_video.play)
            result_player = self.edit.is_exist(L.edit.image_to_video.video_preview)
            result_length = self.edit.is_exist(L.edit.image_to_video.player_length_10s)
            assert result_player, "The player is not opened"
            assert result_length, "The player does not show 00:10"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Generate from Reuse")
    @allure.title("Close Player")
    @report.exception_screenshot
    def test_G02_02_07_generate_from_reuse_close_player(self):  # AI Generated
        try:
            # [Action] Tap back button of the player
            # [Verify] Back to "Save & Share" page
            self.edit.click(L.edit.image_to_video.video_back)
            result = self.edit.is_exist(L.edit.image_to_video.play)
            assert result, "Did not go back to Save & Share page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
