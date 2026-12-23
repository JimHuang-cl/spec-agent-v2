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
from .conftest import REPORT_INSTANCE, PACKAGE_FILE_PATH, PACKAGE_NAME, TEST_MATERIAL_FOLDER, DRIVER_DESIRED_CAPS, tr_number
from ATFramework.utils.compare_Mac import CompareImage

report = REPORT_INSTANCE
package_path = PACKAGE_FILE_PATH
app_package = PACKAGE_NAME
test_material_folder = TEST_MATERIAL_FOLDER
album_name = test_material_folder

@allure.suite("SFT Scenario")
@allure.sub_suite("06_04")
class Test_SFT_Scenario_06_04:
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

        cls.offset = {'x': 0, 'y': 80, 'width': 0, 'height': -610}
        cls.pic_edit_preview_original = ""
        cls.pic_base = ""

        cls.driver.activate_app(cls.main.package_name)
        cls.driver.implicit_wait(5)

        yield

        # teardown
        logger('\n============<Teardown>============')
        cls.driver.stop_driver()

    # -----------------  Helpers of the batch blocks  ----------------- #
    # AI Generated. The 12 photos are the 8 of "Sample Photos" and the first 4 of the test material album; photo 1 and
    # photo 2 are portraits, photo 3 is square and photo 4 is a landscape. A batch of 20 adds portraits of the avatar album.
    sample_album = 'Sample Photos'
    avatar_album = '00PHDa_Testing_Material_Avatar'
    pics = {}  # pictures kept for a later check
    sizes = {}  # each photo's own size in the Crop & Rotate room
    values = {}  # values kept for a later check

    def _open_launcher(self):
        """(Re)start the app on the Launcher; a batch left open is dropped."""
        self.driver.start_app(self.main.package_name)
        self.main.exist_click(L.main.main_ui.editing_cancel)
        self.main.go_to_main_page()
        return self.main.is_exist(L.main.main_ui.edit, 10)

    def _set_subscriber(self, enable):
        """The debug switch "Set to subscriber", then a restart; no purchase and no sign-in."""
        self._open_launcher()
        self.main.click(L.main.main_ui.setting)
        self.main.click(L.main.settings.about_btn)
        for _ in range(5):
            self.main.click(L.main.settings.backdoor)
        if enable:
            self.main.enable_subscriber()
        else:
            self.main.disable_subscriber()
        self.main.click(L.main.settings.ok)
        return self._open_launcher()

    def _is_launcher(self):
        return self.main.is_exist(L.main.main_ui.edit, 10) and not self.edit.is_exist(L.edit.batch_editing.tool_bar, 1)

    def _tap_photos(self, numbers):
        for number in numbers:
            self.edit.click(L.edit.batch_editing.tile(number))

    def _pick_photos(self, album, numbers):
        self.main.select_an_album(album)
        time.sleep(1)
        self._tap_photos(numbers)

    def _pick_12_photos(self):
        self._pick_photos(type(self).sample_album, range(1, 9))
        self._pick_photos(self.main.test_material_folder, range(1, 5))

    def _open_batch_picker(self):
        """From the Launcher."""
        self.main.enter_edit_mode()
        self.edit.click(L.edit.batch_editing.batch_tab)
        time.sleep(1)
        return self.edit.check_element_selected(L.edit.batch_editing.batch_tab)

    def _picked_count_is(self, count):
        return self.edit.is_exist(L.edit.batch_editing.picked_count(count))

    def _is_batch_picker(self, count):
        """The Photo Picker is open on "Batch" with `count` photos selected and no dialog over it."""
        result_open = self.edit.is_exist(L.edit.batch_editing.batch_tab, 10)
        result_dialog = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 1)
        return result_open and not result_dialog and \
            self.edit.check_element_selected(L.edit.batch_editing.batch_tab) and self._picked_count_is(count)

    def _tap_next(self):
        self.edit.click(L.edit.collage.import_apply)
        return self.edit.is_exist(L.edit.batch_editing.tool_bar, 20)

    def _scroll_to_photo(self, strip, number):
        """Bring the Nth photo of a strip fully into view."""
        origin_wait = self.driver.implicit_wait()
        self.driver.implicit_wait(0.5)
        try:
            self.edit.is_exist(strip, 5)
            for _ in range(15):
                shown = {int(e.get_attribute('content-desc').split()[1]): e.rect['width']
                         for e in self.edit.els(L.edit.batch_editing.photos(strip))}
                if number in shown and shown[number] >= max(shown.values()) - 2:
                    return True
                to_left = number > max(shown) or (number in shown and number == max(shown))
                self.edit.swipe_element(strip, 'left' if to_left else 'right', 0.3)
                time.sleep(1)
            raise Exception(f'photo {number} is not found in the thumbnail strip')
        finally:
            self.driver.implicit_wait(origin_wait)

    def _tap_photo(self, strip, number):
        self._scroll_to_photo(strip, number)
        self.edit.click(L.edit.batch_editing.photo(strip, number))
        time.sleep(1)  # a tool tapped while the photo is switching is lost

    def _is_current(self, strip, number):
        time.sleep(1)
        self._scroll_to_photo(strip, number)
        return self.edit.check_element_selected(L.edit.batch_editing.photo(strip, number))

    def _thumb(self, strip, number):
        """The inside of a thumbnail: without its edge, where the frame of the current photo is drawn."""
        self._scroll_to_photo(strip, number)
        return self.driver.save_pic(L.edit.batch_editing.photo(strip, number), offset={'x': 15, 'y': 15, 'width': -30, 'height': -30})

    def _thumbs(self, strip, numbers):
        return {number: self._thumb(strip, number) for number in numbers}

    def _large_photo(self):
        """The photo area of the Batch Edit Room's main screen: from the top bar down to the strip."""
        bar = self.edit.el(L.edit.edit_menu.export).rect
        top = bar['y'] + bar['height']
        bottom = self.edit.el(L.edit.batch_editing.main_strip).rect['y']
        return self.driver.save_pic(offset={'y': top, 'height': bottom - top - self.driver.driver.get_window_size()['height']})

    @staticmethod
    def _difference(pic_1, pic_2):
        """Mean difference of two pictures, 0 to 255. Seen in the run: 0.0 for an untouched thumbnail, 2.9 and more for
        an enhanced one, about 20 for a brighter or cropped one."""
        import cv2
        image_1, image_2 = cv2.imread(pic_1), cv2.imread(pic_2)
        if image_1.shape != image_2.shape:
            image_2 = cv2.resize(image_2, (image_1.shape[1], image_1.shape[0]))
        return float(cv2.absdiff(image_1, image_2).mean())

    def _is_same(self, pic_1, pic_2):
        return self._difference(pic_1, pic_2) < 1

    def _is_changed(self, pic_1, pic_2):
        return self._difference(pic_1, pic_2) > 2

    def _is_closer(self, pic, target, other):
        """`pic` shows `target` again rather than `other`."""
        return self._difference(pic, target) < self._difference(pic, other)

    @staticmethod
    def _turn(before, after):
        """Which of the 8 turns and flips takes the picture `before` to `after`."""
        import cv2
        source, target = cv2.imread(before), cv2.imread(after)
        scores = []
        for start in (source, cv2.flip(source, 1)):
            for code in (None, cv2.ROTATE_90_CLOCKWISE, cv2.ROTATE_180, cv2.ROTATE_90_COUNTERCLOCKWISE):
                pic = start if code is None else cv2.rotate(start, code)
                scores.append(float(cv2.absdiff(cv2.resize(pic, (target.shape[1], target.shape[0])), target).mean()))
        return scores.index(min(scores))

    # ---- Crop & Rotate room
    def _open_crop_room(self):
        self.edit.click(L.edit.batch_editing.crop_rotate)
        self.edit.exist_click(L.edit.crop.guide_page, 1)
        return self.edit.is_exist(L.edit.batch_editing.crop_strip, 10)

    def _reopen_crop_room(self):
        """Drop what the room holds (x) and open it again."""
        self.edit.click(L.edit.crop.close)
        self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
        return self._open_crop_room()

    def _crop_and_apply(self, ratio):
        """From the main screen: crop the current photo and tap v."""
        self._open_crop_room()
        self.edit.crop.tab_area_select(ratio)
        time.sleep(1)
        self.edit.click(L.edit.crop.apply)
        self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
        time.sleep(1)

    def _crop_size(self, number=None):
        """The size the room shows ("910 x 607"), of the Nth photo when one is given."""
        import re
        if number:
            self._tap_photo(L.edit.batch_editing.crop_strip, number)
        width, height = re.findall(r'\d+', self.edit.get_text(L.edit.batch_editing.crop_size))[:2]
        return int(width), int(height)

    @staticmethod
    def _largest_box(size, ratio=None, angle=0):
        """The largest box of a ratio (the photo's own when none) inside a photo turned by `angle` degrees."""
        import math
        width, height = size
        ratio = ratio or width / height
        cos, sin = math.cos(math.radians(angle)), math.sin(math.radians(angle))
        box_height = min(width / (ratio * cos + sin), height / (ratio * sin + cos))
        return box_height * ratio, box_height

    def _has_largest_box(self, number, ratio=None, angle=0):
        """The Nth photo has its own largest box of the ratio (within 3 px or 1 %)."""
        size, box = self._crop_size(number), self._largest_box(type(self).sizes[number], ratio, angle)
        logger(f'photo {number}: {size}, its largest box: {box}')
        return all(abs(a - b) <= max(3, b * 0.01) for a, b in zip(size, box))

    def _has_own_size(self, number):
        return self._crop_size(number) == type(self).sizes[number]

    def _apply_to_all(self, others):
        """Tap "All"; True when the toast names the number of other photos."""
        self.edit.click(L.edit.batch_editing.apply_to_all)
        return self.edit.is_exist(L.edit.batch_editing.applied_toast(others), 5)

    def _photo_rect(self, number):
        """Where the whole photo is drawn in the room's viewer: fitted and centred."""
        view, (width, height) = self.edit.el(L.edit.crop.preview).rect, type(self).sizes[number]
        scale = min(view['width'] / width, view['height'] / height)
        shown_width, shown_height = width * scale, height * scale
        return (view['x'] + (view['width'] - shown_width) / 2, view['y'] + (view['height'] - shown_height) / 2,
                shown_width, shown_height)

    def _rotate_to(self, angle):
        """Drag the angle slider until it reads the angle (it runs from -45 to 45)."""
        import re
        for _ in range(8):
            now = int(re.search(r'-?\d+', self.edit.get_text(L.edit.crop.rotate_value)).group())
            if now == angle:
                return True
            rect = self.edit.el(L.edit.crop.rotate_slider).rect
            x, y = rect['x'] + rect['width'] / 2 + now * rect['width'] / 90, rect['y'] + rect['height'] / 2
            self.edit.w3c_swipe(x, y, x + (angle - now) * rect['width'] / 90, y)
            time.sleep(1)
        return False

    # ---- Adjustment room
    def _open_adjust_room(self):
        self.edit.click(L.edit.batch_editing.adjustments)
        self._close_adjust_intro()
        return self.edit.is_exist(L.edit.batch_editing.adjust_strip, 10)

    def _close_adjust_intro(self):
        self.edit.exist_click(L.edit.adjustment_light.intro, 1)
        self.edit.exist_click(L.edit.adjustment_light.intro2, 1)

    def _select_tool(self, tab, tool):
        self.edit.click(tab)
        self._close_adjust_intro()
        self.edit.select_item_by_swipe_bar(tool, L.edit.edit_menu.adjust_menu.btns_panel)
        time.sleep(1)

    def _tool_value(self, tab, tool):
        self._select_tool(tab, tool)
        return float(self.edit.get_text(L.edit.adjustment_light.exposure_value))

    def _exposure(self):
        return self._tool_value(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.exposure)

    def _contrast(self):
        return self._tool_value(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.contrast)

    def _drag_tool_slider(self, maximum, share):
        """Drag the thumb of the selected tool by a share of the slider; a value set directly makes no Undo step."""
        slider = self.edit.el(L.edit.adjustment_light.exposure_slider)
        rect = slider.rect
        x = rect['x'] + rect['width'] * float(slider.text) / maximum
        y = rect['y'] + rect['height'] / 2
        self.edit.w3c_swipe(x, y, x + rect['width'] * share, y)
        time.sleep(1)
        return float(self.edit.get_text(L.edit.adjustment_light.exposure_value))

    def _show_photo_tool(self, number, tab, tool):
        """The strip is hidden while Curve or HSL is open: go to the photo from the Light tab."""
        self.edit.click(L.edit.edit_menu.adjust_menu.light_tab)
        self._tap_photo(L.edit.batch_editing.adjust_strip, number)
        self._select_tool(tab, tool)

    def _curve_pic(self, number):
        self._show_photo_tool(number, L.edit.edit_menu.adjust_menu.color_tab, L.edit.edit_menu.adjust_menu.curve)
        return self.driver.save_pic(L.edit.adjustment_color.curve_view)

    # ---- AI Enhance page, Batch Save page
    def _enhancing_count(self):
        """k of "Enhancing k / 12"."""
        import re
        return int(re.search(r'(\d+)\s*/', self.edit.get_text(L.edit.batch_editing.enhancing_count)).group(1))

    def _enhance_button_is(self, text, enabled):
        return self.edit.is_exist(L.edit.batch_editing.enhance_text(text)) and \
            self.edit.check_element_enabled(L.edit.batch_editing.enhance) == enabled

    def _credit_balance(self):
        """The number next to "My Credits" on Mine."""
        import re
        self.main.click(L.main.main_ui.mine)
        self.edit.is_exist(L.edit.batch_editing.label('My Credits'), 10)
        time.sleep(2)
        texts = [e.text for e in self.edit.els(xpath('//android.widget.TextView'))]
        at = texts.index('My Credits')
        return next(int(t.replace(',', '')) for t in texts[at + 1:] + texts[:at][::-1] if re.fullmatch(r'[\d,]+', t))

    def _saved_files(self):
        """The files in the app's save folder, newest first."""
        try:
            return self.main.get_file_list(self.main.phd_snapshot_path)
        except Exception:
            return []  # the folder is made by the first save

    def _save_batch(self, count):
        """Save and wait for the Batch Save page; the "Rate Us" dialog may come up over it."""
        self.edit.click(L.edit.edit_menu.export)
        result = self.edit.is_exist(L.edit.batch_editing.label(f'Saved {count} photos'), 60)
        self.edit.exist_click(L.edit.batch_editing.not_now, 3)
        return result

    # -----------------  Test Scenario 1: Batch Photo Picker as a Premium user  ----------------- #

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Set Paid User")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_set_paid_user(self):  # AI Generated
        try:
            # [Action] Turn on "Set to subscriber" in the debug settings
            # [Verify] "Mine" shows "Hello VIP!"
            self._set_subscriber(True)
            self.main.click(L.main.main_ui.mine)
            result = self.main.is_exist(find_string('Hello VIP!'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, '"Mine" does not show "Hello VIP!"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Single by Default")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_single_by_default(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Verify] "Single" tab is selected in Photo Picker
            # Cases: TC-001
            self.main.enter_edit_mode()
            result = self.edit.check_element_selected(L.edit.batch_editing.single_tab)
            assert result, '"Single" tab is not selected in Photo Picker'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Batch Tab")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_batch_tab(self):  # AI Generated
        try:
            # [Verify] Check "Batch" tab → "Batch" tab is shown and not selected
            # Cases: TC-001
            result_shown = self.edit.is_exist(L.edit.batch_editing.batch_tab)
            result_selected = self.edit.check_element_selected(L.edit.batch_editing.batch_tab)
            assert result_shown, '"Batch" tab is not shown'
            assert not result_selected, '"Batch" tab is selected'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Single Photo Edit Room")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_single_photo_edit_room(self):  # AI Generated
        try:
            # [Action] Select one photo
            # [Verify] Enter Edit Room
            # Cases: TC-003
            self._pick_photos(type(self).sample_album, [1])
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, 15)
            result_batch = self.edit.is_exist(L.edit.batch_editing.tool_bar, 1)
            assert result, "Did not enter Edit Room"
            assert not result_batch, "Batch Edit Room opened for a single photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Full Toolbar")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_full_toolbar(self):  # AI Generated
        try:
            # [Verify] Check the Edit Room toolbar → All five tabs of Edit Room are shown
            # Cases: TC-003
            tabs = L.edit.edit_menu.bottom_bar
            missing = [tab for tab in (tabs.quick_action_tab, tabs.edit_tab, tabs.enhance_tab, tabs.portrait_tab, tabs.effects_tab)
                       if not self.edit.is_exist(tab)]
            assert not missing, f"Edit Room tabs are missing: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Back to Picker")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_back_to_picker(self):  # AI Generated
        try:
            # [Action] Tap system back
            # [Verify] Back to Photo Picker
            self.edit.back()
            result = self.edit.is_exist(L.edit.batch_editing.batch_tab, 10)
            assert result, "Did not go back to Photo Picker"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Select Batch Tab")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_select_batch_tab(self):  # AI Generated
        try:
            # [Action] Tap "Batch"
            # [Verify] "Batch" tab is selected
            # Cases: TC-005
            self.edit.click(L.edit.batch_editing.batch_tab)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.batch_editing.batch_tab)
            assert result, '"Batch" tab is not selected'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Batch Hint")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_batch_hint(self):  # AI Generated
        try:
            # [Verify] Check the hint of the bottom bar → Show "Select 1 to 20 photos to continue."
            # Cases: TC-005
            result = self.edit.is_exist(L.edit.batch_editing.picker_hint)
            assert result, "The hint of the bottom bar is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Counter Zero")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_counter_zero(self):  # AI Generated
        try:
            # [Verify] Check the photo counter → Show "(0/20)"
            # Cases: TC-005
            result = self._picked_count_is(0)
            assert result, 'The photo counter is not "(0/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Next Disabled")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_next_disabled(self):  # AI Generated
        try:
            # [Verify] Check "Next" button with no photo → "Next" is disabled
            # Cases: TC-005
            result = not self.edit.check_element_enabled(L.edit.collage.import_apply)
            assert result, '"Next" is not disabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Leave Picker")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_leave_picker(self):  # AI Generated
        try:
            # [Action] Tap back button of Photo Picker
            # [Verify] Back to launcher
            self.edit.click(L.edit.library.back)
            result = self._is_launcher()
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("AI Enhance Single")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_ai_enhance_single(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance" shortcut
            # [Verify] "Single" tab is selected in Photo Picker
            # Cases: TC-006
            self.main.enter_ai_enhance_mode()
            result = self.edit.check_element_selected(L.edit.batch_editing.single_tab)
            assert result, '"Single" tab is not selected in Photo Picker'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("AI Enhance Batch Tab")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_ai_enhance_batch_tab(self):  # AI Generated
        try:
            # [Verify] Check "Batch" tab from "AI Enhance" → "Batch" tab is shown
            # Cases: TC-006
            result = self.edit.is_exist(L.edit.batch_editing.batch_tab)
            assert result, '"Batch" tab is not shown'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Open Batch Again")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_open_batch_again(self):  # AI Generated
        try:
            # [Action] Tap back button
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Verify] "Batch" tab is selected
            self.edit.click(L.edit.library.back)
            result = self._open_batch_picker()
            assert result, '"Batch" tab is not selected'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Order Numbers")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_order_numbers(self):  # AI Generated
        try:
            # [Action] Select the 3rd, 1st and 5th photo of "Sample Photos"
            # [Verify] Photos are numbered 1, 2, 3 in tap order
            # Cases: TC-007
            self.main.select_an_album(type(self).sample_album)
            time.sleep(1)
            # the tiles as they are before they carry a number, to find them again in the strip
            type(self).pics['tiles'] = [self.driver.save_pic(L.edit.batch_editing.tile(n), offset={'x': 15, 'y': 15, 'width': -30, 'height': -30}) for n in (3, 1, 5)]
            self._tap_photos([3, 1, 5])
            time.sleep(1)
            numbers = [e.text for e in self.edit.els(L.edit.batch_editing.tile_number) if e.text]
            # read in grid order: the 1st tile was tapped second, the 3rd first, the 5th third
            result = numbers == ['2', '1', '3']
            logger(f'{numbers=}')
            assert result, "The photos are not numbered in tap order"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Counter Three")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_counter_three(self):  # AI Generated
        try:
            # [Verify] Check the photo counter of 3 photos → Show "(3/20)"
            # Cases: TC-007
            result = self._picked_count_is(3)
            assert result, 'The photo counter is not "(3/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Tray")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_tray(self):  # AI Generated
        try:
            # [Verify] Check the tray under the bar → 3 photos are listed
            # Cases: TC-007
            result = len(self.edit.els(L.edit.batch_editing.tray_remove)) == 3
            assert result, "The tray does not list 3 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Next Enabled")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_next_enabled(self):  # AI Generated
        try:
            # [Verify] Check "Next" button with 3 photos → "Next" is enabled
            # Cases: TC-007
            result = self.edit.check_element_enabled(L.edit.collage.import_apply)
            assert result, '"Next" is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Enter Batch Room")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_enter_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room
            result = self._tap_next()
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Strip Order")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_strip_order(self):  # AI Generated
        try:
            # [Verify] Check the order of the thumbnail strip → Photos are in the selection order
            # Cases: TC-008
            strip = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3))
            tiles = type(self).pics['tiles']
            # each thumbnail is nearest to the picker tile tapped at its place
            order = [min(range(3), key=lambda i: self._difference(strip[n], tiles[i])) for n in (1, 2, 3)]
            logger(f'{order=}')
            result = order == [0, 1, 2]
            assert result, "The strip is not in the selection order"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Counter One")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_counter_one(self):  # AI Generated
        try:
            # [Action] Tap system back
            # [Action] Tap back button of Photo Picker
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 1 photo
            # [Verify] Counter shows "(1/20)"
            self.edit.back()
            self.edit.click(L.edit.library.back)
            self._open_batch_picker()
            self._pick_photos(type(self).sample_album, [1])
            result = self._picked_count_is(1)
            assert result, 'The counter does not show "(1/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("One Photo Next")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_one_photo_next(self):  # AI Generated
        try:
            # [Action] Tap "Next" with 1 photo
            # [Verify] Enter Edit Room, not Batch Edit Room
            # Cases: TC-014
            self.edit.click(L.edit.collage.import_apply)
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, 15)
            result_batch = self.edit.is_exist(L.edit.batch_editing.tool_bar, 1)
            assert result, "Did not enter Edit Room"
            assert not result_batch, "Batch Edit Room opened for 1 photo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("AI Enhance Counter")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_ai_enhance_counter(self):  # AI Generated
        try:
            # [Action] Tap system back
            # [Action] Tap back button of Photo Picker
            # [Action] Tap "AI Enhance" shortcut
            # [Action] Tap "Batch"
            # [Action] Select 3 photos
            # [Verify] Counter shows "(3/20)"
            self.edit.back()
            self.edit.click(L.edit.library.back)
            self.main.enter_ai_enhance_mode()
            self.edit.click(L.edit.batch_editing.batch_tab)
            time.sleep(1)
            self._pick_photos(type(self).sample_album, [1, 2, 3])
            result = self._picked_count_is(3)
            assert result, 'The counter does not show "(3/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Open AI Enhance Page")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_open_ai_enhance_page(self):  # AI Generated
        try:
            # [Action] Tap "Next" from "AI Enhance"
            # [Verify] AI Enhance page opens directly
            # Cases: TC-019
            self.edit.click(L.edit.collage.import_apply)
            result = self.edit.is_exist(L.edit.batch_editing.enhance_text('Enhance'), 20)
            assert result, "AI Enhance page does not open directly"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("AI Enhance Strip")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_ai_enhance_strip(self):  # AI Generated
        try:
            # [Verify] Check the strip of AI Enhance page → 3 photos are in the strip
            # Cases: TC-019
            names = [e.get_attribute('content-desc') for e in self.edit.els(L.edit.batch_editing.photos(L.edit.batch_editing.enhance_strip))]
            logger(f'{names=}')
            result = names == ['Photo 1 of 3', 'Photo 2 of 3', 'Photo 3 of 3']
            assert result, "The strip does not hold 3 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Counter Twelve")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_counter_twelve(self):  # AI Generated
        try:
            # [Action] Tap system back twice
            # [Action] Tap back button of Photo Picker
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Verify] Counter shows "(12/20)"
            self.edit.back()  # to the main screen of the room
            self.edit.back()  # to Photo Picker
            self.edit.click(L.edit.library.back)
            self._open_batch_picker()
            self._pick_12_photos()
            result = self._picked_count_is(12)
            assert result, 'The counter does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Twelve Photos Next")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_twelve_photos_next(self):  # AI Generated
        try:
            # [Action] Tap "Next" with 12 photos
            # [Verify] Enter Batch Edit Room
            # Cases: TC-018
            result = self._tap_next()
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("First Photo Shown")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_first_photo_shown(self):  # AI Generated
        try:
            # [Verify] Check the photo of the main screen → Photo 1 of 12 is the current one
            # Cases: TC-018
            result_current = self._is_current(L.edit.batch_editing.main_strip, 1)
            name = self.edit.el(L.edit.batch_editing.photo(L.edit.batch_editing.main_strip, 1)).get_attribute('content-desc')
            assert result_current, "Photo 1 is not the current one"
            assert name == 'Photo 1 of 12', f"The batch does not hold 12 photos: {name}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Three Tools")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_three_tools(self):  # AI Generated
        try:
            # [Verify] Check the tools of Batch Edit Room → Crop & Rotate, Adjustments and AI Enhance are shown
            # Cases: TC-018
            missing = [tool for tool in (L.edit.batch_editing.crop_rotate, L.edit.batch_editing.adjustments, L.edit.batch_editing.ai_enhance) if not self.edit.is_exist(tool)]
            assert not missing, f"Tools are missing: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Counter Twenty")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_counter_twenty(self):  # AI Generated
        try:
            # [Action] Tap system back
            # [Action] Select 8 more photos
            # [Verify] Counter shows "(20/20)"
            # Cases: TC-011
            self.edit.back()
            self._pick_photos(type(self).avatar_album, range(1, 9))
            result = self._picked_count_is(20)
            assert result, 'The counter does not show "(20/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Numbers to Twenty")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_numbers_to_twenty(self):  # AI Generated
        try:
            # [Verify] Check the numbers of the last photos → Numbers 13 to 20 are on the 8 photos
            # Cases: TC-011
            numbers = sorted(int(e.text) for e in self.edit.els(L.edit.batch_editing.tile_number) if e.text)
            logger(f'{numbers=}')
            result = numbers == list(range(13, 21))
            assert result, "Numbers 13 to 20 are not on the 8 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Limit Toast")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_limit_toast(self):  # AI Generated
        try:
            # [Action] Tap a 21st photo
            # [Verify] Toast shows "You can only select 20 photos."
            # Cases: TC-012
            # the copy ruled as expected on 2026-12-02; ticket PHA262026P0061 was filed on the old wording
            self._tap_photos([9])
            result = self.edit.is_exist(L.edit.batch_editing.limit_toast, 5)
            assert result, 'Toast "You can only select 20 photos." does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Twenty Stay Selected")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_twenty_stay_selected(self):  # AI Generated
        try:
            # [Verify] Check the counter after the 21st photo → Show "(20/20)"
            # Cases: TC-012
            numbers = sorted(int(e.text) for e in self.edit.els(L.edit.batch_editing.tile_number) if e.text)
            result_count = self._picked_count_is(20)
            assert result_count, 'The counter is not "(20/20)"'
            assert numbers == list(range(13, 21)), f"The numbers on the photos changed: {numbers}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Edit Room Again")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_edit_room_again(self):  # AI Generated
        try:
            # [Action] Tap back button of Photo Picker
            # [Action] Tap "Edit"
            # [Action] Select one photo
            # [Verify] Enter Edit Room
            self.edit.click(L.edit.library.back)
            self.main.enter_edit_mode()
            self._pick_photos(type(self).sample_album, [1])
            result = self.edit.is_exist(L.edit.edit_menu.bottom_bar.edit_tab, 15)
            assert result, "Did not enter Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Replace Photo Batch")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_replace_photo_batch(self):  # AI Generated
        try:
            # [Action] Tap replace photo button
            # [Action] Tap "Batch"
            # [Verify] "Batch" tab is selected
            # Cases: TC-020
            self.edit.click(L.edit.edit_menu.photo_picker)
            self.edit.click(L.edit.batch_editing.batch_tab, 10)
            time.sleep(1)
            result = self.edit.check_element_selected(L.edit.batch_editing.batch_tab)
            assert result, '"Batch" tab is not selected'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Photo Picker as a Premium user")
    @allure.title("Replace Photo Next")
    @report.exception_screenshot
    def test_06_04_batch_photo_picker_as_a_premium_user_replace_photo_next(self):  # AI Generated
        try:
            # [Action] Select 3 photos
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room with 3 photos
            # Cases: TC-020
            self._pick_photos(type(self).sample_album, [1, 2, 3])
            result_open = self._tap_next()
            names = [e.get_attribute('content-desc') for e in self.edit.els(L.edit.batch_editing.photos(L.edit.batch_editing.main_strip))]
            assert result_open, "Did not enter Batch Edit Room"
            assert names == ['Photo 1 of 3', 'Photo 2 of 3', 'Photo 3 of 3'], f"The batch does not hold the 3 photos: {names}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 2: Batch Edit Room and Crop  ----------------- #

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Select Twelve Photos")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_select_twelve_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Verify] Counter shows "(12/20)"
            self._open_batch_picker()
            self._pick_12_photos()
            result = self._picked_count_is(12)
            assert result, 'The counter does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Enter Batch Room")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_enter_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room
            result = self._tap_next()
            # the untouched photos, for the later checks
            type(self).pics['base'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Only Three Tools")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_only_three_tools(self):  # AI Generated
        try:
            # [Verify] Check the tools of the bottom bar → Only Crop & Rotate, Adjustments, AI Enhance
            # Cases: TC-023
            # the app reads "Adjustments" for the spec's "Adjustment": ruled not a bug
            names = [e.text for e in self.edit.els(L.edit.batch_editing.tool_names) if e.text]
            logger(f'{names=}')
            result = names == ['Crop & Rotate', 'Adjustments', 'AI Enhance']
            assert result, "The bottom bar has other tools or another order"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Edit Room Buttons")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_edit_room_buttons(self):  # AI Generated
        try:
            # [Verify] Check the Edit Room buttons → Home, replace photo, save, undo, redo are shown
            # Cases: TC-023
            menu = L.edit.edit_menu
            missing = [button for button in (menu.home, menu.photo_picker, menu.export, menu.undo, menu.redo) if not self.edit.is_exist(button)]
            assert not missing, f"Buttons are missing: {missing}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Highlight Thumbnail Five")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_highlight_thumbnail_five(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 5
            # [Verify] Thumbnail 5 is highlighted
            # Cases: TC-027
            type(self).pics['large'] = {1: self._large_photo()}
            self._tap_photo(L.edit.batch_editing.main_strip, 5)
            result = self._is_current(L.edit.batch_editing.main_strip, 5)
            assert result, "Thumbnail 5 is not highlighted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Large Photo Five")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_large_photo_five(self):  # AI Generated
        try:
            # [Verify] Check the large photo after thumbnail 5 → Photo 5 is shown
            # Cases: TC-027
            type(self).pics['large'][5] = self._large_photo()
            result = self._is_changed(type(self).pics['large'][1], type(self).pics['large'][5])
            assert result, "Photo 5 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Highlight Thumbnail Twelve")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_highlight_thumbnail_twelve(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 12
            # [Verify] Thumbnail 12 is highlighted
            # Cases: TC-027
            self._tap_photo(L.edit.batch_editing.main_strip, 12)
            result = self._is_current(L.edit.batch_editing.main_strip, 12)
            assert result, "Thumbnail 12 is not highlighted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Large Photo Twelve")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_large_photo_twelve(self):  # AI Generated
        try:
            # [Verify] Check the large photo after thumbnail 12 → Photo 12 is shown
            # Cases: TC-027
            type(self).pics['large'][12] = self._large_photo()
            result = self._is_changed(type(self).pics['large'][5], type(self).pics['large'][12])
            assert result, "Photo 12 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Highlight Thumbnail One")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_highlight_thumbnail_one(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Verify] Thumbnail 1 is highlighted
            # Cases: TC-027
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            result = self._is_current(L.edit.batch_editing.main_strip, 1)
            assert result, "Thumbnail 1 is not highlighted"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Large Photo One")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_large_photo_one(self):  # AI Generated
        try:
            # [Verify] Check the large photo after thumbnail 1 → Photo 1 is shown
            # Cases: TC-027
            result = self._is_closer(self._large_photo(), type(self).pics['large'][1], type(self).pics['large'][12])
            assert result, "Photo 1 is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Open Crop Room")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_open_crop_room(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 2
            # [Action] Tap "Crop & Rotate"
            # [Verify] Crop & Rotate room opens
            # Cases: TC-029
            self._tap_photo(L.edit.batch_editing.main_strip, 2)
            type(self).pics['large'][2] = self._large_photo()
            result = self._open_crop_room()
            assert result, "Crop & Rotate room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Current Photo")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_current_photo(self):  # AI Generated
        try:
            # [Verify] Check the current photo of the room → Photo 2 is the current one
            # Cases: TC-029
            result = self._is_current(L.edit.batch_editing.crop_strip, 2)
            # every photo's own size, for the later checks
            type(self).sizes = {n: self._crop_size(n) for n in (1, 2, 3, 4, 5, 7, 12)}
            logger(f'{type(self).sizes=}')
            assert result, "Photo 2 is not the current one"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Photo One")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_photo_one(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap thumbnail 1
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square"
            # [Action] Tap apply button
            # [Verify] Photo 1 is cropped on the main screen
            self.edit.click(L.edit.crop.close)
            self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            type(self).pics['square'] = self._large_photo()
            result = self._is_changed(type(self).pics['large'][1], type(self).pics['square'])
            assert result, "Photo 1 is not cropped on the main screen"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Photo Two")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_photo_two(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 2
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "3:2"
            # [Action] Tap apply button
            # [Verify] Photo 2 is cropped on the main screen
            self._tap_photo(L.edit.batch_editing.main_strip, 2)
            self._crop_and_apply(L.edit.crop.crop_tab_ar_3x2)
            type(self).pics['photo 2 cropped'] = self._large_photo()
            result = self._is_changed(type(self).pics['large'][2], type(self).pics['photo 2 cropped'])
            assert result, "Photo 2 is not cropped on the main screen"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Photo Two")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_photo_two(self):  # AI Generated
        try:
            # [Action] Tap undo button on photo 2
            # [Verify] Photo 2 is uncropped
            # Cases: TC-030
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result = self._is_closer(self._large_photo(), type(self).pics['large'][2], type(self).pics['photo 2 cropped'])
            assert result, "Photo 2 is not uncropped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Photo One Stays Square")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_photo_one_stays_square(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after the undo → Photo 1 is still Square
            # Cases: TC-030
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            result_square = self._is_closer(self._large_photo(), type(self).pics['square'], type(self).pics['large'][1])
            result_undo = self.edit.check_element_enabled(L.edit.edit_menu.undo)
            assert result_square, "Photo 1 is not Square any more"
            assert result_undo, "The crop of photo 1 cannot be undone"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Photo One")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_photo_one(self):  # AI Generated
        try:
            # [Action] Tap undo button on photo 1
            # [Verify] Photo 1 is uncropped
            # Cases: TC-031
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result = self._is_closer(self._large_photo(), type(self).pics['large'][1], type(self).pics['square'])
            assert result, "Photo 1 is not uncropped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Redo Photo One")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_redo_photo_one(self):  # AI Generated
        try:
            # [Action] Tap redo button on photo 1
            # [Verify] Photo 1 is Square again
            # Cases: TC-031
            self.edit.click(L.edit.edit_menu.redo)
            time.sleep(2)
            result = self._is_closer(self._large_photo(), type(self).pics['square'], type(self).pics['large'][1])
            assert result, "Photo 1 is not Square again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Photo Two Untouched")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_photo_two_untouched(self):  # AI Generated
        try:
            # [Verify] Check photo 2 after the redo → Photo 2 is still uncropped
            # Cases: TC-031
            self._tap_photo(L.edit.batch_editing.main_strip, 2)
            result = self._is_closer(self._large_photo(), type(self).pics['large'][2], type(self).pics['photo 2 cropped'])
            assert result, "Photo 2 is changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Clean Crop Room")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_clean_crop_room(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Action] Tap undo button
            # [Action] Tap "Crop & Rotate"
            # [Verify] Photo 1 is uncropped in the room
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(1)
            self._open_crop_room()
            result = self._has_own_size(1)
            assert result, "Photo 1 is not uncropped in the room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply Ratio to All")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_ratio_to_all(self):  # AI Generated
        try:
            # [Action] Select "3:2"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-040
            type(self).pics['crop base'] = self._thumbs(L.edit.batch_editing.crop_strip, (1, 2, 3, 5))
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_3x2)
            time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Room Stays")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_room_stays(self):  # AI Generated
        try:
            # [Verify] Check the screen after "All" → Crop & Rotate room stays open
            # Cases: TC-040
            result = self.edit.is_exist(L.edit.batch_editing.crop_strip) and self.edit.is_exist(L.edit.batch_editing.crop_size)
            assert result, "Crop & Rotate room does not stay open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Cropped Thumbnails")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_cropped_thumbnails(self):  # AI Generated
        try:
            # [Verify] Check the thumbnails after "All" → Thumbnails show the cropped photos
            # Cases: TC-040
            # photo 4 is a 3:2 landscape itself, so it is not among them
            changed = {n: self._is_changed(pic, self._thumb(L.edit.batch_editing.crop_strip, n)) for n, pic in type(self).pics['crop base'].items()}
            assert all(changed.values()), f"Thumbnails that did not change are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Ratio on Every Photo")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_ratio_on_every_photo(self):  # AI Generated
        try:
            # [Verify] Check the size of every photo → Each photo has its own 3:2 box
            # Cases: TC-040
            boxes = {n: self._has_largest_box(n, 3 / 2) for n in (1, 2, 3, 4, 5, 7, 12)}
            assert all(boxes.values()), f"Photos without their 3:2 box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Square on Photo Four")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_square_on_photo_four(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4
            # [Action] Select "Square"
            # [Verify] Photo 4 is Square
            # Cases: TC-043
            self._tap_photo(L.edit.batch_editing.crop_strip, 4)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
            time.sleep(1)
            result = self._has_largest_box(4, 1)
            assert result, "Photo 4 is not Square"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Others Keep Ratio")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_others_keep_ratio(self):  # AI Generated
        try:
            # [Verify] Check the other photos after "Square" → The others keep 3:2
            # Cases: TC-043
            boxes = {n: self._has_largest_box(n, 3 / 2) for n in (1, 2, 3, 5, 7)}
            assert all(boxes.values()), f"Photos that lost 3:2 are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Switches Photo")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_switches_photo(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 7
            # [Action] Tap undo button
            # [Verify] The room switches to photo 4
            # Cases: TC-064
            self._tap_photo(L.edit.batch_editing.crop_strip, 7)
            self.edit.click(L.edit.quick_action.undo)
            result = self._is_current(L.edit.batch_editing.crop_strip, 4)
            assert result, "The room does not switch to photo 4"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Photo Four Undone")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_photo_four_undone(self):  # AI Generated
        try:
            # [Verify] Check photo 4 after the undo → Photo 4 is back to 3:2
            # Cases: TC-064
            result = self._has_largest_box(4, 3 / 2)
            assert result, "Photo 4 is not back to 3:2"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Photo Seven Unchanged")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_photo_seven_unchanged(self):  # AI Generated
        try:
            # [Verify] Check photo 7 after the undo → Photo 7 keeps 3:2
            # Cases: TC-064
            result = self._has_largest_box(7, 3 / 2)
            assert result, "Photo 7 does not keep 3:2"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Square Again")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_square_again(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4
            # [Action] Select "Square" again
            # [Verify] Photo 4 is Square
            self._tap_photo(L.edit.batch_editing.crop_strip, 4)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
            time.sleep(1)
            result = self._has_largest_box(4, 1)
            assert result, "Photo 4 is not Square"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Close Crop Room")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_close_crop_room(self):  # AI Generated
        try:
            # [Action] Tap close button of the room
            # [Verify] Back to Batch Edit Room
            # Cases: TC-067
            self.edit.click(L.edit.crop.close)
            result = self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Dropped")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_dropped(self):  # AI Generated
        try:
            # [Verify] Check the photos after close → Every photo is as before the room
            # Cases: TC-067
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.main_strip, n)) for n, pic in type(self).pics['base'].items()}
            assert all(same.values()), f"Photos that are not as before are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply for Undo")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_for_undo(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "3:2"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._open_crop_room()
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_3x2)
            time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Apply to All")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_apply_to_all(self):  # AI Generated
        try:
            # [Action] Tap undo button once
            # [Verify] The 11 other photos are uncropped
            # Cases: TC-062
            self.edit.click(L.edit.quick_action.undo)
            time.sleep(2)
            type(self).values['all enabled'] = self.edit.check_element_enabled(L.edit.batch_editing.apply_to_all)
            own = {n: self._has_own_size(n) for n in (2, 3, 4, 5, 7, 12)}
            assert all(own.values()), f"Photos that are still cropped are False: {own}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Photo One Too")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_photo_one_too(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after the undo of "All" → Photo 1 is uncropped together with the others
            # Cases: TC-062
            # Fails on 20.19.0 (90201901): photo 1 keeps 3:2, its own crop is a separate step before "All" (no eBug, PM question)
            result = self._has_own_size(1)
            assert result, "Photo 1 is not uncropped together with the others"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("All Enabled Again")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_all_enabled_again(self):  # AI Generated
        try:
            # [Verify] Check "All" after the undo → "All" is enabled
            # Cases: TC-062
            result = type(self).values['all enabled']
            assert result, '"All" is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Redo Apply to All")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_redo_apply_to_all(self):  # AI Generated
        try:
            # [Action] Tap redo button once
            # [Verify] All photos have 3:2 again
            # Cases: TC-063
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            self.edit.click(L.edit.quick_action.redo)
            time.sleep(2)
            type(self).values['all enabled'] = self.edit.check_element_enabled(L.edit.batch_editing.apply_to_all)
            boxes = {n: self._has_largest_box(n, 3 / 2) for n in (1, 2, 3, 4, 5, 7, 12)}
            assert all(boxes.values()), f"Photos without 3:2 are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("All Disabled Again")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_all_disabled_again(self):  # AI Generated
        try:
            # [Verify] Check "All" after the redo → "All" is disabled
            # Cases: TC-063
            result = not type(self).values['all enabled']
            assert result, '"All" is not disabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply Second Ratio")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_second_ratio(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4
            # [Action] Select "Square"
            # [Action] Tap thumbnail 1
            # [Action] Select "2:3"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-044
            self._tap_photo(L.edit.batch_editing.crop_strip, 4)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
            time.sleep(1)
            type(self).pics['crop 3:2'] = self._thumbs(L.edit.batch_editing.crop_strip, (2, 4, 5))
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_2x3)
            time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Thumbnails Update")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_thumbnails_update(self):  # AI Generated
        try:
            # [Verify] Check the thumbnails after "2:3" → Thumbnails show the new crop
            # Cases: TC-044
            changed = {n: self._is_changed(pic, self._thumb(L.edit.batch_editing.crop_strip, n)) for n, pic in type(self).pics['crop 3:2'].items()}
            assert all(changed.values()), f"Thumbnails that did not change are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Recrop from Original")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_recrop_from_original(self):  # AI Generated
        try:
            # [Verify] Check the size of every photo after "2:3" → Each photo has the 2:3 box of its original
            # Cases: TC-044
            boxes = {n: self._has_largest_box(n, 2 / 3) for n in (1, 2, 3, 4, 5, 7, 12)}
            assert all(boxes.values()), f"Photos without their 2:3 box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply Rotate and Flip")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_rotate_and_flip(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap thumbnail 1
            # [Action] Tap "Crop & Rotate"
            # [Action] Tap "Rotate"
            # [Action] Tap "Flip Horizontally"
            # [Action] Tap "Flip Vertically"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-045
            self.edit.click(L.edit.crop.close)
            self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._open_crop_room()
            type(self).pics['upright'] = self._thumbs(L.edit.batch_editing.crop_strip, (1, 2, 4))
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            for tool in (L.edit.crop.rotate, L.edit.crop.flip_horizontal, L.edit.crop.flip_vertical):
                self.edit.crop.tab_area_select(tool)
                time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Rotated Sizes")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_rotated_sizes(self):  # AI Generated
        try:
            # [Verify] Check the size of the rotated photos → Width and height of every photo are swapped
            # Cases: TC-045
            sizes = {n: self._crop_size(n) for n in (1, 2, 3, 4, 5)}
            turned = {n: size == type(self).sizes[n][::-1] for n, size in sizes.items()}
            assert all(turned.values()), f"Photos that are not turned are False: {turned}, {sizes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Same Turn and Flip")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_same_turn_and_flip(self):  # AI Generated
        try:
            # [Verify] Check the direction of the photos → Photos 2 and 4 are turned as photo 1
            # Cases: TC-045
            turns = {n: self._turn(pic, self._thumb(L.edit.batch_editing.crop_strip, n)) for n, pic in type(self).pics['upright'].items()}
            logger(f'{turns=}')
            result = turns[1] != 0 and turns[2] == turns[1] and turns[4] == turns[1]
            assert result, "Photos 2 and 4 are not turned as photo 1"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Set Angle")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_set_angle(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap thumbnail 1
            # [Action] Tap "Crop & Rotate"
            # [Action] Drag the angle slider to +10
            # [Verify] Angle shows 10 degrees
            self.edit.click(L.edit.crop.close)
            self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._open_crop_room()
            result = self._rotate_to(10)
            assert result, "The angle is not 10 degrees"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply Angle")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_angle(self):  # AI Generated
        try:
            # [Action] Tap "All" with the angle
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-046
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Same Angle")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_same_angle(self):  # AI Generated
        try:
            # [Verify] Check the angle of the other photos → Each photo shows 10 degrees
            # Cases: TC-046
            angles = {}
            for number in (2, 3, 4, 5):
                self._tap_photo(L.edit.batch_editing.crop_strip, number)
                angles[number] = self.edit.get_text(L.edit.crop.rotate_value)
            assert all('10' in angle and '-' not in angle for angle in angles.values()), f"Angles: {angles}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Box without Black Edges")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_box_without_black_edges(self):  # AI Generated
        try:
            # [Verify] Check the crop box of the other photos → Each box is the largest inside its turned photo
            # Cases: TC-046
            # a box no larger than this one holds no black edge
            boxes = {n: self._has_largest_box(n, angle=10) for n in (2, 3, 4, 5)}
            assert all(boxes.values()), f"Photos with another box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply before Confirm")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_before_confirm(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap thumbnail 1
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "3:2"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            self.edit.click(L.edit.crop.close)
            self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10)
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._open_crop_room()
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_3x2)
            time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Apply Crop Room")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_apply_crop_room(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 3
            # [Action] Tap "Rotate"
            # [Action] Tap apply button
            # [Verify] Back to Batch Edit Room
            # Cases: TC-068
            self._tap_photo(L.edit.batch_editing.crop_strip, 3)
            self.edit.crop.tab_area_select(L.edit.crop.rotate)
            time.sleep(1)
            self.edit.click(L.edit.crop.apply)
            result = self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Crop Kept")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_crop_kept(self):  # AI Generated
        try:
            # [Verify] Check the photos after apply → Every photo keeps its crop
            # Cases: TC-068
            # photo 4 is a 3:2 landscape itself: nothing is cut from it
            type(self).pics['applied'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 5))
            changed = {n: self._is_changed(type(self).pics['base'][n], pic) for n, pic in type(self).pics['applied'].items()}
            assert all(changed.values()), f"Photos that are not cropped are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Undo Room Visit")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_undo_room_visit(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 3
            # [Action] Tap undo button once
            # [Verify] Photo 3 is as before the room
            # Cases: TC-032
            self._tap_photo(L.edit.batch_editing.main_strip, 3)
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result_photo = self._is_same(type(self).pics['base'][3], self._thumb(L.edit.batch_editing.main_strip, 3))
            result_undo = self.edit.check_element_enabled(L.edit.edit_menu.undo)
            assert result_photo, "Photo 3 is not as before the room"
            assert not result_undo, "The room visit of photo 3 is more than one undo step"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Edit Room and Crop")
    @allure.title("Others Keep Crop")
    @report.exception_screenshot
    def test_06_04_batch_edit_room_and_crop_others_keep_crop(self):  # AI Generated
        try:
            # [Verify] Check the other photos after the undo → The other photos keep 3:2
            # Cases: TC-032
            same = {n: self._is_same(type(self).pics['applied'][n], self._thumb(L.edit.batch_editing.main_strip, n)) for n in (1, 2, 5)}
            assert all(same.values()), f"Photos that changed are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 3: Crop Rules  ----------------- #

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_crop_rules_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Select Four Photos")
    @report.exception_screenshot
    def test_06_04_crop_rules_select_four_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 4 photos
            # [Verify] Counter shows "(4/20)"
            # in place of the spec's test set (2:3, 4:5, 1:1, 16:9), which the AT phone does not carry: two portraits, a square and
            # a landscape of "Sample Photos"; each expected box is computed from the photo's own size
            # TODO: add a 4:5 portrait and a 16:9 landscape to the AT material to use the spec's ratios
            self._open_batch_picker()
            self._pick_photos(type(self).sample_album, range(1, 5))
            result = self._picked_count_is(4)
            assert result, 'The counter does not show "(4/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Open Crop Room")
    @report.exception_screenshot
    def test_06_04_crop_rules_open_crop_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Action] Tap "Crop & Rotate"
            # [Verify] Crop & Rotate room opens
            self._tap_next()
            result = self._open_crop_room()
            type(self).sizes = {n: self._crop_size(n) for n in (1, 2, 3, 4)}
            logger(f'{type(self).sizes=}')
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            assert result, "Crop & Rotate room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Landscape Ratio to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_landscape_ratio_to_all(self):  # AI Generated
        try:
            # [Action] Select "3:2" on photo 1
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-050
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_3x2)
            time.sleep(1)
            result = self._apply_to_all(3)
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Largest Landscape Boxes")
    @report.exception_screenshot
    def test_06_04_crop_rules_largest_landscape_boxes(self):  # AI Generated
        try:
            # [Verify] Check the 3:2 boxes of the four photos → Each photo has its own largest 3:2 box
            # Cases: TC-050
            boxes = {n: self._has_largest_box(n, 3 / 2) for n in (1, 2, 3, 4)}
            assert all(boxes.values()), f"Photos without their largest box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Centred Square to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_centred_square_to_all(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Crop & Rotate"
            # [Action] Tap thumbnail 2
            # [Action] Select "Square"
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 3 photos"
            self._reopen_crop_room()
            self._tap_photo(L.edit.batch_editing.crop_strip, 2)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
            time.sleep(1)
            result = self._apply_to_all(3)
            type(self).pics['centred'] = self._thumbs(L.edit.batch_editing.crop_strip, (1, 2, 3, 4))
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Bottom Square to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_bottom_square_to_all(self):  # AI Generated
        try:
            # [Action] Drag the box of photo 2 fully down
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-052
            self._tap_photo(L.edit.batch_editing.crop_strip, 2)
            x, y, width, height = self._photo_rect(2)
            self.edit.w3c_swipe(x + width / 2, y + height / 2, x + width / 2, y + height)
            time.sleep(1)
            result = self._apply_to_all(3)
            type(self).pics['bottom'] = self._thumbs(L.edit.batch_editing.crop_strip, (1, 2, 3, 4))
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Largest Squares")
    @report.exception_screenshot
    def test_06_04_crop_rules_largest_squares(self):  # AI Generated
        try:
            # [Verify] Check the square boxes of the four photos → Each photo has its own largest square
            # Cases: TC-052
            boxes = {n: self._has_largest_box(n, 1) for n in (1, 2, 3, 4)}
            assert all(boxes.values()), f"Photos without their largest square are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Vertical Position Synced")
    @report.exception_screenshot
    def test_06_04_crop_rules_vertical_position_synced(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after the drag → Its box moved as the box of photo 2
            # Cases: TC-052
            centred, bottom = type(self).pics['centred'], type(self).pics['bottom']
            moved = {n: self._is_changed(centred[n], bottom[n]) for n in (1, 2)}
            assert moved[2], "The box of photo 2 was not dragged"
            assert moved[1], "The box of photo 1 did not move"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("No Vertical Room")
    @report.exception_screenshot
    def test_06_04_crop_rules_no_vertical_room(self):  # AI Generated
        try:
            # [Verify] Check photos 3 and 4 after the drag → Their boxes did not move
            # Cases: TC-052
            # the square photo is whole and the landscape has no vertical room
            still = {n: self._is_same(type(self).pics['centred'][n], type(self).pics['bottom'][n]) for n in (3, 4)}
            assert all(still.values()), f"Photos whose box moved are False: {still}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Shrink Square")
    @report.exception_screenshot
    def test_06_04_crop_rules_shrink_square(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Crop & Rotate"
            # [Action] Tap thumbnail 4
            # [Action] Select "Square"
            # [Action] Drag the box to the right edge
            # [Action] Drag the top left corner of the box inwards
            # [Verify] The box of photo 4 is smaller
            self._reopen_crop_room()
            self._tap_photo(L.edit.batch_editing.crop_strip, 4)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
            time.sleep(1)
            x, y, width, height = self._photo_rect(4)
            self.edit.w3c_swipe(x + width / 2, y + height / 2, x + width, y + height / 2)  # the box to the right edge
            time.sleep(1)
            left = x + width - height  # the box is a square of the photo's height
            self.edit.w3c_swipe(left + 15, y + 15, left + height * 0.4, y + height * 0.4)  # its top left corner inwards
            time.sleep(1)
            size = self._crop_size()
            type(self).values['small square'] = size
            logger(f'{size=}')
            result = abs(size[0] - size[1]) <= 3 and size[1] < type(self).sizes[4][1] * 0.9
            assert result, "The box of photo 4 is not smaller"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Small Square to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_small_square_to_all(self):  # AI Generated
        try:
            # [Action] Tap "All" with the small square
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-053
            result = self._apply_to_all(3)
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Small Box Kept")
    @report.exception_screenshot
    def test_06_04_crop_rules_small_box_kept(self):  # AI Generated
        try:
            # [Verify] Check photo 4 after the small square → Photo 4 keeps its small box
            # Cases: TC-053
            result = self._crop_size(4) == type(self).values['small square']
            assert result, "Photo 4 does not keep its small box"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Others Not Shrunk")
    @report.exception_screenshot
    def test_06_04_crop_rules_others_not_shrunk(self):  # AI Generated
        try:
            # [Verify] Check the size of photos 1, 2 and 3 → Each has its largest square, not a shrunk one
            # Cases: TC-053
            boxes = {n: self._has_largest_box(n, 1) for n in (1, 2, 3)}
            assert all(boxes.values()), f"Photos without their largest square are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Others at Bottom")
    @report.exception_screenshot
    def test_06_04_crop_rules_others_at_bottom(self):  # AI Generated
        try:
            # [Verify] Check the position of photos 1 and 2 → Their boxes are at the bottom
            # Cases: TC-053
            # the same thumbnails as when the box of photo 2 was dragged fully down
            place = {n: self._is_closer(self._thumb(L.edit.batch_editing.crop_strip, n), type(self).pics['bottom'][n], type(self).pics['centred'][n]) for n in (1, 2)}
            assert all(place.values()), f"Photos with the box elsewhere are False: {place}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Free Box")
    @report.exception_screenshot
    def test_06_04_crop_rules_free_box(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Crop & Rotate"
            # [Action] Tap thumbnail 1
            # [Action] Select "Custom"
            # [Action] Drag the bottom right corner of the box to about 2:1
            # [Verify] The box is about 2:1
            self._reopen_crop_room()
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_custom)  # the app's name of the spec's "Free"
            time.sleep(1)
            x, y, width, height = self._photo_rect(1)
            # the bottom right corner to 72 % of the width and half of that in height: the box stays at the top left
            self.edit.w3c_swipe(x + width - 10, y + height - 10, x + width * 0.72, y + width * 0.36)
            time.sleep(1)
            size = self._crop_size()
            type(self).values['free ratio'] = size[0] / size[1]
            logger(f'{size=}')
            result = 1.7 < size[0] / size[1] < 2.3 and size[0] < type(self).sizes[1][0] * 0.9
            assert result, "The box is not about 2:1"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Free Box to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_free_box_to_all(self):  # AI Generated
        try:
            # [Action] Tap "All" with the "Custom" box
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-055
            result = self._apply_to_all(3)
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Largest Free Boxes")
    @report.exception_screenshot
    def test_06_04_crop_rules_largest_free_boxes(self):  # AI Generated
        try:
            # [Verify] Check the boxes of photos 2, 3 and 4 → Each has its largest box of the same ratio
            # Cases: TC-055
            boxes = {n: self._has_largest_box(n, type(self).values['free ratio']) for n in (2, 3, 4)}
            assert all(boxes.values()), f"Photos without their largest box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Select Original")
    @report.exception_screenshot
    def test_06_04_crop_rules_select_original(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "3:2" on photo 1
            # [Action] Tap "All"
            # [Action] Tap thumbnail 2
            # [Action] Select "Original"
            # [Verify] "All" is enabled
            self._reopen_crop_room()
            self._tap_photo(L.edit.batch_editing.crop_strip, 1)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_3x2)
            time.sleep(1)
            self._apply_to_all(3)
            self._tap_photo(L.edit.batch_editing.crop_strip, 2)
            self.edit.crop.tab_area_select(L.edit.crop.crop_tab_original)
            time.sleep(1)
            result = self.edit.check_element_enabled(L.edit.batch_editing.apply_to_all)
            assert result, '"All" is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Original to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_original_to_all(self):  # AI Generated
        try:
            # [Action] Tap "All" with "Original"
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-056
            self.edit.is_not_exist(L.edit.batch_editing.applied_toast(3), 10)  # the toast of the 3:2 before
            result = self._apply_to_all(3)
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("All Uncropped")
    @report.exception_screenshot
    def test_06_04_crop_rules_all_uncropped(self):  # AI Generated
        try:
            # [Verify] Check the size of the four photos → Every photo is uncropped
            # Cases: TC-056
            own = {n: self._has_own_size(n) for n in (1, 2, 3, 4)}
            assert all(own.values()), f"Photos that are still cropped are False: {own}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Custom Resolution")
    @report.exception_screenshot
    def test_06_04_crop_rules_custom_resolution(self):  # AI Generated
        try:
            # [Action] Tap close button
            # [Action] Tap "Crop & Rotate"
            # [Action] Tap thumbnail 4
            # [Action] Tap the pencil of the size
            # [Action] Unlink width and height
            # [Action] Input 1000 and 500
            # [Action] Tap "OK"
            # [Verify] Photo 4 shows "1000 x 500"
            # Cases: TC-059
            self._reopen_crop_room()
            self._tap_photo(L.edit.batch_editing.crop_strip, 4)
            self.edit.click(L.edit.batch_editing.crop_size_edit)
            self.edit.is_exist(L.edit.batch_editing.crop_width)
            if self.edit.check_element_selected(L.edit.batch_editing.crop_link):
                self.edit.click(L.edit.batch_editing.crop_link)
            self.driver.set_text(L.edit.batch_editing.crop_width, '1000')
            self.driver.set_text(L.edit.batch_editing.crop_height, '500')
            self.edit.click(L.edit.batch_editing.crop_size_ok)
            self.edit.is_not_exist(L.edit.batch_editing.crop_width, 10)
            result = self._crop_size() == (1000, 500)
            assert result, 'Photo 4 does not show "1000 x 500"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Free Ratio Selected")
    @report.exception_screenshot
    def test_06_04_crop_rules_free_ratio_selected(self):  # AI Generated
        try:
            # [Verify] Check the ratio after the resolution → "Custom" is selected
            # Cases: TC-059
            # "Custom" is the app's name of the spec's "Free"
            result = self.edit.is_exist(L.edit.batch_editing.custom_selected)
            assert result, '"Custom" is not selected'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("All after Resolution")
    @report.exception_screenshot
    def test_06_04_crop_rules_all_after_resolution(self):  # AI Generated
        try:
            # [Verify] Check "All" after the resolution → "All" is enabled
            # Cases: TC-059
            result = self.edit.check_element_enabled(L.edit.batch_editing.apply_to_all)
            assert result, '"All" is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Resolution to All")
    @report.exception_screenshot
    def test_06_04_crop_rules_resolution_to_all(self):  # AI Generated
        try:
            # [Action] Tap "All" with the resolution
            # [Verify] Toast shows "Applied to 3 photos"
            # Cases: TC-059
            result = self._apply_to_all(3)
            assert result, 'Toast "Applied to 3 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Crop Rules")
    @allure.title("Largest Wide Boxes")
    @report.exception_screenshot
    def test_06_04_crop_rules_largest_wide_boxes(self):  # AI Generated
        try:
            # [Verify] Check the boxes after the resolution → Photos 1, 2 and 3 have their largest 2:1 box
            # Cases: TC-059
            boxes = {n: self._has_largest_box(n, 2) for n in (1, 2, 3)}
            assert all(boxes.values()), f"Photos without their largest box are False: {boxes}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 4: Batch Adjustment  ----------------- #

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Select Twelve Photos")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_select_twelve_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Verify] Counter shows "(12/20)"
            self._open_batch_picker()
            self._pick_12_photos()
            result = self._picked_count_is(12)
            assert result, 'The counter does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Enter Batch Room")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_enter_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room
            result = self._tap_next()
            # the untouched photos, for the later checks
            type(self).pics['base'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Open Adjustment Room")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_open_adjustment_room(self):  # AI Generated
        try:
            # [Action] Tap "Adjustments"
            # [Verify] Adjustment room opens
            # Cases: TC-069
            result = self._open_adjust_room() and self.edit.is_exist(L.edit.adjustment_light.exposure_slider)
            assert result, "Adjustment room does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Adjustment Current Photo")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_adjustment_current_photo(self):  # AI Generated
        try:
            # [Verify] Check the current photo of Adjustment room → Photo 1 is the current one
            # Cases: TC-069
            result = self._is_current(L.edit.batch_editing.adjust_strip, 1)
            assert result, "Photo 1 is not the current one"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Raise Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_raise_exposure(self):  # AI Generated
        try:
            # [Action] Drag "Exposure" slider of photo 1 to the right
            # [Verify] "Exposure" value is above 0
            type(self).pics['adjust base'] = self._thumbs(L.edit.batch_editing.adjust_strip, (2, 3, 4, 5))
            self._scroll_to_photo(L.edit.batch_editing.adjust_strip, 1)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.exposure)
            type(self).values['exposure'] = self._drag_tool_slider(880, 0.12)
            result = type(self).values['exposure'] > 0
            assert result, '"Exposure" value is not above 0'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Apply Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_apply_exposure(self):  # AI Generated
        try:
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-071
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Adjustment Room Stays")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_adjustment_room_stays(self):  # AI Generated
        try:
            # [Verify] Check the screen after "All" → Adjustment room stays open
            # Cases: TC-071
            result = self.edit.is_exist(L.edit.batch_editing.adjust_strip) and self.edit.is_exist(L.edit.adjustment_light.exposure_slider)
            assert result, "Adjustment room does not stay open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Brighter Thumbnails")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_brighter_thumbnails(self):  # AI Generated
        try:
            # [Verify] Check the thumbnails after "All" → Every thumbnail shows the brighter photo
            # Cases: TC-071
            import cv2
            brighter = {}
            for number, pic in type(self).pics['adjust base'].items():
                before, after = cv2.imread(pic).mean(), cv2.imread(self._thumb(L.edit.batch_editing.adjust_strip, number)).mean()
                brighter[number] = after > before + 2
            assert all(brighter.values()), f"Thumbnails that are not brighter are False: {brighter}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Undo Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_undo_exposure(self):  # AI Generated
        try:
            # [Action] Tap undo button once
            # [Verify] The other photos lose "Exposure"
            # Cases: TC-076
            self.edit.click(L.edit.adjustment_light.undo)
            time.sleep(2)
            type(self).values['all enabled'] = self.edit.check_element_enabled(L.edit.batch_editing.apply_to_all)
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.adjust_strip, n)) for n, pic in type(self).pics['adjust base'].items()}
            assert all(same.values()), f"Photos that keep it are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Undo Exposure Photo One")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_undo_exposure_photo_one(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after the undo → "Exposure" of photo 1 is 0
            # Cases: TC-076
            # Fails on 20.19.0 (90201901): photo 1 keeps its value, its own drag is a separate step before "All" (no eBug, PM question)
            self._tap_photo(L.edit.batch_editing.adjust_strip, 1)
            result = self._exposure() == 0
            assert result, '"Exposure" of photo 1 is not 0'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("All Enabled Again")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_all_enabled_again(self):  # AI Generated
        try:
            # [Verify] Check "All" after the undo → "All" is enabled
            # Cases: TC-076
            result = type(self).values['all enabled']
            assert result, '"All" is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Redo Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_redo_exposure(self):  # AI Generated
        try:
            # [Action] Tap redo button
            # [Verify] The other photos are brighter again
            self.edit.click(L.edit.adjustment_light.redo)
            time.sleep(2)
            type(self).pics['exposed'] = self._thumbs(L.edit.batch_editing.adjust_strip, (2, 3, 4, 5))
            result = all(self._is_changed(type(self).pics['adjust base'][n], pic) for n, pic in type(self).pics['exposed'].items())
            assert result, "The other photos are not brighter again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Contrast on Photo Three")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_contrast_on_photo_three(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 3
            # [Action] Tap "Contrast"
            # [Action] Drag "Contrast" slider to the right
            # [Verify] "Contrast" of photo 3 is above 0
            # Cases: TC-072
            self._tap_photo(L.edit.batch_editing.adjust_strip, 3)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.contrast)
            type(self).values['contrast'] = self._drag_tool_slider(220, 0.1)
            result = type(self).values['contrast'] > 0
            assert result, '"Contrast" of photo 3 is not above 0'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Only Photo Three")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_only_photo_three(self):  # AI Generated
        try:
            # [Verify] Check the other photos after "Contrast" → The other photos are not changed
            # Cases: TC-072
            same = {n: self._is_same(type(self).pics['exposed'][n], self._thumb(L.edit.batch_editing.adjust_strip, n)) for n in (2, 4, 5)}
            self._tap_photo(L.edit.batch_editing.adjust_strip, 4)
            contrast = self._contrast()
            assert all(same.values()), f"Photos that changed are False: {same}"
            assert contrast == 0, f"Contrast of photo 4 is {contrast}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Undo Switches Photo")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_undo_switches_photo(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 6
            # [Action] Tap undo button
            # [Verify] The room switches to photo 3
            # Cases: TC-077
            self._tap_photo(L.edit.batch_editing.adjust_strip, 6)
            self.edit.click(L.edit.adjustment_light.undo)
            result = self._is_current(L.edit.batch_editing.adjust_strip, 3)
            assert result, "The room does not switch to photo 3"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Contrast Undone")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_contrast_undone(self):  # AI Generated
        try:
            # [Verify] Check photo 3 after the undo → Only "Contrast" of photo 3 is undone
            # Cases: TC-077
            contrast, exposure = self._contrast(), self._exposure()
            assert contrast == 0, f"Contrast of photo 3 is {contrast}"
            assert exposure == type(self).values['exposure'], f"Exposure of photo 3 is {exposure}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Contrast Redone")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_contrast_redone(self):  # AI Generated
        try:
            # [Action] Tap redo button on photo 3
            # [Verify] "Contrast" of photo 3 is back
            # Cases: TC-077
            self.edit.click(L.edit.adjustment_light.redo)
            time.sleep(2)
            self._tap_photo(L.edit.batch_editing.adjust_strip, 3)
            result = self._contrast() == type(self).values['contrast']
            assert result, '"Contrast" of photo 3 is not back'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Apply More Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_apply_more_exposure(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Action] Tap "Exposure"
            # [Action] Drag "Exposure" slider further right
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-073
            self._tap_photo(L.edit.batch_editing.adjust_strip, 1)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.exposure)
            value = self._drag_tool_slider(880, 0.06)
            assert value > type(self).values['exposure'], f"Exposure was not raised: {value}"
            type(self).values['exposure'] = value
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Same Exposure")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_same_exposure(self):  # AI Generated
        try:
            # [Verify] Check photos 3 and 5 after "All" → Their "Exposure" is the one of photo 1
            # Cases: TC-073
            values = {}
            for number in (3, 5):
                self._tap_photo(L.edit.batch_editing.adjust_strip, number)
                values[number] = (self._exposure(), self._contrast())
            type(self).values['photos 3 and 5'] = values
            assert all(v[0] == type(self).values['exposure'] for v in values.values()), f"Exposure, Contrast: {values}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Contrast Overwritten")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_contrast_overwritten(self):  # AI Generated
        try:
            # [Verify] Check "Contrast" of photos 3 and 5 → "Contrast" is 0
            # Cases: TC-073
            values = type(self).values['photos 3 and 5']
            assert all(v[1] == 0 for v in values.values()), f"Exposure, Contrast: {values}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Close Adjustment Room")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_close_adjustment_room(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 3
            # [Action] Drag "Contrast" slider to the right
            # [Action] Tap close button
            # [Verify] Back to Batch Edit Room
            # Cases: TC-080
            self._tap_photo(L.edit.batch_editing.adjust_strip, 3)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.contrast)
            self._drag_tool_slider(220, 0.1)
            self.edit.click(L.edit.adjustment_light.close)
            result = self.edit.is_not_exist(L.edit.batch_editing.adjust_strip, 10) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Adjustment Dropped")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_adjustment_dropped(self):  # AI Generated
        try:
            # [Verify] Check the photos after close → Every photo is as before the room
            # Cases: TC-080
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.main_strip, n)) for n, pic in type(self).pics['base'].items()}
            result_undo = self.edit.check_element_enabled(L.edit.edit_menu.undo)
            assert all(same.values()), f"Photos that are not as before are False: {same}"
            assert not result_undo, "There is something to undo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Straight Curve")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_straight_curve(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Action] Tap "Adjustments"
            # [Action] Open "Curve" of photos 2 and 5
            # [Verify] Curve panel is shown
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            self._open_adjust_room()
            type(self).pics['straight'] = {n: self._curve_pic(n) for n in (2, 5)}
            result = self.edit.is_exist(L.edit.adjustment_color.curve_view)
            assert result, "Curve panel is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Set Red Hue")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_set_red_hue(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 1
            # [Action] Drag "Exposure" slider to the right
            # [Action] Tap "HSL"
            # [Action] Set red "Hue" as +20
            # [Verify] "Hue" shows "(20)"
            self.edit.click(L.edit.edit_menu.adjust_menu.light_tab)
            self._tap_photo(L.edit.batch_editing.adjust_strip, 1)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.exposure)
            self._drag_tool_slider(880, 0.12)
            self._select_tool(L.edit.edit_menu.adjust_menu.color_tab, L.edit.edit_menu.adjust_menu.hsl)
            self.edit.click(L.edit.adjustment_color.red)
            self.edit.adjustment_adjust_by_slider(140, L.edit.adjustment_color.hsl_hue_slider)  # 140 reads (20)
            time.sleep(1)
            result = self.edit.hsl.slider_get_value(L.edit.adjustment_color.hsl_hue_value) == '20'
            assert result, '"Hue" does not show "(20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Apply HSL and Curve")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_apply_hsl_and_curve(self):  # AI Generated
        try:
            # [Action] Tap "Curve"
            # [Action] Drag the middle of the curve up
            # [Action] Tap "All"
            # [Verify] Toast shows "Applied to 11 photos"
            # Cases: TC-158
            self._select_tool(L.edit.edit_menu.adjust_menu.color_tab, L.edit.edit_menu.adjust_menu.curve)
            self.edit.curve.panel_set_adjustment_by_tap(0, -125)
            time.sleep(1)
            result = self._apply_to_all(11)
            assert result, 'Toast "Applied to 11 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Same Red Hue")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_same_red_hue(self):  # AI Generated
        try:
            # [Verify] Check "HSL" of photos 2 and 5 → Red "Hue" shows "(20)"
            # Cases: TC-158
            values = {}
            for number in (2, 5):
                self._show_photo_tool(number, L.edit.edit_menu.adjust_menu.color_tab, L.edit.edit_menu.adjust_menu.hsl)
                self.edit.click(L.edit.adjustment_color.red)
                time.sleep(1)
                values[number] = self.edit.hsl.slider_get_value(L.edit.adjustment_color.hsl_hue_value)
            assert all(value == '20' for value in values.values()), f"Hue: {values}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Same Curve")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_same_curve(self):  # AI Generated
        try:
            # [Verify] Check "Curve" of photos 2 and 5 → The curve is raised
            # Cases: TC-158
            # the panel draws each photo's own histogram, so a photo is compared with its own straight curve
            raised = {n: self.edit.compare_canvas(pic, self._curve_pic(n)) for n, pic in type(self).pics['straight'].items()}
            assert all(raised.values()), f"Photos with a straight curve are False: {raised}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Adjust Photo Four")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_adjust_photo_four(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4
            # [Action] Drag "Contrast" slider to the right
            # [Action] Drag "Saturation" slider to the right
            # [Verify] Both values are raised
            self.edit.click(L.edit.edit_menu.adjust_menu.light_tab)
            self._tap_photo(L.edit.batch_editing.adjust_strip, 4)
            self._select_tool(L.edit.edit_menu.adjust_menu.light_tab, L.edit.edit_menu.adjust_menu.contrast)
            contrast = self._drag_tool_slider(220, 0.1)
            self._select_tool(L.edit.edit_menu.adjust_menu.color_tab, L.edit.edit_menu.adjust_menu.saturation)
            saturation = self._drag_tool_slider(220, 0.1)
            assert contrast > 0, f"Contrast of photo 4 is {contrast}"
            assert saturation > 0, f"Saturation of photo 4 is {saturation}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Apply Adjustment Room")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_apply_adjustment_room(self):  # AI Generated
        try:
            # [Action] Tap apply button of Adjustment room
            # [Verify] Back to Batch Edit Room
            # Cases: TC-081
            self.edit.click(L.edit.adjustment_light.apply)
            result = self.edit.is_not_exist(L.edit.batch_editing.adjust_strip, 10) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Adjustment Kept")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_adjustment_kept(self):  # AI Generated
        try:
            # [Verify] Check the photos after apply → All photos keep the adjustment
            # Cases: TC-081
            type(self).pics['applied'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            changed = {n: self._is_changed(type(self).pics['base'][n], pic) for n, pic in type(self).pics['applied'].items()}
            assert all(changed.values()), f"Photos without the adjustment are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Undo Photo Four")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_undo_photo_four(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4
            # [Action] Tap undo button once
            # [Verify] Photo 4 is as before the room
            # Cases: TC-081
            self._tap_photo(L.edit.batch_editing.main_strip, 4)
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result = self._is_same(type(self).pics['base'][4], self._thumb(L.edit.batch_editing.main_strip, 4))
            assert result, "Photo 4 is not as before the room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch Adjustment")
    @allure.title("Others Keep Adjustment")
    @report.exception_screenshot
    def test_06_04_batch_adjustment_others_keep_adjustment(self):  # AI Generated
        try:
            # [Verify] Check the other photos after the undo → The other photos keep the adjustment
            # Cases: TC-081
            same = {n: self._is_same(type(self).pics['applied'][n], self._thumb(L.edit.batch_editing.main_strip, n)) for n in (1, 2, 3, 5)}
            assert all(same.values()), f"Photos that changed are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 5: Batch AI Enhance as a Premium user  ----------------- #

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Set Paid User")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_set_paid_user(self):  # AI Generated
        try:
            # [Action] Turn on "Set to subscriber" in the debug settings
            # [Verify] "Mine" shows "Hello VIP!"
            self._set_subscriber(True)
            self.main.click(L.main.main_ui.mine)
            result = self.main.is_exist(find_string('Hello VIP!'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, '"Mine" does not show "Hello VIP!"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Note Credit Balance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_note_credit_balance(self):  # AI Generated
        try:
            # [Action] Tap "Mine"
            # [Verify] Credit balance is shown
            type(self).values['credits'] = self._credit_balance()
            type(self).values['files'] = self._saved_files()
            result = type(self).values['credits'] >= 0
            self.main.click(L.main.main_ui.home)
            assert result, "Credit balance is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Select Twelve Photos")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_select_twelve_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Verify] Counter shows "(12/20)"
            self._open_batch_picker()
            self._pick_12_photos()
            result = self._picked_count_is(12)
            assert result, 'The counter does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enter Batch Room")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enter_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room
            result = self._tap_next()
            # the untouched photos, for the later checks
            type(self).pics['base'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Open AI Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_open_ai_enhance(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance"
            # [Verify] "Enhance" button is enabled
            # Cases: TC-083
            self.edit.click(L.edit.batch_editing.ai_enhance)
            self.edit.is_exist(L.edit.batch_editing.enhance, 10)
            result = self._enhance_button_is('Enhance', True)
            assert result, '"Enhance" button is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enhance Hint")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enhance_hint(self):  # AI Generated
        try:
            # [Verify] Check the hint under "Enhance" → Show "Maximize detail and clarity with advanced AI."
            # Cases: TC-083
            result = self.edit.is_exist(L.edit.batch_editing.enhance_hint)
            assert result, 'The hint under "Enhance" is not shown'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("No Mode Tabs")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_no_mode_tabs(self):  # AI Generated
        try:
            # [Verify] Check the modes of the page → No "Standard" or "Advanced" tab is shown
            # Cases: TC-083
            shown = [tab for tab in (L.edit.ai_enhance.standard_mode, L.edit.ai_enhance.advanced_mode, find_string('Standard'), find_string('Advanced'))
                     if self.edit.is_exist(tab, 1)]
            assert not shown, f"Mode tabs are shown: {shown}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("No Scene Presets")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_no_scene_presets(self):  # AI Generated
        try:
            # [Verify] Check the presets of the page → No scene preset is shown
            # Cases: TC-083
            result = not self.edit.is_exist(find_string('Scene'), 1) and not self.edit.is_exist(find_string('Preset'), 1)
            assert result, "A scene preset is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Strip above Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_strip_above_enhance(self):  # AI Generated
        try:
            # [Verify] Check the thumbnail strip of the page → The strip is above "Enhance" button
            # Cases: TC-083
            strip, button = self.edit.el(L.edit.batch_editing.enhance_strip).rect, self.edit.el(L.edit.batch_editing.enhance).rect
            result = strip['y'] + strip['height'] <= button['y']
            assert result, 'The strip is not above "Enhance" button'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("No Credit Count")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_no_credit_count(self):  # AI Generated
        try:
            # [Verify] Check the credits of "Enhance" → No credit count is shown
            # Cases: TC-084
            texts = [e.text for e in self.edit.els(L.edit.batch_editing.enhance_texts) if e.text]
            logger(f'{texts=}')
            assert texts, "The texts of the panel are not found"
            assert not [t for t in texts if any(c.isdigit() for c in t)], f"A number is shown on the panel: {texts}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("No Credit Pill")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_no_credit_pill(self):  # AI Generated
        try:
            # [Verify] Check the credit pill → No credit pill is shown
            # Cases: TC-084
            balance = str(type(self).values['credits'])
            shown = [pill for pill in (L.edit.ai_enhance.advanced_enhance, L.main.main_ui.credit_system.remain_credit, L.edit.batch_editing.label(balance))
                     if self.edit.is_exist(pill, 1)]
            assert not shown, f"A credit pill is shown: {shown}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Confirm Dialog")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_confirm_dialog(self):  # AI Generated
        try:
            # [Action] Tap "Enhance"
            # [Verify] Dialog shows "Enhance 12 photos?"
            # Cases: TC-086
            type(self).pics['before enhance'] = self._thumbs(L.edit.batch_editing.enhance_strip, (1, 2, 3, 4, 5))
            self.edit.click(L.edit.batch_editing.enhance)
            result = self.edit.is_exist(L.edit.batch_editing.label('Enhance 12 photos?'), 10)
            assert result, 'Dialog "Enhance 12 photos?" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Dialog Message")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_dialog_message(self):  # AI Generated
        try:
            # [Verify] Check the message of the dialog → Show "Processing takes a moment and cannot be canceled once started."
            # Cases: TC-086
            result = self.edit.is_exist(L.edit.batch_editing.label('Processing takes a moment and cannot be canceled once started.'))
            assert result, "The message of the dialog is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Dialog Buttons")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_dialog_buttons(self):  # AI Generated
        try:
            # [Verify] Check the buttons of the dialog → "Cancel" and "Start" are shown without credits
            # Cases: TC-086
            # a credit count would make the button's text another one
            buttons = [self.edit.get_text(L.edit.batch_editing.dialog_cancel), self.edit.get_text(L.edit.batch_editing.dialog_ok)]
            result_credit = self.edit.is_exist(find_string('redit'), 1)
            assert buttons == ['Cancel', 'Start'], f"Buttons: {buttons}"
            assert not result_credit, "Credits are named in the dialog"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Cancel Dialog")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_cancel_dialog(self):  # AI Generated
        try:
            # [Action] Tap "Cancel"
            # [Verify] Back to AI Enhance page
            # Cases: TC-087
            self.edit.click(L.edit.batch_editing.dialog_cancel)
            result = self.edit.is_not_exist(L.edit.batch_editing.label('Enhance 12 photos?'), 5) and self._enhance_button_is('Enhance', True)
            assert result, "Did not go back to AI Enhance page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Nothing Processed")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_nothing_processed(self):  # AI Generated
        try:
            # [Verify] Check the photos after "Cancel" → Nothing is processed
            # Cases: TC-087
            result_processing = self.edit.is_exist(L.edit.batch_editing.enhancing_overlay, 2)
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.enhance_strip, n)) for n, pic in type(self).pics['before enhance'].items()}
            assert not result_processing, "The loading screen is shown"
            assert all(same.values()), f"Photos that changed are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Start Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_start_enhance(self):  # AI Generated
        try:
            # [Action] Tap "Enhance"
            # [Action] Tap "Start"
            # [Verify] Loading screen shows "Creating Your AI Image"
            # Cases: TC-089
            # the one generation of this file: 12 photos, about 100 s, no credits
            self.edit.click(L.edit.batch_editing.enhance)
            self.edit.click(L.edit.batch_editing.dialog_ok)
            result = self.edit.is_exist(L.edit.batch_editing.enhancing_title, 10)
            assert result, 'Loading screen "Creating Your AI Image" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Count Up")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_count_up(self):  # AI Generated
        try:
            # [Verify] Check the progress count → "Enhancing k / 12" counts up
            # Cases: TC-089
            text = self.edit.get_text(L.edit.batch_editing.enhancing_count)
            first = last = self._enhancing_count()
            timer = time.time()
            while last <= first and time.time() - timer < 40:
                time.sleep(1)
                last = self._enhancing_count()
            logger(f'{text=}, {first=}, {last=}')
            assert '/ 12' in text, f"The count is not of 12 photos: {text}"
            assert last > first, f"The count stays at {first}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Return from Background")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_return_from_background(self):  # AI Generated
        try:
            # [Action] Press Home
            # [Action] Wait 30 s
            # [Action] Return to the app
            # [Verify] Processing continues
            # Cases: TC-110
            before = self._enhancing_count()
            self.driver.driver.press_keycode(3)
            time.sleep(30)
            self.driver.activate_app(self.main.package_name)
            result = self.edit.is_exist(L.edit.batch_editing.enhancing_count, 10)
            after = self._enhancing_count() if result else 0
            logger(f'{before=}, {after=}')
            assert result, "The loading screen is not shown on return"
            assert before <= after <= 12, f"The count went from {before} to {after} while the app was away"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Mask Covers Page")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_mask_covers_page(self):  # AI Generated
        try:
            # [Verify] Check the mask of the loading screen → The mask covers the page over the strip
            # Cases: TC-089
            mask, window = self.edit.el(L.edit.batch_editing.enhancing_overlay).rect, self.driver.driver.get_window_size()
            button = self.edit.el(L.edit.ai_enhance.apply).rect
            result_strip = self.edit.is_exist(L.edit.batch_editing.enhance_strip)
            assert mask['width'] >= window['width'], f"The mask is not as wide as the screen: {mask}"
            assert mask['y'] + mask['height'] >= button['y'] + button['height'], f"The mask ends above the bottom bar: {mask}"
            assert result_strip, "The strip is not under the mask"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Back while Processing")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_back_while_processing(self):  # AI Generated
        try:
            # [Action] Tap system back while processing
            # [Verify] Processing goes on under the mask
            # Cases: TC-143
            self.edit.back()
            result = self.edit.is_exist(L.edit.batch_editing.enhancing_overlay) and self.edit.is_exist(L.edit.batch_editing.enhancing_count)
            assert result, "Processing is interrupted by system back"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Taps while Processing")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_taps_while_processing(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 4 while processing
            # [Action] Tap close button
            # [Action] Tap apply button
            # [Action] Tap the places of the tools and save button
            # [Verify] Processing goes on and nothing responds
            # Cases: TC-090
            self.edit.exist_click(L.edit.batch_editing.photo(L.edit.batch_editing.enhance_strip, 4), 1)
            self.edit.exist_click(L.edit.ai_enhance.close, 1)
            self.edit.exist_click(L.edit.ai_enhance.apply, 1)
            for covered in (L.edit.batch_editing.crop_rotate, L.edit.batch_editing.adjustments, L.edit.edit_menu.export):  # of the main screen, under the page
                self.edit.exist_click(covered, 1)
            result_busy = self.edit.is_exist(L.edit.batch_editing.enhancing_overlay)
            result_photo = self.edit.check_element_selected(L.edit.batch_editing.photo(L.edit.batch_editing.enhance_strip, 1))
            opened = [page for page in (L.edit.batch_editing.crop_strip, L.edit.batch_editing.adjust_strip, L.edit.batch_editing.save_home, L.edit.batch_editing.label('Discard changes?')) if self.edit.is_exist(page, 1)]
            assert result_busy, "The loading screen is gone"
            assert result_photo, "Another photo is selected"
            assert not opened, f"Opened while processing: {opened}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enhance Finished")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enhance_finished(self):  # AI Generated
        try:
            # [Action] Wait for the batch to finish
            # [Verify] Button reads "Enhanced" and is disabled
            # Cases: TC-092, TC-110
            self.edit.is_not_exist(L.edit.batch_editing.enhancing_overlay, 240)
            result = self._enhance_button_is('Enhanced', False)
            assert result, 'Button does not read "Enhanced" or is not disabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enhanced Thumbnails")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enhanced_thumbnails(self):  # AI Generated
        try:
            # [Verify] Check the photos after the batch → Thumbnails show the enhanced photos
            # Cases: TC-092
            type(self).pics['enhanced'] = self._thumbs(L.edit.batch_editing.enhance_strip, (1, 2, 3, 4, 5))
            changed = {n: self._is_changed(type(self).pics['before enhance'][n], pic) for n, pic in type(self).pics['enhanced'].items()}
            assert all(changed.values()), f"Photos that did not change are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Tap Enhanced")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_tap_enhanced(self):  # AI Generated
        try:
            # [Action] Tap "Enhanced"
            # [Verify] Nothing happens
            # Cases: TC-157
            self.edit.click(L.edit.batch_editing.enhance)
            result_dialog = self.edit.is_exist(L.edit.batch_editing.dialog_ok, 2)
            result_processing = self.edit.is_exist(L.edit.batch_editing.enhancing_overlay, 1)
            result_button = self._enhance_button_is('Enhanced', False)
            assert not result_dialog, "A dialog opened"
            assert not result_processing, "Processing started"
            assert result_button, "The button changed"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Discard Dialog")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_discard_dialog(self):  # AI Generated
        try:
            # [Action] Tap close button after the batch
            # [Verify] Dialog shows "Discard changes?"
            # Cases: TC-100
            self.edit.click(L.edit.ai_enhance.close)
            result = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 10)
            assert result, 'Dialog "Discard changes?" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Keep Results")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_keep_results(self):  # AI Generated
        try:
            # [Action] Tap "Keep"
            # [Verify] The page stays with the results
            # Cases: TC-100
            self.edit.click(L.edit.batch_editing.dialog_cancel)
            self.edit.is_not_exist(L.edit.batch_editing.label('Discard changes?'), 5)
            result = self._enhance_button_is('Enhanced', False)
            assert result, "The page does not stay with the results"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Apply Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_apply_enhance(self):  # AI Generated
        try:
            # [Action] Tap apply button
            # [Verify] Batch Edit Room is shown
            # Cases: TC-177
            self.edit.click(L.edit.ai_enhance.apply)
            result = self.edit.is_not_exist(L.edit.batch_editing.enhance_strip, 10) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Batch Edit Room is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enhanced Strip")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enhanced_strip(self):  # AI Generated
        try:
            # [Verify] Check the strip of Batch Edit Room → Thumbnails show the enhanced photos
            # Cases: TC-177
            type(self).pics['enhanced'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            changed = {n: self._is_changed(type(self).pics['base'][n], pic) for n, pic in type(self).pics['enhanced'].items()}
            assert all(changed.values()), f"Photos that are not enhanced are False: {changed}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Undo Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_undo_enhance(self):  # AI Generated
        try:
            # [Action] Tap thumbnail 2
            # [Action] Tap undo button
            # [Verify] Photo 2 is as before "Enhance"
            # Cases: TC-034
            self._tap_photo(L.edit.batch_editing.main_strip, 2)
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result = self._is_same(type(self).pics['base'][2], self._thumb(L.edit.batch_editing.main_strip, 2))
            assert result, 'Photo 2 is not as before "Enhance"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Others Stay Enhanced")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_others_stay_enhanced(self):  # AI Generated
        try:
            # [Verify] Check photos 1 and 3 after the undo → Photos 1 and 3 stay enhanced
            # Cases: TC-034
            same = {n: self._is_same(type(self).pics['enhanced'][n], self._thumb(L.edit.batch_editing.main_strip, n)) for n in (1, 3)}
            assert all(same.values()), f"Photos that changed are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Redo Enhance")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_redo_enhance(self):  # AI Generated
        try:
            # [Action] Tap redo button
            # [Verify] Photo 2 is enhanced again
            # Cases: TC-035
            self.edit.click(L.edit.edit_menu.redo)
            time.sleep(2)
            result = self._is_same(type(self).pics['enhanced'][2], self._thumb(L.edit.batch_editing.main_strip, 2))
            assert result, "Photo 2 is not enhanced again"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Redo Unavailable")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_redo_unavailable(self):  # AI Generated
        try:
            # [Action] Tap undo button
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square"
            # [Action] Tap apply button
            # [Verify] Redo button is disabled
            # Cases: TC-036
            self._tap_photo(L.edit.batch_editing.main_strip, 2)
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result_redo = self.edit.check_element_enabled(L.edit.edit_menu.redo)
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            result_undo = self.edit.check_element_enabled(L.edit.edit_menu.undo)
            result = not self.edit.check_element_enabled(L.edit.edit_menu.redo)
            assert result_redo, "Redo button was not enabled after the undo"
            assert result_undo, "The crop was not applied"
            assert result, "Redo button is not disabled"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Enhance Again")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_enhance_again(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance" on photo 2
            # [Verify] Button reads "Enhance" and is enabled
            # Cases: TC-036, TC-097, TC-157
            self.edit.click(L.edit.batch_editing.ai_enhance)
            self.edit.is_exist(L.edit.batch_editing.enhance, 10)
            result = self._enhance_button_is('Enhance', True)
            assert result, 'Button does not read "Enhance" or is not enabled'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Confirm Dialog Again")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_confirm_dialog_again(self):  # AI Generated
        try:
            # [Action] Tap "Enhance" on the new visit
            # [Verify] Dialog shows "Enhance 12 photos?"
            # Cases: TC-097, TC-157
            self.edit.click(L.edit.batch_editing.enhance)
            result = self.edit.is_exist(L.edit.batch_editing.label('Enhance 12 photos?'), 10)
            self.edit.click(L.edit.batch_editing.dialog_cancel)  # no second generation
            assert result, 'Dialog "Enhance 12 photos?" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Kill and Relaunch")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_kill_and_relaunch(self):  # AI Generated
        try:
            # [Action] Kill the app
            # [Action] Launch the app again
            # [Verify] Launcher is shown without a restored batch
            # Cases: TC-111
            result_killed = self.driver.terminate_app(self.main.package_name)
            self.driver.activate_app(self.main.package_name)
            result_restore = self.edit.is_exist(find_string('continue editing'), 10)
            result_room = self.edit.is_exist(L.edit.batch_editing.tool_bar, 1)
            self.main.go_to_main_page()
            result_launcher = self._is_launcher()
            assert result_killed, "The app was not killed"
            assert not result_restore, "The app offers to continue editing"
            assert not result_room, "Batch Edit Room is restored"
            assert result_launcher, "Launcher is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Nothing in Gallery")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_nothing_in_gallery(self):  # AI Generated
        try:
            # [Verify] Check the gallery after the relaunch → No enhanced photo is saved
            # Cases: TC-111
            new = [f for f in self._saved_files() if f not in type(self).values['files']]
            assert not new, f"New files: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch AI Enhance as a Premium user")
    @allure.title("Credits Unchanged")
    @report.exception_screenshot
    def test_06_04_batch_ai_enhance_as_a_premium_user_credits_unchanged(self):  # AI Generated
        try:
            # [Verify] Check the credit balance on "Mine" → The balance is unchanged
            # Cases: TC-092, TC-093
            balance = self._credit_balance()
            self.main.click(L.main.main_ui.home)
            assert balance == type(self).values['credits'], f"The balance went from {type(self).values['credits']} to {balance}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 6: Leave and Save Batch  ----------------- #

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Select Twelve Photos")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_select_twelve_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Verify] Counter shows "(12/20)"
            self._open_batch_picker()
            self._pick_12_photos()
            result = self._picked_count_is(12)
            assert result, 'The counter does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Enter Batch Room")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_enter_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Enter Batch Edit Room
            result = self._tap_next()
            # the untouched photos, for the later checks
            type(self).pics['base'] = self._thumbs(L.edit.batch_editing.main_strip, (1, 2, 3, 4, 5))
            assert result, "Did not enter Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Home without Edit")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_home_without_edit(self):  # AI Generated
        try:
            # [Action] Tap home button without an edit
            # [Verify] Back to launcher without a dialog
            # Cases: TC-113
            type(self).pics['whole'] = self._large_photo()
            self.edit.click(L.edit.edit_menu.home)
            result_dialog = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 2)
            result = self._is_launcher()
            assert not result_dialog, "A dialog opened"
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Replace without Edit")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_replace_without_edit(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Action] Tap "Next"
            # [Action] Tap replace photo button
            # [Verify] Photo Picker on "Batch" shows "(12/20)"
            # Cases: TC-114
            self._open_batch_picker()
            self._pick_12_photos()
            self._tap_next()
            self.edit.click(L.edit.edit_menu.photo_picker)
            result = self._is_batch_picker(12)
            assert result, 'Photo Picker on "Batch" does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Numbers Kept")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_numbers_kept(self):  # AI Generated
        try:
            # [Verify] Check the numbers of the photos → The photos of the album keep their numbers
            # Cases: TC-114
            self.main.select_an_album(self.main.test_material_folder)
            time.sleep(1)
            numbers = [e.text for e in self.edit.els(L.edit.batch_editing.tile_number) if e.text]
            assert numbers == ['9', '10', '11', '12'], f"Numbers: {numbers}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Back without Edit")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_back_without_edit(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Action] Tap system back
            # [Verify] Photo Picker on "Batch" shows "(12/20)"
            # Cases: TC-138
            self._tap_next()
            self.edit.back()
            result = self._is_batch_picker(12)
            assert result, 'Photo Picker on "Batch" does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Home with Edit")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_home_with_edit(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square" on photo 1
            # [Action] Tap apply button
            # [Action] Tap home button
            # [Verify] Dialog shows "Discard changes?"
            # Cases: TC-115
            self._tap_next()
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            type(self).pics['square'] = self._large_photo()
            self.edit.click(L.edit.edit_menu.home)
            result = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 5)
            assert result, 'Dialog "Discard changes?" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Discard Message")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_discard_message(self):  # AI Generated
        try:
            # [Verify] Check the message of the dialog → Show "Your edits to these photos will be lost."
            # Cases: TC-115
            result = self.edit.is_exist(L.edit.batch_editing.label('Your edits to these photos will be lost.'))
            assert result, "The message of the dialog is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Discard Buttons")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_discard_buttons(self):  # AI Generated
        try:
            # [Verify] Check the buttons of the dialog → Show "Keep" and "Discard"
            # Cases: TC-115
            # the spec's "Keep Editing" reads "Keep" in the app: ruled not a bug
            buttons = [self.edit.get_text(L.edit.edit_menu.discard_changes_keep), self.edit.get_text(L.edit.edit_menu.discard_changes_discard)]
            assert buttons == ['Keep', 'Discard'], f"Buttons: {buttons}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Keep Editing")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_keep_editing(self):  # AI Generated
        try:
            # [Action] Tap "Keep"
            # [Verify] Batch Edit Room stays
            # Cases: TC-118
            self.edit.click(L.edit.edit_menu.discard_changes_keep)
            result = self.edit.is_not_exist(L.edit.batch_editing.label('Discard changes?'), 5) and self.edit.is_exist(L.edit.batch_editing.tool_bar)
            assert result, "Batch Edit Room does not stay"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Square after Keep")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_square_after_keep(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after "Keep" → Photo 1 is still Square
            # Cases: TC-118
            assert self._is_changed(type(self).pics['whole'], type(self).pics['square']), "Photo 1 was not cropped"
            result = self._is_closer(self._large_photo(), type(self).pics['square'], type(self).pics['whole'])
            assert result, "Photo 1 is not Square any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Undo after Keep")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_undo_after_keep(self):  # AI Generated
        try:
            # [Action] Tap undo button
            # [Verify] Photo 1 is uncropped
            # Cases: TC-118
            self.edit.click(L.edit.edit_menu.undo)
            time.sleep(2)
            result = self._is_closer(self._large_photo(), type(self).pics['whole'], type(self).pics['square'])
            assert result, "Photo 1 is not uncropped"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Back with Edit")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_back_with_edit(self):  # AI Generated
        try:
            # [Action] Tap redo button
            # [Action] Tap system back
            # [Verify] Dialog shows "Discard changes?"
            # Cases: TC-139
            self.edit.click(L.edit.edit_menu.redo)
            time.sleep(2)
            self.edit.back()
            result = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 5)
            assert result, 'Dialog "Discard changes?" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Discard from Back")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_discard_from_back(self):  # AI Generated
        try:
            # [Action] Tap "Discard"
            # [Verify] Photo Picker on "Batch" shows "(12/20)"
            # Cases: TC-139
            self.edit.click(L.edit.edit_menu.discard_changes_discard)
            result = self._is_batch_picker(12)
            assert result, 'Photo Picker on "Batch" does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Discard from Replace")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_discard_from_replace(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square" on photo 1
            # [Action] Tap apply button
            # [Action] Tap replace photo button
            # [Action] Tap "Discard"
            # [Verify] Photo Picker on "Batch" shows "(12/20)"
            # Cases: TC-117
            self._tap_next()
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            self.edit.click(L.edit.edit_menu.photo_picker)
            result_dialog = self.edit.is_exist(L.edit.batch_editing.label('Discard changes?'), 5)
            self.edit.click(L.edit.edit_menu.discard_changes_discard)
            result = self._is_batch_picker(12)
            assert result_dialog, 'Dialog "Discard changes?" does not show'
            assert result, 'Photo Picker on "Batch" does not show "(12/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Unedited Batch")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_unedited_batch(self):  # AI Generated
        try:
            # [Action] Tap "Next" after "Discard"
            # [Verify] Every photo is unedited
            # Cases: TC-117
            result_open = self._tap_next()
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.main_strip, n)) for n, pic in type(self).pics['base'].items()}
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            result_whole = self._is_closer(self._large_photo(), type(self).pics['whole'], type(self).pics['square'])
            result_undo = self.edit.check_element_enabled(L.edit.edit_menu.undo)
            assert result_open, "Did not enter Batch Edit Room"
            assert all(same.values()), f"Photos that are edited are False: {same}"
            assert result_whole, "Photo 1 is still Square"
            assert not result_undo, "There is something to undo"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Discard from Home")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_discard_from_home(self):  # AI Generated
        try:
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square" on photo 1
            # [Action] Tap apply button
            # [Action] Tap home button
            # [Action] Tap "Discard"
            # [Verify] Back to launcher
            # Cases: TC-116
            type(self).values['files'] = self._saved_files()
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            self.edit.click(L.edit.edit_menu.home)
            self.edit.click(L.edit.edit_menu.discard_changes_discard)
            result = self._is_launcher()
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Nothing Saved")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_nothing_saved(self):  # AI Generated
        try:
            # [Verify] Check the gallery after "Discard" → Nothing is saved
            # Cases: TC-116
            new = [f for f in self._saved_files() if f not in type(self).values['files']]
            assert not new, f"New files: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Save Twelve Photos")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_save_twelve_photos(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 12 photos
            # [Action] Tap "Next"
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square" on photo 1
            # [Action] Tap apply button
            # [Action] Tap save button
            # [Verify] Title is "Saved 12 photos"
            # Cases: TC-128
            self._open_batch_picker()
            self._pick_12_photos()
            self._tap_next()
            self._crop_and_apply(L.edit.crop.crop_tab_ar_1x1)
            result = self._save_batch(12)
            assert result, 'Title is not "Saved 12 photos"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Saved Photo Grid")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_saved_photo_grid(self):  # AI Generated
        try:
            # [Verify] Check the grid of the page → 12 photos are in the grid
            # Cases: TC-128
            result = len(self.edit.els(L.edit.batch_editing.save_photo)) == 12
            assert result, "The grid does not hold 12 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Batch Save Buttons")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_batch_save_buttons(self):  # AI Generated
        try:
            # [Verify] Check the buttons of the page → Back top left, home top right, "Edit Next Batch" at bottom
            # Cases: TC-128
            window = self.driver.driver.get_window_size()
            back, home, edit_next = (self.edit.el(button).rect for button in (L.edit.batch_editing.save_back, L.edit.batch_editing.save_home, L.edit.batch_editing.edit_next_batch))
            result_text = self.edit.is_exist(find_string('Edit Next Batch'))
            assert back['x'] < window['width'] * 0.2 and back['y'] < window['height'] * 0.2, f"Back button is at {back}"
            assert home['x'] > window['width'] * 0.8 and home['y'] < window['height'] * 0.2, f"Home button is at {home}"
            assert edit_next['y'] > window['height'] * 0.7, f"Edit Next Batch is at {edit_next}"
            assert result_text, "Edit Next Batch is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("No Video Entry")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_no_video_entry(self):  # AI Generated
        try:
            # [Verify] Check the video entries of the page → No "Video" tab and no "Turn it to video"
            # Cases: TC-128
            result = not self.edit.is_exist(find_string('Video'), 2) and not self.edit.is_exist(find_string('video'), 1)
            assert result, "A video entry is shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Back from Save Page")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_back_from_save_page(self):  # AI Generated
        try:
            # [Action] Tap back button of the page
            # [Verify] Back to Batch Edit Room
            # Cases: TC-131
            self.edit.click(L.edit.batch_editing.save_back)
            result = self.edit.is_exist(L.edit.batch_editing.tool_bar, 10) and not self.edit.is_exist(L.edit.batch_editing.save_home, 1)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Edit Next Batch")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_edit_next_batch(self):  # AI Generated
        try:
            # [Action] Tap save button again
            # [Action] Tap "Edit Next Batch"
            # [Verify] Photo Picker on "Batch" shows "(0/20)"
            # Cases: TC-133
            self._save_batch(12)
            self.edit.click(L.edit.batch_editing.edit_next_batch)
            result = self._is_batch_picker(0)
            assert result, 'Photo Picker on "Batch" does not show "(0/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Back from Next Batch")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_back_from_next_batch(self):  # AI Generated
        try:
            # [Action] Tap back button of Photo Picker
            # [Verify] Back to Batch Edit Room
            # Cases: TC-134
            self.edit.click(L.edit.library.back)
            result = self.edit.is_exist(L.edit.batch_editing.tool_bar, 10) and not self.edit.is_exist(L.edit.batch_editing.save_home, 1)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Edits Kept")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_edits_kept(self):  # AI Generated
        try:
            # [Verify] Check photo 1 after "Edit Next Batch" → Photo 1 is still Square
            # Cases: TC-134
            self._tap_photo(L.edit.batch_editing.main_strip, 1)
            result = self._is_closer(self._large_photo(), type(self).pics['square'], type(self).pics['whole'])
            assert result, "Photo 1 is not Square any more"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Open Twenty Photos")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_open_twenty_photos(self):  # AI Generated
        try:
            # [Action] Launch AP again
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 20 photos
            # [Action] Tap "Next"
            # [Verify] Batch Edit Room opens with 20 photos
            self._open_launcher()
            self._open_batch_picker()
            self._pick_12_photos()
            self._pick_photos(type(self).avatar_album, range(1, 9))
            self._tap_next()
            name = self.edit.el(L.edit.batch_editing.photo(L.edit.batch_editing.main_strip, 1)).get_attribute('content-desc')
            result = name == 'Photo 1 of 20'
            assert result, "Batch Edit Room does not open with 20 photos"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Edit Five Photos")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_edit_five_photos(self):  # AI Generated
        try:
            # [Action] Tap "Crop & Rotate"
            # [Action] Select "Square" on each of photos 1 to 5
            # [Action] Tap apply button
            # [Verify] Back to Batch Edit Room
            self._open_crop_room()
            for number in range(1, 6):
                self._tap_photo(L.edit.batch_editing.crop_strip, number)
                self.edit.crop.tab_area_select(L.edit.crop.crop_tab_ar_1x1)
                time.sleep(1)
            self.edit.click(L.edit.crop.apply)
            result = self.edit.is_not_exist(L.edit.batch_editing.crop_strip, 10) and self.edit.check_element_enabled(L.edit.edit_menu.undo)
            assert result, "Did not go back to Batch Edit Room"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Saving Box")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_saving_box(self):  # AI Generated
        try:
            # [Action] Tap save button
            # [Action] Tap home button while saving
            # [Verify] Box shows "Saving k / 20"
            # Cases: TC-122
            import re
            albums = [f'/sdcard/DCIM/{album}' for album in (self.main.test_material_folder, type(self).avatar_album)]
            type(self).values['files'] = self._saved_files()
            type(self).values['originals'] = {album: self.main.get_file_list(album) for album in albums}
            home = self.edit.el(L.edit.edit_menu.home).rect
            self.edit.click(L.edit.edit_menu.export)
            # a save of 20 photos takes about 3 s: read the whole screen again and again, the next methods judge what was seen
            screens, tapped, timer = [], False, time.time()
            while time.time() - timer < 90:
                source = self.driver.driver.page_source
                screens.append(source)
                if 'Saved 20 photos' in source:
                    break
                if not tapped and 'Saving ' in source:
                    self.edit.w3c_tap(home['x'] + home['width'] / 2, home['y'] + home['height'] / 2)
                    tapped = True
            saving = [s for s in screens if re.search(r'Saving \d+ / 20', s)]
            type(self).values['saving'] = saving
            type(self).values['counts'] = [int(re.search(r'Saving (\d+) / 20', s).group(1)) for s in saving]
            type(self).values['tapped'] = tapped
            type(self).values['last screen'] = screens[-1]
            logger(f"counts={type(self).values['counts']}")
            result = bool(saving)
            assert result, 'Box "Saving k / 20" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Saving Message")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_saving_message(self):  # AI Generated
        try:
            # [Verify] Check the message of the saving box → Show "Please do not leave this page or quit the app."
            # Cases: TC-122
            saving = type(self).values['saving']
            result = bool(saving) and all('Please do not leave this page or quit the app.' in s for s in saving)
            assert result, "The message of the saving box is not shown"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Saving Count")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_saving_count(self):  # AI Generated
        try:
            # [Verify] Check the count of the saving box → The count goes up
            # Cases: TC-122
            counts = type(self).values['counts']
            assert len(set(counts)) > 1 and counts == sorted(counts), f"Counts seen: {counts}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Top Bar while Saving")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_top_bar_while_saving(self):  # AI Generated
        try:
            # [Verify] Check the top bar while saving → Home button does not respond
            # Cases: TC-122
            tapped, last = type(self).values['tapped'], type(self).values['last screen']
            assert tapped, "Home button was not tapped while saving"
            assert 'Saved 20 photos' in last and 'Discard changes?' not in last, "The save did not end on the Batch Save page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Saved Twenty Photos")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_saved_twenty_photos(self):  # AI Generated
        try:
            # [Verify] Check the page after saving → "Saved 20 photos" shows after the last count
            # Cases: TC-122
            early = [s for s in type(self).values['saving'] if 'Saved 20 photos' in s]
            self.edit.exist_click(L.edit.batch_editing.not_now, 3)
            result = self.edit.is_exist(L.edit.batch_editing.label('Saved 20 photos'))
            assert not early, "The Batch Save page opened while saving"
            assert result, '"Saved 20 photos" does not show'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Twenty New Files")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_twenty_new_files(self):  # AI Generated
        try:
            # [Verify] Check the new files of the gallery → 20 new files are saved
            # Cases: TC-125, TC-126
            # 5 edited and 15 unedited photos, each saved as a new file
            new = [f for f in self._saved_files() if f not in type(self).values['files']]
            assert len(new) == 20, f"{len(new)} new files: {new}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Originals Unchanged")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_originals_unchanged(self):  # AI Generated
        try:
            # [Verify] Check the original photos of the gallery → The originals are still there unchanged
            # Cases: TC-125
            # the lists are newest first, so a rewritten original would change its place
            changed = {album: files for album, files in type(self).values['originals'].items() if self.main.get_file_list(album) != files or not files}
            assert not changed, f"Albums that changed or are empty: {list(changed)}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Leave and Save Batch")
    @allure.title("Home from Save Page")
    @report.exception_screenshot
    def test_06_04_leave_and_save_batch_home_from_save_page(self):  # AI Generated
        try:
            # [Action] Tap home button of the page
            # [Verify] Back to launcher
            # Cases: TC-132
            self.edit.click(L.edit.batch_editing.save_home)
            result = self._is_launcher()
            assert result, "Did not go back to launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # -----------------  Test Scenario 7: Batch as a Free user  ----------------- #

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Enter Launcher")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_enter_launcher(self):  # AI Generated
        try:
            # [Action] Launch AP
            # [Verify] Enter launcher
            result = self._open_launcher()
            assert result, "Did not enter launcher"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Set Free User")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_set_free_user(self):  # AI Generated
        try:
            # [Action] Turn off "Set to subscriber" in the debug settings
            # [Verify] "Mine" shows "Upgrade to Premium!"
            self._set_subscriber(False)  # also the state the next scenarios expect
            self.main.click(L.main.main_ui.mine)
            result = self.main.is_exist(find_string('Upgrade to Premium!'), 10)
            self.main.click(L.main.main_ui.home)
            assert result, '"Mine" does not show "Upgrade to Premium!"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("No Premium at Any Count")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_no_premium_at_any_count(self):  # AI Generated
        try:
            # [Action] Tap "Edit"
            # [Action] Tap "Batch"
            # [Action] Select 20 photos one by one
            # [Verify] Every tap adds a photo without a Premium page
            # Cases: TC-156
            self._open_batch_picker()
            picked, problems = 0, []
            for album, count in ((type(self).sample_album, 8), (self.main.test_material_folder, 4), (type(self).avatar_album, 8)):
                self.main.select_an_album(album)
                time.sleep(1)
                for number in range(1, count + 1):
                    self._tap_photos([number])
                    picked += 1
                    source = self.driver.driver.page_source
                    if f'({picked}/20)' not in source or any(word in source for word in ('Premium', 'Upgrade', 'Subscribe', 'Unlock')):
                        problems.append(picked)
            assert not problems, f"The count is wrong or a Premium page is shown at photo {problems}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Free Twenty Selected")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_free_twenty_selected(self):  # AI Generated
        try:
            # [Verify] Check the photo counter of a Free user → Show "(20/20)"
            # Cases: TC-156
            result = self._picked_count_is(20)
            assert result, 'The photo counter is not "(20/20)"'
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Free Batch Room")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_free_batch_room(self):  # AI Generated
        try:
            # [Action] Tap "Next"
            # [Verify] Batch Edit Room opens with 20 photos
            # Cases: TC-156
            result_open = self._tap_next()
            name = self.edit.el(L.edit.batch_editing.photo(L.edit.batch_editing.main_strip, 1)).get_attribute('content-desc')
            assert result_open, "Did not enter Batch Edit Room"
            assert name == 'Photo 1 of 20', f"The batch does not hold 20 photos: {name}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Premium Page")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_premium_page(self):  # AI Generated
        try:
            # [Action] Tap "AI Enhance"
            # [Action] Tap "Enhance"
            # [Verify] Premium IAP page opens
            # Cases: TC-098
            self.edit.click(L.edit.batch_editing.ai_enhance)
            self.edit.is_exist(L.edit.batch_editing.enhance, 10)
            type(self).pics['before enhance'] = self._thumbs(L.edit.batch_editing.enhance_strip, (1, 2, 3))
            self.edit.click(L.edit.batch_editing.enhance)
            source = self.driver.driver.page_source  # the first screen after the tap
            type(self).values['dialog'] = 'Enhance 20 photos?' in source or 'Creating Your AI Image' in source
            result = self.edit.is_exist(L.edit.ai_enhance.IAP_title_container, 15) and \
                self.edit.check_text_match(L.edit.ai_enhance.IAP_title_container, 'PhotoDirector Premium')
            assert result, "Premium IAP page does not open"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("No Confirm Dialog")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_no_confirm_dialog(self):  # AI Generated
        try:
            # [Verify] Check the confirm dialog of a Free user → No confirm dialog is shown before the IAP page
            # Cases: TC-098
            result = not type(self).values['dialog'] and not self.edit.is_exist(L.edit.batch_editing.label('Enhance 20 photos?'), 1)
            assert result, "A confirm dialog is shown before the IAP page"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise

    # @pytest.mark.skip
    @allure.story("Batch as a Free user")
    @allure.title("Nothing Enhanced")
    @report.exception_screenshot
    def test_06_04_batch_as_a_free_user_nothing_enhanced(self):  # AI Generated
        try:
            # [Action] Tap system back on the IAP page
            # [Verify] AI Enhance page shows with nothing processed
            # Cases: TC-098
            self.edit.back()
            result_button = self._enhance_button_is('Enhance', True)
            same = {n: self._is_same(pic, self._thumb(L.edit.batch_editing.enhance_strip, n)) for n, pic in type(self).pics['before enhance'].items()}
            assert result_button, '"Enhance" button is not shown and enabled'
            assert all(same.values()), f"Photos that changed are False: {same}"
        except Exception as e:
            logger(f"Exception occurred: {e}", log_level="error")
            raise
