import math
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


@allure.suite("SFT Scenario")
@allure.sub_suite("06_01_02")
class Test_SFT_Scenario_06_01_02:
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

        cls.offset_1 = ""
        cls.offset_3 = ""
        cls.pic_edit_preview_original = ""
        cls.pic_before_enter_pen = ""
        cls.pic_base = ""
        cls.pic_after = ""

        cls.driver.activate_app(cls.main.package_name)
        cls.driver.implicit_wait(5)
                
        yield

        # teardown
        logger('\n============<Teardown>============')
        cls.driver.stop_driver()

    # Helpers of the converted blocks (AI Generated), kept here because they join several page-object calls
    def _canvas(self):
        time.sleep(1)
        return self.driver.save_pic(L.edit.cutout.canvas)

    def _edit_room_photo(self):
        time.sleep(1)
        return self.driver.save_pic(offset={'x': 0, 'y': 80, 'width': 0, 'height': -910})

    def _changed(self, before, after):
        return not CompareImage(before, after, 7).mix_compare('different', tr_number)

    def _same(self, before, after):
        return CompareImage(before, after, 7).mix_compare('same', tr_number)

    def _is_back_to(self, pic, expected, left, score=0.99):
        """The picture is the expected state again, and nearer to it than to the state just left."""
        score_expected = CompareImage(pic, expected, 7).ssim_compare()
        score_left = CompareImage(pic, left, 7).ssim_compare()
        logger(f'score_expected={score_expected}, score_left={score_left}')
        return score_expected >= score and score_expected > score_left

    def _buttons(self):
        """(Reset, Undo, Redo) enabled"""
        time.sleep(1)
        return (self.edit.check_element_enabled(L.edit.cutout.reset),
                self.edit.check_element_enabled(L.edit.cutout.undo),
                self.edit.check_element_enabled(L.edit.cutout.redo))

    def _enter_room(self):
        self.edit.toolbar_enter_edit_bar(L.edit.edit_menu.edit_bar.cutout)
        result = self.edit.is_exist(L.edit.cutout.stroke_tab, timeout=30)
        time.sleep(3)
        return result

    def _reenter_room(self):
        """Leave with the close button and enter again: entry state, item row at its start, no history."""
        self.edit.click(L.edit.cutout.close)
        self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
        result = self._enter_room()
        type(self).pic_entry = self._canvas()
        return result

    def _tap_white(self):
        self.edit.click(L.edit.cutout.solid_tab)
        time.sleep(1)
        self.edit.click(L.edit.cutout.color_white)
        time.sleep(1)

    def _tap_first_template(self):
        """Tap the first template and wait until the canvas shows it (its first use downloads it)."""
        pic_before = self._canvas()
        self.edit.click(L.edit.cutout.first_background)
        for _ in range(15):
            if self._changed(pic_before, self._canvas()):
                break
        time.sleep(1)

    def _touch(self, *paths, hold=False):
        """One finger per path (a list of points). hold=True leaves the fingers down until _release_touch()."""
        from selenium.webdriver.common.actions.action_builder import ActionBuilder
        from selenium.webdriver.common.actions.interaction import POINTER_TOUCH
        from selenium.webdriver.common.actions.pointer_actions import PointerActions
        from selenium.webdriver.common.actions.pointer_input import PointerInput
        builder = ActionBuilder(self.driver.driver, mouse=PointerInput(POINTER_TOUCH, 'finger1'))
        for n in range(1, len(paths)):
            builder.add_pointer_input(POINTER_TOUCH, f'finger{n + 1}')
        for pointer, path in zip(builder.pointer_inputs, paths):
            finger = PointerActions(pointer, duration=120)
            finger.move_to_location(int(path[0][0]), int(path[0][1]))
            finger.pointer_down()
            for x, y in path[1:]:
                finger.move_to_location(int(x), int(y))
            if not hold:
                finger.pointer_up()
        builder.perform()
        type(self).touch_ends = [path[-1] for path in paths]

    def _release_touch(self):
        """Lift the fingers, with the same down + up at the end points as base_page.w3c_release."""
        self._touch(*[[end] for end in type(self).touch_ends])

    def _thickness_path(self, maximum):
        """From the thumb of the thickness slider to 90 % of the bar; maximum = the style's largest value."""
        rect = self.edit.el(L.edit.cutout.stroke_bar).rect
        value = float(self.edit.get_text(L.edit.cutout.stroke_bar_value))
        x_start = rect['x'] + rect['width'] * value / maximum
        x_end = rect['x'] + rect['width'] * 0.9
        y = rect['y'] + rect['height'] / 2
        return [(x_start + (x_end - x_start) * i / 6, y) for i in range(7)]

    def _rotate_paths(self, angle=30):
        """Two fingers on a circle around the canvas centre, turned clockwise."""
        rect = self.edit.el(L.edit.cutout.canvas).rect
        x, y, r = rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] / 2, rect['width'] * 0.2
        turn = [math.radians(angle * i / 8) for i in range(9)]
        return ([(x - r * math.cos(a), y - r * math.sin(a)) for a in turn],
                [(x + r * math.cos(a), y + r * math.sin(a)) for a in turn])

    # -----------------  Test Scenario 1: Cutout Undo and Redo  ----------------- #

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_enter_launcher(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_enter_photo_picker(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Enter Edit Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_enter_edit_room(self):  # AI Generated
        try:
            # [Action] Select photo 1 of the test album
            # [Verify] Enter Edit room
            self.main.select_an_album(album_name)
            self.main.select_a_photo_of_album(1)
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
            type(self).pic_original = self._edit_room_photo()
            assert result, "Did not enter Edit room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Enter Cutout Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_enter_cutout_room(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] Cutout room shows "Background" and "Stroke" tabs
            # Cases: TC-001
            result_room = self._enter_room()
            result_background = self.edit.is_exist(L.edit.cutout.background_tab)
            type(self).pic_entry = self._canvas()
            assert result_room, "\"Stroke\" tab does not show, the Cutout room did not open"
            assert result_background, "\"Background\" tab does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Cutout on Canvas")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_cutout_on_canvas(self):  # AI Generated
        try:
            # [Verify] Check the canvas → Person is cut out of the photo
            # Cases: TC-001
            result = self._changed(type(self).pic_original, self._edit_room_photo())
            assert result, "The photo is not changed, the person is not cut out"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Background Tab Selected")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_background_tab_selected(self):  # AI Generated
        try:
            # [Verify] Check "Background" tab → "Background" is selected
            # Cases: TC-001
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Edit Button")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_edit_button(self):  # AI Generated
        try:
            # [Verify] Check the edit button on the canvas → Edit button is displayed
            # Cases: TC-001
            result = self.edit.is_exist(L.edit.cutout.cutout_pen)
            assert result, "Edit button is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("First Category Chip")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_first_category_chip(self):  # AI Generated
        try:
            # [Verify] Check the category chips → "Solid" is the first chip
            # Cases: TC-001
            x_solid = self.edit.el(L.edit.cutout.solid_tab).rect['x']
            x_next = self.edit.el(L.edit.cutout.first_background_tab).rect['x']
            result = x_solid < x_next
            assert result, "\"Solid\" is not the first chip"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Background Item Row")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_background_item_row(self):  # AI Generated
        try:
            # [Verify] Check the item row → Background items are displayed
            # Cases: TC-001
            result_color_picker = self.edit.is_exist(L.edit.cutout.color_picker)
            result_import = self.edit.is_exist(L.edit.cutout.import_photo)
            result_white = self.edit.is_exist(L.edit.cutout.color_white)
            assert result_color_picker, "Colour palette item is not displayed"
            assert result_import, "Import photo item is not displayed"
            assert result_white, "\"White\" item is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Bottom Bar Order")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_bottom_bar_order(self):  # AI Generated
        try:
            # [Verify] Check the bottom bar → Show close, Reset, Undo, Redo, apply in this order
            # Cases: TC-002
            bar = [L.edit.cutout.close, L.edit.cutout.reset, L.edit.cutout.undo, L.edit.cutout.redo, L.edit.cutout.apply]
            x_list = [self.edit.el(button).rect['x'] for button in bar]
            logger(f'x_list={x_list}')
            result = all(left < right for left, right in zip(x_list, x_list[1:]))
            assert result, "Bottom bar does not show close, Reset, Undo, Redo and apply in this order"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons on Entry")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_on_entry(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → All three are disabled
            # Cases: TC-002
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, False, False), f"Reset, Undo and Redo are not all disabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Close and Apply Enabled")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_close_and_apply_enabled(self):  # AI Generated
        try:
            # [Verify] Check close and apply buttons → Both are enabled
            # Cases: TC-002
            result_close = self.edit.check_element_enabled(L.edit.cutout.close)
            result_apply = self.edit.check_element_enabled(L.edit.cutout.apply)
            assert result_close, "Close button is not enabled"
            assert result_apply, "Apply button is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Apply Template")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_apply_template(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap the first template
            # [Verify] Template is applied to the canvas
            # Cases: TC-013
            self.edit.click(L.edit.cutout.first_background_tab)
            time.sleep(1)
            self._tap_first_template()
            type(self).pic_template = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_template)
            assert result, "Template is not applied to the canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Enabled (Template)")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_enabled_template(self):  # AI Generated
        try:
            # [Verify] Check "Undo" → "Undo" is enabled
            # Cases: TC-013
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result, "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Template")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_template(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Entry background is back
            # Cases: TC-013
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_template)
            assert result, "Entry background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Template")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_template(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Template is applied again
            # Cases: TC-013
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_template, type(self).pic_entry)
            assert result, "Template is not applied again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_white(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Select White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_select_white(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Verify] Background changes to white
            # Cases: TC-004
            self._tap_white()
            type(self).pic_white = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_white)
            assert result, "Background does not change to white"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons after White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_after_white(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → "Reset" and "Undo" are enabled, "Redo" is disabled
            # Cases: TC-004
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (True, True, False), f"Reset and Undo are not enabled with Redo disabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Select Second Background")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_select_second_background(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap the first template
            # [Verify] Second background is applied
            self.edit.click(L.edit.cutout.first_background_tab)
            time.sleep(1)
            self._tap_first_template()
            type(self).pic_second = self._canvas()
            result = self._changed(type(self).pic_white, type(self).pic_second)
            assert result, "Second background is not applied"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo to White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_to_white(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Background is white again
            # Cases: TC-005, TC-012
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_white, type(self).pic_second)
            assert result, "Background is not white again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons after Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_after_undo(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → All three are enabled
            # Cases: TC-005
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (True, True, True), f"Reset, Undo and Redo are not all enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Second Background")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_second_background(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Second background is back
            # Cases: TC-012
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_second, type(self).pic_white)
            assert result, "Second background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo to Entry")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_to_entry(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Action] Tap "Undo"
            # [Verify] Canvas is back to the entry state
            # Cases: TC-006
            self.edit.click(L.edit.cutout.undo)
            time.sleep(1)
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_white)
            assert result, "Canvas is not back to the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons at Entry after Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_at_entry_after_undo(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → Only "Redo" is enabled
            # Cases: TC-006
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, False, True), f"Not only Redo is enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Both Steps")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_both_steps(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Action] Tap "Redo"
            # [Verify] Second background is back
            self.edit.click(L.edit.cutout.redo)
            time.sleep(1)
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_second, type(self).pic_white)
            assert result, "Second background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reset Two Steps")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reset_two_steps(self):  # AI Generated
        try:
            # [Action] Tap "Reset"
            # [Verify] Canvas is back to the entry state
            # Cases: TC-007
            self.edit.click(L.edit.cutout.reset)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_second)
            assert result, "Canvas is not back to the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons after Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_after_reset(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → Only "Undo" is enabled
            # Cases: TC-007
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, True, False), f"Not only Undo is enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_reset(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Second background is back
            # Cases: TC-008
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_second, type(self).pic_entry)
            assert result, "Second background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reset Enabled after Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reset_enabled_after_undo(self):  # AI Generated
        try:
            # [Verify] Check "Reset" → "Reset" is enabled again
            # Cases: TC-008
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.cutout.reset)
            assert result, "\"Reset\" is not enabled again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_reset(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Canvas is back to the entry state
            # Cases: TC-008
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_second)
            assert result, "Canvas is not back to the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons after Redo Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_after_redo_reset(self):  # AI Generated
        try:
            # [Verify] Check "Reset" and "Undo" → "Reset" is disabled, "Undo" is enabled
            # Cases: TC-008
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert not result_buttons[0], "\"Reset\" is not disabled"
            assert result_buttons[1], "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Prepare Redo History")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_prepare_redo_history(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Action] Tap "Undo"
            # [Verify] White background with "Redo" enabled
            self.edit.click(L.edit.cutout.undo)
            time.sleep(1)
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_white, type(self).pic_second)
            result_redo = self.edit.check_element_enabled(L.edit.cutout.redo)
            assert result, "Background is not white"
            assert result_redo, "\"Redo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reset with Redo History")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reset_with_redo_history(self):  # AI Generated
        try:
            # [Action] Tap "Reset"
            # [Verify] Canvas is back to the entry state
            # Cases: TC-009
            self.edit.click(L.edit.cutout.reset)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_white)
            assert result, "Canvas is not back to the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Cleared by Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_cleared_by_reset(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → Only "Undo" is enabled
            # Cases: TC-009
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, True, False), f"Not only Undo is enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Prepare Redo History Again")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_prepare_redo_history_again(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] White background with "Redo" enabled
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_white, type(self).pic_entry)
            result_redo = self.edit.check_element_enabled(L.edit.cutout.redo)
            assert result, "Background is not white"
            assert result_redo, "\"Redo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("New Step after Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_new_step_after_undo(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap the first template
            # [Verify] New background is applied
            # Cases: TC-010
            self.edit.click(L.edit.cutout.first_background_tab)
            time.sleep(1)
            self._tap_first_template()
            result = self._is_back_to(self._canvas(), type(self).pic_second, type(self).pic_white)
            assert result, "New background is not applied"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Cleared by New Step")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_cleared_by_new_step(self):  # AI Generated
        try:
            # [Verify] Check "Undo" and "Redo" → "Undo" is enabled, "Redo" is disabled
            # Cases: TC-010
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons[1], "\"Undo\" is not enabled"
            assert not result_buttons[2], "\"Redo\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for Import")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_import(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Import Background Photo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_import_background_photo(self):  # AI Generated
        try:
            # [Action] Tap the import photo item
            # [Action] Select photo 2 of the test album
            # [Verify] Photo shows on the canvas
            # Cases: TC-015
            self.edit.click(L.edit.cutout.import_photo)
            time.sleep(1)
            self.edit.exist_click(L.edit.cutout.import_photo)
            self.main.select_an_album(album_name)
            self.main.select_a_photo_of_album(2)
            self.edit.is_exist(L.edit.cutout.stroke_tab, timeout=20)
            time.sleep(2)
            type(self).pic_import = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_import)
            assert result, "Photo does not show on the canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Enabled (Import)")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_enabled_import(self):  # AI Generated
        try:
            # [Verify] Check "Undo" → "Undo" is enabled
            # Cases: TC-015
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result, "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Import")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_import(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Entry background is back
            # Cases: TC-015
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_import)
            assert result, "Entry background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Import")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_import(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Photo shows on the canvas again
            # Cases: TC-015
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_import, type(self).pic_entry)
            assert result, "Photo does not show on the canvas again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for Palette")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_palette(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Open Colour Palette")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_open_colour_palette(self):  # AI Generated
        try:
            # [Action] Tap the colour palette item
            # [Verify] Colour palette opens
            # Cases: TC-017
            self.edit.click(L.edit.cutout.color_picker)
            time.sleep(1)
            result = self.edit.is_exist(L.edit.cutout.color_picker_page.done)
            assert result, "Colour palette does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("No Step while Dragging")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_no_step_while_dragging(self):  # AI Generated
        try:
            # [Action] Drag across several colours
            # [Verify] "Undo" cannot be tapped while picking
            # Cases: TC-017
            # the colour square has no recorded id: it lies between "Done" and the hue slider
            rect_done = self.edit.el(L.edit.cutout.color_picker_page.done).rect
            rect_hue = self.edit.el(L.edit.cutout.color_picker_page.hue_slider).rect
            y = int((rect_done['y'] + rect_done['height'] + rect_hue['y']) / 2)
            x_left = rect_hue['x'] + int(rect_hue['width'] * 0.2)
            x_right = rect_hue['x'] + int(rect_hue['width'] * 0.8)
            self.edit.w3c_swipe(x_left, y, x_right, y - 40)
            self.edit.w3c_swipe(x_right, y - 40, int((x_left + x_right) / 2), y + 40)
            type(self).pic_colour = self._canvas()
            result_colour = self._changed(type(self).pic_entry, type(self).pic_colour)
            # the palette covers the bottom bar: "Undo" is gone from the screen or disabled
            result_undo = not self.edit.is_exist(L.edit.cutout.undo) or not self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result_colour, "The drag does not change the background colour"
            assert result_undo, "\"Undo\" is enabled while picking"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Confirm Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_confirm_colour(self):  # AI Generated
        try:
            # [Action] Tap "Done"
            # [Verify] "Undo" is enabled
            # Cases: TC-017
            self.edit.click(L.edit.cutout.color_picker_page.done)
            time.sleep(1)
            type(self).pic_colour = self._canvas()
            result = self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result, "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_colour(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Entry background is back
            # Cases: TC-017
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_colour)
            assert result, "Entry background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_stroke(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Select Stroke Tab")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_select_stroke_tab(self):  # AI Generated
        try:
            # [Action] Tap "Stroke"
            # [Verify] "Stroke" is selected
            self.edit.click(L.edit.cutout.stroke_tab)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.stroke_tab)
            type(self).pic_no_stroke = self._canvas()
            assert result, "\"Stroke\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Select Stroke Style")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_select_stroke_style(self):  # AI Generated
        try:
            # [Action] Tap the first stroke style
            # [Verify] Stroke shows around the cutout
            # Cases: TC-020
            self.edit.click(L.edit.cutout.stroke_1)
            type(self).pic_style = self._canvas()
            result = self._changed(type(self).pic_no_stroke, type(self).pic_style)
            assert result, "Stroke does not show around the cutout"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Enabled (Stroke Style)")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_enabled_stroke_style(self):  # AI Generated
        try:
            # [Verify] Check "Undo" → "Undo" is enabled
            # Cases: TC-020
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result, "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Stroke Style")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_stroke_style(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Stroke is gone
            # Cases: TC-020
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_no_stroke, type(self).pic_style)
            result_colors = not self.edit.is_exist(L.edit.cutout.stroke_color_1)  # the swatches show only with a style
            assert result, "Stroke is not gone"
            assert result_colors, "Stroke colours are still listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Select Stroke Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_select_stroke_colour(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Action] Tap another stroke colour
            # [Verify] Stroke colour changes
            # Cases: TC-019
            self.edit.click(L.edit.cutout.redo)
            time.sleep(1)
            self.edit.click(L.edit.cutout.stroke_color_3)
            type(self).pic_stroke_colour = self._canvas()
            result = self._changed(type(self).pic_style, type(self).pic_stroke_colour)
            assert result, "Stroke colour does not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Enabled (Stroke Colour)")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_enabled_stroke_colour(self):  # AI Generated
        try:
            # [Verify] Check "Undo" and "Redo" → "Undo" is enabled, "Redo" is disabled
            # Cases: TC-019
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons[1], "\"Undo\" is not enabled"
            assert not result_buttons[2], "\"Redo\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Stroke Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_stroke_colour(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Previous stroke colour is back
            # Cases: TC-019
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_style, type(self).pic_stroke_colour)
            assert result, "Previous stroke colour is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Redo Stroke Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_redo_stroke_colour(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] New stroke colour is back
            # Cases: TC-019
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_stroke_colour, type(self).pic_style)
            assert result, "New stroke colour is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("No Step while Holding Slider")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_no_step_while_holding_slider(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Action] Drag the thickness slider and hold
            # [Verify] "Redo" stays enabled, no step is recorded
            # Cases: TC-021
            # the slider shows only after a style is chosen, so "Undo" is enabled before the drag: a step would disable "Redo"
            self.edit.click(L.edit.cutout.undo)
            time.sleep(1)
            result_before = self.edit.check_element_enabled(L.edit.cutout.redo)
            type(self).thickness = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            self._touch(self._thickness_path(20), hold=True)
            time.sleep(1)
            result_held = self.edit.check_element_enabled(L.edit.cutout.redo)
            assert result_before, "\"Redo\" is not enabled before the drag"
            assert result_held, "\"Redo\" is disabled, a step is recorded while holding"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Step on Slider Release")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_step_on_slider_release(self):  # AI Generated
        try:
            # [Action] Release the thickness slider
            # [Verify] "Undo" is enabled, "Redo" is disabled
            # Cases: TC-021
            self._release_touch()
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            value = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            assert value != type(self).thickness, f"Thickness is still {value}"
            assert result_buttons[1], "\"Undo\" is not enabled"
            assert not result_buttons[2], "\"Redo\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Thickness")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_thickness(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Thickness is back to its entry value
            # Cases: TC-021
            self.edit.click(L.edit.cutout.undo)
            time.sleep(1)
            result = self.edit.check_text_match(L.edit.cutout.stroke_bar_value, type(self).thickness)
            assert result, "Thickness is not back to its entry value"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for Rotation")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_rotation(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("No Step while Rotating")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_no_step_while_rotating(self):  # AI Generated
        try:
            # [Action] Rotate the cutout with two fingers and hold
            # [Verify] "Undo" stays disabled
            # Cases: TC-023
            self._touch(*self._rotate_paths(), hold=True)
            time.sleep(1)
            result = not self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result, "\"Undo\" is enabled while rotating"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Step on Rotation Release")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_step_on_rotation_release(self):  # AI Generated
        try:
            # [Action] Release the fingers
            # [Verify] "Undo" is enabled
            # Cases: TC-023
            self._release_touch()
            type(self).pic_rotated = self._canvas()
            result_rotated = self._changed(type(self).pic_entry, type(self).pic_rotated)
            result_undo = self.edit.check_element_enabled(L.edit.cutout.undo)
            assert result_rotated, "Cutout is not rotated"
            assert result_undo, "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Undo Rotation")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_undo_rotation(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Cutout is back to its entry angle
            # Cases: TC-023
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_rotated, score=0.95)
            assert result, "Cutout is not back to its entry angle"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Flip Button")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_flip_button(self):  # AI Generated
        try:
            # [Action] Tap the cutout on the canvas
            # [Verify] Check the canvas controls → Flip button is displayed
            # Cases: TC-024
            self.edit.click(L.edit.cutout.canvas)
            time.sleep(1)
            # Fails on 20.19.0: PHA262026P0068, the Cutout room has no Flip button. With no button there is no id to
            # read, so the whole page source is searched; replace it with the button's locator once a build has one.
            source = self.driver.driver.page_source.lower()
            result = 'flip' in source or 'mirror' in source
            assert result, "Flip button is not displayed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Reenter for Mixed Steps")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_reenter_for_mixed_steps(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Apply Mixed Steps")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_apply_mixed_steps(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Action] Tap "Stroke"
            # [Action] Tap the first stroke style
            # [Action] Tap another stroke colour
            # [Action] Drag the thickness slider and release
            # [Action] Rotate the cutout with two fingers and release
            # [Verify] Cutout is rotated
            self._tap_white()
            type(self).pic_mix_white = self._canvas()
            self.edit.click(L.edit.cutout.stroke_tab)
            type(self).pic_mix_no_stroke = self._canvas()
            self.edit.click(L.edit.cutout.stroke_1)
            type(self).pic_mix_style = self._canvas()
            self.edit.click(L.edit.cutout.stroke_color_3)
            type(self).pic_mix_colour = self._canvas()
            type(self).mix_value_before = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            self._touch(self._thickness_path(20))
            type(self).pic_mix_thickness = self._canvas()
            type(self).mix_value_after = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            self._touch(*self._rotate_paths())
            type(self).pic_mix_rotation = self._canvas()
            result = self._changed(type(self).pic_mix_thickness, type(self).pic_mix_rotation)
            assert result, "Cutout is not rotated"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Undo Rotation")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_undo_rotation(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Rotation is reverted
            # Cases: TC-025
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_thickness, type(self).pic_mix_rotation, score=0.95)
            assert result, "Rotation is not reverted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Undo Thickness")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_undo_thickness(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Thickness is reverted
            # Cases: TC-025
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_colour, type(self).pic_mix_thickness, score=0.95)
            result_value = self.edit.check_text_match(L.edit.cutout.stroke_bar_value, type(self).mix_value_before)
            assert result, "Thickness is not reverted"
            assert result_value, "Thickness value is not the expected one"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Undo Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_undo_colour(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Stroke colour is reverted
            # Cases: TC-025
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_style, type(self).pic_mix_colour, score=0.95)
            assert result, "Stroke colour is not reverted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Undo Style")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_undo_style(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Stroke style is reverted
            # Cases: TC-025
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_no_stroke, type(self).pic_mix_style, score=0.95)
            result_colors = not self.edit.is_exist(L.edit.cutout.stroke_color_1)  # the swatches show only with a style
            assert result, "Stroke style is not reverted"
            assert result_colors, "Stroke colours are still listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Undo White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_undo_white(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] White background is reverted
            # Cases: TC-025
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_mix_white, score=0.95)
            assert result, "White background is not reverted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Buttons after Mixed Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_buttons_after_mixed_undo(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → Only "Redo" is enabled
            # Cases: TC-025
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, False, True), f"Not only Redo is enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Redo White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_redo_white(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] White background is back
            # Cases: TC-025
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_white, type(self).pic_entry, score=0.95)
            assert result, "White background is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Redo Style")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_redo_style(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Stroke style is back
            # Cases: TC-025
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_style, type(self).pic_mix_no_stroke, score=0.95)
            assert result, "Stroke style is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Redo Colour")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_redo_colour(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Stroke colour is back
            # Cases: TC-025
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_colour, type(self).pic_mix_style, score=0.95)
            assert result, "Stroke colour is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Redo Thickness")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_redo_thickness(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Thickness is back
            # Cases: TC-025
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_thickness, type(self).pic_mix_colour, score=0.95)
            result_value = self.edit.check_text_match(L.edit.cutout.stroke_bar_value, type(self).mix_value_after)
            assert result, "Thickness is not back"
            assert result_value, "Thickness value is not the expected one"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo and Redo")
    @allure.title("Mixed Redo Rotation")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_and_redo_mixed_redo_rotation(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Rotation is back
            # Cases: TC-025
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_mix_rotation, type(self).pic_mix_thickness, score=0.95)
            assert result, "Rotation is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Cutout Undo across tabs and Reset  ----------------- #

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_enter_launcher(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_enter_photo_picker(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Enter Edit Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_enter_edit_room(self):  # AI Generated
        try:
            # [Action] Select photo 1 of the test album
            # [Verify] Enter Edit room
            self.main.select_an_album(album_name)
            self.main.select_a_photo_of_album(1)
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
            type(self).pic_original = self._edit_room_photo()
            assert result, "Did not enter Edit room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Enter Cutout Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_enter_cutout_room(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens
            result = self._enter_room()
            type(self).pic_entry = self._canvas()
            assert result, "Cutout room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Template and Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_template_and_stroke(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap the first template
            # [Action] Tap "Stroke"
            # [Action] Tap the second stroke style
            # [Verify] Stroke shows around the cutout
            self.edit.click(L.edit.cutout.first_background_tab)
            time.sleep(1)
            self._tap_first_template()
            type(self).pic_template = self._canvas()
            self.edit.click(L.edit.cutout.stroke_tab)
            type(self).pic_template_no_stroke = self._canvas()
            self.edit.click(L.edit.cutout.stroke_2)
            type(self).pic_template_stroke = self._canvas()
            result = self._changed(type(self).pic_template_no_stroke, type(self).pic_template_stroke)
            assert result, "Stroke does not show around the cutout"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Select Background Tab")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_select_background_tab(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Verify] "Background" is selected
            self.edit.click(L.edit.cutout.background_tab)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Undo Stroke from Background")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_undo_stroke_from_background(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Stroke is reverted
            # Cases: TC-029
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_template_no_stroke, type(self).pic_template_stroke)
            result_colors = not self.edit.is_exist(L.edit.cutout.stroke_color_1)  # the swatches show only with a style
            assert result, "Stroke is not reverted"
            assert result_colors, "Stroke colours are still listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Panel Switches to Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_panel_switches_to_stroke(self):  # AI Generated
        try:
            # [Verify] Check "Stroke" tab → "Stroke" is selected
            # Cases: TC-029
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.stroke_tab)
            assert result, "\"Stroke\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Undo Template from Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_undo_template_from_stroke(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Template is reverted to the entry background
            # Cases: TC-030
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_template)
            assert result, "Template is not reverted to the entry background"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Panel Switches to Background")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_panel_switches_to_background(self):  # AI Generated
        try:
            # [Verify] Check "Background" tab → "Background" is selected
            # Cases: TC-030
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Buttons after Both Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_buttons_after_both_undo(self):  # AI Generated
        try:
            # [Verify] Check "Reset", "Undo" and "Redo" → Only "Redo" is enabled
            # Cases: TC-030
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_buttons == (False, False, True), f"Not only Redo is enabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Redo Template")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_redo_template(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Template is back
            # Cases: TC-031
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_template, type(self).pic_entry)
            assert result, "Template is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Panel Stays on Background")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_panel_stays_on_background(self):  # AI Generated
        try:
            # [Verify] Check "Background" tab → "Background" stays selected
            # Cases: TC-031
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" does not stay selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Redo Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_redo_stroke(self):  # AI Generated
        try:
            # [Action] Tap "Redo"
            # [Verify] Stroke is back
            # Cases: TC-031
            self.edit.click(L.edit.cutout.redo)
            result = self._is_back_to(self._canvas(), type(self).pic_template_stroke, type(self).pic_template_no_stroke)
            assert result, "Stroke is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Panel Switches on Redo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_panel_switches_on_redo(self):  # AI Generated
        try:
            # [Verify] Check "Stroke" tab → "Stroke" is selected
            # Cases: TC-031
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.stroke_tab)
            assert result, "\"Stroke\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Change Stroke Settings")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_change_stroke_settings(self):  # AI Generated
        try:
            # [Action] Tap another stroke colour
            # [Action] Drag the thickness slider and release
            # [Verify] Thickness value changes
            self.edit.click(L.edit.cutout.stroke_color_3)
            time.sleep(1)
            value_before = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            self._touch(self._thickness_path(10))
            time.sleep(1)
            value_after = self.edit.get_text(L.edit.cutout.stroke_bar_value)
            type(self).pic_before_reset = self._canvas()
            logger(f'value_before={value_before}, value_after={value_after}')
            result = value_after != value_before
            assert result, "Thickness value does not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Reset from Stroke Tab")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_reset_from_stroke_tab(self):  # AI Generated
        try:
            # [Action] Tap "Reset"
            # [Verify] "Background" is selected
            # Cases: TC-033
            self.edit.click(L.edit.cutout.reset)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Entry State after Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_entry_state_after_reset(self):  # AI Generated
        try:
            # [Verify] Check the canvas → Canvas is in the entry state
            # Cases: TC-033
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_before_reset)
            assert result, "Canvas is not in the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Select White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_select_white(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Verify] Background changes to white
            self._tap_white()
            type(self).pic_white = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_white)
            assert result, "Background does not change to white"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Reset Shows Cutout")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_reset_shows_cutout(self):  # AI Generated
        try:
            # [Action] Tap "Reset"
            # [Verify] Canvas shows the cutout, not the original photo
            # Cases: TC-034
            self.edit.click(L.edit.cutout.reset)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_white)
            assert result, "Canvas does not show the cutout of the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Reenter for Edit Cutout")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_reenter_for_edit_cutout(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Open Edit Cutout Page")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_open_edit_cutout_page(self):  # AI Generated
        try:
            # [Action] Tap the edit button on the canvas
            # [Verify] Edit cutout page opens
            self.edit.click(L.edit.cutout.cutout_pen)
            result = self.edit.is_exist(L.edit.cutout.pen_brush)
            assert result, "Edit cutout page does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Return from Edit Cutout Page")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_return_from_edit_cutout_page(self):  # AI Generated
        try:
            # [Action] Brush an extra area
            # [Action] Tap apply button
            # [Verify] Cutout room opens again
            self.edit.click(L.edit.cutout.pen_brush)
            time.sleep(1)
            if self.edit.check_element_selected(L.edit.cutout.pen_smart_brush):
                self.edit.click(L.edit.cutout.pen_smart_brush)  # off: the plain brush adds exactly what is drawn
                time.sleep(1)
            offset = -int(self.edit.el(L.edit.cutout.preview).rect['height'] * 0.3)  # beside the head, outside the person
            self.edit.draw_line_on_preview(L.edit.cutout.preview, 'horizontal', offset, 2)
            time.sleep(1)
            self.edit.click(L.edit.cutout.apply)
            result = self.edit.is_exist(L.edit.cutout.stroke_tab, timeout=15)
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Edited Cutout Shape")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_edited_cutout_shape(self):  # AI Generated
        try:
            # [Verify] Check the canvas → Cutout shows the edited shape
            # Cases: TC-035
            type(self).pic_edited = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_edited)
            assert result, "Cutout does not show the edited shape"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Reset Enabled after Edit")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_reset_enabled_after_edit(self):  # AI Generated
        try:
            # [Verify] Check "Reset" → "Reset" is enabled
            # Cases: TC-035
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.cutout.reset)
            assert result, "\"Reset\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Edit Is No Step")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_edit_is_no_step(self):  # AI Generated
        try:
            # [Verify] Check "Undo" and "Redo" → Both are disabled
            # Cases: TC-035
            # Fails on 20.19.0: PHA262026P0065, returning from the edit cutout page adds its own Undo step
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert not result_buttons[1], "\"Undo\" is enabled, the edit is recorded as a step of the room"
            assert not result_buttons[2], "\"Redo\" is enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Reset Cutout Shape")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_reset_cutout_shape(self):  # AI Generated
        try:
            # [Action] Tap "Stroke"
            # [Action] Tap "Reset"
            # [Verify] Cutout is back to its entry shape
            # Cases: TC-036
            self.edit.click(L.edit.cutout.stroke_tab)
            type(self).pic_edited_stroke_tab = self._canvas()
            self.edit.click(L.edit.cutout.reset)
            result = self._is_back_to(self._canvas(), type(self).pic_entry, type(self).pic_edited)
            assert result, "Cutout is not back to its entry shape"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Panel after Shape Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_panel_after_shape_reset(self):  # AI Generated
        try:
            # [Verify] Check "Background" tab → "Background" is selected
            # Cases: TC-036
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.cutout.background_tab)
            assert result, "\"Background\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Buttons after Shape Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_buttons_after_shape_reset(self):  # AI Generated
        try:
            # [Verify] Check "Reset" and "Undo" → "Reset" is disabled, "Undo" is enabled
            # Cases: TC-036
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert not result_buttons[0], "\"Reset\" is not disabled"
            assert result_buttons[1], "\"Undo\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout Undo across tabs and Reset")
    @allure.title("Undo Shape Reset")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_undo_across_tabs_and_reset_undo_shape_reset(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Edited cutout shape is back
            # Cases: TC-037
            self.edit.click(L.edit.cutout.undo)
            result = self._is_back_to(self._canvas(), type(self).pic_edited_stroke_tab, type(self).pic_entry)
            assert result, "Edited cutout shape is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Leaving the Cutout room  ----------------- #

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_enter_launcher(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_enter_photo_picker(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Enter Edit Room")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_enter_edit_room(self):  # AI Generated
        try:
            # [Action] Select photo 1 of the test album
            # [Verify] Enter Edit room
            self.main.select_an_album(album_name)
            self.main.select_a_photo_of_album(1)
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
            type(self).pic_original = self._edit_room_photo()
            assert result, "Did not enter Edit room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Enter Cutout Room")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_enter_cutout_room(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens
            result = self._enter_room()
            type(self).pic_entry = self._canvas()
            assert result, "Cutout room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Make Two Steps")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_make_two_steps(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Action] Tap "Trending"
            # [Action] Tap the first template
            # [Verify] Two steps are made
            self._tap_white()
            pic_white = self._canvas()
            self.edit.click(L.edit.cutout.first_background_tab)
            time.sleep(1)
            self._tap_first_template()
            pic_second = self._canvas()
            result_white = self._changed(type(self).pic_entry, pic_white)
            result_second = self._changed(pic_white, pic_second)
            assert result_white, "The first step does not change the canvas"
            assert result_second, "The second step does not change the canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Close Room")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_close_room(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Verify] Room closes and Edit room opens
            # Cases: TC-040
            self.edit.click(L.edit.cutout.close)
            result_room = self.edit.is_not_exist(L.edit.cutout.stroke_tab, timeout=20)
            result_edit = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab)
            assert result_room, "Cutout room does not close"
            assert result_edit, "Edit room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Edits Not Kept")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_edits_not_kept(self):  # AI Generated
        try:
            # [Verify] Check the photo in Edit room → Photo is as it was before the room
            # Cases: TC-040
            result = self._same(type(self).pic_original, self._edit_room_photo())
            assert result, "Photo is not as it was before the room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Fresh History after Close")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_fresh_history_after_close(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] "Reset", "Undo" and "Redo" are all disabled
            # Cases: TC-041
            result_room = self._enter_room()
            type(self).pic_entry = self._canvas()
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_room, "Cutout room does not open"
            assert result_buttons == (False, False, False), f"Reset, Undo and Redo are not all disabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Nothing to Undo after Close")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_nothing_to_undo_after_close(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Canvas stays in the entry state
            # Cases: TC-041
            self.edit.click(L.edit.cutout.undo)
            result = self._same(type(self).pic_entry, self._canvas())
            assert result, "Canvas does not stay in the entry state"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("White with Stroke")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_white_with_stroke(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Action] Tap "Stroke"
            # [Action] Tap the fourth stroke style
            # [Verify] Stroke shows around the cutout
            self._tap_white()
            self.edit.click(L.edit.cutout.stroke_tab)
            pic_no_stroke = self._canvas()
            self.edit.click(L.edit.cutout.stroke_4)
            result = self._changed(pic_no_stroke, self._canvas())
            assert result, "Stroke does not show around the cutout"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Apply Room")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_apply_room(self):  # AI Generated
        try:
            # [Action] Tap apply button
            # [Verify] Room closes and Edit room opens
            # Cases: TC-042
            self.edit.click(L.edit.cutout.apply)
            result_room = self.edit.is_not_exist(L.edit.cutout.stroke_tab, timeout=20)
            result_edit = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab)
            assert result_room, "Cutout room does not close"
            assert result_edit, "Edit room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Edits Flattened")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_edits_flattened(self):  # AI Generated
        try:
            # [Verify] Check the photo in Edit room → Photo shows the applied cutout
            # Cases: TC-042
            type(self).pic_applied = self._edit_room_photo()
            result = self._changed(type(self).pic_original, type(self).pic_applied)
            assert result, "Photo does not show the applied cutout"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Fresh History after Apply")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_fresh_history_after_apply(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] "Reset", "Undo" and "Redo" are all disabled
            # Cases: TC-043
            result_room = self._enter_room()
            type(self).pic_entry = self._canvas()
            result_buttons = self._buttons()  # (Reset, Undo, Redo)
            assert result_room, "Cutout room does not open"
            assert result_buttons == (False, False, False), f"Reset, Undo and Redo are not all disabled: {result_buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Nothing to Undo after Apply")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_nothing_to_undo_after_apply(self):  # AI Generated
        try:
            # [Action] Tap "Undo"
            # [Verify] Canvas does not change
            # Cases: TC-043
            self.edit.click(L.edit.cutout.undo)
            result = self._same(type(self).pic_entry, self._canvas())
            assert result, "Canvas changes"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Leaving the Cutout room")
    @allure.title("Flattened Photo Kept")
    @report.exception_screenshot
    def test_sce_06_01_02_leaving_the_cutout_room_flattened_photo_kept(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Verify] Edit room still shows the applied photo
            # Cases: TC-043
            self.edit.click(L.edit.cutout.close)
            result_edit = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
            result_photo = self._same(type(self).pic_applied, self._edit_room_photo())
            assert result_edit, "Edit room does not open"
            assert result_photo, "Edit room does not show the applied photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 4: Cutout template download  ----------------- #

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_enter_launcher(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_enter_photo_picker(self):  # AI Generated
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
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Enter Edit Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_enter_edit_room(self):  # AI Generated
        try:
            # [Action] Select photo 1 of the test album
            # [Verify] Enter Edit room
            self.main.select_an_album(album_name)
            self.main.select_a_photo_of_album(1)
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, timeout=15)
            type(self).pic_original = self._edit_room_photo()
            assert result, "Did not enter Edit room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Enter Cutout Room")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_enter_cutout_room(self):  # AI Generated
        try:
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens
            result = self._enter_room()
            type(self).pic_entry = self._canvas()
            assert result, "Cutout room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Undo Disabled while Downloading")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_undo_disabled_while_downloading(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap a template with the download arrow
            # [Verify] "Undo" stays disabled while it downloads
            # Cases: TC-014
            # TODO: locator not recorded (a template tile that still has the download arrow)
            result = None  # TODO: implement
            assert result, "\"Undo\" does not stay disabled while the template downloads"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Undo Enabled after Download")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_undo_enabled_after_download(self):  # AI Generated
        try:
            # [Action] Wait for the template to be applied
            # [Verify] "Undo" is enabled
            # Cases: TC-014
            result_undo = self.edit.wait_tile_enabled(L.edit.cutout.undo, timeout=60)
            result_template = self._changed(type(self).pic_entry, self._canvas())
            assert result_undo, "\"Undo\" is not enabled after the download"
            assert result_template, "Template is not applied to the canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Reenter for Undo in Download")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_reenter_for_undo_in_download(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Cutout"
            # [Verify] Cutout room opens again
            result = self._reenter_room()
            assert result, "Cutout room does not open again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Select White")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_select_white(self):  # AI Generated
        try:
            # [Action] Tap "White" in the "Solid" row
            # [Verify] Background changes to white
            self._tap_white()
            type(self).pic_white = self._canvas()
            result = self._changed(type(self).pic_entry, type(self).pic_white)
            assert result, "Background does not change to white"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("White Stays after Undo")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_white_stays_after_undo(self):  # AI Generated
        try:
            # [Action] Tap "Trending"
            # [Action] Tap a template with the download arrow
            # [Action] Tap "Undo" while it downloads
            # [Verify] White background stays
            # Cases: TC-044
            # Fails on 20.19.0: PHA262026P0063, Undo during the download takes back the white background instead
            # TODO: locator not recorded (a template tile that still has the download arrow)
            result = None  # TODO: implement
            assert result, "White background does not stay"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.feature("Cutout")
    @allure.story("Cutout template download")
    @allure.title("Download Cancelled")
    @report.exception_screenshot
    def test_sce_06_01_02_cutout_template_download_download_cancelled(self):  # AI Generated
        try:
            # [Verify] Check the canvas after the download → Template is not applied
            # Cases: TC-044
            # Fails on 20.19.0: PHA262026P0063, the template is still applied when its download ends
            # TODO: locator not recorded (a template tile that still has the download arrow; needs the tap of the method before)
            result = None  # TODO: implement
            assert result, "Template is applied"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
