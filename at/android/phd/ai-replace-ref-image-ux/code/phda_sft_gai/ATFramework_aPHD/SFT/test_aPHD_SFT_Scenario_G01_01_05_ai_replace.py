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
@allure.sub_suite("G01_01_05")
@allure.feature("AI Replace")
class Test_SFT_Scenario_G01_01_05:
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

            cls.pic_edit_preview_original = ""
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

    # NOTE for the merge: this block expects the tips sheet, so it runs before any method that ticks "Don't show again"
    # (reference_mode_info_button ticks it, and the setting stays).
    # Helpers of the converted block (AI Generated)
    def _mask_step_photo(self):
        time.sleep(1)
        return self.driver.save_pic(offset={'x': 0, 'y': 80, 'width': 0, 'height': -610})

    def _credit_balance(self):
        text = self.edit.get_text(L.edit.ai_replace.credit_remain) or ''
        logger(f'credit balance: "{text}"')
        return int(text.replace(',', '').strip())

    # -----------------  Test Scenario 1: Reference image page  ----------------- #

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_enter_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Verify] Enter photo picker
            self.main.enter_edit_mode()
            result = self.edit.is_exist(L.main.library.top_camera)
            assert result, "Did not enter photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Enter Mask Step")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_enter_mask_step(self):  # AI Generated
        try:
            # [Action] Select photo 2 of "Sample Photos"
            # [Action] Tap "AI Replace"
            # [Verify] Mask step opens with "Brush" selected
            self.main.select_an_album("Sample Photos")
            self.main.select_a_photo_of_album(2)
            self.edit.toolbar_enter_edit_bar(L.edit.edit_menu.edit_bar.ai_replace)
            time.sleep(1)
            self.edit.exist_click(L.edit.ai_replace.continue_button)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_replace.brush)
            assert result, "Mask step does not open with \"Brush\" selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Add Mask")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_add_mask(self):  # AI Generated
        try:
            # [Action] Brush the object on the photo
            # [Verify] Mask is shown on the photo
            type(self).pic_no_mask = self._mask_step_photo()
            # the strokes of reference_mode_show_upload_a_reference_image_option: the books of the same sample photo
            self.edit.adjustment_adjust_by_slider(250, L.edit.ai_replace.slider_brush_size)
            self.edit.w3c_swipe(500, 1050, 800, 1050)
            self.edit.w3c_swipe(500, 1175, 800, 1175)
            self.edit.w3c_swipe(500, 1300, 800, 1300)
            type(self).pic_mask = self._mask_step_photo()
            result = not CompareImage(type(self).pic_no_mask, type(self).pic_mask, 7).mix_compare('different', tr_number, pixel_check=True)
            assert result, "Mask is not shown on the photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Show Replace Options")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_show_replace_options(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] "Upload a reference image" is listed
            self.edit.click(L.edit.ai_replace.next)
            result = self.edit.is_exist(L.edit.ai_replace.import_image)
            assert result, "\"Upload a reference image\" is not listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Show Tips Sheet")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_show_tips_sheet(self):  # AI Generated
        try:
            # [Action] Tap "Upload a reference image"
            # [Verify] Tips sheet shows the "For the best results" advice
            # Cases: TC-002
            self.edit.click(L.edit.ai_replace.import_image)
            result_title = self.edit.is_exist(L.edit.ai_replace.dialog_title)
            text = self.edit.get_text(L.edit.ai_replace.dialog_title) if result_title else ''
            logger(f'tips sheet: "{text}"')
            result_text = text.startswith('For the best results')
            assert result_title, "Tips sheet does not show"
            assert result_text, "Tips sheet does not show the \"For the best results\" advice"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Tips Continue Button")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_tips_continue_button(self):  # AI Generated
        try:
            # [Verify] Check "Continue" on the tips sheet → "Continue" is displayed
            # Cases: TC-002
            result = self.edit.check_text_match(L.edit.ai_replace.dialog_continue, 'Continue')
            assert result, "\"Continue\" is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Tips Do Not Show Again")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_tips_do_not_show_again(self):  # AI Generated
        try:
            # [Verify] Check "Don't show again" on the tips sheet → "Don't show again" is displayed
            # Cases: TC-002
            result = self.edit.is_exist(L.edit.ai_replace.dont_show_again_checkbox)
            assert result, "\"Don't show again\" is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Enter Reference Photo Picker")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_enter_reference_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "Continue"
            # [Verify] Enter photo picker with the "Stock" tab
            # Cases: TC-002
            self.edit.click(L.edit.ai_replace.dialog_continue)
            result = self.edit.is_exist(L.edit.ai_replace.picker_stock_tab)
            assert result, "Did not enter photo picker with the \"Stock\" tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Picker Album Tab")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_picker_album_tab(self):  # AI Generated
        try:
            # [Verify] Check the album tab → Album tab is displayed
            # Cases: TC-002
            # the tab carries the current album's name ("Sample Photos", "Recents"), which changes by itself
            result = self.edit.is_exist(L.main.library.album_expand)
            assert result, "Album tab is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Enter Reference Image Page")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_enter_reference_image_page(self):  # AI Generated
        try:
            # [Action] Select photo 5 of "Sample Photos"
            # [Verify] Reference image page shows "Replace Area"
            # Cases: TC-002
            self.main.select_an_album("Sample Photos")
            self.main.select_a_photo_of_album(5)
            result = self.edit.is_exist(L.edit.ai_replace.replace_area_title, timeout=15)
            assert result, "Reference image page does not show \"Replace Area\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Reference Image Thumbnail")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_reference_image_thumbnail(self):  # AI Generated
        try:
            # [Verify] Check "Reference image" → Reference photo is displayed
            # Cases: TC-002
            result = self.edit.is_exist(L.edit.ai_replace.reference_image)
            assert result, "Reference photo is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Replace Button Enabled")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_replace_button_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Replace" → "Replace" is enabled
            # Cases: TC-003
            result = self.edit.check_element_enabled(L.edit.ai_replace.replace)
            assert result, "\"Replace\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Replace Button Price")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_replace_button_price(self):  # AI Generated
        try:
            # [Verify] Check the price on "Replace" → Show "6"
            # Cases: TC-003
            result = self.edit.check_text_match(L.edit.ai_replace.credit_cost, '6')
            assert result, "Price on \"Replace\" is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Back to Mask Step")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_back_to_mask_step(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Verify] Mask step opens with "Next"
            # Cases: TC-006
            self.edit.click(L.edit.ai_replace.back)
            result_page = self.edit.is_not_exist(L.edit.ai_replace.replace_area_title, timeout=10)
            result_next = self.edit.is_exist(L.edit.ai_replace.next)
            assert result_page, "Reference image page is not left"
            assert result_next, "Mask step does not open with \"Next\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Mask Kept")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_mask_kept(self):  # AI Generated
        try:
            # [Verify] Check the mask → Mask is kept on the photo
            # Cases: TC-006
            pic_after = self._mask_step_photo()
            score_mask = CompareImage(type(self).pic_mask, pic_after, 7).ssim_compare()
            score_no_mask = CompareImage(type(self).pic_no_mask, pic_after, 7).ssim_compare()
            logger(f'score_mask={score_mask}, score_no_mask={score_no_mask}')
            result = score_mask >= 0.99 and score_mask > score_no_mask
            assert result, "Mask is not kept on the photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Mask Tools")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_mask_tools(self):  # AI Generated
        try:
            # [Verify] Check the mask tools → "Size", "Brush" and "Eraser" are displayed
            # Cases: TC-006
            result_size = self.edit.is_exist(L.edit.ai_replace.slider_brush_size)
            result_brush = self.edit.is_exist(L.edit.ai_replace.brush)
            result_eraser = self.edit.is_exist(L.edit.ai_replace.eraser)
            assert result_size, "\"Size\" is not displayed"
            assert result_brush, "\"Brush\" is not displayed"
            assert result_eraser, "\"Eraser\" is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Options Sheet Not Reopened")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_options_sheet_not_reopened(self):  # AI Generated
        try:
            # [Verify] Check the replace options sheet → Sheet is not displayed
            # Cases: TC-006
            result = not self.edit.is_exist(L.edit.ai_replace.import_image)
            assert result, "Replace options sheet is displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Reenter Reference Image Page")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_reenter_reference_image_page(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Action] Tap "Upload a reference image"
            # [Action] Tap "Continue"
            # [Action] Select photo 5 of "Sample Photos"
            # [Verify] Enter reference image page again
            self.edit.click(L.edit.ai_replace.next)
            self.edit.click(L.edit.ai_replace.import_image)
            self.edit.click(L.edit.ai_replace.dialog_continue)
            self.main.select_an_album("Sample Photos")
            self.main.select_a_photo_of_album(5)
            result = self.edit.is_exist(L.edit.ai_replace.replace_area_title, timeout=15)
            assert result, "Did not enter reference image page again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_generate(self):  # AI Generated
        try:
            # [Action] Tap "Replace"
            # [Verify] Go to artwork and "Processing" is displayed
            # Cases: TC-004
            # the one generation of this block: it costs the price shown on "Replace"
            type(self).credit_before = self._credit_balance()
            type(self).credit_price = int(self.edit.get_text(L.edit.ai_replace.credit_cost).strip())
            self.edit.click(L.edit.ai_replace.replace)
            # the page spins 12 to 18 s before My AI Artwork opens
            result = self.edit.is_exist(L.edit.ai_replace.processing, timeout=60)
            assert result, "Did not go to artwork with \"Processing\" displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Wait for Generation Finish")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Wait for the generation to finish
            # [Verify] Result is displayed
            # Cases: TC-004
            result_finished = self.edit.is_not_exist(L.edit.ai_replace.processing, timeout=300)
            result_image = self.edit.is_exist(L.edit.ai_replace.content_image_view)
            assert result_finished, "Generation does not finish"
            assert result_image, "Result is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Back from Artwork")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_back_from_artwork(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Verify] Back to reference image page
            self.edit.click(L.main.main_ui.my_ai_artwork.back)
            result = self.edit.is_exist(L.edit.ai_replace.replace_area_title, timeout=15)
            assert result, "Not back to reference image page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Reference image page")
    @allure.title("Credit Balance Drop")
    @report.exception_screenshot
    def test_G01_01_05_reference_image_page_credit_balance_drop(self):  # AI Generated
        try:
            # [Verify] Check the credit balance → Balance dropped by the price on "Replace"
            # Cases: TC-004
            time.sleep(3)
            credit_after = self._credit_balance()
            result = type(self).credit_before - credit_after == type(self).credit_price
            assert result, f"Balance went from {type(self).credit_before} to {credit_after}, the price is {type(self).credit_price}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
