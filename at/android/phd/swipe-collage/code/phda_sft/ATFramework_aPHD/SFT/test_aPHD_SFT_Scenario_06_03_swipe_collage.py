import sys
import inspect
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
import base64
import subprocess
import cv2
import numpy as np
from selenium.webdriver.common.actions.action_builder import ActionBuilder
from selenium.webdriver.common.actions.interaction import POINTER_TOUCH
from selenium.webdriver.common.actions.pointer_input import PointerInput

package_path = PACKAGE_FILE_PATH

from .conftest import REPORT_INSTANCE, PACKAGE_FILE_PATH, PACKAGE_NAME, TEST_MATERIAL_FOLDER, DRIVER_DESIRED_CAPS, tr_number

report = REPORT_INSTANCE

app_package = PACKAGE_NAME
test_material_folder = TEST_MATERIAL_FOLDER
album_name = test_material_folder


@allure.suite("SFT Scenario")
@allure.sub_suite("06_03")
class Test_SFT_Scenario_06_03:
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
        cls.pic_base = ""
        cls.pic_after = ""
        cls.pic_before_adjust = ""
        cls.pic_first_collage = ""
        cls.pic_second_collage = ""
        # every Adjust case after test_sce_06_03_01a_adjust_auto_light works inside
        # the Adjust panel, so entering it is the gate for that whole block
        cls.is_adjust_ready = False

        cls.driver.activate_app(cls.main.package_name)
        cls.driver.implicit_wait(5)
                
        yield

        # teardown
        logger('\n============<Teardown>============')
        cls.driver.stop_driver()

    # ---- helpers of the Swipe Collage blocks ----
    # Frames, photos and the Pages strip are drawn inside one TextureView (swipe_collage_canvas_view): they have no
    # elements of their own. They are pressed at the place the run pressed them, as a share of that element's size.
    TOP_CELL, MIDDLE_CELL, BOTTOM_CELL = (0.518, 0.240), (0.500, 0.401), (0.482, 0.561)  # "3 photos · 1 page"
    TOP_CELL_LOWER, TOP_CELL_RIGHT = (0.518, 0.299), (0.592, 0.240)
    P6_FRAME_A, P6_FRAME_B = (0.338, 0.223), (0.153, 0.300)  # two 1-photo frames, page 1 of "20 photos · 6 pages"
    P6_FRAME_A_MOVED, P6_FRAME_B_MOVED = (0.338, 0.160), (0.330, 0.384)
    P6_BACKGROUND = (0.704, 0.620)  # a spot of page 1 that no frame covers
    PAGE_CENTER = (0.500, 0.401)  # where Add Layer puts a new element
    EMPTY_LEFT, EMPTY_RIGHT = (0.140, 0.767), (0.880, 0.767)  # under the page
    PAGE_1, PAGE_2, PAGE_3, STRIP_ADD = (0.167, 0.384), (0.490, 0.384), (0.685, 0.384), (0.912, 0.384)  # 3 pages
    PAGE_2_MENU, ONLY_PAGE_MENU, PAGE_2_OF_10_MENU = (0.490, 0.514), (0.490, 0.697), (0.176, 0.434)
    ABOVE_STRIP = (0.500, 0.030)

    def _point(self, spot):
        rect = self.edit.el(L.edit.swipe_collage.canvas).rect
        return int(rect['x'] + rect['width'] * spot[0]), int(rect['y'] + rect['height'] * spot[1])

    def _tap_canvas(self, spot, settle=1):
        self.edit.w3c_tap(*self._point(spot))
        time.sleep(settle)

    def _drag(self, start, end):
        self.driver.driver.swipe(*self._point(start), *self._point(end), 1000)
        time.sleep(1)

    def _pan_back(self, start, end):
        """Undo the pan a drag from start to end made on the view: with nothing selected, so no element moves."""
        self._clear_focus()
        dx, dy = end[0] - start[0], end[1] - start[1]
        self._drag((0.5 + dx / 2, 0.767 + dy / 2), (0.5 - dx / 2, 0.767 - dy / 2))

    def _hold_over(self, start, end):
        """Long-press start, drag to end and keep the finger down; _release() lifts it."""
        (x1, y1), (x2, y2) = self._point(start), self._point(end)
        actions, pointer = self.edit._get_touch_action()
        pointer.move_to_location(x=x1, y=y1)
        pointer.pointer_down()
        pointer.pause(1.5)
        pointer.move_to_location(x=x2, y=y2)
        actions.perform()

    def _release(self, spot):
        self.edit.w3c_release(*self._point(spot))
        time.sleep(1)

    def _pinch(self, start, end):
        """Two fingers around the middle of the canvas, from start to end (share of its width from the middle)."""
        x, y = self._point((0.5, 0.4))
        width = self.edit.el(L.edit.swipe_collage.canvas).rect['width']
        finger = PointerInput(POINTER_TOUCH, 'finger1')
        builder = ActionBuilder(self.driver.driver, mouse=finger)
        for side, touch in ((-1, finger), (1, builder.add_pointer_input(POINTER_TOUCH, 'finger2'))):
            touch.create_pointer_move(duration=0, x=int(x + side * width * start), y=y)
            touch.create_pointer_down(button=0)
            touch.create_pointer_move(duration=600, x=int(x + side * width * end), y=y)
            touch.create_pointer_up(0)
        builder.perform()
        time.sleep(1)

    def _canvas_pic(self, bottom=0.84):
        """The canvas down to a share of its height (0.84: above the tool bar; 0.43: above an open sheet)."""
        time.sleep(3)  # let a toast go
        height = self.edit.el(L.edit.swipe_collage.canvas).rect['height']
        return self.driver.save_pic(L.edit.swipe_collage.canvas, offset={'height': int(height * bottom) - height})

    def _crop(self, pic, spot):
        """The part of a _canvas_pic() around a spot."""
        image = cv2.imread(pic)
        rect = self.edit.el(L.edit.swipe_collage.canvas).rect
        x, y, half = int(rect['width'] * spot[0]), int(rect['height'] * spot[1]), int(rect['width'] * 0.06)
        path = f"{pic[:-4]}_{int(spot[0] * 1000)}_{int(spot[1] * 1000)}.png"
        cv2.imwrite(path, image[max(y - half, 0):y + half, max(x - half, 0):x + half])
        return path

    def _export_pic(self):
        """Page 1 as Save & Share shows it (nothing is saved), then back to the Canvas: free of the view's pan."""
        self._clear_focus()
        self.edit.click(L.edit.swipe_collage.apply)
        if not self.edit.is_exist(L.edit.swipe_collage.save, 30):
            raise Exception('Save & Share page did not open')
        time.sleep(2)
        window = self.driver.driver.get_window_size()
        top, bottom = int(window['height'] * 0.12), self.edit.el(L.edit.swipe_collage.save).rect['y']
        pic = self.driver.save_pic(offset={'y': top, 'height': bottom - top - window['height']})
        self.edit.click(L.edit.swipe_collage.top_back)
        self.edit.is_not_exist(L.edit.swipe_collage.save, 10)
        return pic

    @staticmethod
    def _differs(pic_base, pic_after):
        return not CompareImage(pic_base, pic_after, 7).mix_compare('different', tr_number)

    @staticmethod
    def _same(pic_base, pic_after):
        return CompareImage(pic_base, pic_after, 7).mix_compare('same', tr_number, 0.99)

    def _rgb(self, spot):
        time.sleep(1)
        return self.edit.get_screen_pixel_rgb(*self._point(spot))

    @staticmethod
    def _near(rgb_1, rgb_2, tolerance=12):
        return all(abs(int(a) - int(b)) <= tolerance for a, b in zip(rgb_1, rgb_2, strict=True))

    def _page_ratio(self):
        """Width / height of the page on the canvas: what differs from the color around the page."""
        time.sleep(2)
        rect = self.edit.el(L.edit.swipe_collage.canvas).rect
        screen = base64.b64decode(self.driver.driver.get_screenshot_as_base64())
        image = cv2.imdecode(np.frombuffer(screen, np.uint8), cv2.IMREAD_COLOR).astype(int)
        image = image[rect['y']:rect['y'] + int(rect['height'] * 0.84), rect['x']:rect['x'] + rect['width']]
        page = np.abs(image - image[3, 3]).max(axis=2) > 12
        rows = page.mean(axis=1) > 0.6  # a frame that overhangs the page is narrower than that
        if not rows.any():
            raise Exception('No page found on the canvas')
        columns = page[rows].mean(axis=0) > 0.6
        return columns.sum() / rows.sum()

    def _set_subscriber(self, on):
        self.driver.start_app(self.main.package_name)
        self.main.go_to_main_page()
        self.main.click(L.main.main_ui.setting)
        self.main.click(L.main.settings.about_btn)
        for _ in range(5):
            self.main.click(L.main.settings.backdoor)
        if on:
            self.main.enable_subscriber()
        else:
            self.main.disable_subscriber()
        self.main.click(L.main.settings.ok)
        self.driver.start_app(self.main.package_name)  # the switch counts from the next launch
        self.main.go_to_main_page()
        self.main.click(L.main.main_ui.mine)

    def _force_stop(self):
        self.driver.driver.terminate_app(self.main.package_name, timeout=10000)

    def _enter_template_page(self):
        self.main.enter_collage_mode()
        self.edit.click(L.edit.swipe_collage.entry_banner)
        # a draft an earlier block left is offered here: [Cancel]
        self.edit.exist_click(L.edit.swipe_collage.dialog_left, 3)
        return self.edit.is_exist(L.edit.swipe_collage.title_swipe_collage, 10)

    def _find_template(self, template):
        for _ in range(4):
            if self.edit.is_exist(template, 5):
                return True
            self.driver.swipe_up()
        return False

    def _open_canvas(self, template):
        self._find_template(template)
        self.edit.click(template)
        self.edit.is_exist(L.edit.swipe_collage.use_template, 15)
        self.edit.click(L.edit.swipe_collage.use_template)
        result = self.edit.is_exist(L.edit.swipe_collage.add_layer, 20)
        time.sleep(3)
        return result

    def _open_picker(self, spot):
        """Tap an empty frame: one tap opens the picker when something is selected, else it takes two."""
        for _ in range(2):
            self._tap_canvas(spot)
            self.edit.exist_click(L.main.permission.allow_all, 1)
            if self.edit.is_exist(L.edit.swipe_collage.picker_next):
                return True
        return False

    def _album_names(self):
        """Every album of the picker's album list, which shows about one row at a time; closes the list again."""
        names = []
        self.edit.click(L.main.library.album_expand)
        time.sleep(1)
        for _ in range(15):
            new = [n for n in (e.text for e in (self.edit.els(L.edit.swipe_collage.album_names) or [])) if n not in names]
            if not new:
                break
            names += new
            self.driver.swipe_element(L.main.library.album_list, 'up', 0.05)
            time.sleep(1)
        self.edit.click(L.main.library.album_expand)
        time.sleep(1)
        return names

    def _select_album(self):
        """The AT material album. main.select_an_album() does not scroll, and this list shows about one row."""
        if self.edit.is_exist(L.edit.swipe_collage.picker_title_material, 1):
            return
        self.edit.click(L.main.library.album_expand)
        for _ in range(15):
            if self.edit.is_exist(L.edit.swipe_collage.album_material, 1):
                break
            self.driver.swipe_element(L.main.library.album_list, 'up', 0.05)
        if not self.edit.click(L.edit.swipe_collage.album_material):
            raise Exception(f'Album {album_name} is not in the picker')
        time.sleep(2)

    def _pick(self, *numbers):
        photos = (L.edit.swipe_collage.photo_1, L.edit.swipe_collage.photo_2, L.edit.swipe_collage.photo_3,
                  L.edit.swipe_collage.photo_4, L.edit.swipe_collage.photo_5)
        for n in numbers:
            self.edit.click(photos[n - 1])
            time.sleep(1)

    def _clear_focus(self):
        # Back with nothing selected asks to discard the canvas, so only press it while a focus tool bar shows
        if self.edit.is_exist(L.edit.swipe_collage.focus_tool_label, 2):
            self.edit.back()

    def _focus(self, spot, tool):
        for _ in range(3):  # taps go frame > photo > frame
            if self._show_tool(tool):
                return
            self._tap_canvas(spot)
        if not self._show_tool(tool):
            raise Exception(f'The tap at {spot} did not reach the focus with {tool}')

    def _focus_frame(self, spot):
        self._clear_focus()
        self._focus(spot, L.edit.swipe_collage.tool_opacity)

    def _focus_image(self, spot):
        self._clear_focus()
        self._focus(spot, L.edit.swipe_collage.tool_adjustments)

    def _show_tool(self, tool):
        """Scroll the focus tool bar until the tool is on it."""
        if not self.edit.is_exist(L.edit.swipe_collage.focus_tool_label, 2):
            return False
        for direction in ('left', 'left', 'right', 'right', 'right'):
            if self.edit.is_exist(tool, 1):
                return True
            self.driver.swipe_element(L.edit.swipe_collage.focus_tool_bar, direction, 0.45)
            time.sleep(1)
        return self.edit.is_exist(tool, 1)

    def _tool(self, tool):
        return self._show_tool(tool) and self.edit.click(tool)

    def _missing_tools(self, *names):
        return [n for n in names if not self._show_tool(self._tool_locator(n))]

    @staticmethod
    def _tool_locator(name):
        return xpath(f'//*[@resource-id="{app_package}:id/toolbar_item_label" and @text="{name}"]')

    def _labels_of_row(self, label):
        """Every label of a row that scrolls sideways, then the row is put back at its start."""
        names, width = [], self.driver.driver.get_window_size()['width']
        rect = self.edit.el(label).rect
        y = int(rect['y'] + rect['height'] / 2)
        for _ in range(4):
            names += [n for n in (e.text for e in (self.edit.els(label) or [])) if n not in names]
            self.driver.driver.swipe(int(width * 0.8), y, int(width * 0.2), y, 800)
            time.sleep(1)
        for _ in range(4):
            self.driver.driver.swipe(int(width * 0.2), y, int(width * 0.8), y, 800)
        time.sleep(1)
        return names

    def _ratio_names(self):
        return self._labels_of_row(L.edit.swipe_collage.ratio_labels)

    def _scenario_names(self):
        return self._labels_of_row(L.edit.swipe_collage.enhance_scenarios)

    def _tap_ratio(self, ratio):
        for direction in ('left', 'left', 'right', 'right', 'right'):
            if self.edit.is_exist(ratio, 1):
                break
            self.driver.swipe_element(L.edit.swipe_collage.ratio_bar, direction, 0.45)
            time.sleep(1)
        if not self.edit.click(ratio):
            raise Exception(f'{ratio} is not in the Ratio bar')

    def _swipe_preview(self):
        """One image to the left on Save & Share."""
        self.driver.swipe_left()
        time.sleep(1)

    def _saved_files(self):
        try:
            return self.edit.get_file_list(self.edit.phd_snapshot_path)
        except subprocess.CalledProcessError:  # nothing was ever saved: the folder is not there yet
            return []

    def _new_files(self, before):
        return [n for n in self._saved_files() if n not in before]

    def _wait_new_files(self, before, count, timeout=40):
        end = time.time() + timeout
        while len(self._new_files(before)) < count and time.time() < end:
            time.sleep(2)
        time.sleep(3)  # one more than expected would come now
        return self._new_files(before)

    # -----------------  Test Scenario 1: Swipe Collage from Collage  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Enter Collage Room")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_enter_collage_room(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Verify] Enter Collage room
            self.main.enter_collage_mode()
            result = self.edit.is_exist(L.edit.collage.template_list_1, 10)
            assert result, "Did not enter the Collage room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Banner Title")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_banner_title(self):  # AI Generated
        try:
            # [Verify] Check the banner title → Show "Try Swipe Collage!"
            # Cases: TC-001
            result = self.edit.check_text_match(L.edit.swipe_collage.entry_title, 'Try Swipe Collage!')
            assert result, "Banner title is not \"Try Swipe Collage!\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Banner Description")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_banner_description(self):  # AI Generated
        try:
            # [Verify] Check the banner description → Show "Create the perfect year-end recap post."
            # Cases: TC-001
            result = self.edit.is_exist(L.edit.swipe_collage.entry_description)
            assert result, "Banner description is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Banner Position")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_banner_position(self):  # AI Generated
        try:
            # [Verify] Check the banner position → Between the layout tabs and the first category
            # Cases: TC-001
            tabs = self.edit.el(L.edit.collage.template_list_1).rect
            banner = self.edit.el(L.edit.swipe_collage.entry_banner).rect
            category = self.edit.el(L.edit.collage.collage_title).rect
            result_below_tabs = banner['y'] >= tabs['y'] + tabs['height']
            result_above_category = banner['y'] + banner['height'] <= category['y']
            assert result_below_tabs, "Banner is not under the layout tabs"
            assert result_above_category, "Banner is not above the first category"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Template Page Title")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_template_page_title(self):  # AI Generated
        try:
            # [Action] Tap the Swipe Collage banner
            # [Verify] Title is "Swipe Collage"
            # Cases: TC-003
            self.edit.click(L.edit.swipe_collage.entry_banner)
            # a draft of an earlier run is offered here: [Cancel]
            self.edit.exist_click(L.edit.swipe_collage.dialog_left, 3)
            result = self.edit.is_exist(L.edit.swipe_collage.title_swipe_collage, 10)
            assert result, "Title is not Swipe Collage"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Category Tabs")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_category_tabs(self):  # AI Generated
        try:
            # [Verify] Check the category tabs → Show "Year-end Recap" and "Minimalist Aesthetic"
            # Cases: TC-003
            result_recap = self.edit.is_exist(L.edit.swipe_collage.tab_year_end_recap)
            result_minimalist = self.edit.is_exist(L.edit.swipe_collage.tab_minimalist)
            assert result_recap, "Year-end Recap tab is not shown"
            assert result_minimalist, "Minimalist Aesthetic tab is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Open Template Preview")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_open_template_preview(self):  # AI Generated
        try:
            # [Action] Tap the "3 photos · 1 page" template
            # [Verify] Enter Template Preview
            # Cases: TC-020
            self._find_template(L.edit.swipe_collage.template_3_photos)
            self.edit.click(L.edit.swipe_collage.template_3_photos)
            result = self.edit.is_exist(L.edit.swipe_collage.use_template, 15)
            assert result, "Did not enter the Template Preview"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Previewed Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_previewed_template(self):  # AI Generated
        try:
            # [Verify] Check the previewed template → Show "3 photos · 1 page"
            # Cases: TC-020
            # the Template Page behind also holds this text, so first make sure that page is gone
            result_preview = not self.edit.is_exist(L.edit.swipe_collage.title_swipe_collage, 1)
            result_info = self.edit.is_exist(L.edit.swipe_collage.info_3_photos)
            assert result_preview, "Template Page is still shown"
            assert result_info, "Preview is not of the tapped template"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Use Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_use_template(self):  # AI Generated
        try:
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            # Cases: TC-024
            self.edit.click(L.edit.swipe_collage.use_template)
            result = self.edit.is_exist(L.edit.swipe_collage.add_layer, 20) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Open Photo Picker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_open_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "+" in an empty frame
            # [Verify] Enter photo picker
            # Cases: TC-024, TC-040
            # (the 1st tap selects the frame, the 2nd opens the picker)
            result = self._open_picker(self.TOP_CELL)
            assert result, "Did not enter the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("No Photo Stock Tabs")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_no_photo_stock_tabs(self):  # AI Generated
        try:
            # [Verify] Check "Photo" and "Stock" tabs → Tabs are not shown
            # Cases: TC-040
            result_photo = not self.edit.is_exist(L.edit.swipe_collage.picker_tab_photo, 2)
            result_stock = not self.edit.is_exist(L.edit.swipe_collage.picker_tab_stock, 2)
            assert result_photo, "Photo tab is shown"
            assert result_stock, "Stock tab is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Tray Text")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_tray_text(self):  # AI Generated
        try:
            # [Verify] Check the tray → Show "Select 1 to 3 photos to continue."
            # Cases: TC-040
            result = self.edit.is_exist(find_string('Select 1 to 3 photos to continue.'))
            assert result, "Tray text is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Tray Count")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_tray_count(self):  # AI Generated
        try:
            # [Verify] Check the tray count → Show "(0/3)"
            # Cases: TC-040
            result = self.edit.is_exist(find_string('(0/3)'))
            assert result, "Tray count is not (0/3)"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Albums Recents Favorites")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_albums_recents_favorites(self):  # AI Generated
        try:
            # [Verify] Check the albums → Show "Recents" and "Favorites"
            # Cases: TC-040
            # Fails on 20.19.5 (90201950): the albums are "All", "PhotoDirector", "Sample Photos", ... (PHA262026P0071)
            names = self._album_names()
            assert 'Recents' in names, f"Recents album is not listed: {names}"
            assert 'Favorites' in names, f"Favorites album is not listed: {names}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Albums Sample Instagram")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_albums_sample_instagram(self):  # AI Generated
        try:
            # [Verify] Check the other albums → Show "Sample Photos" and "Instagram"
            # Cases: TC-040
            # Fails on 20.19.5 (90201950): no "Instagram" album (PHA262026P0071)
            names = self._album_names()
            assert 'Sample Photos' in names, f"Sample Photos album is not listed: {names}"
            assert 'Instagram' in names, f"Instagram album is not listed: {names}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Select Photos")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_select_photos(self):  # AI Generated
        try:
            # [Action] Select 3 photos
            # [Verify] Tray count is "(3/3)"
            self._select_album()
            self._pick(1, 2, 3)
            result = self.edit.is_exist(find_string('(3/3)'))
            assert result, "Tray count is not (3/3)"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Select Over Limit")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_select_over_limit(self):  # AI Generated
        try:
            # [Action] Tap a 4th photo
            # [Verify] Tray count stays "(3/3)"
            # Cases: TC-042
            self._pick(4)
            result_count = self.edit.is_exist(find_string('(3/3)'))
            result_thumbnails = len(self.edit.els(L.edit.swipe_collage.tray_remove) or []) == 3
            assert result_count, "Tray count does not stay at (3/3)"
            assert result_thumbnails, "Tray does not hold 3 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Remove Tray Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_remove_tray_photo(self):  # AI Generated
        try:
            # [Action] Tap "x" of the 3rd photo in the tray
            # [Verify] Tray count is "(2/3)"
            # Cases: TC-043
            self.edit.click(L.edit.swipe_collage.tray_remove_third)
            result = self.edit.is_exist(find_string('(2/3)'))
            assert result, "Tray count is not (2/3)"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("Apply Photos")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_apply_photos(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Return to Canvas
            # Cases: TC-043
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_not_exist(L.edit.swipe_collage.picker_next, 15) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage from Collage")
    @allure.title("One Empty Frame Left")
    @report.exception_screenshot
    def test_06_03_swipe_collage_from_collage_one_empty_frame_left(self):  # AI Generated
        try:
            # [Action] Tap "+" in the last empty frame
            # [Verify] Tray count is "(0/1)"
            # Cases: TC-043
            # the picker's limit is the number of empty frames: (0/1) = 2 of the 3 frames were filled
            self._clear_focus()
            self._open_picker(self.BOTTOM_CELL)
            result = self.edit.is_exist(find_string('(0/1)'))
            assert result, "Not exactly one frame is left empty"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Swipe Collage Canvas view  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "20 photos · 6 pages" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_20_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Back Button")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_back_button(self):  # AI Generated
        try:
            # [Verify] Check the top left → Show "<" button
            # Cases: TC-026
            result = self.edit.is_exist(L.edit.swipe_collage.top_back)
            assert result, "\"<\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("No Other Top Controls")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_no_other_top_controls(self):  # AI Generated
        try:
            # [Verify] Check the rest of the top bar → No other control is shown
            # Cases: TC-026
            # every clickable element that lies wholly above the canvas
            top = self.edit.el(L.edit.swipe_collage.canvas).rect['y']
            controls = [e.get_attribute('resource-id') for e in self.driver.driver.find_elements('xpath', '//*[@clickable="true"]')
                        if e.rect['height'] > 0 and e.rect['y'] + e.rect['height'] <= top]
            others = [c for c in controls if not str(c).endswith('/top_back_btn')]
            assert not others, f"Other top bar controls are shown: {others}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Tool Bar Left")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_tool_bar_left(self):  # AI Generated
        try:
            # [Verify] Check the left of the tool bar → Show "Background" and "Layers"
            # Cases: TC-026
            names = [e.text for e in (self.edit.els(L.edit.swipe_collage.main_tool_label) or [])]
            missing = [n for n in ('Background', 'Layers') if n not in names]
            assert not missing, f"Missing in the tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Tool Bar Right")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_tool_bar_right(self):  # AI Generated
        try:
            # [Verify] Check the right of the tool bar → Show "Ratio" and "Pages"
            # Cases: TC-026
            names = [e.text for e in (self.edit.els(L.edit.swipe_collage.main_tool_label) or [])]
            missing = [n for n in ('Ratio', 'Pages') if n not in names]
            assert not missing, f"Missing in the tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Add Layer Button")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_add_layer_button(self):  # AI Generated
        try:
            # [Verify] Check the "+" button → "+" is in the middle of the tool bar
            # Cases: TC-026
            add = self.edit.el(L.edit.swipe_collage.add_layer).rect
            layers, ratio = self.edit.el(L.edit.swipe_collage.tool_layers).rect, self.edit.el(L.edit.swipe_collage.tool_ratio).rect
            result = layers['x'] < add['x'] < ratio['x']
            assert result, "+ is not between Layers and Ratio"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Bottom Row")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_bottom_row(self):  # AI Generated
        try:
            # [Verify] Check the bottom row → Show "x", undo, redo and "v" in this order
            # Cases: TC-026
            xs = [self.edit.el(loc).rect['x'] for loc in (L.edit.swipe_collage.close, L.edit.swipe_collage.undo, L.edit.swipe_collage.redo, L.edit.swipe_collage.apply)]
            result_order = xs == sorted(xs)
            result_below = self.edit.el(L.edit.swipe_collage.close).rect['y'] > self.edit.el(L.edit.swipe_collage.tool_layers).rect['y']
            assert result_order, "x, undo, redo, v are not in this order"
            assert result_below, "The row is not under the tool bar"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Zoom In")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_zoom_in(self):  # AI Generated
        try:
            # [Action] Pinch out on the canvas
            # [Verify] View zooms in
            # Cases: TC-027
            type(self).pic_base = self._canvas_pic()
            self._pinch(0.15, 0.45)
            type(self).pic_after = self._canvas_pic()
            result = self._differs(type(self).pic_base, type(self).pic_after)
            assert result, "View did not zoom in"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Zoom Out")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_zoom_out(self):  # AI Generated
        try:
            # [Action] Pinch in on the canvas
            # [Verify] View zooms out
            # Cases: TC-027
            self._pinch(0.45, 0.1)
            self._pinch(0.45, 0.1)
            pic_out = self._canvas_pic()
            result = self._differs(type(self).pic_after, pic_out) and self._differs(type(self).pic_base, pic_out)
            type(self).pic_base = pic_out
            assert result, "View did not zoom out"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Scroll Left")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_scroll_left(self):  # AI Generated
        try:
            # [Action] Swipe left on the canvas
            # [Verify] View scrolls to the next pages
            # Cases: TC-027
            self._drag(self.EMPTY_RIGHT, self.EMPTY_LEFT)
            type(self).pic_after = self._canvas_pic()
            result = self._differs(type(self).pic_base, type(self).pic_after)
            assert result, "View did not scroll left"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas view")
    @allure.title("Scroll Right")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_view_scroll_right(self):  # AI Generated
        try:
            # [Action] Swipe right on the canvas
            # [Verify] View scrolls back
            # Cases: TC-027
            self._drag(self.EMPTY_LEFT, self.EMPTY_RIGHT)
            result = self._differs(type(self).pic_after, self._canvas_pic())
            assert result, "View did not scroll back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Swipe Collage Canvas editing  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "3 photos · 1 page" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_3_photos)
            type(self).pic_untouched = self._canvas_pic()
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Open Photo Picker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_open_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "+" in an empty frame
            # [Verify] Enter photo picker
            result = self._open_picker(self.TOP_CELL)
            assert result, "Did not enter the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Fill Frames")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_fill_frames(self):  # AI Generated
        try:
            # [Action] Select 3 photos
            # [Action] Tap "Next"
            # [Verify] Image tool bar shows
            self._select_album()
            self._pick(1, 2, 3)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 15)
            assert result, "Image tool bar does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Image Tools Start")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_image_tools_start(self):  # AI Generated
        try:
            # [Verify] Check the image tool bar → Show "Replace", "Horizontal Flip" and "Vertical Flip"
            # Cases: TC-056
            missing = self._missing_tools('Replace', 'Horizontal Flip', 'Vertical Flip')
            assert not missing, f"Not in the image tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Image Tools Middle")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_image_tools_middle(self):  # AI Generated
        try:
            # [Verify] Check the next image tools → Show "Adjustments", "Filter" and "Removal"
            # Cases: TC-056
            missing = self._missing_tools('Adjustments', 'Filter', 'Removal')
            assert not missing, f"Not in the image tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Image Tools End")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_image_tools_end(self):  # AI Generated
        try:
            # [Action] Scroll the image tool bar to its end
            # [Verify] Show "AI Enhance", "Lock" and "Delete"
            # Cases: TC-056
            missing = self._missing_tools('AI Enhance', 'Lock', 'Delete')
            assert not missing, f"Not in the image tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Move Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_move_photo(self):  # AI Generated
        try:
            # [Action] Drag the photo inside its frame
            # [Verify] Photo moves inside its frame
            # Cases: TC-030
            self._clear_focus()
            type(self).pic_base = self._canvas_pic()
            self._focus_image(self.TOP_CELL)
            self._drag(self.TOP_CELL, self.TOP_CELL_LOWER)
            self._clear_focus()
            type(self).pic_after = self._canvas_pic()
            result = self._differs(type(self).pic_base, type(self).pic_after)
            assert result, "Photo did not move"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Moved Photo Stays")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_moved_photo_stays(self):  # AI Generated
        try:
            # [Verify] Check the photo after leaving the focus → Photo stays where it was left
            # Cases: TC-030
            result = self._same(type(self).pic_after, self._canvas_pic())
            assert result, "Photo did not stay where it was left"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Select Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_select_frame(self):  # AI Generated
        try:
            # [Action] Tap a filled frame
            # [Verify] Show "Frame Selected"
            # Cases: TC-048
            # the message reads "Frame Selected" (spec: "Frame selected")
            self._tap_canvas(self.MIDDLE_CELL, settle=0)
            result = self.edit.is_exist(L.edit.swipe_collage.toast_frame_selected)
            assert result, "Frame Selected is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Floating Icons")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_floating_icons(self):  # AI Generated
        try:
            # [Verify] Check the floating icons → 3 icons show, "Lock" is the last
            # Cases: TC-048
            result_count = len(self.edit.els(L.edit.swipe_collage.floating_icons) or []) == 3
            result_lock = self.edit.el(L.edit.swipe_collage.floating_third).get_attribute('content-desc') == 'Lock'
            assert result_count, "Not 3 floating icons"
            assert result_lock, "The last floating icon is not Lock"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Frame Tools Start")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_frame_tools_start(self):  # AI Generated
        try:
            # [Verify] Check the frame tool bar → Show "Duplicate", "Opacity" and "Shadow"
            # Cases: TC-048
            missing = self._missing_tools('Duplicate', 'Opacity', 'Shadow')
            assert not missing, f"Not in the frame tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Frame Flip Tools")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_frame_flip_tools(self):  # AI Generated
        try:
            # [Verify] Check the flip tools → Show "Horizontal Flip" and "Vertical Flip"
            # Cases: TC-048
            missing = self._missing_tools('Horizontal Flip', 'Vertical Flip')
            assert not missing, f"Not in the frame tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Frame Tools End")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_frame_tools_end(self):  # AI Generated
        try:
            # [Action] Scroll the frame tool bar to its end
            # [Verify] Show "Lock" and "Delete"
            # Cases: TC-048
            missing = self._missing_tools('Lock', 'Delete')
            assert not missing, f"Not in the frame tool bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Switch to Image Focus")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_switch_to_image_focus(self):  # AI Generated
        try:
            # [Action] Tap the frame again
            # [Verify] Show "Image Selected"
            # Cases: TC-049
            self._focus_frame(self.MIDDLE_CELL)
            self._tap_canvas(self.MIDDLE_CELL, settle=0)
            result_toast = self.edit.is_exist(L.edit.swipe_collage.toast_image_selected)
            result_tools = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments)
            assert result_toast, "Image Selected is not shown"
            assert result_tools, "Image tool bar does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Return to Frame Focus")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_return_to_frame_focus(self):  # AI Generated
        try:
            # [Action] Tap the frame once more
            # [Verify] Frame tool bar shows again
            # Cases: TC-049
            self._tap_canvas(self.MIDDLE_CELL)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_opacity) and not self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 1)
            assert result, "Did not return to frame focus"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Replace Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_replace_photo(self):  # AI Generated
        try:
            # [Action] Tap the photo to focus it
            # [Action] Tap "Replace"
            # [Verify] Enter photo picker
            # Cases: TC-057
            self._clear_focus()
            type(self).pic_base = self._canvas_pic()
            self._focus_image(self.MIDDLE_CELL)
            self._tool(L.edit.swipe_collage.tool_replace)
            result = self.edit.is_exist(L.edit.swipe_collage.picker_next, 10)
            assert result, "Did not enter the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Replaced Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_replaced_photo(self):  # AI Generated
        try:
            # [Action] Select another photo
            # [Action] Tap "Next"
            # [Verify] Chosen photo replaces the image in the frame
            # Cases: TC-057
            self._select_album()
            self._pick(5)
            self.edit.click(L.edit.swipe_collage.picker_next)
            self.edit.is_not_exist(L.edit.swipe_collage.picker_next, 15)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result_replaced = self._differs(self._crop(type(self).pic_base, self.MIDDLE_CELL), self._crop(pic_after, self.MIDDLE_CELL))
            result_others = self._same(self._crop(type(self).pic_base, self.TOP_CELL), self._crop(pic_after, self.TOP_CELL))
            type(self).pic_base = pic_after
            assert result_replaced, "The image in the frame was not replaced"
            assert result_others, "Another frame's photo changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Delete Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_delete_photo(self):  # AI Generated
        try:
            # [Action] Tap the photo to focus it
            # [Action] Tap "Delete"
            # [Verify] Photo is removed
            # Cases: TC-060
            self._focus_image(self.MIDDLE_CELL)
            self._tool(L.edit.swipe_collage.tool_delete)
            time.sleep(1)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result = self._differs(self._crop(type(self).pic_base, self.MIDDLE_CELL), self._crop(pic_after, self.MIDDLE_CELL))
            assert result, "Photo was not removed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Emptied Frame Stays")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_emptied_frame_stays(self):  # AI Generated
        try:
            # [Action] Tap "+" in the emptied frame
            # [Verify] Tray count is "(0/1)"
            # Cases: TC-060
            self._open_picker(self.MIDDLE_CELL)
            result = self.edit.is_exist(find_string('(0/1)'))
            assert result, "The emptied frame does not take a photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Refill Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_refill_frame(self):  # AI Generated
        try:
            # [Action] Select a photo
            # [Action] Tap "Next"
            # [Verify] Frame is filled again
            self._select_album()
            self._pick(2)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_not_exist(L.edit.swipe_collage.picker_next, 15) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            self._clear_focus()
            type(self).pic_base = self._canvas_pic()
            assert result, "Frame was not filled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Floating Delete")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_floating_delete(self):  # AI Generated
        try:
            # [Action] Tap the frame to focus it
            # [Action] Tap the floating "Delete" icon
            # [Verify] Whole frame is removed
            # Cases: TC-051
            self._focus_frame(self.MIDDLE_CELL)
            self.edit.click(L.edit.swipe_collage.floating_first)
            result_focus = self.edit.is_not_exist(L.edit.swipe_collage.floating_icons, 5)
            pic_after = self._canvas_pic()
            # the film strip holds the 3 photos: all three places change
            result_gone = all(self._differs(self._crop(type(self).pic_base, c), self._crop(pic_after, c))
                              for c in (self.TOP_CELL, self.MIDDLE_CELL, self.BOTTOM_CELL))
            assert result_focus, "Something is still selected"
            assert result_gone, "The whole frame was not removed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Undo Delete")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_undo_delete(self):  # AI Generated
        try:
            # [Action] Tap undo
            # [Verify] Frame is back
            self.edit.click(L.edit.swipe_collage.undo)
            self._clear_focus()
            result = self._same(type(self).pic_base, self._canvas_pic())
            assert result, "Frame is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Switch to Single Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_switch_to_single_frame(self):  # AI Generated
        try:
            # [Action] Tap the 3-photo frame to focus it
            # [Action] Tap "Replace"
            # [Action] Tap the first 1-photo frame style
            # [Verify] Frame sheet closes with the style applied
            # Cases: TC-075
            self._focus_frame(self.MIDDLE_CELL)
            self._tool(L.edit.swipe_collage.tool_replace)
            self.edit.is_exist(L.edit.swipe_collage.frame_thumbnail_first, 20)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.frame_thumbnail_first)
            # the style downloads first, then the sheet closes by itself
            result = self.edit.is_not_exist(L.edit.swipe_collage.frame_list, 40)
            assert result, "Frame sheet did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Single Frame Applied")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_single_frame_applied(self):  # AI Generated
        try:
            # [Verify] Check the frame → The 3-photo frame is replaced
            # Cases: TC-075
            self._clear_focus()
            result = self._differs(type(self).pic_base, self._canvas_pic())
            assert result, "The frame did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Undo Frame Style")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_undo_frame_style(self):  # AI Generated
        try:
            # [Action] Tap undo
            # [Verify] 3-photo frame is back
            self.edit.click(L.edit.swipe_collage.undo)
            self._clear_focus()
            result = self._same(type(self).pic_base, self._canvas_pic())
            type(self).history = [type(self).pic_base]
            assert result, "The 3-photo frame is not back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Edit One Move")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_edit_one_move(self):  # AI Generated
        try:
            # [Action] Move a photo in its frame
            # [Verify] Photo moves
            # Cases: TC-031
            self._focus_image(self.TOP_CELL)
            self._drag(self.TOP_CELL, self.TOP_CELL_RIGHT)
            self._clear_focus()
            type(self).history.append(self._canvas_pic())
            result = self._differs(type(self).history[-2], type(self).history[-1])
            assert result, "Photo did not move"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Edit Two Flip")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_edit_two_flip(self):  # AI Generated
        try:
            # [Action] Tap a frame
            # [Action] Tap "Horizontal Flip"
            # [Verify] Frame is flipped
            # Cases: TC-031
            self._focus_frame(self.TOP_CELL)
            self._tool(L.edit.swipe_collage.tool_horizontal_flip)
            self._clear_focus()
            type(self).history.append(self._canvas_pic())
            result = self._differs(type(self).history[-2], type(self).history[-1])
            assert result, "Frame was not flipped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Edit Three Background")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_edit_three_background(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Action] Tap a color swatch
            # [Action] Tap the collapse button
            # [Verify] Background changes
            # Cases: TC-031
            self.edit.click(L.edit.swipe_collage.tool_background)
            self.edit.click(L.edit.swipe_collage.swatch_24)
            time.sleep(1)
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            self._clear_focus()
            type(self).history.append(self._canvas_pic())
            result = self._differs(type(self).history[-2], type(self).history[-1])
            assert result, "Background did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Edit Four Sticker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_edit_four_sticker(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Sticker"
            # [Action] Tap a sticker
            # [Action] Tap "v"
            # [Verify] Sticker is added
            # Cases: TC-031
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_sticker)
            self.edit.is_exist(L.edit.swipe_collage.sticker_first, 20)
            self.edit.click(L.edit.swipe_collage.sticker_first)
            time.sleep(5)
            self.edit.click(L.edit.swipe_collage.sheet_apply)
            self._clear_focus()
            type(self).history.append(self._canvas_pic())
            result = self._differs(type(self).history[-2], type(self).history[-1])
            assert result, "Sticker was not added"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Undo in Reverse Order")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_undo_in_reverse_order(self):  # AI Generated
        try:
            # [Action] Tap undo 4 times
            # [Verify] Each tap undoes the last edit
            # Cases: TC-031
            results = []
            for i in (3, 2, 1, 0):
                self.edit.click(L.edit.swipe_collage.undo)
                results.append(self._same(type(self).history[i], self._canvas_pic()))
            assert all(results), f"Undo (sticker, background, flip, move): {results}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Redo in Order")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_redo_in_order(self):  # AI Generated
        try:
            # [Action] Tap redo 4 times
            # [Verify] Each tap redoes the edit
            # Cases: TC-031
            results = []
            for i in (1, 2, 3, 4):
                self.edit.click(L.edit.swipe_collage.redo)
                results.append(self._same(type(self).history[i], self._canvas_pic()))
            assert all(results), f"Redo (move, flip, background, sticker): {results}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Back Shows Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_back_shows_dialog(self):  # AI Generated
        try:
            # [Action] Press system Back
            # [Verify] "Discard changes?" dialog pops up
            # Cases: TC-158
            self._clear_focus()
            self.edit.back()
            result = self.edit.is_exist(L.edit.swipe_collage.dialog_discard_title)
            assert result, "Discard changes? dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Keep")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_keep(self):  # AI Generated
        try:
            # [Action] Tap "Keep"
            # [Verify] Dialog closes
            # Cases: TC-033
            self.edit.click(L.edit.swipe_collage.dialog_left)
            result = self.edit.is_not_exist(L.edit.swipe_collage.dialog_discard_title, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Dialog did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Edits Kept")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_edits_kept(self):  # AI Generated
        try:
            # [Verify] Check the Canvas → Every edit is kept
            # Cases: TC-033
            result = self._same(type(self).history[-1], self._canvas_pic())
            assert result, "Edits are not kept"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Close Shows Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_close_shows_dialog(self):  # AI Generated
        try:
            # [Action] Tap "x"
            # [Verify] "Discard changes?" dialog pops up
            # Cases: TC-032
            self.edit.click(L.edit.swipe_collage.close)
            result = self.edit.is_exist(L.edit.swipe_collage.dialog_discard_title)
            assert result, "Discard changes? dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Dialog Buttons")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_dialog_buttons(self):  # AI Generated
        try:
            # [Verify] Check the dialog buttons → Show "Keep" and "Discard"
            # Cases: TC-032
            result_keep = self.edit.check_text_match(L.edit.swipe_collage.dialog_left, 'Keep')
            result_discard = self.edit.check_text_match(L.edit.swipe_collage.dialog_right, 'Discard')
            assert result_keep, "Keep is not shown"
            assert result_discard, "Discard is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Discard")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_discard(self):  # AI Generated
        try:
            # [Action] Tap "Discard"
            # [Verify] Return to Template Preview
            # Cases: TC-034
            self.edit.click(L.edit.swipe_collage.dialog_right)
            result = self.edit.is_exist(L.edit.swipe_collage.use_template, 10)
            assert result, "Did not return to the Template Preview"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage Canvas editing")
    @allure.title("Untouched Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_canvas_editing_untouched_template(self):  # AI Generated
        try:
            # [Action] Tap "Use Template"
            # [Verify] Canvas shows the untouched template
            # Cases: TC-034
            self.edit.click(L.edit.swipe_collage.use_template)
            self.edit.is_exist(L.edit.swipe_collage.add_layer, 20)
            result_canvas = self._same(type(self).pic_untouched, self._canvas_pic())
            result_undo = not self.edit.check_element_enabled(L.edit.swipe_collage.undo)
            assert result_canvas, "Canvas is not the untouched template"
            assert result_undo, "Undo is enabled on the untouched template"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 4: Swipe Collage frames and locks as a subscriber  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Set Subscriber")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_set_subscriber(self):  # AI Generated
        try:
            # [Action] Turn on "Set to subscriber" in the debug settings
            # [Verify] Mine shows "Hello VIP!"
            # debug switch of Settings > About, as the AI Enhance scenario (05_01_03) does it
            self._set_subscriber(True)
            result = self.main.is_exist(find_string('Hello VIP'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, "Mine does not show Hello VIP"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "20 photos · 6 pages" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_20_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Fill Frames")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_fill_frames(self):  # AI Generated
        try:
            # [Action] Tap "+" in a frame
            # [Action] Select 5 photos
            # [Action] Tap "Next"
            # [Verify] Image tool bar shows
            self._open_picker(self.P6_FRAME_A)
            self._select_album()
            self._pick(1, 2, 3, 4, 5)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 15)
            assert result, "Image tool bar does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("No PRO Tag")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_no_pro_tag(self):  # AI Generated
        try:
            # [Verify] Check "Removal" and "AI Enhance" → No "PRO" tag is shown
            # Cases: TC-056
            self._missing_tools('AI Enhance')  # scrolls the bar so that both items are on screen
            result_items = self.edit.is_exist(L.edit.swipe_collage.tool_removal) and self.edit.is_exist(L.edit.swipe_collage.tool_ai_enhance)
            result_tag = not self.edit.is_exist(L.edit.swipe_collage.tool_pro_tag, 1)
            assert result_items, "Removal and AI Enhance are not both on screen"
            assert result_tag, "PRO tag is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Swap Hint")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_swap_hint(self):  # AI Generated
        try:
            # [Action] Long-press a photo and drag it over another frame
            # [Verify] Show "Long press & drag to swap"
            # Cases: TC-069
            # Fails on 20.19.5 (90201950): no hint while dragging (PHA262026P0082)
            self._clear_focus()
            type(self).pic_base = self._canvas_pic()
            self._hold_over(self.P6_FRAME_A, self.P6_FRAME_B)  # the finger stays down until the next case
            result = self.edit.is_exist(find_string('Long press & drag to swap'), 2)
            assert result, "Long press & drag to swap is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Swap Photos")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_swap_photos(self):  # AI Generated
        try:
            # [Action] Release the photo
            # [Verify] The two photos swap frames
            # Cases: TC-069
            self._release(self.P6_FRAME_B)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result_a = self._differs(self._crop(type(self).pic_base, self.P6_FRAME_A), self._crop(pic_after, self.P6_FRAME_A))
            result_b = self._differs(self._crop(type(self).pic_base, self.P6_FRAME_B), self._crop(pic_after, self.P6_FRAME_B))
            assert result_a, "The first frame's photo did not change"
            assert result_b, "The second frame's photo did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Open Frame Sheet")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_open_frame_sheet(self):  # AI Generated
        try:
            # [Action] Tap a 1-photo frame
            # [Action] Tap "Replace"
            # [Verify] Frame sheet opens
            # Cases: TC-073
            self._focus_frame(self.P6_FRAME_B)
            self._tool(L.edit.swipe_collage.tool_replace)
            result = self.edit.is_exist(L.edit.swipe_collage.frame_thumbnail_first, 20)
            assert result, "Frame sheet did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Square Thumbnails")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_square_thumbnails(self):  # AI Generated
        try:
            # [Verify] Check the thumbnails → Thumbnails are square
            # Cases: TC-073
            rects = [e.rect for e in self.edit.els(L.edit.swipe_collage.frame_thumbnails)]
            # the last row may be cut by the sheet, so only the first row counts
            first_row = [r for r in rects if r['y'] == rects[0]['y']]
            result = all(abs(r['width'] - r['height']) <= 2 for r in first_row)
            assert result, "Thumbnails are not square"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Photo Count Labels")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_photo_count_labels(self):  # AI Generated
        try:
            # [Verify] Check the labels of the thumbnails → Show "1 photo" and "3 photos"
            # Cases: TC-073
            # Fails on 20.19.5 (90201950): no photo count on the thumbnails (PHA262026P0083)
            result_one = self.edit.is_exist(L.edit.swipe_collage.frame_label_1_photo)
            result_three = self.edit.is_exist(L.edit.swipe_collage.frame_label_3_photos)
            assert result_one, "1 photo label is not shown"
            assert result_three, "3 photos label is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Switch to Triple Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_switch_to_triple_frame(self):  # AI Generated
        try:
            # [Action] Tap a "3 photos" frame
            # [Verify] Frame becomes the 3-photo frame
            # Cases: TC-074
            # TODO: locator not recorded (the 3-photo thumbnail: the run found it by eye after two scrolls; it has no text or
            # description while PHA262026P0083 is open)
            result = None  # TODO: implement
            assert result, "Frame did not become the 3-photo frame"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Close Frame Sheet")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_close_frame_sheet(self):  # AI Generated
        try:
            # [Action] Close the Frame sheet
            # [Verify] Return to Canvas
            if self.edit.is_exist(L.edit.swipe_collage.frame_list, 2):
                self.edit.back()
            result = self.edit.is_not_exist(L.edit.swipe_collage.frame_list, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Lock Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_lock_frame(self):  # AI Generated
        try:
            # [Action] Tap the floating "Lock" icon
            # [Verify] Show "Frame locked"
            # Cases: TC-079
            # Fails on 20.19.5 (90201950): no "Frame locked" label (F-18 of the run, no eBug named)
            self._clear_focus()
            type(self).pic_base = self._export_pic()
            self._focus_frame(self.P6_FRAME_B)
            self.edit.click(L.edit.swipe_collage.floating_lock)
            result = self.edit.is_exist(find_string('Frame locked'))
            assert result, "Frame locked is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Frame Delete")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_frame_delete(self):  # AI Generated
        try:
            # [Verify] Check the floating "Delete" icon → "Delete" is disabled
            # Cases: TC-079
            result = not self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "Delete is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Frame Duplicate")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_frame_duplicate(self):  # AI Generated
        try:
            # [Verify] Check the floating "Duplicate" icon → "Duplicate" is enabled
            # Cases: TC-079
            result = self.edit.check_element_enabled(L.edit.swipe_collage.floating_second)
            assert result, "Duplicate is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Frame Unlock")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_frame_unlock(self):  # AI Generated
        try:
            # [Verify] Check the last floating icon → "Unlock" shows
            # Cases: TC-079
            result = self.edit.el(L.edit.swipe_collage.floating_third).get_attribute('content-desc') == 'Unlock'
            assert result, "Unlock does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Drag Locked Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_drag_locked_frame(self):  # AI Generated
        try:
            # [Action] Drag the locked frame
            # [Verify] Frame does not move
            # Cases: TC-080
            # the drag pans the view, so the page is compared on Save & Share (nothing is saved there), not on the Canvas
            self._drag(self.P6_FRAME_B, self.P6_FRAME_B_MOVED)
            self._pan_back(self.P6_FRAME_B, self.P6_FRAME_B_MOVED)
            result = self._same(type(self).pic_base, self._export_pic())
            assert result, "The locked frame moved"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Unlock Frame Floating")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_unlock_frame_floating(self):  # AI Generated
        try:
            # [Action] Tap the floating "Unlock" icon
            # [Verify] "Lock" shows again
            # Cases: TC-089
            self._focus_frame(self.P6_FRAME_B)
            self.edit.click(L.edit.swipe_collage.floating_unlock)
            result = self.edit.is_exist(L.edit.swipe_collage.floating_lock)
            assert result, "Lock does not show again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Unlocked Frame Delete")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_unlocked_frame_delete(self):  # AI Generated
        try:
            # [Verify] Check "Delete" of the unlocked frame → "Delete" is enabled
            # Cases: TC-089
            result = self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "Delete is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Drag Unlocked Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_drag_unlocked_frame(self):  # AI Generated
        try:
            # [Action] Drag the unlocked frame
            # [Verify] Frame moves
            # Cases: TC-089
            self._focus_frame(self.P6_FRAME_B)
            self._drag(self.P6_FRAME_B, self.P6_FRAME_B_MOVED)
            self._clear_focus()
            result = self._differs(type(self).pic_base, self._export_pic())
            self.edit.click(L.edit.swipe_collage.undo)
            self._clear_focus()
            assert result, "The unlocked frame does not move"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Unlock Frame Tool Bar")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_unlock_frame_tool_bar(self):  # AI Generated
        try:
            # [Action] Lock the frame again
            # [Action] Tap "Unlock" on the tool bar
            # [Verify] "Lock" shows again
            # Cases: TC-089
            self._focus_frame(self.P6_FRAME_B)
            self.edit.click(L.edit.swipe_collage.floating_lock)
            self.edit.is_exist(L.edit.swipe_collage.floating_unlock)
            self._tool(L.edit.swipe_collage.tool_unlock)
            result = self.edit.is_exist(L.edit.swipe_collage.floating_lock) and self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "The frame is not unlocked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Lock Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_lock_image(self):  # AI Generated
        try:
            # [Action] Tap a photo to focus it
            # [Action] Tap "Lock" on the image tool bar
            # [Verify] Show "Image locked"
            # Cases: TC-085
            # Fails on 20.19.5 (90201950): no "Image locked" label (no eBug named; PHA262026P0084 was Lock doing nothing)
            self._clear_focus()
            type(self).pic_base = self._export_pic()
            self._focus_image(self.P6_FRAME_A)
            self._tool(L.edit.swipe_collage.tool_lock)
            result = self.edit.is_exist(find_string('Image locked'))
            assert result, "Image locked is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Image Delete")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_image_delete(self):  # AI Generated
        try:
            # [Verify] Check the floating "Delete" icon of the photo → "Delete" is disabled
            # Cases: TC-085
            result = not self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "Delete is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Image Duplicate")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_image_duplicate(self):  # AI Generated
        try:
            # [Verify] Check the floating "Duplicate" icon of the photo → "Duplicate" is enabled
            # Cases: TC-085
            # Fails on 20.19.5 (90201950): the 2nd icon is a disabled "Replace" (no eBug named)
            result = self.edit.check_element_enabled(L.edit.swipe_collage.floating_second)
            assert result, "Duplicate is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Locked Image Unlock")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_locked_image_unlock(self):  # AI Generated
        try:
            # [Verify] Check the last floating icon of the photo → "Unlock" shows
            # Cases: TC-085
            result = self.edit.el(L.edit.swipe_collage.floating_third).get_attribute('content-desc') == 'Unlock'
            assert result, "Unlock does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Drag Locked Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_drag_locked_image(self):  # AI Generated
        try:
            # [Action] Drag the locked photo
            # [Verify] Photo does not move
            # Cases: TC-086
            self._focus_image(self.P6_FRAME_A)
            self._drag(self.P6_FRAME_A, self.P6_FRAME_A_MOVED)
            self._pan_back(self.P6_FRAME_A, self.P6_FRAME_A_MOVED)
            result = self._same(type(self).pic_base, self._export_pic())
            assert result, "The locked photo moved"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Swap Locked Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_swap_locked_image(self):  # AI Generated
        try:
            # [Action] Long-press the locked photo and drag it to another frame
            # [Verify] Photos do not swap
            # Cases: TC-086
            self.edit.w3c_long_press_and_drag(*self._point(self.P6_FRAME_A), *self._point(self.P6_FRAME_B), 1500)
            time.sleep(1)
            self._pan_back(self.P6_FRAME_A, self.P6_FRAME_B)
            result = self._same(type(self).pic_base, self._export_pic())
            assert result, "The locked photo was swapped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Unlock Image Floating")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_unlock_image_floating(self):  # AI Generated
        try:
            # [Action] Tap the floating "Unlock" icon of the photo
            # [Verify] "Lock" shows again
            # Cases: TC-089
            self._focus_image(self.P6_FRAME_A)
            self.edit.click(L.edit.swipe_collage.floating_unlock)
            result = self.edit.is_exist(L.edit.swipe_collage.floating_lock) and self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "The photo is not unlocked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Drag Unlocked Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_drag_unlocked_image(self):  # AI Generated
        try:
            # [Action] Drag the unlocked photo
            # [Verify] Photo moves in its frame
            # Cases: TC-089
            self._focus_image(self.P6_FRAME_A)
            self._drag(self.P6_FRAME_A, self.P6_FRAME_A_MOVED)
            self._clear_focus()
            result = self._differs(type(self).pic_base, self._export_pic())
            self.edit.click(L.edit.swipe_collage.undo)
            self._clear_focus()
            assert result, "The unlocked photo does not move"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Unlock Image Tool Bar")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_unlock_image_tool_bar(self):  # AI Generated
        try:
            # [Action] Lock the photo again
            # [Action] Tap "Unlock" on the image tool bar
            # [Verify] "Lock" shows again
            # Cases: TC-089
            self._focus_image(self.P6_FRAME_A)
            self._tool(L.edit.swipe_collage.tool_lock)
            self.edit.is_exist(L.edit.swipe_collage.floating_unlock)
            self._tool(L.edit.swipe_collage.tool_unlock)
            result = self.edit.is_exist(L.edit.swipe_collage.floating_lock) and self.edit.check_element_enabled(L.edit.swipe_collage.floating_first)
            assert result, "The photo is not unlocked"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Open Removal")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_open_removal(self):  # AI Generated
        try:
            # [Action] Tap "Removal"
            # [Verify] Object Removal room opens with "Generate"
            # Cases: TC-064
            self._focus_image(self.P6_FRAME_A)
            self._tool(L.edit.swipe_collage.tool_removal)
            # the intro comes every time: closed by its x, "Don't show again" is never ticked
            self.edit.exist_click(L.edit.swipe_collage.intro_close, 10)
            result = self.edit.is_exist(L.edit.swipe_collage.removal_generate, 10)
            assert result, "Object Removal room did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("No IAP at Removal")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_no_iap_at_removal(self):  # AI Generated
        try:
            # [Verify] Check the IAP page → No IAP page shows
            # Cases: TC-064
            result = not self.edit.is_exist(L.edit.swipe_collage.iap_title, 2)
            assert result, "IAP page shows"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Close Removal")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_close_removal(self):  # AI Generated
        try:
            # [Action] Tap "x" of the Removal room
            # [Verify] Return to Canvas
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.exist_click(L.edit.swipe_collage.dialog_right, 2)
            result = self.edit.is_not_exist(L.edit.swipe_collage.removal_generate, 10) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Open AI Enhance")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_open_ai_enhance(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance"
            # [Verify] AI Enhance panel opens with "Enhance"
            # Cases: TC-065
            self._clear_focus()
            type(self).pic_base = self._export_pic()
            self._focus_image(self.P6_FRAME_A)
            self._tool(L.edit.swipe_collage.tool_ai_enhance)
            self.edit.exist_click(L.edit.swipe_collage.intro_close, 3)
            result = self.edit.is_exist(L.edit.swipe_collage.enhance_button, 10)
            assert result, "AI Enhance panel did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("No IAP at Enhance")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_no_iap_at_enhance(self):  # AI Generated
        try:
            # [Verify] Check the IAP page of AI Enhance → No IAP page shows
            # Cases: TC-065
            result = not self.edit.is_exist(L.edit.swipe_collage.iap_title, 2)
            assert result, "IAP page shows"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_generate(self):  # AI Generated
        try:
            # [Action] Tap "Enhance"
            # [Verify] Processing starts
            # Cases: TC-065
            # the one generation of this conversion: Standard > General, 0 credits on 20.19.5
            self.edit.click(L.edit.swipe_collage.enhance_button)
            result = self.edit.is_exist(L.edit.swipe_collage.enhance_processing, 10)
            assert result, "Processing did not start"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Wait for Generation Finish")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Wait for the enhance to finish
            # [Verify] "Enhance" button is disabled
            # Cases: TC-065
            self.edit.is_not_exist(L.edit.swipe_collage.enhance_processing, 180)
            # the button turns to a disabled "Enhanced" when the result is there; after an error it stays enabled
            result = self.edit.is_exist(L.edit.swipe_collage.enhance_button) and not self.edit.check_element_enabled(L.edit.swipe_collage.enhance_button)
            assert result, "The enhance did not finish"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Apply Enhance")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_apply_enhance(self):  # AI Generated
        try:
            # [Action] Tap "v"
            # [Verify] Return to Canvas with no IAP page
            # Cases: TC-065, TC-064
            self.edit.click(L.edit.swipe_collage.apply)
            result_iap = not self.edit.is_exist(L.edit.swipe_collage.iap_title, 3)
            result_canvas = self.edit.is_not_exist(L.edit.swipe_collage.enhance_button, 10) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result_iap, "IAP page shows"
            assert result_canvas, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Enhanced Photo")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_enhanced_photo(self):  # AI Generated
        try:
            # [Verify] Check the photo of the frame → Enhanced photo replaces it
            # Cases: TC-065
            self._clear_focus()
            result = self._differs(type(self).pic_base, self._export_pic())
            assert result, "The photo did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage frames and locks as a subscriber")
    @allure.title("Restore Free User")
    @report.exception_screenshot
    def test_06_03_swipe_collage_frames_and_locks_as_a_subscriber_restore_free_user(self):  # AI Generated
        try:
            # [Action] Turn off "Set to subscriber" in the debug settings
            # [Verify] Mine shows "Upgrade to Premium!"
            # debug switch of Settings > About, as the AI Enhance scenario (05_01_03) does it
            self._set_subscriber(False)
            result = self.main.is_exist(find_string('Upgrade to Premium'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, "Mine does not show Upgrade to Premium"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 5: Swipe Collage background and layers  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "20 photos · 6 pages" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_20_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Background")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_background(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Verify] Background sheet opens with "SOLID" and "TEXTURE"
            # Cases: TC-090
            type(self).rgb_page = self._rgb(self.P6_BACKGROUND)
            self.edit.click(L.edit.swipe_collage.tool_background)
            result_solid = self.edit.is_exist(L.edit.swipe_collage.tab_solid)
            result_texture = self.edit.is_exist(L.edit.swipe_collage.tab_texture)
            assert result_solid, "SOLID tab is not shown"
            assert result_texture, "TEXTURE tab is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Collapse Button")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_collapse_button(self):  # AI Generated
        try:
            # [Verify] Check the collapse button → Collapse button shows
            # Cases: TC-090
            result = self.edit.is_exist(L.edit.swipe_collage.sheet_collapse)
            assert result, "Collapse button is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("No Apply Button")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_no_apply_button(self):  # AI Generated
        try:
            # [Verify] Check the bottom of the sheet → No "x" and "v" of the sheet
            # Cases: TC-090
            # the sheets that have them carry saveResultBtn, and a closeBtn of their own beside the Canvas's
            result_apply = not self.edit.is_exist(L.edit.swipe_collage.sheet_apply, 2)
            result_close = len(self.driver.driver.find_elements(*L.edit.swipe_collage.close)) <= 1
            assert result_apply, "The sheet has a v"
            assert result_close, "The sheet has an x"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Swatch Count")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_swatch_count(self):  # AI Generated
        try:
            # [Verify] Check the color swatches → Show 32 color swatches
            # Cases: TC-090
            count = len(self.edit.els(L.edit.swipe_collage.swatches) or [])
            assert count == 32, f"{count} color swatches are shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Custom Color First")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_custom_color_first(self):  # AI Generated
        try:
            # [Verify] Check the "Custom color" swatch → "Custom color" comes first
            # Cases: TC-090
            # Fails on 20.19.5 (90201950): "Custom color" is a button under the swatches (no eBug named)
            custom = self.edit.el(L.edit.swipe_collage.custom_color).rect
            first = self.edit.el(L.edit.swipe_collage.swatch_1).rect
            result = custom['y'] + custom['height'] / 2 <= first['y'] + first['height'] and custom['x'] <= first['x']
            assert result, "Custom color is not the first swatch"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Select Swatch")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_select_swatch(self):  # AI Generated
        try:
            # [Action] Tap a color swatch
            # [Verify] Swatch is selected
            # Cases: TC-091
            pic_before = self.driver.save_pic(L.edit.swipe_collage.swatch_9)
            self.edit.click(L.edit.swipe_collage.swatch_9)
            time.sleep(1)
            result = self._differs(pic_before, self.driver.save_pic(L.edit.swipe_collage.swatch_9))  # the selection ring
            assert result, "Swatch is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Select Another Swatch")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_select_another_swatch(self):  # AI Generated
        try:
            # [Action] Tap another color swatch
            # [Verify] Swatch is selected
            # Cases: TC-091
            pic_before = self.driver.save_pic(L.edit.swipe_collage.swatch_27)
            self.edit.click(L.edit.swipe_collage.swatch_27)
            time.sleep(1)
            result = self._differs(pic_before, self.driver.save_pic(L.edit.swipe_collage.swatch_27))
            rect = self.edit.el(L.edit.swipe_collage.swatch_27).rect
            type(self).rgb_chosen = self.edit.get_screen_pixel_rgb(int(rect['x'] + rect['width'] / 2), int(rect['y'] + rect['height'] / 2))
            assert result, "Swatch is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Close Background")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_close_background(self):  # AI Generated
        try:
            # [Action] Tap the collapse button
            # [Verify] Background sheet closes
            # Cases: TC-091
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            result = self.edit.is_not_exist(L.edit.swipe_collage.swatches, 5)
            assert result, "Background sheet did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Slot Stays")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_slot_stays(self):  # AI Generated
        try:
            # [Verify] Check page 1 with its background slot → Page 1 keeps showing the slot
            # Cases: TC-091
            result = self._near(type(self).rgb_page, self._rgb(self.P6_BACKGROUND))
            assert result, "Page 1 does not keep its background slot"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Select Background Slot")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_select_background_slot(self):  # AI Generated
        try:
            # [Action] Tap an empty spot of page 1
            # [Verify] Tool bar shows "Unlock"
            # the slot is taken from the Canvas: its row in "Layers" carries no text that tells the pages apart
            self._tap_canvas(self.P6_BACKGROUND)
            result = self._show_tool(L.edit.swipe_collage.tool_unlock)
            assert result, "Background slot is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Delete Background Slot")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_delete_background_slot(self):  # AI Generated
        try:
            # [Action] Tap "Unlock"
            # [Action] Tap "Delete"
            # [Verify] Background slot is deleted
            self._tool(L.edit.swipe_collage.tool_unlock)
            time.sleep(1)
            self._tool(L.edit.swipe_collage.tool_delete)
            result = self.edit.is_not_exist(L.edit.swipe_collage.focus_tool_label, 5)
            assert result, "Background slot was not deleted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Swatch as Background")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_swatch_as_background(self):  # AI Generated
        try:
            # [Verify] Check the color of page 1 → Page 1 shows the last swatch
            # Cases: TC-091
            result = self._near(type(self).rgb_chosen, self._rgb(self.P6_BACKGROUND))
            assert result, "Page 1 does not show the last swatch"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Texture")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_texture(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Action] Tap "TEXTURE"
            # [Verify] Textures are listed
            type(self).pic_base = self._canvas_pic()
            self.edit.click(L.edit.swipe_collage.tool_background)
            self.edit.click(L.edit.swipe_collage.tab_texture)
            result = self.edit.is_exist(L.edit.swipe_collage.texture_third, 15)
            assert result, "Textures are not listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Apply Texture")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_apply_texture(self):  # AI Generated
        try:
            # [Action] Tap a texture
            # [Action] Tap the collapse button
            # [Verify] Texture becomes the background
            # Cases: TC-092
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.texture_third)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            type(self).pic_after = self._canvas_pic()
            result = self._differs(self._crop(type(self).pic_base, self.P6_BACKGROUND), self._crop(type(self).pic_after, self.P6_BACKGROUND))
            assert result, "Texture did not become the background"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Custom Color")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_custom_color(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Action] Tap "SOLID"
            # [Action] Tap "Custom color"
            # [Verify] Custom color picker opens
            self.edit.click(L.edit.swipe_collage.tool_background)
            self.edit.click(L.edit.swipe_collage.tab_solid)
            self.edit.click(L.edit.swipe_collage.custom_color)
            result = self.edit.is_exist(L.edit.swipe_collage.color_done)
            assert result, "Custom color picker did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Apply Custom Color")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_apply_custom_color(self):  # AI Generated
        try:
            # [Action] Tap a color
            # [Action] Tap "Done"
            # [Verify] Custom color picker closes
            # Cases: TC-097
            rect = self.edit.el(L.edit.swipe_collage.color_square).rect
            # the color under the tap, read before the picker's mark covers it
            type(self).rgb_chosen = self.edit.get_screen_pixel_rgb(int(rect['x'] + rect['width'] / 2), int(rect['y'] + rect['height'] / 2))
            self.edit.click(L.edit.swipe_collage.color_square)
            time.sleep(1)
            self.edit.click(L.edit.swipe_collage.color_done)
            result = self.edit.is_not_exist(L.edit.swipe_collage.color_done, 5)
            assert result, "Custom color picker did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Custom Color as Background")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_custom_color_as_background(self):  # AI Generated
        try:
            # [Action] Tap the collapse button of the sheet
            # [Verify] Page 1 shows the chosen color
            # Cases: TC-097
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            time.sleep(1)
            result = self._near(type(self).rgb_chosen, self._rgb(self.P6_BACKGROUND), 30)
            assert result, "Page 1 does not show the chosen color"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Add Layer")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_add_layer(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Verify] Add Layer card opens with 5 items
            # Cases: TC-099
            type(self).pic_base = self._canvas_pic()
            self.edit.click(L.edit.swipe_collage.add_layer)
            names = [e.text for e in (self.edit.els(L.edit.swipe_collage.add_layer_labels) or [])]
            type(self).add_layer_names = names
            assert len(names) == 5, f"Add Layer items: {names}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Layer Items")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_layer_items(self):  # AI Generated
        try:
            # [Verify] Check the items → Show only Image, Text, Sticker, Frame, Text Bubble
            # Cases: TC-099
            # an exact list: no video, file, grid, shape or drawing option
            names = type(self).add_layer_names
            assert names == ['Image', 'Text', 'Sticker', 'Frame', 'Text Bubble'], f"Add Layer items: {names}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Image Picker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_image_picker(self):  # AI Generated
        try:
            # [Action] Tap "Image"
            # [Verify] Enter photo picker
            # Cases: TC-100
            self.edit.click(L.edit.swipe_collage.add_image)
            self.edit.exist_click(L.main.permission.allow_all, 2)
            result = self.edit.is_exist(L.edit.swipe_collage.picker_next, 10)
            assert result, "Did not enter the photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_image(self):  # AI Generated
        try:
            # [Action] Select a photo
            # [Action] Tap "Next"
            # [Verify] Photo is added and selected
            # Cases: TC-100
            self._select_album()
            self._pick(1)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result_selected = self.edit.is_exist(L.edit.swipe_collage.floating_lock, 15)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result_added = self._differs(self._crop(type(self).pic_base, self.PAGE_CENTER), self._crop(pic_after, self.PAGE_CENTER))
            type(self).pic_base = pic_after
            assert result_selected, "The new photo is not selected"
            assert result_added, "Photo is not added"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Text")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_text(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Text"
            # [Verify] Text style sheet opens
            # Cases: TC-101
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_text)
            results = [self.edit.is_exist(tab, 5) for tab in (L.edit.swipe_collage.text_tab_preset, L.edit.swipe_collage.text_tab_font, L.edit.swipe_collage.text_tab_style)]
            assert all(results), f"PRESET / FONT / STYLE tabs: {results}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Text Sheet Apply")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_text_sheet_apply(self):  # AI Generated
        try:
            # [Verify] Check the text style sheet → "v" of the sheet shows
            # Cases: TC-101
            result = self.edit.is_exist(L.edit.swipe_collage.sheet_apply)
            assert result, "The sheet has no v"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Text Box Added")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_text_box_added(self):  # AI Generated
        try:
            # [Verify] Check the page → "Add text" box is added
            # Cases: TC-101
            result = self._differs(self._crop(type(self).pic_base, self.PAGE_CENTER), self._crop(self._canvas_pic(), self.PAGE_CENTER))
            assert result, "Add text box is not added"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Text Editor")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_text_editor(self):  # AI Generated
        try:
            # [Action] Tap the "Add text" box
            # [Verify] Text editor opens
            # Cases: TC-101
            self._tap_canvas(self.PAGE_CENTER)
            editor = (L.edit.swipe_collage.text_close, L.edit.swipe_collage.text_bold, L.edit.swipe_collage.text_italic, L.edit.swipe_collage.text_align_left,
                      L.edit.swipe_collage.text_align_center, L.edit.swipe_collage.text_align_right, L.edit.swipe_collage.text_confirm, L.edit.swipe_collage.text_clear)
            missing = [loc for loc in editor if not self.edit.is_exist(loc, 3)]
            assert not missing, f"Not in the text editor: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Keyboard Shows")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_keyboard_shows(self):  # AI Generated
        try:
            # [Verify] Check the keyboard → Keyboard shows
            # Cases: TC-101
            result = self.driver.driver.is_keyboard_shown()
            assert result, "Keyboard does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Input Text")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_input_text(self):  # AI Generated
        try:
            # [Action] Input "Hello 2026"
            # [Verify] Field reads "Hello 2026"
            # Cases: TC-101
            # Fails on 20.19.5 (90201950): "Add text" is real text, the field reads "Add textHello 2026" (no eBug named)
            field = self.driver.driver.switch_to.active_element  # the field has no recorded id; it holds the focus
            field.send_keys('Hello 2026')
            text = self.driver.driver.switch_to.active_element.text
            assert text == 'Hello 2026', f"Field reads {text}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Input Text After Clear")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_input_text_after_clear(self):  # AI Generated
        try:
            # [Action] Clear the field
            # [Action] Input "Hello 2026" again
            # [Verify] Field reads "Hello 2026"
            self.edit.click(L.edit.swipe_collage.text_clear)
            self.driver.driver.switch_to.active_element.send_keys('Hello 2026')
            text = self.driver.driver.switch_to.active_element.text
            assert text == 'Hello 2026', f"Field reads {text}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Confirm Text")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_confirm_text(self):  # AI Generated
        try:
            # [Action] Tap "v" of the editor
            # [Verify] Keyboard closes
            # Cases: TC-101
            self.edit.click(L.edit.swipe_collage.text_confirm)
            result_editor = self.edit.is_not_exist(L.edit.swipe_collage.text_confirm, 5)
            result_keyboard = not self.driver.driver.is_keyboard_shown()
            assert result_editor, "Text editor did not close"
            assert result_keyboard, "Keyboard did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Reopen Text Editor")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_reopen_text_editor(self):  # AI Generated
        try:
            # [Action] Tap the text on the Canvas
            # [Verify] Text editor opens with the keyboard
            # Cases: TC-029
            type(self).pic_base = self._canvas_pic(0.43)
            self._tap_canvas(self.PAGE_CENTER)
            result = self.edit.is_exist(L.edit.swipe_collage.text_confirm) and self.driver.driver.is_keyboard_shown()
            assert result, "Text editor did not open with the keyboard"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Text on Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_text_on_canvas(self):  # AI Generated
        try:
            # [Verify] Check the text of the element → Field reads "Hello 2026"
            # Cases: TC-101
            # what the Canvas draws has no element: the editor of the same text box gives its words
            text = self.driver.driver.switch_to.active_element.text
            assert text == 'Hello 2026', f"The text element reads {text}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Change Words")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_change_words(self):  # AI Generated
        try:
            # [Action] Change the words to "Happy"
            # [Action] Tap "v" of the editor
            # [Verify] Canvas text shows the new words
            # Cases: TC-029
            self.edit.click(L.edit.swipe_collage.text_clear)
            self.driver.driver.switch_to.active_element.send_keys('Happy')
            self.edit.click(L.edit.swipe_collage.text_confirm)
            self.edit.is_not_exist(L.edit.swipe_collage.text_confirm, 5)
            pic_after = self._canvas_pic(0.43)
            result = self._differs(type(self).pic_base, pic_after)
            type(self).pic_base = pic_after
            assert result, "Canvas text did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Text Style")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_text_style(self):  # AI Generated
        try:
            # [Action] Tap "v" of the style sheet
            # [Action] Tap "Text" on the tool bar
            # [Verify] Text style sheet opens
            # Cases: TC-029
            self.edit.click(L.edit.swipe_collage.sheet_apply)
            self.edit.is_not_exist(L.edit.swipe_collage.text_tab_style, 5)
            if not self.edit.is_exist(L.edit.swipe_collage.tool_text, 2):
                self._tap_canvas(self.PAGE_CENTER)
            self._tool(L.edit.swipe_collage.tool_text)
            result = self.edit.is_exist(L.edit.swipe_collage.text_tab_style)
            assert result, "Text style sheet did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Change Text Color")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_change_text_color(self):  # AI Generated
        try:
            # [Action] Tap "STYLE"
            # [Action] Tap a color
            # [Verify] Canvas text shows the new color
            # Cases: TC-029
            self.edit.click(L.edit.swipe_collage.text_tab_style)
            self.edit.is_exist(L.edit.swipe_collage.text_color_sixth, 5)
            pic_before = self._canvas_pic(0.43)
            self.edit.click(L.edit.swipe_collage.text_color_sixth)
            result = self._differs(pic_before, self._canvas_pic(0.43))
            assert result, "Text color did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Change Text Font")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_change_text_font(self):  # AI Generated
        try:
            # [Action] Tap "FONT"
            # [Action] Tap a font
            # [Verify] Canvas text shows the new font
            # Cases: TC-029
            # TODO: locator not recorded (a font of the FONT list: the run pressed it by position and the record names the
            # tool bar button under the sheet)
            result = None  # TODO: implement
            assert result, "Text font did not change"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Close Text Style")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_close_text_style(self):  # AI Generated
        try:
            # [Action] Tap "v" of the sheet
            # [Verify] Style sheet closes
            self.edit.click(L.edit.swipe_collage.sheet_apply)
            result = self.edit.is_not_exist(L.edit.swipe_collage.text_tab_style, 5)
            self._clear_focus()
            type(self).pic_base = self._canvas_pic()
            assert result, "Style sheet did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Sticker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_sticker(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Sticker"
            # [Verify] Show "Favorites" and "Trending" tabs
            # Cases: TC-103
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_sticker)
            result_favorites = self.edit.is_exist(L.edit.swipe_collage.sticker_favorites, 10)
            result_trending = self.edit.is_exist(L.edit.swipe_collage.sticker_trending, 10)
            assert result_favorites, "Favorites tab is not shown"
            assert result_trending, "Trending tab is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Sticker Sheet Apply")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_sticker_sheet_apply(self):  # AI Generated
        try:
            # [Verify] Check the Sticker sheet → "v" of the sheet shows
            # Cases: TC-103
            result = self.edit.is_exist(L.edit.swipe_collage.sheet_apply)
            assert result, "The sheet has no v"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("No Store Entries")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_no_store_entries(self):  # AI Generated
        try:
            # [Verify] Check the store entries → No "AI Sticker" tab and no "More" tile
            # Cases: TC-103
            results = [self.edit.is_exist(loc, 1) for loc in (find_string('AI Sticker'), L.edit.swipe_collage.text_more, L.edit.sticker.more, L.edit.sticker.store)]
            assert not any(results), f"AI Sticker / More / store buttons shown: {results}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Switch Sticker Category")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_switch_sticker_category(self):  # AI Generated
        try:
            # [Action] Tap another category tab
            # [Verify] Stickers of the category are listed
            # Cases: TC-103
            pic_before = self.driver.save_pic(L.edit.swipe_collage.sticker_first)
            self.edit.click(L.edit.swipe_collage.sticker_christmas)
            time.sleep(3)
            result = self.edit.is_exist(L.edit.swipe_collage.sticker_first, 10) and self._differs(pic_before, self.driver.save_pic(L.edit.swipe_collage.sticker_first))
            assert result, "Stickers did not change with the category"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Sticker")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_sticker(self):  # AI Generated
        try:
            # [Action] Tap a sticker
            # [Action] Tap "v" of the Sticker sheet
            # [Verify] Sticker stays on the Canvas
            # Cases: TC-103
            self.edit.click(L.edit.swipe_collage.sticker_second)
            time.sleep(5)  # it downloads first
            self.edit.click(L.edit.swipe_collage.sheet_apply)
            result_closed = self.edit.is_not_exist(L.edit.swipe_collage.sticker_trending, 5)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result_added = self._differs(type(self).pic_base, pic_after)
            type(self).pic_base = pic_after
            assert result_closed, "Sticker sheet did not close"
            assert result_added, "Sticker is not on the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Text Bubble")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_text_bubble(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Text Bubble"
            # [Verify] Bubble styles are listed
            # Cases: TC-106
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_text_bubble)
            result = self.edit.is_exist(L.edit.swipe_collage.bubble_fifth, 20)
            assert result, "Bubble styles are not listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Bubble Sheet Apply")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_bubble_sheet_apply(self):  # AI Generated
        try:
            # [Verify] Check the Text Bubble sheet → "v" of the sheet shows
            # Cases: TC-106
            result = self.edit.is_exist(L.edit.swipe_collage.sheet_apply)
            assert result, "The sheet has no v"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Text Bubble")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_text_bubble(self):  # AI Generated
        try:
            # [Action] Tap a bubble style
            # [Action] Tap "v" of the Text Bubble sheet
            # [Verify] Bubble is added to the Canvas
            # Cases: TC-106
            self.edit.click(L.edit.swipe_collage.bubble_fifth)
            time.sleep(6)  # it downloads first
            self.edit.click(L.edit.swipe_collage.sheet_apply)
            result_closed = self.edit.is_not_exist(L.edit.swipe_collage.bubbles, 5)
            self._clear_focus()
            pic_after = self._canvas_pic()
            result_added = self._differs(type(self).pic_base, pic_after)
            type(self).pic_base = pic_after
            assert result_closed, "Text Bubble sheet did not close"
            assert result_added, "Bubble is not on the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Open Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_open_frame(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Frame"
            # [Verify] Frame sheet opens
            # Cases: TC-104
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_frame)
            result = self.edit.is_exist(L.edit.swipe_collage.frame_thumbnail_first, 20)
            assert result, "Frame sheet did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Frame Sheet Apply")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_frame_sheet_apply(self):  # AI Generated
        try:
            # [Verify] Check the Frame sheet → "v" of the sheet shows
            # Cases: TC-104
            result = self.edit.is_exist(L.edit.swipe_collage.sheet_apply)
            assert result, "The sheet has no v"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Frame Count Labels")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_frame_count_labels(self):  # AI Generated
        try:
            # [Verify] Check the labels of the frames → Show "1 photo" and "3 photos"
            # Cases: TC-104
            # Fails on 20.19.5 (90201950): no photo count on the thumbnails (PHA262026P0083)
            result_one = self.edit.is_exist(L.edit.swipe_collage.frame_label_1_photo)
            result_three = self.edit.is_exist(L.edit.swipe_collage.frame_label_3_photos)
            assert result_one, "1 photo label is not shown"
            assert result_three, "3 photos label is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage background and layers")
    @allure.title("Add Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_background_and_layers_add_frame(self):  # AI Generated
        try:
            # [Action] Tap a frame thumbnail
            # [Verify] Frame is added to the Canvas
            # Cases: TC-104
            # the sheet closes by itself after the tap: a tap on "v" then would hit the Canvas's own v (Save & Share)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.frame_thumbnail_first)
            result_closed = self.edit.is_not_exist(L.edit.swipe_collage.frame_list, 40)
            result_selected = self.edit.is_exist(L.edit.swipe_collage.tool_replace, 5)
            self._clear_focus()
            result_added = self._differs(type(self).pic_base, self._canvas_pic())
            assert result_closed, "Frame sheet did not close"
            assert result_selected, "The new frame is not selected"
            assert result_added, "Frame is not on the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 6: Swipe Collage ratio  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "3 photos · 1 page" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_3_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Fill Frames")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_fill_frames(self):  # AI Generated
        try:
            # [Action] Fill the 3 frames with photos
            # [Verify] Image tool bar shows
            self._open_picker(self.TOP_CELL)
            self._select_album()
            self._pick(1, 2, 3)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 15)
            self._clear_focus()
            assert result, "Frames are not filled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Open Ratio")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_open_ratio(self):  # AI Generated
        try:
            # [Action] Tap "Ratio"
            # [Verify] Ratio bar opens
            # Cases: TC-114
            self.edit.click(L.edit.swipe_collage.tool_ratio)
            result = self.edit.is_exist(L.edit.swipe_collage.ratio_labels)
            type(self).ratio_names = self._ratio_names()
            assert result, "Ratio bar did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Named Ratios")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_named_ratios(self):  # AI Generated
        try:
            # [Verify] Check the named ratios → Show "Custom", "Original" and "Square"
            # Cases: TC-114
            # Fails on 20.19.5 (90201950): the bar has 1:1 4:5 5:4 3:4 4:3 9:16 16:9 only (PHA262026P0092)
            missing = [n for n in ('Custom', 'Original', 'Square') if n not in type(self).ratio_names]
            assert not missing, f"Not in the Ratio bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Number Ratios")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_number_ratios(self):  # AI Generated
        try:
            # [Verify] Check the number ratios → Show "2:3", "3:2" and "3:4"
            # Cases: TC-114
            # Fails on 20.19.5 (90201950): no 2:3 and 3:2 (PHA262026P0092)
            missing = [n for n in ('2:3', '3:2', '3:4') if n not in type(self).ratio_names]
            assert not missing, f"Not in the Ratio bar: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("No AI Expand")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_no_ai_expand(self):  # AI Generated
        try:
            # [Verify] Check the AI Expand promotion → No "AI Expand" is shown
            # Cases: TC-114
            result = not self.edit.is_exist(find_string('AI Expand'), 2)
            assert result, "AI Expand is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio One to One")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_one_to_one(self):  # AI Generated
        try:
            # [Action] Tap "1:1"
            # [Verify] Page ratio is 1:1
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_1_1)
            ratio = self._page_ratio()
            assert abs(ratio / (1 / 1) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Four to Five")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_four_to_five(self):  # AI Generated
        try:
            # [Action] Tap "4:5"
            # [Verify] Page ratio is 4:5
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_4_5)
            ratio = self._page_ratio()
            assert abs(ratio / (4 / 5) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Five to Four")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_five_to_four(self):  # AI Generated
        try:
            # [Action] Tap "5:4"
            # [Verify] Page ratio is 5:4
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_5_4)
            ratio = self._page_ratio()
            assert abs(ratio / (5 / 4) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Three to Four")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_three_to_four(self):  # AI Generated
        try:
            # [Action] Tap "3:4"
            # [Verify] Page ratio is 3:4
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_3_4)
            ratio = self._page_ratio()
            assert abs(ratio / (3 / 4) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Four to Three")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_four_to_three(self):  # AI Generated
        try:
            # [Action] Tap "4:3"
            # [Verify] Page ratio is 4:3
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_4_3)
            ratio = self._page_ratio()
            assert abs(ratio / (4 / 3) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Sixteen to Nine")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_sixteen_to_nine(self):  # AI Generated
        try:
            # [Action] Tap "16:9"
            # [Verify] Page ratio is 16:9
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_16_9)
            ratio = self._page_ratio()
            assert abs(ratio / (16 / 9) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Ratio Nine to Sixteen")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_ratio_nine_to_sixteen(self):  # AI Generated
        try:
            # [Action] Tap "9:16"
            # [Verify] Page ratio is 9:16
            # Cases: TC-115
            self._tap_ratio(L.edit.swipe_collage.ratio_9_16)
            ratio = self._page_ratio()
            assert abs(ratio / (9 / 16) - 1) < 0.05, f"Page ratio is {ratio:.3f}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Close Ratio")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_close_ratio(self):  # AI Generated
        try:
            # [Action] Tap "1:1"
            # [Action] Tap "x"
            # [Verify] Ratio bar closes
            # Cases: TC-114
            self._tap_ratio(L.edit.swipe_collage.ratio_1_1)
            self.edit.click(L.edit.swipe_collage.close)
            result = self.edit.is_not_exist(L.edit.swipe_collage.ratio_labels, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Ratio bar did not close by x"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage ratio")
    @allure.title("Apply Ratio")
    @report.exception_screenshot
    def test_06_03_swipe_collage_ratio_apply_ratio(self):  # AI Generated
        try:
            # [Action] Tap "Ratio"
            # [Action] Tap "4:5"
            # [Action] Tap "v"
            # [Verify] Ratio bar closes
            # Cases: TC-114
            self.edit.click(L.edit.swipe_collage.tool_ratio)
            self._tap_ratio(L.edit.swipe_collage.ratio_4_5)
            self.edit.click(L.edit.swipe_collage.apply)
            result_closed = self.edit.is_not_exist(L.edit.swipe_collage.ratio_labels, 5)
            result_canvas = self.edit.is_exist(L.edit.swipe_collage.add_layer) and not self.edit.is_exist(L.edit.swipe_collage.save, 1)
            assert result_closed, "Ratio bar did not close by v"
            assert result_canvas, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 7: Swipe Collage pages  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "20 photos · 6 pages" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_20_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Cut to Three Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_cut_to_three_pages(self):  # AI Generated
        try:
            # [Action] Tap "Pages"
            # [Action] Tap "-" 3 times
            # [Action] Tap "v"
            # [Verify] Return to Canvas
            self.edit.click(L.edit.swipe_collage.tool_pages)
            for _ in range(3):
                self.edit.click(L.edit.swipe_collage.pages_remove)
                time.sleep(1)
            result_pages = self.edit.is_exist(find_string(' / 3'))
            self.edit.click(L.edit.swipe_collage.apply)
            result_canvas = self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result_pages, "Not cut to 3 pages"
            assert result_canvas, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Open Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_open_pages(self):  # AI Generated
        try:
            # [Action] Swipe to page 2 on the Canvas
            # [Action] Tap "Pages"
            # [Verify] Pages opens with the "-" and "+" stepper
            # Cases: TC-118
            self._drag(self.EMPTY_RIGHT, self.EMPTY_LEFT)
            self.edit.click(L.edit.swipe_collage.tool_pages)
            result = self.edit.is_exist(L.edit.swipe_collage.pages_remove) and self.edit.is_exist(L.edit.swipe_collage.pages_add)
            assert result, "Pages did not open with the stepper"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("No Page Selected")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_no_page_selected(self):  # AI Generated
        try:
            # [Verify] Check the selection → No page is selected
            # Cases: TC-118
            result = not self.edit.is_exist(find_string(' / 3'), 2)
            assert result, "A page is already selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Select Page Two")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_select_page_two(self):  # AI Generated
        try:
            # [Action] Tap the thumbnail of page 2
            # [Verify] Show "Page 2 / 3"
            # Cases: TC-118
            self._tap_canvas(self.PAGE_2)
            result = self.edit.is_exist(find_string('Page 2 / 3'))
            assert result, "Page 2 / 3 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Reorder Hint")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_reorder_hint(self):  # AI Generated
        try:
            # [Action] Hold the move button under page 1
            # [Action] Drag it after page 3
            # [Verify] "drag to reorder" hint shows
            # Cases: TC-121
            # Fails on 20.19.5 (90201950): no hint while dragging (PHA262026P0097)
            # TODO: locator not recorded (the move button under page 1: drawn inside the canvas, dragged by adb outside the record)
            result = None  # TODO: implement
            assert result, "Hold & drag to reorder hint is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Reorder Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_reorder_pages(self):  # AI Generated
        try:
            # [Action] Release page 1
            # [Verify] Page 1 is last
            # Cases: TC-121
            # TODO: locator not recorded (the move button under page 1, as above)
            result = None  # TODO: implement
            assert result, "Page 1 is not last"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Duplicate Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_duplicate_page(self):  # AI Generated
        try:
            # [Action] Tap "..." under page 2
            # [Action] Tap "Duplicate page"
            # [Verify] Show "Page 3 / 4"
            # Cases: TC-122
            self._tap_canvas(self.PAGE_2_MENU)
            self.edit.click(L.edit.swipe_collage.menu_duplicate)
            result = self.edit.is_exist(find_string('Page 3 / 4'))  # the copy, right after page 2, is selected
            assert result, "Page 3 / 4 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Close Shows Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_close_shows_dialog(self):  # AI Generated
        try:
            # [Action] Tap "x"
            # [Verify] "Discard changes?" dialog pops up
            # Cases: TC-131
            self.edit.click(L.edit.swipe_collage.close)
            result = self.edit.is_exist(L.edit.swipe_collage.dialog_discard_title)
            assert result, "Discard changes? dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Dialog Buttons")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_dialog_buttons(self):  # AI Generated
        try:
            # [Verify] Check the dialog buttons → Show "Keep" and "Discard"
            # Cases: TC-131
            result_keep = self.edit.check_text_match(L.edit.swipe_collage.dialog_left, 'Keep')
            result_discard = self.edit.check_text_match(L.edit.swipe_collage.dialog_right, 'Discard')
            assert result_keep, "Keep is not shown"
            assert result_discard, "Discard is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Back Shows Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_back_shows_dialog(self):  # AI Generated
        try:
            # [Action] Tap "Keep"
            # [Action] Press system Back
            # [Verify] "Discard changes?" dialog pops up
            # Cases: TC-165
            self.edit.click(L.edit.swipe_collage.dialog_left)
            result_kept = self.edit.is_not_exist(L.edit.swipe_collage.dialog_discard_title, 5)
            self.edit.back()
            result = self.edit.is_exist(L.edit.swipe_collage.dialog_discard_title)
            assert result_kept, "Dialog did not close by Keep"
            assert result, "Discard changes? dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Discard Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_discard_pages(self):  # AI Generated
        try:
            # [Action] Tap "Discard"
            # [Verify] Return to Canvas
            # Cases: TC-133
            self.edit.click(L.edit.swipe_collage.dialog_right)
            result = self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Page Changes Dropped")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_page_changes_dropped(self):  # AI Generated
        try:
            # [Action] Tap "Pages"
            # [Action] Tap the thumbnail of page 2
            # [Verify] Show "Page 2 / 3"
            # Cases: TC-133
            self.edit.click(L.edit.swipe_collage.tool_pages)
            self.edit.is_exist(L.edit.swipe_collage.pages_remove)
            self._tap_canvas(self.PAGE_2)
            result = self.edit.is_exist(find_string('Page 2 / 3'))
            assert result, "The copied page was not dropped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Delete Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_delete_page(self):  # AI Generated
        try:
            # [Action] Tap "..." under page 2
            # [Action] Tap "Delete page"
            # [Verify] Show "Page 2 / 2"
            # Cases: TC-123
            self._tap_canvas(self.PAGE_2_MENU)
            self.edit.click(L.edit.swipe_collage.menu_delete)
            type(self).is_confirm_shown = self.edit.is_exist(L.edit.swipe_collage.dialog_right, 1)
            result = self.edit.is_exist(find_string('Page 2 / 2'))
            assert result, "Page 2 / 2 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("No Confirm Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_no_confirm_dialog(self):  # AI Generated
        try:
            # [Verify] Check the confirmation → No dialog popped up
            # Cases: TC-123
            result = not type(self).is_confirm_shown
            assert result, "A dialog popped up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Remove to One Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_remove_to_one_page(self):  # AI Generated
        try:
            # [Action] Tap "-"
            # [Verify] Show "Page 1 / 1"
            # Cases: TC-127
            self.edit.click(L.edit.swipe_collage.pages_remove)
            result = self.edit.is_exist(find_string('Page 1 / 1'))
            assert result, "Page 1 / 1 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Remove Disabled")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_remove_disabled(self):  # AI Generated
        try:
            # [Verify] Check the "-" button → "-" is disabled
            # Cases: TC-127
            result = not self.edit.check_element_enabled(L.edit.swipe_collage.pages_remove)
            assert result, "- is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Remove Does Nothing")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_remove_does_nothing(self):  # AI Generated
        try:
            # [Action] Tap "-" again
            # [Verify] Show "Page 1 / 1"
            # Cases: TC-127
            self.edit.click(L.edit.swipe_collage.pages_remove)
            time.sleep(1)
            result = self.edit.is_exist(find_string('Page 1 / 1'))
            assert result, "The last page was removed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Delete Last Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_delete_last_page(self):  # AI Generated
        try:
            # [Action] Tap "..." under page 1
            # [Action] Tap "Delete page"
            # [Verify] Show "Page 1 / 1"
            # Cases: TC-127
            self._tap_canvas(self.ONLY_PAGE_MENU)
            result_menu = self.edit.is_exist(L.edit.swipe_collage.menu_delete)
            self.edit.click(L.edit.swipe_collage.menu_delete)
            time.sleep(1)
            result = self.edit.is_exist(find_string('Page 1 / 1'))
            assert result_menu, "The page menu did not open"
            assert result, "The last page was deleted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Reopen Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_reopen_pages(self):  # AI Generated
        try:
            # [Action] Tap "x"
            # [Action] Tap "Discard"
            # [Action] Tap "Pages"
            # [Action] Tap the thumbnail of page 1
            # [Verify] Show "Page 1 / 3"
            # a greyed menu item leaves the menu open: a tap above the strip closes it
            if self.edit.is_exist(L.edit.swipe_collage.menu_delete, 1):
                self._tap_canvas(self.ABOVE_STRIP)
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.click(L.edit.swipe_collage.dialog_right)
            self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5)
            self.edit.click(L.edit.swipe_collage.tool_pages)
            self.edit.is_exist(L.edit.swipe_collage.pages_remove)
            self._tap_canvas(self.PAGE_1)
            result = self.edit.is_exist(find_string('Page 1 / 3'))
            assert result, "Page 1 / 3 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Add Page at End")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_add_page_at_end(self):  # AI Generated
        try:
            # [Action] Tap "+" at the end of the strip
            # [Verify] Show "Page 4 / 4"
            # Cases: TC-124
            self._tap_canvas(self.STRIP_ADD)
            result = self.edit.is_exist(find_string('Page 4 / 4'))
            assert result, "Page 4 / 4 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Add to Nine Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_add_to_nine_pages(self):  # AI Generated
        try:
            # [Action] Tap "+" of the stepper 5 times
            # [Verify] Show "Page 9 / 9"
            for _ in range(5):
                self.edit.click(L.edit.swipe_collage.pages_add)
                time.sleep(1)
            result = self.edit.is_exist(find_string('Page 9 / 9'))
            assert result, "Page 9 / 9 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Add Last Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_add_last_page(self):  # AI Generated
        try:
            # [Action] Tap "+" of the stepper
            # [Verify] Show "Page 10 / 10"
            # Cases: TC-126
            self.edit.click(L.edit.swipe_collage.pages_add)
            result = self.edit.is_exist(find_string('Page 10 / 10'))
            assert result, "Page 10 / 10 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Add Disabled")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_add_disabled(self):  # AI Generated
        try:
            # [Verify] Check the "+" of the stepper → "+" is disabled
            # Cases: TC-126
            result = not self.edit.check_element_enabled(L.edit.swipe_collage.pages_add)
            assert result, "+ is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Add Does Nothing")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_add_does_nothing(self):  # AI Generated
        try:
            # [Action] Tap "+" of the stepper again
            # [Verify] Show "Page 10 / 10"
            # Cases: TC-126
            self.edit.click(L.edit.swipe_collage.pages_add)
            time.sleep(1)
            result = self.edit.is_exist(find_string('Page 10 / 10'))
            assert result, "A page was added after the 10th"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Strip Add Does Nothing")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_strip_add_does_nothing(self):  # AI Generated
        try:
            # [Action] Tap the end of the strip
            # [Verify] Still 10 pages
            # Cases: TC-126
            # the strip's + is hidden at 10 pages (spec: greyed); either way a tap there adds nothing
            self._tap_canvas(self.STRIP_ADD)
            result = self.edit.is_exist(find_string(' / 10'))
            assert result, "The number of pages changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Duplicate Does Nothing")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_duplicate_does_nothing(self):  # AI Generated
        try:
            # [Action] Tap "..." under page 2
            # [Action] Tap "Duplicate page"
            # [Verify] Show "Page 2 / 10"
            # Cases: TC-126
            self._tap_canvas(self.PAGE_2_OF_10_MENU)
            result_menu = self.edit.is_exist(L.edit.swipe_collage.menu_duplicate)
            self.edit.click(L.edit.swipe_collage.menu_duplicate)
            time.sleep(1)
            result = self.edit.is_exist(find_string('Page 2 / 10'))
            assert result_menu, "The page menu did not open"
            assert result, "Page 2 / 10 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Select Page Three")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_select_page_three(self):  # AI Generated
        try:
            # [Action] Tap "x"
            # [Action] Tap "Discard"
            # [Action] Tap "Pages"
            # [Action] Tap the thumbnail of page 3
            # [Verify] Show "Page 3 / 3"
            # a greyed menu item leaves the menu open: a tap above the strip closes it
            if self.edit.is_exist(L.edit.swipe_collage.menu_delete, 1):
                self._tap_canvas(self.ABOVE_STRIP)
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.click(L.edit.swipe_collage.dialog_right)
            self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5)
            self.edit.click(L.edit.swipe_collage.tool_pages)
            self.edit.is_exist(L.edit.swipe_collage.pages_remove)
            self._tap_canvas(self.PAGE_3)
            result = self.edit.is_exist(find_string('Page 3 / 3'))
            assert result, "Page 3 / 3 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage pages")
    @allure.title("Apply Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_pages_apply_pages(self):  # AI Generated
        try:
            # [Action] Tap "v"
            # [Verify] Return to Canvas
            # Cases: TC-129
            self.edit.click(L.edit.swipe_collage.apply)
            result_closed = self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5)
            result_canvas = self.edit.is_exist(L.edit.swipe_collage.add_layer) and not self.edit.is_exist(L.edit.swipe_collage.save, 1)
            assert result_closed, "Pages did not close"
            assert result_canvas, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 8: Swipe Collage export as a subscriber  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Set Subscriber")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_set_subscriber(self):  # AI Generated
        try:
            # [Action] Turn on "Set to subscriber" in the debug settings
            # [Verify] Mine shows "Hello VIP!"
            # debug switch of Settings > About, as the AI Enhance scenario (05_01_03) does it
            self._set_subscriber(True)
            result = self.main.is_exist(find_string('Hello VIP'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, "Mine does not show Hello VIP"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "20 photos · 6 pages" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_20_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Cut to Five Pages")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_cut_to_five_pages(self):  # AI Generated
        try:
            # [Action] Tap "Pages"
            # [Action] Tap "-"
            # [Action] Tap "v"
            # [Verify] Return to Canvas with 5 pages
            self.edit.click(L.edit.swipe_collage.tool_pages)
            self.edit.click(L.edit.swipe_collage.pages_remove)
            result_pages = self.edit.is_exist(find_string(' / 5'))
            self.edit.click(L.edit.swipe_collage.apply)
            result_canvas = self.edit.is_not_exist(L.edit.swipe_collage.pages_remove, 5) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result_pages, "Not cut to 5 pages"
            assert result_canvas, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Open Save Share")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_open_save_share(self):  # AI Generated
        try:
            # [Action] Tap "v" of the Canvas
            # [Verify] Enter "Save & Share" page
            # Cases: TC-136
            type(self).files_base = self._saved_files()
            self.edit.click(L.edit.swipe_collage.apply)
            result = self.edit.is_exist(L.edit.swipe_collage.title_save_share, 30)
            assert result, "Did not enter the Save & Share page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Image Count")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_image_count(self):  # AI Generated
        try:
            # [Verify] Check the image count → Show "5 images in this set"
            # Cases: TC-136
            result = self.edit.is_exist(find_string('5 images in this set'))
            assert result, "5 images in this set is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Swipe Hint")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_swipe_hint(self):  # AI Generated
        try:
            # [Verify] Check the swipe hint → Show "Swipe to view"
            # Cases: TC-136
            result = self.edit.is_exist(find_string('Swipe to view'))
            assert result, "Swipe to view is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Page Number")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_page_number(self):  # AI Generated
        try:
            # [Verify] Check the page number → Show "1/5"
            # Cases: TC-136
            result = self.edit.check_text_match(L.edit.swipe_collage.page_number, '1/5')
            assert result, "Page number is not 1/5"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Page Indicator")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_page_indicator(self):  # AI Generated
        try:
            # [Verify] Check the page indicator → Page indicator shows
            # Cases: TC-136
            result = self.edit.is_exist(L.edit.swipe_collage.page_indicator)
            assert result, "Page indicator is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Save Buttons")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_save_buttons(self):  # AI Generated
        try:
            # [Verify] Check the buttons → Show "Save" and "Save this image only"
            # Cases: TC-136
            result_save = self.edit.check_text_match(L.edit.swipe_collage.save, 'Save')
            result_current = self.edit.check_text_match(L.edit.swipe_collage.save_current, 'Save this image only')
            assert result_save, "Save is not shown"
            assert result_current, "Save this image only is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Share Area")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_share_area(self):  # AI Generated
        try:
            # [Verify] Check the share area → Show "Share to"
            # Cases: TC-136
            result = self.edit.is_exist(find_string('Share to'))
            assert result, "Share to is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Nothing Saved Yet")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_nothing_saved_yet(self):  # AI Generated
        try:
            # [Verify] Check the saved images → Nothing is saved yet
            # Cases: TC-136
            new = self._new_files(type(self).files_base)
            assert not new, f"Saved on opening the page: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Save All")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_save_all(self):  # AI Generated
        try:
            # [Action] Tap "Save"
            # [Verify] 5 new images are saved
            # Cases: TC-137
            self.edit.click(L.edit.swipe_collage.save)
            type(self).files_new = self._wait_new_files(type(self).files_base, 5)
            assert len(type(self).files_new) == 5, f"New images: {type(self).files_new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("One Image per Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_one_image_per_page(self):  # AI Generated
        try:
            # [Verify] Check the names of the new images → One image per page, numbered 1 to 5
            # Cases: TC-137
            ends = sorted(n.rsplit('_collage_', 1)[-1] for n in type(self).files_new)
            stamps = {n.rsplit('_collage_', 1)[0] for n in type(self).files_new}
            assert ends == [f'{i}.jpg' for i in range(1, 6)], f"New images: {type(self).files_new}"
            assert len(stamps) == 1, f"Not saved together: {stamps}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Swipe to Third Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_swipe_to_third_image(self):  # AI Generated
        try:
            # [Action] Swipe to image 3
            # [Verify] Show "3/5"
            # Cases: TC-178
            type(self).files_base = self._saved_files()
            for _ in range(4):
                if self.edit.check_text_match(L.edit.swipe_collage.page_number, '3/5'):
                    break
                self._swipe_preview()
            result = self.edit.check_text_match(L.edit.swipe_collage.page_number, '3/5')
            assert result, "Page number is not 3/5"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Save This Image")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_save_this_image(self):  # AI Generated
        try:
            # [Action] Tap "Save this image only"
            # [Verify] One new image is saved
            # Cases: TC-178
            self.edit.click(L.edit.swipe_collage.save_current)
            type(self).files_new = self._wait_new_files(type(self).files_base, 1)
            assert len(type(self).files_new) == 1, f"New images: {type(self).files_new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Third Image Saved")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_third_image_saved(self):  # AI Generated
        try:
            # [Verify] Check the name of the new image → It is page 3
            # Cases: TC-178
            result = [n.rsplit('.', 1)[0].rsplit('_collage_', 1)[-1] for n in type(self).files_new] == ['3']
            assert result, f"New images: {type(self).files_new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Return to Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_return_to_template_page(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap "x"
            # [Action] Tap "Discard"
            # [Action] Tap back button of the preview
            # [Verify] Return to Template Page
            self.edit.click(L.edit.swipe_collage.top_back)
            self.edit.is_exist(L.edit.swipe_collage.add_layer, 10)
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.exist_click(L.edit.swipe_collage.dialog_right, 3)
            self.edit.is_exist(L.edit.swipe_collage.use_template, 10)
            self.edit.click(L.edit.swipe_collage.top_back)
            result = self.edit.is_exist(L.edit.swipe_collage.title_swipe_collage, 10)
            assert result, "Did not return to the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Enter PRO Template Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_enter_pro_template_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "10 photos · 1 page" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_10_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Add Frame")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_add_frame(self):  # AI Generated
        try:
            # [Action] Tap "+"
            # [Action] Tap "Frame"
            # [Action] Tap a frame thumbnail
            # [Verify] Frame sheet closes
            self.edit.click(L.edit.swipe_collage.add_layer)
            self.edit.click(L.edit.swipe_collage.add_frame)
            self.edit.is_exist(L.edit.swipe_collage.frame_thumbnail_first, 20)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.frame_thumbnail_first)
            result = self.edit.is_not_exist(L.edit.swipe_collage.frame_list, 40)
            self._clear_focus()
            assert result, "Frame sheet did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Apply Texture")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_apply_texture(self):  # AI Generated
        try:
            # [Action] Tap "Background"
            # [Action] Tap "TEXTURE"
            # [Action] Tap a texture
            # [Action] Tap the collapse button
            # [Verify] Background sheet closes
            self.edit.click(L.edit.swipe_collage.tool_background)
            self.edit.click(L.edit.swipe_collage.tab_texture)
            self.edit.is_exist(L.edit.swipe_collage.texture_third, 15)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.texture_third)
            time.sleep(3)
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            result = self.edit.is_not_exist(L.edit.swipe_collage.textures, 5)
            assert result, "Background sheet did not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Export PRO Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_export_pro_template(self):  # AI Generated
        try:
            # [Action] Tap "v" of the Canvas
            # [Verify] Enter "Save & Share" page with no IAP page
            # Cases: TC-153
            type(self).files_base = self._saved_files()
            self.edit.click(L.edit.swipe_collage.apply)
            result_iap = not self.edit.is_exist(L.edit.swipe_collage.iap_title, 5)
            result_page = self.edit.is_exist(L.edit.swipe_collage.title_save_share, 30)
            assert result_iap, "IAP page shows"
            assert result_page, "Did not enter the Save & Share page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Save PRO Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_save_pro_template(self):  # AI Generated
        try:
            # [Action] Tap "Save"
            # [Verify] Image is saved
            # Cases: TC-153
            self.edit.click(L.edit.swipe_collage.save)
            new = self._wait_new_files(type(self).files_base, 1)
            type(self).is_iap_shown = self.edit.is_exist(L.edit.swipe_collage.iap_title, 2)
            assert len(new) == 1, f"New images: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("No IAP after Save")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_no_iap_after_save(self):  # AI Generated
        try:
            # [Verify] Check the IAP page after "Save" → No IAP page shows
            # Cases: TC-153
            result = not type(self).is_iap_shown
            assert result, "IAP page shows"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage export as a subscriber")
    @allure.title("Restore Free User")
    @report.exception_screenshot
    def test_06_03_swipe_collage_export_as_a_subscriber_restore_free_user(self):  # AI Generated
        try:
            # [Action] Turn off "Set to subscriber" in the debug settings
            # [Verify] Mine shows "Upgrade to Premium!"
            # debug switch of Settings > About, as the AI Enhance scenario (05_01_03) does it
            self._set_subscriber(False)
            result = self.main.is_exist(find_string('Upgrade to Premium'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, "Mine does not show Upgrade to Premium"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 9: Swipe Collage as a Free user  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Set Free User")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_set_free_user(self):  # AI Generated
        try:
            # [Action] Turn off "Set to subscriber" in the debug settings
            # [Verify] Mine shows "Upgrade to Premium!"
            # debug switch of Settings > About, as the AI Enhance scenario (05_01_03) does it
            self._set_subscriber(False)
            result = self.main.is_exist(find_string('Upgrade to Premium'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, "Mine does not show Upgrade to Premium"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("PRO Icon in Preview")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_pro_icon_in_preview(self):  # AI Generated
        try:
            # [Action] Tap the "10 photos · 1 page" template
            # [Verify] Template Preview shows a "PRO" icon
            # Cases: TC-025
            # Fails on 20.19.5 (90201950): only the card carries the crown, the preview none (ISS-SWC2-11)
            self._find_template(L.edit.swipe_collage.template_10_photos)
            self.edit.click(L.edit.swipe_collage.template_10_photos)
            self.edit.is_exist(L.edit.swipe_collage.use_template, 15)
            self.edit.is_not_exist(L.edit.swipe_collage.title_swipe_collage, 5)  # the crowned cards are behind
            result = self.edit.is_exist(L.edit.swipe_collage.premium_mark)
            assert result, "PRO icon is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Use PRO Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_use_pro_template(self):  # AI Generated
        try:
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            # Cases: TC-025
            self.edit.click(L.edit.swipe_collage.use_template)
            result = self.edit.is_exist(L.edit.swipe_collage.add_layer, 20)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("No IAP at Use Template")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_no_iap_at_use_template(self):  # AI Generated
        try:
            # [Verify] Check the IAP page → No IAP page shows
            # Cases: TC-025
            result = not self.edit.is_exist(L.edit.swipe_collage.iap_title, 2)
            assert result, "IAP page shows"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Export Shows IAP")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_export_shows_iap(self):  # AI Generated
        try:
            # [Action] Tap "v"
            # [Verify] IAP page "PhotoDirector Premium" shows
            # Cases: TC-149
            type(self).files_base = self._saved_files()
            self.edit.click(L.edit.swipe_collage.apply)
            result = self.edit.is_exist(L.edit.swipe_collage.iap_title, 30)
            assert result, "IAP page PhotoDirector Premium does not show"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Nothing Saved")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_nothing_saved(self):  # AI Generated
        try:
            # [Verify] Check the saved images → No new image is saved
            # Cases: TC-149
            time.sleep(3)
            new = self._new_files(type(self).files_base)
            assert not new, f"Saved before the IAP page: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Reenter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_reenter_template_page(self):  # AI Generated
        try:
            # [Action] Relaunch AP
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            # the IAP page is left by a relaunch: its moving carousel can hang a tap on its x
            self.driver.start_app(self.main.package_name)
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Enter Free Template Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_enter_free_template_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "3 photos · 1 page" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_3_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Fill Frames")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_fill_frames(self):  # AI Generated
        try:
            # [Action] Fill the 3 frames with photos
            # [Verify] Image tool bar shows
            self._open_picker(self.TOP_CELL)
            self._select_album()
            self._pick(1, 2, 3)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 15)
            assert result, "Frames are not filled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Open Removal")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_open_removal(self):  # AI Generated
        try:
            # [Action] Tap "Removal"
            # [Verify] Object Removal room opens with "Remove"
            # Cases: TC-061
            self._focus_image(self.TOP_CELL)
            self._tool(L.edit.swipe_collage.tool_removal)
            # two upsell dialogs come first: [Continue], then x ("Don't show again" is never ticked)
            self.edit.exist_click(L.edit.swipe_collage.upsell_continue, 10)
            self.edit.exist_click(L.edit.swipe_collage.intro_close, 5)
            result = self.edit.is_exist(L.edit.swipe_collage.removal_remove, 10)
            assert result, "Object Removal room did not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Removal Modes")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_removal_modes(self):  # AI Generated
        try:
            # [Verify] Check the removal modes → Show "Smart Select", "Manual" and "One-Tap"
            # Cases: TC-061
            results = [self.edit.is_exist(find_string(n)) for n in ('Smart Select', 'Manual', 'One-Tap')]
            assert all(results), f"Smart Select / Manual / One-Tap: {results}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Close Removal")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_close_removal(self):  # AI Generated
        try:
            # [Action] Tap "x" of the Removal room
            # [Verify] Return to Canvas
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.exist_click(L.edit.swipe_collage.dialog_right, 2)
            result = self.edit.is_not_exist(L.edit.swipe_collage.removal_remove, 10) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Open AI Enhance")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_open_ai_enhance(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance"
            # [Verify] Show "Standard" and "Advanced"
            # Cases: TC-062
            self._focus_image(self.TOP_CELL)
            self._tool(L.edit.swipe_collage.tool_ai_enhance)
            self.edit.exist_click(L.edit.swipe_collage.intro_close, 3)
            result_standard = self.edit.is_exist(L.edit.swipe_collage.enhance_standard, 10)
            result_advanced = self.edit.is_exist(L.edit.swipe_collage.enhance_advanced)
            assert result_standard, "Standard is not shown"
            assert result_advanced, "Advanced is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Enhance Button")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_enhance_button(self):  # AI Generated
        try:
            # [Verify] Check the "Enhance" button → "Enhance" is enabled
            # Cases: TC-062
            self.edit.click(L.edit.swipe_collage.enhance_standard)
            result = self.edit.is_exist(L.edit.swipe_collage.enhance_button) and self.edit.check_element_enabled(L.edit.swipe_collage.enhance_button)
            assert result, "Enhance is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Enhance Types")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_enhance_types(self):  # AI Generated
        try:
            # [Action] Tap "Advanced"
            # [Verify] Show "General", "Portrait" and "Anime"
            # Cases: TC-062
            self.edit.click(L.edit.swipe_collage.enhance_advanced)
            time.sleep(1)
            type(self).scenario_names = self._scenario_names()
            missing = [n for n in ('General', 'Portrait', 'Anime') if n not in type(self).scenario_names]
            assert not missing, f"Not listed: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Product and Scenery")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_product_and_scenery(self):  # AI Generated
        try:
            # [Verify] Check "Product" and "Scenery" → Both types are listed
            # Cases: TC-062
            missing = [n for n in ('Product', 'Scenery') if n not in type(self).scenario_names]
            assert not missing, f"Not listed: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Pets and Concert")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_pets_and_concert(self):  # AI Generated
        try:
            # [Verify] Check "Pets" and "Concert" → Both types are listed
            # Cases: TC-062
            missing = [n for n in ('Pets', 'Concert') if n not in type(self).scenario_names]
            assert not missing, f"Not listed: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage as a Free user")
    @allure.title("Close AI Enhance")
    @report.exception_screenshot
    def test_06_03_swipe_collage_as_a_free_user_close_ai_enhance(self):  # AI Generated
        try:
            # [Action] Tap "x" of the AI Enhance room
            # [Verify] Return to Canvas
            # Cases: TC-062
            self.edit.click(L.edit.swipe_collage.close)
            result = self.edit.is_not_exist(L.edit.swipe_collage.enhance_advanced, 10) and self.edit.is_exist(L.edit.swipe_collage.canvas)
            assert result, "Did not return to the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 10: Swipe Collage restore after force stop  ----------------- #

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            result = self.main.go_to_main_page()
            assert result, "Did not enter the launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Enter Template Page")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_enter_template_page(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] Enter Template Page
            result = self._enter_template_page()
            assert result, "Did not enter the Template Page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Enter Canvas")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_enter_canvas(self):  # AI Generated
        try:
            # [Action] Tap the "3 photos · 1 page" template
            # [Action] Tap "Use Template"
            # [Verify] Enter Canvas
            result = self._open_canvas(L.edit.swipe_collage.template_3_photos)
            assert result, "Did not enter the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Fill Frames")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_fill_frames(self):  # AI Generated
        try:
            # [Action] Fill the 3 frames with photos
            # [Verify] Image tool bar shows
            self._open_picker(self.TOP_CELL)
            self._select_album()
            self._pick(1, 2, 3)
            self.edit.click(L.edit.swipe_collage.picker_next)
            result = self.edit.is_exist(L.edit.swipe_collage.tool_adjustments, 15)
            assert result, "Frames are not filled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Make Edits")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_make_edits(self):  # AI Generated
        try:
            # [Action] Tap "Horizontal Flip"
            # [Action] Tap "Background"
            # [Action] Tap a color swatch
            # [Action] Tap the collapse button
            # [Verify] Canvas shows the edits
            self._clear_focus()
            pic_before = self._canvas_pic()
            self._focus_frame(self.TOP_CELL)
            self._tool(L.edit.swipe_collage.tool_horizontal_flip)
            self._clear_focus()
            self.edit.click(L.edit.swipe_collage.tool_background)
            self.edit.click(L.edit.swipe_collage.swatch_16)
            time.sleep(1)
            self.edit.click(L.edit.swipe_collage.sheet_collapse)
            type(self).pic_base = self._canvas_pic()
            result = self._differs(pic_before, type(self).pic_base)
            assert result, "Canvas does not show the edits"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("No Dialog at Launch")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_no_dialog_at_launch(self):  # AI Generated
        try:
            # [Action] Press Home
            # [Action] Force-stop AP
            # [Action] Launch AP
            # [Verify] No dialog pops up at launch
            # Cases: TC-036
            self.driver.driver.press_keycode(3)  # HOME: the draft is written when the app leaves the foreground
            time.sleep(3)
            self._force_stop()
            self.driver.start_app(self.main.package_name)
            result_launcher = self.main.is_exist(L.main.main_ui.home, 20)
            result_dialog = not self.main.is_exist(L.edit.swipe_collage.dialog_continue_title, 5)
            assert result_launcher, "Did not enter the launcher"
            assert result_dialog, "Continue editing dialog pops up at launch"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Continue Editing Dialog")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_continue_editing_dialog(self):  # AI Generated
        try:
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Verify] "Do you want to continue editing?" dialog pops up
            # Cases: TC-036
            self.main.enter_collage_mode()
            self.edit.click(L.edit.swipe_collage.entry_banner)
            result = self.edit.is_exist(L.edit.swipe_collage.dialog_continue_title, 10)
            assert result, "Continue editing dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Dialog Message")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_dialog_message(self):  # AI Generated
        try:
            # [Verify] Check the dialog message → Show "You have an unsaved image from a previous edit."
            # Cases: TC-036
            result = self.edit.is_exist(find_string('You have an unsaved image from a previous edit.'))
            assert result, "Dialog message is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Dialog Buttons")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_dialog_buttons(self):  # AI Generated
        try:
            # [Verify] Check the dialog buttons → Show "Cancel" and "Continue"
            # Cases: TC-036
            result_cancel = self.edit.check_text_match(L.edit.swipe_collage.dialog_left, 'Cancel')
            result_continue = self.edit.check_text_match(L.edit.swipe_collage.dialog_right, 'Continue')
            assert result_cancel, "Cancel is not shown"
            assert result_continue, "Continue is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Continue Editing")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_continue_editing(self):  # AI Generated
        try:
            # [Action] Tap "Continue"
            # [Verify] Canvas shows the edits made before Home
            # Cases: TC-037
            self.edit.click(L.edit.swipe_collage.dialog_right)
            self.edit.is_exist(L.edit.swipe_collage.add_layer, 20)
            self._clear_focus()
            result = self._same(type(self).pic_base, self._canvas_pic())
            assert result, "Canvas is not as it was when Home was pressed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Edit After Restore")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_edit_after_restore(self):  # AI Generated
        try:
            # [Action] Tap a frame
            # [Action] Tap "Vertical Flip"
            # [Verify] Frame is flipped
            self._focus_frame(self.TOP_CELL)
            self._tool(L.edit.swipe_collage.tool_vertical_flip)
            self._clear_focus()
            result = self._differs(type(self).pic_base, self._canvas_pic())
            assert result, "Frame was not flipped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Later Edits Not Restored")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_later_edits_not_restored(self):  # AI Generated
        try:
            # [Action] Force-stop AP
            # [Action] Launch AP
            # [Action] Tap "Collage"
            # [Action] Tap the Swipe Collage banner
            # [Action] Tap "Continue"
            # [Verify] Canvas shows only the edits made before Home
            # Cases: TC-037
            self._force_stop()  # in the foreground: the flip above never reaches the draft
            self.driver.start_app(self.main.package_name)
            self.main.enter_collage_mode()
            self.edit.click(L.edit.swipe_collage.entry_banner)
            result_dialog = self.edit.is_exist(L.edit.swipe_collage.dialog_continue_title, 10)
            assert result_dialog, "Continue editing dialog does not pop up"
            self.edit.click(L.edit.swipe_collage.dialog_right)
            self.edit.is_exist(L.edit.swipe_collage.add_layer, 20)
            self._clear_focus()
            result = self._same(type(self).pic_base, self._canvas_pic())
            assert result, "Canvas is not as it was when Home was pressed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Swipe Collage restore after force stop")
    @allure.title("Discard Draft")
    @report.exception_screenshot
    def test_06_03_swipe_collage_restore_after_force_stop_discard_draft(self):  # AI Generated
        try:
            # [Action] Tap "x"
            # [Action] Tap "Discard"
            # [Verify] Leave the Canvas
            self.edit.click(L.edit.swipe_collage.close)
            self.edit.exist_click(L.edit.swipe_collage.dialog_right, 3)
            result = self.edit.is_not_exist(L.edit.swipe_collage.add_layer, 10)
            assert result, "Did not leave the Canvas"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
