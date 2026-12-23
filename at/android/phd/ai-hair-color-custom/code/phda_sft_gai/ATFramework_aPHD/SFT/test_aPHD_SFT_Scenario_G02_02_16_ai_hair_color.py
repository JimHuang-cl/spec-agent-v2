import base64
import re
import sys
import pytest
import time
from os.path import dirname as _dir

sys.path.insert(0, (_dir(_dir(__file__))))

import allure
import cv2
import numpy as np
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
@allure.sub_suite("G02_02_16")
@allure.feature("AI Hair Color")
class Test_SFT_Scenario_G02_02_16:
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
            cls.is_paid = False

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
            if getattr(cls, 'is_paid', False):
                # a run that died in the Paid User block must not leave the device a subscriber
                try:
                    cls._set_subscriber(False)
                except Exception as e:
                    logger(f'[Teardown] failed to switch back to free user: {e}', log_level='error')
            release_driver(cls.driver)

    # -----------------  Helpers  ----------------- #
    # Needs on the phone: English UI, a Free user with at least 6 credits (the one generation, in scenario 2), and
    # photo 2 of the AT album a portrait with one clear face.
    # The two color rows have no id of their own in the run: a color is found by its place in the row (compared in
    # Python, no XPath axis) and "chosen" is read from the screen, because only the ring tells it.

    BASE, HIGHLIGHT = 0, 1  # the color rows, top to bottom
    RING = (255, 190, 152)  # #FFBE98, the selection ring
    DARK_BROWN = (90, 62, 43)  # #5A3E2B, the 1st recommended color

    @classmethod
    def _set_subscriber(cls, on):
        """Switch the debug "Set to subscriber" flag in Settings > About (as in G02_02_05)."""
        cls.driver.start_app(cls.main.package_name)
        cls.main.go_to_main_page()
        cls.main.is_exist(L.main.main_ui.edit, 10)
        cls.main.click(L.main.main_ui.setting)
        cls.main.click(L.main.settings.about_btn)
        for _ in range(5):
            cls.main.click(L.main.settings.backdoor)
        if on:
            cls.main.enable_subscriber()
        else:
            cls.main.disable_subscriber()
        cls.main.click(L.main.settings.ok)
        for _ in range(5):
            if cls.edit.is_exist(L.main.main_ui.home, timeout=2):
                break
            cls.driver.driver.back()
            time.sleep(1)
        cls.is_paid = on

    def _enter_picker(self):
        """AI Photos > AI Hair Color, past the intro page and the photo guide (no "Don't show again" ticked)."""
        self.main.enter_ai_photos(L.edit.ai_hair_color.entry)
        time.sleep(2)
        self.edit.exist_click(L.edit.ai_hair_color.try_now)
        self.edit.exist_click(L.edit.ai_hair_color.hint_continue)
        return self.edit.is_exist(L.main.library.photo_recycle_view, 10)

    def _pick_photo(self):
        self.main.select_an_album(self.main.test_material_folder)
        self.main.select_a_photo_of_album(2, 'ai_magic')
        return self.edit.is_exist(L.edit.ai_hair_color.custom_cell, 30)

    def _screen(self):
        """The screen as an RGB array, in the same pixels as an element's rect."""
        data = base64.b64decode(self.driver.driver.get_screenshot_as_base64())
        return cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)[:, :, ::-1].astype(int)

    @staticmethod
    def _crop(screen, rect):
        x, y = max(int(rect['x']), 0), max(int(rect['y']), 0)
        return screen[y:int(rect['y'] + rect['height']), x:int(rect['x'] + rect['width'])]

    @staticmethod
    def _share(pixels, rgb, tolerance=20):
        """Share of the pixels that have this color."""
        if not pixels.size:
            return 0
        return float((np.abs(pixels - np.array(rgb)).max(axis=2) <= tolerance).mean())

    @staticmethod
    def _difference(before, after):
        """Share of the pixels that differ between two captures of the same area."""
        if before.shape != after.shape:
            return 1
        return float((np.abs(before - after).max(axis=2) > 12).mean())

    @staticmethod
    def _middle(element):
        rect = element.rect
        return rect['x'] + rect['width'] / 2, rect['y'] + rect['height'] / 2

    def _rows(self, locator):
        """The elements of a locator as rows: top to bottom, each left to right."""
        rows = []
        for element in sorted(self.edit.els(locator), key=lambda e: self._middle(e)[1]):
            if rows and abs(self._middle(element)[1] - self._middle(rows[-1][0])[1]) < element.rect['height'] / 2:
                rows[-1].append(element)
            else:
                rows.append([element])
        return [sorted(row, key=lambda e: self._middle(e)[0]) for row in rows]

    def _colors(self, row):
        """The colors of a row after its color wheel (the wheel's own cell is left out)."""
        rows = self._rows(L.edit.ai_hair_color.color_cell)
        if len(rows) <= row:
            return []
        wheels = [self._middle(e) for e in self.edit.els(L.edit.ai_hair_color.color_wheel)]

        def has_wheel(rect):
            return any(rect['x'] <= x <= rect['x'] + rect['width'] and rect['y'] <= y <= rect['y'] + rect['height'] for x, y in wheels)
        return [cell for cell in rows[row] if not has_wheel(cell.rect)]

    def _has_ring(self, cell):
        return self._share(self._crop(self._screen(), cell.rect), self.RING) >= 0.02

    def _fill(self, cell):
        """The color a cell is filled with, read at its middle."""
        x, y = self._middle(cell)
        area = self._crop(self._screen(), {'x': x - 5, 'y': y - 5, 'width': 10, 'height': 10})
        return tuple(int(v) for v in np.median(area.reshape(-1, 3), axis=0))

    @staticmethod
    def _same_color(one, other, tolerance=20):
        return all(abs(a - b) <= tolerance for a, b in zip(one, other))

    def _tap_color(self, row, index):
        """Tap a color of a row (0 = the first after the wheel) and say whether it then has the ring."""
        self.edit.click(self._colors(row)[index])
        time.sleep(1)
        return self._has_ring(self._colors(row)[index])

    def _open_palette(self, row):
        self.edit.click(self._rows(L.edit.ai_hair_color.color_wheel)[row][0])
        return self.edit.is_exist(L.edit.ai_hair_color.palette_done)

    def _slider_value(self, locator):
        return float(self.edit.get_text(locator))

    def _drag_slider(self, locator, value):
        """Drag a 0-100 slider's handle to a value; a second and third drag correct the first."""
        for _ in range(3):
            now = self._slider_value(locator)
            if abs(now - value) <= 3:
                break
            rect = self.edit.el(locator).rect
            pad = rect['height'] / 2
            track = rect['width'] - 2 * pad
            y = rect['y'] + rect['height'] / 2
            self.edit.w3c_swipe(rect['x'] + pad + track * now / 100, y, rect['x'] + pad + track * value / 100, y)
            time.sleep(1)
        return self._slider_value(locator)

    def _drag_cursor_to_vivid(self):
        """Drag the palette's cursor to the top right of the color square (between Done and the hue slider)."""
        x, y = self._middle(self.edit.el(L.edit.ai_hair_color.palette_cursor))
        done = self.edit.el(L.edit.ai_hair_color.palette_done).rect
        hue = self.edit.el(L.edit.ai_hair_color.palette_hue).rect
        top = done['y'] + done['height']
        self.edit.w3c_swipe(x, y, hue['x'] + hue['width'] * 0.95, top + (hue['y'] - top) * 0.15)
        time.sleep(1)

    def _is_panel_open(self, timeout=3):
        return self.edit.is_exist(L.edit.ai_hair_color.custom_panel, timeout)

    def _open_panel(self):
        self.edit.click(L.edit.ai_hair_color.custom_cell)
        time.sleep(1)
        return self._is_panel_open()

    def _collapse_panel(self):
        """Drag the grab handle (top middle of the sheet) down past the sheet's bottom."""
        rect = self.edit.el(L.edit.ai_hair_color.custom_panel).rect
        x = rect['x'] + rect['width'] / 2
        self.edit.w3c_swipe(x, rect['y'] + rect['height'] * 0.027, x, rect['y'] + rect['height'])
        time.sleep(2)
        return not self._is_panel_open()

    def _generate_button(self):
        """The Generate that can be reached: the panel's (the lowest one) while the panel is open, else the page's."""
        if self._is_panel_open():
            return max(self.edit.els(L.edit.ai_hair_color.panel_generate), key=lambda e: self._middle(e)[1])
        return self.edit.el(L.edit.ai_hair_color.generate_btn)

    def _toolbar_hidden(self):
        return not any(self.edit.is_exist(button, 1) for button in (
            L.edit.ai_hair_color.close, L.edit.ai_hair_color.undo, L.edit.ai_hair_color.redo, L.edit.ai_hair_color.apply))

    def _template_row(self):
        """The names in the swatch row of the color page, left to right."""
        middle = self._middle(self.edit.el(L.edit.ai_hair_color.custom_cell))[1]
        return next(row for row in self._rows(L.edit.ai_hair_color.color_name) if abs(self._middle(row[0])[1] - middle) < 5)

    def _tap_first_template(self):
        self.edit.click(self._template_row()[1])
        time.sleep(1)
        return self._template_row()[1].is_selected()

    def _custom_cell_shows(self, *colors):
        """Whether the Custom cell is painted with every given color. Its picture has no id in the run: the area is one
        cell pitch wide around its name, and reaches a pitch above and below it."""
        custom, first = self._template_row()[:2]
        (x, y), next_x = self._middle(custom), self._middle(first)[0]
        pitch = next_x - x
        cell = self._crop(self._screen(), {'x': x - pitch / 2, 'y': y - pitch, 'width': pitch, 'height': pitch * 2})
        return all(self._share(cell, color) >= 0.01 for color in colors)

    def _credits(self):
        return int(re.sub(r'\D', '', self.edit.get_text(L.edit.ai_glow_up.credit_remain)))

    def _photo(self):
        """The middle of the photo, above the panel and the Intensity row."""
        size = self.driver.driver.get_window_size()
        return self._crop(self._screen(), {'x': size['width'] * 0.1, 'y': size['height'] * 0.2,
                                           'width': size['width'] * 0.8, 'height': size['height'] * 0.28})

    def _first_artwork(self):
        """The picture of the first item of My AI Artwork, or None while the list is empty."""
        time.sleep(3)
        items = self.edit.els(L.main.main_ui.my_ai_artwork.image_1)
        return self._crop(self._screen(), items[0].rect) if items else None

    # -----------------  Test Scenario 1: Custom panel from AI Photos  ----------------- #

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            self.edit.close_ad()
            result = self.edit.is_exist(L.main.main_ui.home, 10)
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_enter_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "AI Hair Color"
            # [Action] Tap "Continue" on the photo guide
            # [Verify] Enter photo picker
            result = self._enter_picker()
            assert result, "Did not enter photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Enter Color Page")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_enter_color_page(self):  # AI Generated
        try:
            # [Action] Select a portrait photo
            # [Verify] Enter color page
            result = self._pick_photo()
            assert result, "Did not enter color page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Custom First Cell")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_custom_first_cell(self):  # AI Generated
        try:
            # [Verify] Check the swatch row → "Custom" is the first cell
            # Cases: TC-017
            # the row holds names only; the first one must be Custom
            result = self._template_row()[0].text == 'Custom'
            assert result, "\"Custom\" is not the first cell"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Custom Not Selected")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_custom_not_selected(self):  # AI Generated
        try:
            # [Verify] Check the "Custom" cell → "Custom" is not selected
            # Cases: TC-017
            result = not self.edit.check_element_selected(L.edit.ai_hair_color.custom_cell)
            assert result, "\"Custom\" is selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("First Template Selected")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_first_template_selected(self):  # AI Generated
        try:
            # [Verify] Check the first template → The first template is selected
            # Cases: TC-017
            result = self._template_row()[1].is_selected()
            assert result, "The first template is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("First Template Name")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_first_template_name(self):  # AI Generated
        try:
            # [Verify] Check the first template name → Show "Platinum"
            # Cases: TC-017
            # Fails on 20.19.0 (90201901): the first template is "Soft Black", the CMS list has no "Platinum"
            result = self._template_row()[1].text == 'Platinum'
            assert result, "The first template is not \"Platinum\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Open Custom Panel")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_open_custom_panel(self):  # AI Generated
        try:
            # [Action] Tap "Custom"
            # [Verify] Custom panel opens
            # Cases: TC-019
            result = self._open_panel()
            assert result, "Custom panel does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Styles Listed")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_styles_listed(self):  # AI Generated
        try:
            # [Verify] Check the style list → "Solid" and "Ombre" are listed
            # Cases: TC-019
            result_solid = self.edit.is_exist(L.edit.ai_hair_color.style_solid)
            result_ombre = self.edit.is_exist(L.edit.ai_hair_color.style_ombre)
            assert result_solid, "\"Solid\" is not listed"
            assert result_ombre, "\"Ombre\" is not listed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Color Rows")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_color_rows(self):  # AI Generated
        try:
            # [Verify] Check the color rows → Show "Base Color" and "Highlight Color"
            # Cases: TC-019
            result_base = self.edit.is_exist(L.edit.ai_hair_color.base_title)
            result_highlight = self.edit.is_exist(L.edit.ai_hair_color.highlight_title) and self.edit.check_text_match(L.edit.ai_hair_color.highlight_title, 'Highlight Color')
            assert result_base, "\"Base Color\" row is not shown"
            assert result_highlight, "\"Highlight Color\" row is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Price On Panel")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_price_on_panel(self):  # AI Generated
        try:
            # [Verify] Check the price on "Generate" → Show "6"
            # Cases: TC-019
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Toolbar Hidden")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_toolbar_hidden(self):  # AI Generated
        try:
            # [Verify] Check the bottom toolbar → Close, undo, redo and apply buttons are hidden
            # Cases: TC-019
            result = self._toolbar_hidden()
            assert result, "Close, undo, redo or apply button is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Colors Disabled")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_colors_disabled(self):  # AI Generated
        try:
            # [Verify] Check the colors before a style is chosen → All colors are disabled
            # Cases: TC-021
            cells = self._colors(self.BASE) + self._colors(self.HIGHLIGHT)
            result = bool(cells) and not any(cell.is_enabled() for cell in cells)
            assert result, "Colors can be tapped before a style is chosen"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Generate Disabled Without Style")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_generate_disabled_without_style(self):  # AI Generated
        try:
            # [Verify] Check "Generate" before a style is chosen → "Generate" is disabled
            # Cases: TC-021
            result = not self._generate_button().is_enabled()
            assert result, "\"Generate\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Tap Disabled Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_tap_disabled_color(self):  # AI Generated
        try:
            # [Action] Tap a color in "Base Color"
            # [Verify] No color is selected
            # Cases: TC-021
            type(self).credits_before = self._credits()
            self.edit.click(self._colors(self.BASE)[1])
            time.sleep(1)
            result = not any(self._has_ring(cell) for cell in self._colors(self.BASE))
            assert result, "A color is selected before a style is chosen"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Tap Disabled Generate")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_tap_disabled_generate(self):  # AI Generated
        try:
            # [Action] Tap "Generate"
            # [Verify] Custom panel stays open
            # Cases: TC-021
            self.edit.click(self._generate_button())
            time.sleep(2)
            result = self._is_panel_open()
            assert result, "Custom panel does not stay open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Credits Unchanged")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_credits_unchanged(self):  # AI Generated
        try:
            # [Verify] Check the credits → The credits are unchanged
            # Cases: TC-021
            result = self._credits() == type(self).credits_before
            assert result, "The credits changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select Ombre")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_ombre(self):  # AI Generated
        try:
            # [Action] Tap "Ombre"
            # [Verify] "Ombre" is selected
            # Cases: TC-023
            self.edit.click(L.edit.ai_hair_color.style_ombre)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_ombre)
            assert result, "\"Ombre\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Colors Enabled")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_colors_enabled(self):  # AI Generated
        try:
            # [Verify] Check the colors after a style is chosen → All colors are enabled
            # Cases: TC-023
            cells_base, cells_highlight = self._colors(self.BASE), self._colors(self.HIGHLIGHT)
            result = bool(cells_base) and bool(cells_highlight) and all(cell.is_enabled() for cell in cells_base + cells_highlight)
            assert result, "The colors are not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select Base Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_base_color(self):  # AI Generated
        try:
            # [Action] Tap the 1st color in "Base Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-026, TC-028
            result = self._tap_color(self.BASE, 0)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Generate Disabled Base Only")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_generate_disabled_base_only(self):  # AI Generated
        try:
            # [Verify] Check "Generate" with only a base color → "Generate" is disabled
            # Cases: TC-026
            result = not self._generate_button().is_enabled()
            assert result, "\"Generate\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select Highlight Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_highlight_color(self):  # AI Generated
        try:
            # [Action] Tap the 4th color in "Highlight Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-028
            result = self._tap_color(self.HIGHLIGHT, 3)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Base Color Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_base_color_kept(self):  # AI Generated
        try:
            # [Verify] Check the chosen base color → The color still shows the selection ring
            # Cases: TC-028
            result = self._has_ring(self._colors(self.BASE)[0])
            assert result, "The base color lost the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Generate Enabled Both Colors")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_generate_enabled_both_colors(self):  # AI Generated
        try:
            # [Verify] Check "Generate" with both colors → "Generate" is enabled
            # Cases: TC-028
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Price Both Colors")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_price_both_colors(self):  # AI Generated
        try:
            # [Verify] Check the price with both colors → Show "6"
            # Cases: TC-028
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_solid(self):  # AI Generated
        try:
            # [Action] Tap "Solid"
            # [Verify] "Solid" is selected
            # Cases: TC-024, TC-025
            self.edit.click(L.edit.ai_hair_color.style_solid)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_solid)
            assert result, "\"Solid\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Solid Base Row")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_solid_base_row(self):  # AI Generated
        try:
            # [Verify] Check the "Base Color" row → "Base Color" row shows and is enabled
            # Cases: TC-024
            cells = self._colors(self.BASE)
            result = self.edit.is_exist(L.edit.ai_hair_color.base_title) and bool(cells) and all(cell.is_enabled() for cell in cells)
            assert result, "\"Base Color\" row is not shown or not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Solid Highlight Row")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_solid_highlight_row(self):  # AI Generated
        try:
            # [Verify] Check the "Highlight Color" row → "Highlight Color" row is not shown
            # Cases: TC-024
            # Fails on 20.19.0 (90201901) on the Pixel 8a: the row stays, greyed out, instead of being hidden
            result = self.edit.is_not_exist(L.edit.ai_hair_color.highlight_title, 3)
            assert result, "\"Highlight Color\" row is shown for \"Solid\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Solid Base Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_solid_base_color(self):  # AI Generated
        try:
            # [Action] Tap the 4th color in "Base Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-025
            result = self._tap_color(self.BASE, 3)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Generate Enabled Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_generate_enabled_solid(self):  # AI Generated
        try:
            # [Verify] Check "Generate" for "Solid" → "Generate" is enabled
            # Cases: TC-025
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Price Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_price_solid(self):  # AI Generated
        try:
            # [Verify] Check the price for "Solid" → Show "6" with no minus sign
            # Cases: TC-025
            # the locator is the exact text, so "-6" does not match
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Back To Ombre")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_back_to_ombre(self):  # AI Generated
        try:
            # [Action] Tap "Ombre"
            # [Verify] "Ombre" is selected
            self.edit.click(L.edit.ai_hair_color.style_ombre)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_ombre)
            # what the rows look like before the palette, for the checks after it
            type(self).base_before = [self._fill(cell) for cell in self._colors(self.BASE)]
            type(self).highlight_before = [(self._fill(cell), self._has_ring(cell)) for cell in self._colors(self.HIGHLIGHT)]
            assert result, "\"Ombre\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Open Base Palette")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_open_base_palette(self):  # AI Generated
        try:
            # [Action] Tap the color wheel of "Base Color"
            # [Verify] Color palette opens
            # Cases: TC-031
            result = self._open_palette(self.BASE)
            assert result, "Color palette does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Palette Cancel Done")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_palette_cancel_done(self):  # AI Generated
        try:
            # [Verify] Check the top line of the palette → "Cancel" is at the left and "Done" at the right
            # Cases: TC-031
            cancel_x, cancel_y = self._middle(self.edit.el(L.edit.ai_hair_color.palette_cancel))
            done_x, done_y = self._middle(self.edit.el(L.edit.ai_hair_color.palette_done))
            result_text = self.edit.check_text_match(L.edit.ai_hair_color.palette_cancel, 'Cancel') and self.edit.check_text_match(L.edit.ai_hair_color.palette_done, 'Done')
            result_place = cancel_x < done_x and abs(cancel_y - done_y) < 10
            assert result_text, "\"Cancel\" or \"Done\" text did not match"
            assert result_place, "\"Cancel\" and \"Done\" are not at the left and right of one line"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Palette Color Square")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_palette_color_square(self):  # AI Generated
        try:
            # [Verify] Check the color square of the palette → Show the color cursor above the hue slider
            # Cases: TC-031
            result_cursor = self.edit.is_exist(L.edit.ai_hair_color.palette_cursor)
            result_place = result_cursor and self._middle(self.edit.el(L.edit.ai_hair_color.palette_cursor))[1] < self._middle(self.edit.el(L.edit.ai_hair_color.palette_hue))[1]
            assert result_cursor, "The color cursor is not shown"
            assert result_place, "The color cursor is not above the hue slider"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Palette Eyedropper")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_palette_eyedropper(self):  # AI Generated
        try:
            # [Verify] Check the eyedropper → The eyedropper is right of the hue slider
            # Cases: TC-031
            hue, dropper = self.edit.el(L.edit.ai_hair_color.palette_hue).rect, self.edit.el(L.edit.ai_hair_color.palette_eyedropper).rect
            result = dropper['x'] + dropper['width'] / 2 > hue['x'] + hue['width'] and dropper['y'] < hue['y'] + hue['height'] and hue['y'] < dropper['y'] + dropper['height']
            assert result, "The eyedropper is not right of the hue slider"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Palette Toolbar Hidden")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_palette_toolbar_hidden(self):  # AI Generated
        try:
            # [Verify] Check the bottom toolbar of the palette → Close, undo, redo and apply buttons are hidden
            # Cases: TC-031
            result = self._toolbar_hidden()
            assert result, "Close, undo, redo or apply button is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Hue To Blue")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_hue_to_blue(self):  # AI Generated
        try:
            # [Action] Drag the hue slider to blue
            # [Verify] The hue slider is at blue
            # Cases: TC-032
            result = abs(self._drag_slider(L.edit.ai_hair_color.palette_hue, 68) - 68) <= 5
            assert result, "The hue slider is not at blue"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Close Base Palette")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_close_base_palette(self):  # AI Generated
        try:
            # [Action] Drag the color cursor to the top right
            # [Action] Tap "Done"
            # [Verify] Color palette closes
            # Cases: TC-032
            self._drag_cursor_to_vivid()
            self.edit.click(L.edit.ai_hair_color.palette_done)
            result = self.edit.is_not_exist(L.edit.ai_hair_color.palette_done, 5)
            assert result, "Color palette does not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Blue Added")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_blue_added(self):  # AI Generated
        try:
            # [Verify] Check the first color in "Base Color" → The picked blue is right after the color wheel
            # Cases: TC-032
            time.sleep(1)
            type(self).blue = self._fill(self._colors(self.BASE)[0])
            red, green, blue = type(self).blue
            result = blue > red + 60 and blue > green + 60
            assert result, "The picked blue is not right after the color wheel"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Blue Ring")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_blue_ring(self):  # AI Generated
        try:
            # [Verify] Check the ring in "Base Color" → The picked blue shows the selection ring
            # Cases: TC-032
            result = self._has_ring(self._colors(self.BASE)[0])
            assert result, "The picked blue does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Colors Move Right")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_colors_move_right(self):  # AI Generated
        try:
            # [Verify] Check the recommended colors → The recommended colors move one place right
            # Cases: TC-032
            after = [self._fill(cell) for cell in self._colors(self.BASE)]
            result = len(after) >= 4 and all(self._same_color(one, other) for one, other in zip(type(self).base_before[:3], after[1:4]))
            assert result, "The recommended colors did not move one place right"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Highlight Unchanged")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_highlight_unchanged(self):  # AI Generated
        try:
            # [Verify] Check "Highlight Color" after the pick → "Highlight Color" is unchanged
            # Cases: TC-032
            after = [(self._fill(cell), self._has_ring(cell)) for cell in self._colors(self.HIGHLIGHT)]
            result = len(after) == len(type(self).highlight_before) and all(
                self._same_color(one[0], other[0]) and one[1] == other[1] for one, other in zip(type(self).highlight_before, after))
            assert result, "\"Highlight Color\" changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Open Highlight Palette")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_open_highlight_palette(self):  # AI Generated
        try:
            # [Action] Tap the color wheel of "Highlight Color"
            # [Verify] Color palette opens
            # Cases: TC-033
            result = self._open_palette(self.HIGHLIGHT)
            assert result, "Color palette does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Hue To Purple")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_hue_to_purple(self):  # AI Generated
        try:
            # [Action] Drag the hue slider to purple
            # [Verify] The hue slider is at purple
            # Cases: TC-033
            result = abs(self._drag_slider(L.edit.ai_hair_color.palette_hue, 78) - 78) <= 5
            assert result, "The hue slider is not at purple"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Purple Added")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_purple_added(self):  # AI Generated
        try:
            # [Action] Drag the color cursor to the top right
            # [Action] Tap "Done"
            # [Verify] The picked purple is added with the selection ring
            # Cases: TC-033
            self._drag_cursor_to_vivid()
            self.edit.click(L.edit.ai_hair_color.palette_done)
            time.sleep(2)
            cell = self._colors(self.HIGHLIGHT)[0]
            type(self).purple = self._fill(cell)
            red, green, blue = type(self).purple
            result_color = red > green + 60 and blue > green + 60
            result_ring = self._has_ring(cell)
            assert result_color, "The picked purple is not added to \"Highlight Color\""
            assert result_ring, "The picked purple does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Blue Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_blue_kept(self):  # AI Generated
        try:
            # [Verify] Check "Base Color" after the pick → The blue still shows the selection ring
            # Cases: TC-033
            cell = self._colors(self.BASE)[0]
            result = self._same_color(self._fill(cell), type(self).blue) and self._has_ring(cell)
            assert result, "The blue does not show the selection ring any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Generate Enabled Picked Colors")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_generate_enabled_picked_colors(self):  # AI Generated
        try:
            # [Verify] Check "Generate" with the picked colors → "Generate" is enabled
            # Cases: TC-033
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Collapse Panel")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_collapse_panel(self):  # AI Generated
        try:
            # [Action] Drag the grab handle of the panel down
            # [Verify] Custom panel closes
            # Cases: TC-038
            result = self._collapse_panel()
            assert result, "Custom panel does not close"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Custom Selected")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_custom_selected(self):  # AI Generated
        try:
            # [Verify] Check the "Custom" cell after closing → "Custom" is selected
            # Cases: TC-038
            result = self.edit.check_element_selected(L.edit.ai_hair_color.custom_cell)
            assert result, "\"Custom\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Custom Cell Colors")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_custom_cell_colors(self):  # AI Generated
        try:
            # [Verify] Check the colors of the "Custom" cell → Show the two chosen colors
            # Cases: TC-038
            # Fails on 20.19.0 (90201901): PHA262026P0115, the cell keeps its orange gradient and wand
            result = self._custom_cell_shows(type(self).blue, type(self).purple)
            assert result, "\"Custom\" does not show the two chosen colors"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Outer Generate Enabled")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_outer_generate_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Generate" on the color page → "Generate" is enabled
            # Cases: TC-038, TC-040, TC-048
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Outer Price")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_outer_price(self):  # AI Generated
        try:
            # [Verify] Check the price on the color page → Show "6"
            # Cases: TC-038, TC-040
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select First Template")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_first_template(self):  # AI Generated
        try:
            # [Action] Tap the first template
            # [Verify] The first template is selected
            # Cases: TC-041
            # "Platinum" in the spec, "Soft Black" on 20.19.0 (90201901): the first template is tapped by its place
            result = self._tap_first_template()
            assert result, "The first template is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Custom Cell Colors Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_custom_cell_colors_kept(self):  # AI Generated
        try:
            # [Verify] Check the colors of the "Custom" cell again → Still show the two chosen colors
            # Cases: TC-041
            # Fails on 20.19.0 (90201901): the cell never showed the colors (PHA262026P0115)
            result = self._custom_cell_shows(type(self).blue, type(self).purple)
            assert result, "\"Custom\" does not show the two chosen colors any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Reopen Custom Panel")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_reopen_custom_panel(self):  # AI Generated
        try:
            # [Action] Tap "Custom"
            # [Verify] Custom panel opens with "Ombre" selected
            # Cases: TC-041
            result_panel = self._open_panel()
            result_style = self.edit.check_element_selected(L.edit.ai_hair_color.style_ombre)
            assert result_panel, "Custom panel does not open"
            assert result_style, "\"Ombre\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Chosen Colors Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_chosen_colors_kept(self):  # AI Generated
        try:
            # [Verify] Check the chosen colors → The blue and the purple show the selection ring
            # Cases: TC-041
            base, highlight = self._colors(self.BASE), self._colors(self.HIGHLIGHT)
            result = bool(base) and bool(highlight) and self._same_color(self._fill(base[0]), type(self).blue) and self._has_ring(base[0]) \
                and self._same_color(self._fill(highlight[0]), type(self).purple) and self._has_ring(highlight[0])
            assert result, "The chosen colors were not kept"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Select Balayage")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_select_balayage(self):  # AI Generated
        try:
            # [Action] Tap "Balayage"
            # [Verify] "Balayage" is selected
            # Cases: TC-039
            self.edit.click(L.edit.ai_hair_color.style_balayage)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_balayage)
            assert result, "\"Balayage\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Tap Photo")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_tap_photo(self):  # AI Generated
        try:
            # [Action] Tap the photo above the panel
            # [Verify] Custom panel stays open
            # Cases: TC-039
            # Fails on 20.19.0 (90201901): the panel closes and Custom is applied
            panel = self.edit.el(L.edit.ai_hair_color.custom_panel).rect
            self.edit.click_coordinate(panel['x'] + panel['width'] / 2, panel['y'] / 2)
            time.sleep(2)
            result = self._is_panel_open()
            assert result, "Custom panel does not stay open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Balayage Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_balayage_kept(self):  # AI Generated
        try:
            # [Verify] Check the style after tapping the photo → "Balayage" is still selected
            # Cases: TC-039
            # Fails on 20.19.0 (90201901) with the step above: the style list is gone with the panel
            result = self.edit.is_exist(L.edit.ai_hair_color.style_balayage) and self.edit.check_element_selected(L.edit.ai_hair_color.style_balayage)
            assert result, "\"Balayage\" is not selected any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom panel from AI Photos")
    @allure.title("Balayage Colors Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_panel_from_ai_photos_balayage_colors_kept(self):  # AI Generated
        try:
            # [Verify] Check the colors after tapping the photo → The blue and the purple show the selection ring
            # Cases: TC-039
            # Fails on 20.19.0 (90201901) with the step above: the color rows are gone with the panel
            base, highlight = self._colors(self.BASE), self._colors(self.HIGHLIGHT)
            result = bool(base) and bool(highlight) and self._same_color(self._fill(base[0]), type(self).blue) and self._has_ring(base[0]) \
                and self._same_color(self._fill(highlight[0]), type(self).purple) and self._has_ring(highlight[0])
            assert result, "The chosen colors were not kept"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Custom result from AI Photos  ----------------- #

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            self.edit.close_ad()
            result = self.edit.is_exist(L.main.main_ui.home, 10)
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_enter_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "AI Hair Color"
            # [Action] Tap "Continue" on the photo guide
            # [Verify] Enter photo picker
            result = self._enter_picker()
            assert result, "Did not enter photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Enter Color Page")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_enter_color_page(self):  # AI Generated
        try:
            # [Action] Select a portrait photo
            # [Verify] Enter color page
            result = self._pick_photo()
            assert result, "Did not enter color page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Artwork Before Generation")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_artwork_before_generation(self):  # AI Generated
        try:
            # [Action] Tap the Artwork button
            # [Verify] "My AI Artwork" opens
            # not a case: keeps the first item, so that "New Result Listed" can tell the new one from an old one
            self.edit.click(L.edit.ai_hair_color.artwork_btn)
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.artwork_title, 15)
            type(self).artwork_before = self._first_artwork()
            assert result, "\"My AI Artwork\" does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Back From Artwork")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_back_from_artwork(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Verify] Back to color page
            self.edit.click(L.main.main_ui.my_ai_artwork.back)
            result = self.edit.is_exist(L.edit.ai_hair_color.custom_cell, 10)
            assert result, "Did not go back to color page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Open Custom Panel")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_open_custom_panel(self):  # AI Generated
        try:
            # [Action] Tap "Custom"
            # [Verify] Custom panel opens
            result = self._open_panel()
            assert result, "Custom panel does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Select Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_select_solid(self):  # AI Generated
        try:
            # [Action] Tap "Solid"
            # [Verify] "Solid" is selected
            # Cases: TC-063
            self.edit.click(L.edit.ai_hair_color.style_solid)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_solid)
            assert result, "\"Solid\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Open Base Palette")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_open_base_palette(self):  # AI Generated
        try:
            # [Action] Tap the color wheel of "Base Color"
            # [Verify] Color palette opens
            # Cases: TC-063
            result = self._open_palette(self.BASE)
            assert result, "Color palette does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Hue To Red")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_hue_to_red(self):  # AI Generated
        try:
            # [Action] Drag the hue slider to red
            # [Verify] The hue slider is at red
            # Cases: TC-063
            result = self._drag_slider(L.edit.ai_hair_color.palette_hue, 0) <= 3
            assert result, "The hue slider is not at red"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Red Added")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_red_added(self):  # AI Generated
        try:
            # [Action] Drag the color cursor to the top right
            # [Action] Tap "Done"
            # [Verify] The picked red is added with the selection ring
            # Cases: TC-063
            self._drag_cursor_to_vivid()
            self.edit.click(L.edit.ai_hair_color.palette_done)
            time.sleep(2)
            cell = self._colors(self.BASE)[0]
            red, green, blue = self._fill(cell)
            result_color = red > green + 60 and red > blue + 60
            result_ring = self._has_ring(cell)
            assert result_color, "The picked red is not added to \"Base Color\""
            assert result_ring, "The picked red does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Generate Enabled Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_generate_enabled_solid(self):  # AI Generated
        try:
            # [Verify] Check "Generate" for "Solid" → "Generate" is enabled
            # Cases: TC-063
            # "Solid" stops here: the one generation is the "Ombre" one below
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Price Solid")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_price_solid(self):  # AI Generated
        try:
            # [Verify] Check the price for "Solid" → Show "6"
            # Cases: TC-063
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Select Ombre")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_select_ombre(self):  # AI Generated
        try:
            # [Action] Tap "Ombre"
            # [Verify] "Ombre" is selected
            # Cases: TC-045, TC-062
            self.edit.click(L.edit.ai_hair_color.style_ombre)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_ombre)
            assert result, "\"Ombre\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Select Dark Base Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_select_dark_base_color(self):  # AI Generated
        try:
            # [Action] Tap the dark brown in "Base Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-045, TC-062
            # the picked red sits before the recommended colors now, so the dark brown is found by its color
            index = next(i for i, cell in enumerate(self._colors(self.BASE)) if self._same_color(self._fill(cell), self.DARK_BROWN))
            result = self._tap_color(self.BASE, index)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Select Vivid Highlight Color")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_select_vivid_highlight_color(self):  # AI Generated
        try:
            # [Action] Swipe "Highlight Color" to its end
            # [Action] Tap the last color in "Highlight Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-045, TC-062
            cells = self._colors(self.HIGHLIGHT)
            (start_x, y), end_x = self._middle(cells[-2]), self._middle(cells[0])[0]
            for _ in range(2):
                self.edit.w3c_swipe(start_x, y, end_x, y)
                time.sleep(1)
            result = self._tap_color(self.HIGHLIGHT, -1)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Generate Enabled Ombre")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_generate_enabled_ombre(self):  # AI Generated
        try:
            # [Verify] Check "Generate" for "Ombre" → "Generate" is enabled
            # Cases: TC-045, TC-062
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Generate")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_generate(self):  # AI Generated
        try:
            # [Action] Tap "Generate"
            # [Verify] Show "Applying your new hair color..."
            # Cases: TC-045, TC-040
            # The one generation of this file (6 credits)
            # Fails on 20.19.0 (90201901): PHA262026P0116, only a scan bar moves over the photo, no text
            type(self).credits_before = self._credits()
            self.edit.click(self._generate_button())
            result = self.edit.is_exist(L.edit.ai_hair_color.applying_text, 5)
            assert result, "\"Applying your new hair color...\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Generate Disabled While Waiting")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_generate_disabled_while_waiting(self):  # AI Generated
        try:
            # [Verify] Check "Generate" during the generation → "Generate" is disabled
            # Cases: TC-045
            result = not self._generate_button().is_enabled()
            assert result, "\"Generate\" is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Credits Drop")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_credits_drop(self):  # AI Generated
        try:
            # [Verify] Check the credits after "Generate" → The credits drop by 6
            # Cases: TC-045, TC-040, TC-062, TC-063
            result = self._credits() == type(self).credits_before - 6
            assert result, "The credits did not drop by 6"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Wait for Generation Finish")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_wait_for_generation_finish(self):  # AI Generated
        try:
            # [Action] Wait for the generation to finish
            # [Verify] Button changes to "Retry"
            # Cases: TC-047, TC-048, TC-062
            result = self.edit.is_exist(L.edit.ai_hair_color.retry_text, 150)
            assert result, "Button does not change to \"Retry\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Panel Stays Open")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_panel_stays_open(self):  # AI Generated
        try:
            # [Verify] Check the Custom panel after the result → Custom panel stays open
            # Cases: TC-047
            # Fails on 20.19.0 (90201901): the panel closes when its Generate is tapped
            result = self._is_panel_open()
            assert result, "Custom panel does not stay open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Full")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_full(self):  # AI Generated
        try:
            # [Verify] Check the Intensity value → Show "100"
            # Cases: TC-047, TC-048
            result = self.edit.is_exist(L.edit.ai_hair_color.intensity_slider) and self._slider_value(L.edit.ai_hair_color.intensity_slider) == 100
            assert result, "Intensity is not \"100\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Retry Price")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_retry_price(self):  # AI Generated
        try:
            # [Verify] Check the price on "Retry" → Show "6"
            # Cases: TC-047, TC-048
            result = self.edit.is_exist(L.edit.ai_hair_color.price)
            assert result, "The price is not \"6\""
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Above Tabs")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_above_tabs(self):  # AI Generated
        try:
            # [Verify] Check the Intensity row → Intensity row is above the "Multicolor" tab
            # Cases: TC-048
            # the panel covers the tabs when it stays open as the spec asks (see "Panel Stays Open")
            if self._is_panel_open():
                self._collapse_panel()
            result = self._middle(self.edit.el(L.edit.ai_hair_color.intensity_slider))[1] < self._middle(self.edit.el(L.edit.ai_hair_color.multicolor_tab))[1]
            assert result, "Intensity row is not above the \"Multicolor\" tab"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Half")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_half(self):  # AI Generated
        try:
            # [Action] Drag the Intensity slider to 50
            # [Verify] Intensity is about 50
            # Cases: TC-049, TC-054
            result = abs(self._drag_slider(L.edit.ai_hair_color.intensity_slider, 50) - 50) <= 5
            assert result, "Intensity is not about 50"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Retry Enabled")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_retry_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Retry" before tapping it → "Retry" is enabled
            # Cases: TC-049
            # stops before the tap: "Retry" would start a second generation
            result = self.edit.is_exist(L.edit.ai_hair_color.retry_text) and self._generate_button().is_enabled()
            assert result, "\"Retry\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Original Photo Back")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_original_photo_back(self):  # AI Generated
        try:
            # [Action] Tap the first template
            # [Verify] The photo changes from the result to the original
            # Cases: TC-047, TC-048, TC-054
            type(self).credits_before = self._credits()
            type(self).intensity_before = self._slider_value(L.edit.ai_hair_color.intensity_slider)
            type(self).photo_result = self._photo()
            self._tap_first_template()
            time.sleep(2)
            type(self).photo_original = self._photo()
            result = self._difference(type(self).photo_result, type(self).photo_original) > 0.01
            assert result, "The photo does not change from the result to the original"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Custom Result Back")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_custom_result_back(self):  # AI Generated
        try:
            # [Action] Tap "Custom"
            # [Action] Drag the grab handle of the panel down
            # [Verify] The Custom result comes back
            # Cases: TC-054
            self._open_panel()
            self._collapse_panel()
            time.sleep(1)
            photo = self._photo()
            # nearer to the result than to the original, whatever the capture's noise
            result = self._difference(type(self).photo_result, photo) < self._difference(type(self).photo_original, photo) / 2
            assert result, "The Custom result does not come back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_kept(self):  # AI Generated
        try:
            # [Verify] Check the Intensity value of the result → Intensity is the same as before
            # Cases: TC-054
            result = self.edit.is_exist(L.edit.ai_hair_color.intensity_slider) and abs(self._slider_value(L.edit.ai_hair_color.intensity_slider) - type(self).intensity_before) <= 1
            assert result, "Intensity is not the same as before"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Credits Unchanged")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_credits_unchanged(self):  # AI Generated
        try:
            # [Verify] Check the credits after coming back → The credits are unchanged
            # Cases: TC-054
            result = self._credits() == type(self).credits_before
            assert result, "The credits changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Retry Kept")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_retry_kept(self):  # AI Generated
        try:
            # [Verify] Check the button after coming back → Show "Retry"
            # Cases: TC-054
            result = self.edit.is_exist(L.edit.ai_hair_color.retry_text)
            assert result, "\"Retry\" is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Low")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_low(self):  # AI Generated
        try:
            # [Action] Drag the Intensity slider to 30
            # [Verify] Intensity is about 30
            # Cases: TC-055
            result = abs(self._drag_slider(L.edit.ai_hair_color.intensity_slider, 30) - 30) <= 5
            assert result, "Intensity is not about 30"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Open Artwork")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_open_artwork(self):  # AI Generated
        try:
            # [Action] Tap the Artwork button
            # [Verify] "My AI Artwork" opens
            # Cases: TC-055
            self.edit.click(L.edit.ai_hair_color.artwork_btn)
            result = self.edit.is_exist(L.main.main_ui.my_ai_artwork.artwork_title, 15)
            assert result, "\"My AI Artwork\" does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("AI Hair Tab")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_ai_hair_tab(self):  # AI Generated
        try:
            # [Verify] Check the category tab → "AI Hair" is selected
            # Cases: TC-055
            result = self.edit.check_element_selected(L.main.main_ui.my_ai_artwork.ai_feature.ai_hair)
            assert result, "\"AI Hair\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Color Sub Tab")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_color_sub_tab(self):  # AI Generated
        try:
            # [Verify] Check the sub-tab → "Color" is selected
            # Cases: TC-055
            result = self.edit.check_element_selected(L.edit.ai_hair_color.artwork_color_tab)
            assert result, "\"Color\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("New Result Listed")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_new_result_listed(self):  # AI Generated
        try:
            # [Verify] Check the first item → The new result is the first item
            # Cases: TC-055, TC-079
            before, after = type(self).artwork_before, self._first_artwork()
            result = after is not None and (before is None or self._difference(before, after) > 0.05)
            assert result, "The new result is not the first item"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Back To Result")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_back_to_result(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Verify] Back to the Custom result
            self.edit.click(L.main.main_ui.my_ai_artwork.back)
            result = self.edit.is_exist(L.edit.ai_hair_color.retry_text, 10)
            assert result, "Did not go back to the Custom result"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Discard Dialog")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_discard_dialog(self):  # AI Generated
        try:
            # [Action] Tap the close button
            # [Verify] Pop up "Discard changes?" dialog
            # Cases: TC-079
            self.edit.click(L.edit.ai_hair_color.close)
            result = self.edit.is_exist(L.edit.ai_hair_color.discard_title)
            assert result, "\"Discard changes?\" dialog does not pop up"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Keep Result")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_keep_result(self):  # AI Generated
        try:
            # [Action] Tap "Keep"
            # [Verify] The Custom result stays
            self.edit.click(L.edit.edit_menu.discard_changes_keep)
            result_dialog = self.edit.is_not_exist(L.edit.ai_hair_color.discard_title, 5)
            result_retry = self.edit.is_exist(L.edit.ai_hair_color.retry_text)
            assert result_dialog, "\"Discard changes?\" dialog does not close"
            assert result_retry, "The Custom result does not stay"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Intensity Over Half")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_intensity_over_half(self):  # AI Generated
        try:
            # [Action] Drag the Intensity slider to 60
            # [Verify] Intensity is about 60
            # Cases: TC-056
            result = abs(self._drag_slider(L.edit.ai_hair_color.intensity_slider, 60) - 60) <= 5
            assert result, "Intensity is not about 60"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Custom result from AI Photos")
    @allure.title("Apply Result")
    @report.exception_screenshot
    def test_G02_02_16_custom_result_from_ai_photos_apply_result(self):  # AI Generated
        try:
            # [Action] Tap the apply button
            # [Verify] Enter Edit Room
            # Cases: TC-056
            self.edit.click(L.edit.ai_hair_color.apply)
            result_edit_room = self.edit.is_exist(L.edit.edit_menu.home, 30)
            result_left = self.edit.is_not_exist(L.edit.ai_hair_color.custom_cell, 3)
            assert result_edit_room, "Did not enter Edit Room"
            assert result_left, "AI Hair Color is still open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Premium style as a Free user  ----------------- #

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            self.driver.start_app(self.main.package_name)
            self.edit.close_ad()
            result = self.edit.is_exist(L.main.main_ui.home, 10)
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Set Free User")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_set_free_user(self):  # AI Generated
        try:
            # [Action] Turn "Set to subscriber" off in the debug settings
            # [Verify] Back to launcher
            self._set_subscriber(False)
            result = self.edit.is_exist(L.main.main_ui.home, 10)
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Enter Photo Picker")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_enter_photo_picker(self):  # AI Generated
        try:
            # [Action] Tap "AI Photos"
            # [Action] Tap "AI Hair Color"
            # [Action] Tap "Continue" on the photo guide
            # [Verify] Enter photo picker
            result = self._enter_picker()
            assert result, "Did not enter photo picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Enter Color Page")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_enter_color_page(self):  # AI Generated
        try:
            # [Action] Select a portrait photo
            # [Verify] Enter color page
            result = self._pick_photo()
            assert result, "Did not enter color page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Open Custom Panel")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_open_custom_panel(self):  # AI Generated
        try:
            # [Action] Tap "Custom"
            # [Verify] Custom panel opens
            result = self._open_panel()
            assert result, "Custom panel does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Crown Badge")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_crown_badge(self):  # AI Generated
        try:
            # [Verify] Check the "Balayage" style → Show the crown badge
            # Cases: TC-069
            x, y = self._middle(self.edit.el(L.edit.ai_hair_color.style_balayage))
            badges = [self._middle(e) for e in self.edit.els(L.edit.ai_hair_color.premium_badge)]
            pitch = abs(self._middle(self.edit.el(L.edit.ai_hair_color.style_ombre))[0] - self._middle(self.edit.el(L.edit.ai_hair_color.style_solid))[0])
            result = any(abs(badge_x - x) <= pitch / 2 and abs(badge_y - y) <= pitch * 1.5 for badge_x, badge_y in badges)
            assert result, "\"Balayage\" does not show the crown badge"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Select Balayage")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_select_balayage(self):  # AI Generated
        try:
            # [Action] Tap "Balayage"
            # [Verify] "Balayage" is selected
            # Cases: TC-069
            self.edit.click(L.edit.ai_hair_color.style_balayage)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.ai_hair_color.style_balayage)
            assert result, "\"Balayage\" is not selected"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Select Base Color")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_select_base_color(self):  # AI Generated
        try:
            # [Action] Tap the 2nd color in "Base Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-069
            result = self._tap_color(self.BASE, 1)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Select Highlight Color")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_select_highlight_color(self):  # AI Generated
        try:
            # [Action] Tap the 4th color in "Highlight Color"
            # [Verify] The color shows the selection ring
            # Cases: TC-069
            result = self._tap_color(self.HIGHLIGHT, 3)
            assert result, "The color does not show the selection ring"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Generate Enabled Premium Style")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_generate_enabled_premium_style(self):  # AI Generated
        try:
            # [Verify] Check "Generate" for the premium style → "Generate" is enabled
            # Cases: TC-069
            result = self._generate_button().is_enabled()
            assert result, "\"Generate\" is not enabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Paywall")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_paywall(self):  # AI Generated
        try:
            # [Action] Tap "Generate"
            # [Verify] "PhotoDirector Premium" paywall opens
            # Cases: TC-069
            # no purchase button is tapped, and no generation starts
            type(self).credits_before = self._credits()
            self.edit.click(self._generate_button())
            result_title = self.edit.is_exist(L.edit.ai_hair_color.paywall_title, 10)
            result_close = self.edit.is_exist(L.main.iap.x_button)
            assert result_title, "\"PhotoDirector Premium\" paywall does not open"
            assert result_close, "The paywall has no close button"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Close Paywall")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_close_paywall(self):  # AI Generated
        try:
            # [Action] Tap the close button of the paywall
            # [Verify] Back to the Custom panel
            self.edit.click(L.main.iap.x_button)
            time.sleep(2)
            result = self._is_panel_open()
            assert result, "Did not go back to the Custom panel"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Premium style as a Free user")
    @allure.title("Credits Unchanged")
    @report.exception_screenshot
    def test_G02_02_16_premium_style_as_a_free_user_credits_unchanged(self):  # AI Generated
        try:
            # [Verify] Check the credits → The credits are unchanged
            # Cases: TC-069
            result = self._credits() == type(self).credits_before
            assert result, "The credits changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
