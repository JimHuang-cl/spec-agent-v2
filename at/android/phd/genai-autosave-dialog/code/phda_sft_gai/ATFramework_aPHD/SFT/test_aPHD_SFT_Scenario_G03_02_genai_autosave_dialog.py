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

@allure.suite("SFT Scenario GAI")
@allure.sub_suite("G03_02")
@allure.feature("GenAI Autosave Dialog")
class Test_SFT_Scenario_G03_02:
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

            cls.pic_base = ""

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

    # -----------------  Helpers  ----------------- #
    # Needs on the phone: a fresh install (or cleared app data) on which no GenAI feature has shown the auto-save
    # dialog yet: it shows once per install, and the AI Art scenario (G02_02_06) uses it up. Also enough credits for
    # one AI Headshot generation (8 on 20.19.5), and photo 2 of the AT album a portrait with one clear face.

    def _enter_launcher(self):
        self.driver.start_app(self.main.package_name)
        self.edit.close_ad()
        return self.edit.is_exist(L.main.main_ui.home, 10)

    def _open_picker(self, photo_area):
        """Open the photo picker by "Import", or by the photo area when the app still holds a photo."""
        if not self.edit.exist_click(L.edit.genai_autosave_dialog.import_btn):
            self.edit.click(photo_area)
        self.edit.exist_click(L.edit.ai_headshot.hint_continue)
        return self.edit.is_exist(L.main.library.photo_recycle_view, 10)

    def _pick_photo(self):
        self.main.select_an_album(self.main.test_material_folder)
        self.main.select_a_photo_of_album(2, 'ai_magic')
        time.sleep(1)

    # -----------------  Test Scenario 1: AI Headshot result page on a fresh install  ----------------- #

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._enter_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Enter AI Headshot")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_enter_ai_headshot(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "AI Headshot"
            # [Action] Tap "Try now"
            # [Verify] Enter AI Headshot page
            self.main.enter_ai_photos(L.main.main_ui.ai_magic.ai_headshot)
            time.sleep(2)
            self.edit.exist_click(L.edit.ai_headshot.intro_try_now)
            result = self.edit.is_exist(L.edit.ai_headshot.import_photo, 10)
            assert result, "Did not enter AI Headshot page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_enter_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "Import"
            # [Action] Tap "Continue" on the photo guide
            # [Verify] Enter photo picker
            type(self).pic_base = self.driver.save_pic(L.edit.ai_headshot.import_photo)
            result = self._open_picker(L.edit.ai_headshot.import_photo)
            assert result, "Did not enter photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Import a Photo")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_import_a_photo(self):  # AI Generated
        try:
            # [Action] Select a portrait photo
            # [Verify] The photo is imported
            self._pick_photo()
            pic_after = self.driver.save_pic(L.edit.ai_headshot.import_photo)
            result = not CompareImage(type(self).pic_base, pic_after, 7).mix_compare('different', tr_number)
            assert result, "The photo is not imported"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_generate(self):  # AI Generated
        try:
            # [Action] Tap "Generate"
            # [Verify] The new item shows "Processing..."
            # The one generation of this file
            self.edit.click(L.edit.ai_headshot.generate_btn)
            if self.edit.is_exist(L.edit.ai_headshot.waiting_cursor):
                self.edit.is_not_exist(L.edit.ai_headshot.waiting_cursor)
            result = self.edit.is_exist(L.edit.ai_headshot.processing, 15)
            assert result, "The new item does not show \"Processing...\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Wait for Generation Finish")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Wait for the generation to finish
            # [Verify] The result thumbnail shows
            result_finished = self.edit.is_not_exist(L.edit.ai_headshot.processing, 300)
            result_thumbnail = self.edit.is_exist(L.edit.ai_headshot.content_image_view)
            assert result_finished, "The generation did not finish"
            assert result_thumbnail, "The result thumbnail does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Enter Result Page")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_enter_result_page(self):  # AI Generated
        try:
            # [Action] Tap the result
            # [Verify] Enter result page
            self.edit.click(L.edit.ai_headshot.content_image_view)
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.photo_image, 10)
            assert result, "Did not enter result page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Home Button")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_home_button(self):  # AI Generated
        try:
            # [Verify] Check the Home button on the result page → Home button shows
            # Cases: TC-001
            # Fails on 20.19.5 (90201950): the result opens in the gallery viewer, which has no Home button
            result = self.edit.is_exist(L.edit.genai_autosave_dialog.home)
            assert result, "Home button does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Auto Save Dialog")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_auto_save_dialog(self):  # AI Generated
        try:
            # [Action] Tap the Home button
            # [Verify] Pop up "Results Are Saved Automatically" dialog
            # Cases: TC-001
            # Fails on 20.19.5 (90201950): the AI Headshot result has no Home button, so the dialog never shows
            self.edit.exist_click(L.edit.genai_autosave_dialog.home)
            result = self.edit.is_exist(L.edit.genai_autosave_dialog.title)
            assert result, "\"Results Are Saved Automatically\" dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Dialog Text")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_dialog_text(self):  # AI Generated
        try:
            # [Verify] Check the dialog text → Show "Your generated results are saved in My AI Artwork for 1 year. Download them to keep them permanently."
            # Cases: TC-001
            # Fails on 20.19.5 (90201950): the AI Headshot result has no Home button, so the dialog never shows
            result = self.edit.is_exist(L.edit.genai_autosave_dialog.message)
            assert result, "The dialog text did not match"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("Dialog Ok Button")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_dialog_ok_button(self):  # AI Generated
        try:
            # [Verify] Check the dialog button → "Ok" is the only button
            # Cases: TC-001
            # Fails on 20.19.5 (90201950): the AI Headshot result has no Home button, so the dialog never shows
            # the app writes "OK" where the spec writes "Ok" (letter case only, not a bug)
            result_dialog = self.edit.is_exist(L.edit.genai_autosave_dialog.title)
            result_ok = result_dialog and self.edit.get_text(L.edit.genai_autosave_dialog.ok).lower() == 'ok'
            result_only = not any(self.edit.is_exist(button, 1) for button in (
                L.edit.ai_glow_up.try_first, L.edit.edit_menu.discard_changes_keep, L.edit.edit_menu.discard_changes_discard))
            assert result_dialog, "The dialog is not shown"
            assert result_ok, "The dialog has no \"Ok\" button"
            assert result_only, "The dialog has another button beside \"Ok\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("AI Headshot result page on a fresh install")
    @allure.title("No Check Box")
    @report.exception_screenshot
    def test_G03_02_ai_headshot_result_page_on_a_fresh_install_no_check_box(self):  # AI Generated
        try:
            # [Verify] Check the dialog for a check box → "Don't show again" is not shown
            # Cases: TC-001
            # Fails on 20.19.5 (90201950): the AI Headshot result has no Home button, so the dialog never shows
            result_dialog = self.edit.is_exist(L.edit.genai_autosave_dialog.title)
            result_check_box = not self.edit.is_exist(L.edit.genai_autosave_dialog.dont_show_again)
            assert result_dialog, "The dialog is not shown"
            assert result_check_box, "\"Don't show again\" is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
