import re
import subprocess
import time

from src.pages.base_page import BasePage
from src.core.locator_type import *


class ReelCreatorAiTransitionPage(BasePage):
    """
    Page object for Reel Creator's AI Transition (photo) templates: the launcher shortcut, the Demo page, the Home with
    its theme rows, the template preview, Add Media, the preview page with 'Generate', Recent Task, the result page, the
    completion notification and the My Artwork block (spec agent v2 table pdr/reel-creator-ai-transition android v1).

    Note:
        Locators are the resource-ids the spec agent v2 runs recorded (2026-12-04-r1-full to 2026-12-16-r8-full,
        PowerDirector 17.0.0 (2612041 to 2612111), Samsung SM-A5560 and SM-A5360: the presses, the list of ids on
        the screen at each press, and the saved page sources). Texts used as locators are labels under test.
        The page object of the Photos & Videos templates (reel_creator_opus_page.py) walks the same screens and
        keeps the same names. TOAST is Android's own toast class, not recorded by a run.
        This file has not been run on a phone yet.
    """

    # ---- Launcher, AI Magic tab, My Artwork ----
    LAUNCHER_ENTRY = xpath_('//*[contains(@resource-id, "id/tv_name") and @text="Reel Creator"]')
    LAUNCHER_OLD_ENTRY = xpath_('//*[contains(@resource-id, "id/tv_name") and @text="Cinematic Reel Creator"]')
    LAUNCHER_NEW_BADGE = xpath_('//*[contains(@resource-id, "id/shortcut_entry_item")][.//*[@text="Reel Creator"]]'
                                '//*[contains(@resource-id, "id/iv_new")]')
    LAUNCHER_I2V = xpath_('//*[contains(@resource-id, "id/tv_name") and @text="Image to Video"]')
    TAB_HOME = id_('tv_home')
    TAB_AI_MAGIC = id_('tv_ai_magic')
    MY_ARTWORK = id_('tv_my_artwork_title')          # reads selected once 'My Artwork' is open
    ARTWORK_CATEGORY = id_('tv_category')            # each block's name on My Artwork
    ARTWORK_ROW = xpath_('//*[contains(@resource-id, "id/tv_category") and @text="Reel Creator"]')
    ARTWORK_TILE = id_('layout_normal')
    ARTWORK_MORE = id_('tv_overlay_text')            # '+11' on the last tile of a block
    ARTWORK_CREDIT = id_('credit_point_textview')    # the balance at the top of My Artwork
    FIRST_RUN_START = id_('gdpr_accept_button')      # 'Get Started', only after cleared app data
    FIRST_RUN_ALLOW = id_('permission_allow_button')  # Android's notification question
    LAUNCH_OFFER = id_('btn_close')                  # the X of the subscription page a launch may show
    LAUNCH_INTRO = id_('cancel_button')              # the X of a feature intro a launch may show

    # ---- Image to Video (only to leave Reel Creator for another tool) ----
    I2V_HISTORY = id_('ivHistory')                   # from the runs of pdr/recent-task-model-info

    # ---- Demo page ('What is Reel Creator?') ----
    DEMO_CLOSE = id_('iv_close')
    DEMO_TITLE = id_('tv_title')
    DEMO_TEXT = id_('tv_content')
    DEMO_DIM = id_('touch_outside')                  # the dimmed area above the panel
    DEMO_VIDEO = id_('player_view')

    # ---- Reel Creator Home ----
    SHELF = id_('recycler_theme_shelves')
    THEME_NAME = id_('text_theme_name')              # a row's name; the emoji may read as an HTML entity (KP-262)
    CARD = id_('image_template_card')
    CARD_TEXTS = xpath_('//*[contains(@resource-id, "id/recycler_template_cards")]//*[string-length(@text) > 0]')
    TAB_BAR = xpath_('//*[contains(@class, "TabLayout") or contains(@class, "HorizontalScrollView")]')
    SEE_ALL = xpath_('//*[@text="See all" or @text="See All"]')
    BACK = id_('iv_back')                            # back button of Home, template preview, preview page and result page
    TV_CREDIT = id_('tv_credit')
    HELP = id_('iv_tutorial')                        # '?'
    HISTORY = id_('iv_history')                      # recent task button

    # ---- Template preview ----
    PAGER = id_('pager_templates')                   # vertical: swipe up for the next template
    PLAYER = id_('player_view')
    SWIPE_HINT = id_('layout_swipe_tutorial')        # the first-time hint with the hand
    SWIPE_HINT_TEXT = text_('Swipe up and down to switch templates')
    TPL_NAME = id_('tv_name')
    TPL_DESCRIPTION = id_('tv_description')
    TPL_INPUT_ICON = id_('iv_input_type')
    TPL_INPUT = id_('tv_input_type')                 # 'Photos & Videos', '1 Photo', '6 Photos'
    TPL_CLOCK = id_('iv_duration')
    TPL_LENGTH = id_('tv_duration')                  # '1:00'
    TPL_VOLUME = id_('iv_volume')
    TPL_TIMELINE = id_('seek_bar_timeline')          # its text is the position in ms ('1477.0')
    USE = id_('tv_use')

    # ---- Add Media ----
    ADD_TITLE = id_('top_toolbar_title')             # 'Select photos & videos', 'Select 6 photos', 'Add Media'
    ADD_BACK = id_('top_toolbar_back')
    TYPE_TABS = {'All': id_('all_switch'), 'Video': id_('video_switch'), 'Photo': id_('photo_switch')}
    TYPE_TAB_TEXTS = {'All': id_('library_menu_all_text'), 'Video': id_('library_menu_video_text'),
                      'Photo': id_('library_menu_photo_text')}
    ALBUM_TEXT = id_('album_text')                   # the album shown
    TILE_AREA = id_('pickerDeviceLibrary')           # the grid
    TILE = id_('select_view')                        # one per photo or video of the grid
    TILE_LENGTH = xpath_('//*[contains(@resource-id, "id/pickerDeviceLibrary")]//*[contains(@resource-id, "id/duration_text")]')
    TILE_NUMBER = id_('library_unit_order')          # the order number on a picked tile
    PANEL = id_('mediaPickerStoryboardArea')
    COUNTER = id_('mediaPickerStoryboardTip')        # '2/40 files · Video 00:10 / 05:00'
    NEXT = id_('mediaPickerStoryboardOK')
    PANEL_ITEM = id_('pickerStoryboardItemThumbnail')
    PANEL_DELETE = id_('pickerStoryboardItemDelete')
    TOAST = xpath_('//android.widget.Toast')

    # ---- Preview page ('Your media') ----
    GENERATE = id_('reelCreatorPreviewGenerateButton')
    GENERATE_LABEL = id_('reelCreatorPreviewGenerateLabel')   # this one reads enabled=false below the minimum
    PRICE = id_('reelCreatorPreviewGeneratePrice')
    COVER = id_('reelCreatorPreviewCover')
    PAGE_TEMPLATE = id_('reelCreatorPreviewTemplateName')
    PAGE_INPUT = id_('reelCreatorPreviewInputTypeLabel')
    PAGE_LENGTH = id_('reelCreatorPreviewDurationLabel')
    YOUR_MEDIA = id_('reelCreatorPreviewYourMediaTitle')
    MEDIA_COUNTER = id_('reelCreatorPreviewCounter')          # '10/40'
    ADD_CELL = id_('reelCreatorPreviewAddCell')               # the '+' cell
    ITEM = id_('reelCreatorPreviewMediaThumbnail')
    ITEM_DELETE = id_('reelCreatorPreviewMediaDelete')
    ITEM_LENGTH = id_('reelCreatorPreviewMediaDuration')      # on clips only
    LANGUAGE_ROW = id_('reelCreatorPreviewLanguageSelect')
    LANGUAGE_BOX = id_('reelCreatorDropdownSelectBox')
    LANGUAGE_VALUE = id_('reelCreatorDropdownSelectValue')
    MENU = id_('reelCreatorDropdownMenuList')
    MENU_LABEL = id_('reelCreatorDropdownItemLabel')
    MENU_TICK = id_('reelCreatorDropdownItemCheck')

    # ---- Recent Task ----
    TASK_TITLE = id_('recent_task_title')
    TASK_SELECT = id_('btnMultiselect')
    TASK_NOTICE = id_('hint')
    TASK_BACK = id_('btnBack')
    TASK_HOME = id_('btnHome')
    TASK_CARD = id_('card_background')
    TASK_FIELDS = {'name': id_('template_name'), 'date': id_('create_time'), 'length': id_('output_length'),
                   'action': id_('action_pill'), 'mask': id_('processing_mask'), 'left': id_('remaining_time'),
                   'bar': id_('progress_bar')}
    TASK_THUMBNAIL = id_('thumbnail_image')

    # ---- Result page ----
    SAVE = id_('tv_action_save')
    # ---- Completion notice (in the app and in the notification shade) ----
    NOTICE_TEXT = xpath_('//*[starts-with(@text, "Good news!")]')
    NOTICE_CLOSE = id_('tv_close')
    # ------------------------------------------------------------------ small readers
    def text_of(self, locator, timeout: float = 3.0) -> str:
        el = self.find(locator, timeout=timeout)
        return (el.text or '').strip() if el else ''

    def texts_of(self, locator, timeout: float = 3.0) -> list:
        return [(el.text or '').strip() for el in self.finds(locator, timeout=timeout) or []]

    @staticmethod
    def _number(text: str):
        digits = (text or '').replace(',', '').strip()
        return int(digits) if digits.isdigit() else None

    @staticmethod
    def seconds(text: str):
        """'1:00' or '01:00' as 60; None when the text is no length."""
        m = re.fullmatch(r'(\d{1,2}):(\d{2})', (text or '').strip())
        return int(m.group(1)) * 60 + int(m.group(2)) if m else None

    @staticmethod
    def _inside(inner: dict, outer: dict) -> bool:
        """Whether the middle of one rect lies in another."""
        x, y = inner['x'] + inner['width'] / 2, inner['y'] + inner['height'] / 2
        return outer['x'] <= x <= outer['x'] + outer['width'] and outer['y'] <= y <= outer['y'] + outer['height']

    def _tap_el(self, el) -> bool:
        # A touch at the element's middle: an element click can hang for about 2 min on the pages that play a video (KF-011)
        if el is None:
            return False
        r = el.rect
        self.driver.tap([(r['x'] + r['width'] // 2, r['y'] + r['height'] // 2)])
        time.sleep(0.5)
        return True

    def _tap(self, locator, timeout: float = 5.0) -> bool:
        return self._tap_el(self.find(locator, timeout=timeout))

    def _swipe_in(self, locator, start: float, end: float, duration: int = 600) -> bool:
        """Swipe up or down inside an element, from `start` to `end` as shares of its height."""
        el = self.find(locator, timeout=3)
        if el is None:
            return False
        r = el.rect
        x = r['x'] + r['width'] // 2
        self.gestures.swipe((x, r['y'] + int(r['height'] * start)), (x, r['y'] + int(r['height'] * end)), duration=duration)
        time.sleep(1)
        return True

    def is_moving(self, locator, shots: int = 4) -> bool:
        """Whether the picture of an element changes by itself within a few seconds (a playing video)."""
        el = self.find(locator, timeout=5)
        if el is None:
            return False
        first = el.screenshot_as_png
        for _ in range(shots):
            time.sleep(1)
            if el.screenshot_as_png != first:
                return True
        return False

    def wait_toast(self, timeout: float = 4.0) -> str:
        """The toast's text, '' when none shows within `timeout`."""
        return self.text_of(self.TOAST, timeout=timeout)

    def wait_toast_gone(self, timeout: float = 6.0) -> bool:
        return bool(self.wait_gone(self.TOAST, timeout=timeout))

    def _idle_wait(self, on: bool) -> None:
        # UiAutomator never idles while a template video plays, and every read then waits out its 10 s (KP-250)
        self.driver.update_settings({'waitForIdleTimeout': 10000 if on else 0})

    # ------------------------------------------------------------------ launcher and the way back
    def pass_first_launch(self) -> None:
        """After cleared app data: 'Get Started', the notification question and the subscription page, each when it is up."""
        for locator in (self.FIRST_RUN_START, self.FIRST_RUN_ALLOW, self.LAUNCH_OFFER):
            if self.is_exist(locator, timeout=15):
                self.click(locator)

    def restart_app(self) -> None:
        """Close the app (its process ends, as when it is swiped away from the recent apps) and launch it again."""
        package = self.driver.current_package
        self.driver.terminate_app(package)
        self.driver.activate_app(package)
        deadline = time.time() + 40
        while not self.is_exist(self.TAB_HOME, timeout=2) and time.time() < deadline:
            for locator in (self.LAUNCH_INTRO, self.LAUNCH_OFFER):
                if self.is_exist(locator, timeout=0.5):
                    self.click(locator)

    def open_from_launcher(self) -> str:
        """Tap the 'Reel Creator' shortcut; 'home' or 'demo' for what opens, '' when neither does."""
        self._idle_wait(False)
        if not self.click(self.LAUNCHER_ENTRY, timeout=5):
            return ''
        deadline = time.time() + 20
        while time.time() < deadline:
            if self.is_demo_open(timeout=0.5):
                return 'demo'
            if self.is_on_home(timeout=0.5):
                # The Demo page slides in a moment after the Home: look once more before calling it the Home alone
                return 'demo' if self.is_demo_open(timeout=2) else 'home'
        return ''

    def enter_home(self) -> bool:
        """Open Reel Creator and close its Demo page if this phone never saw it (for steps that do not check it)."""
        opened = self.open_from_launcher()
        return self.close_demo() if opened == 'demo' else opened == 'home'

    def is_on_launcher(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.TAB_HOME, timeout=timeout) and self.is_selected(self.TAB_HOME, timeout=2)

    def _one_back(self) -> None:
        """One step back from whichever Reel Creator screen is on top."""
        if self.is_exist(self.NOTICE_TEXT, timeout=0.5):   # a notice over the top bar would catch the tap on back (KP-115)
            self._tap(self.NOTICE_CLOSE, timeout=1)
        for locator in (self.TASK_BACK, self.ADD_BACK, self.BACK):
            if self.is_exist(locator, timeout=0.5):
                self._tap(locator)
                break
        else:
            self.press_back()
        time.sleep(1)

    def back_to_home(self, presses: int = 8) -> bool:
        """Back to Reel Creator's Home from the template preview, Add Media, the preview page or Recent Task."""
        for _ in range(presses):
            if self.is_on_home(timeout=1):
                return True
            self._one_back()
        return self.is_on_home(timeout=2)

    def back_to_launcher(self, presses: int = 10) -> bool:
        for _ in range(presses):
            if self.is_exist(self.TAB_HOME, timeout=1):
                self.click(self.TAB_HOME)
                self._idle_wait(True)
                return self.is_on_launcher(timeout=10)
            self._one_back()
        return False

    def open_i2v(self) -> bool:
        return self.click(self.LAUNCHER_I2V, timeout=5) and self.is_on_i2v(timeout=20)

    def is_on_i2v(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.I2V_HISTORY, timeout=timeout)

    def stay_on_i2v(self, seconds: float = 60.0) -> bool:
        """Stay on Image to Video for `seconds`; False as soon as it is no longer shown."""
        deadline = time.time() + seconds
        while time.time() < deadline:
            if not self.is_on_i2v(timeout=5):
                return False
            time.sleep(3)
        return True

    # ------------------------------------------------------------------ Demo page
    def is_demo_open(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.DEMO_TEXT, timeout=timeout) and self.is_exist(self.DEMO_CLOSE, timeout=1)

    def close_demo(self) -> bool:
        return self._tap(self.DEMO_CLOSE) and self.is_on_home(timeout=10) and not self.is_demo_open(timeout=1)

    def has_text(self, part: str) -> bool:
        return self.is_exist(contains_(part), timeout=1)

    # ------------------------------------------------------------------ Reel Creator Home
    def is_on_home(self, timeout: float = 10.0) -> bool:
        """The theme rows are up with nothing over them (the pages over the Home keep it in the page source)."""
        return (self.is_exist(self.SHELF, timeout=timeout) and not self.is_exist(self.USE, timeout=0.5)
                and not self.is_exist(self.GENERATE, timeout=0.5))

    def credit_balance(self):
        return self._number(self.text_of(self.TV_CREDIT))

    def has_tab_bar(self) -> bool:
        return self.is_exist(self.TAB_BAR, timeout=1)

    def _rows(self) -> list:
        """[(name, rect)] of the theme names on screen, top to bottom; the emoji and its entity are dropped."""
        rows = []
        for el in self.finds(self.THEME_NAME, timeout=5) or []:
            name = re.sub(r'&#\d+;|[^\x20-\x7E]', '', el.text or '').strip()
            rows.append((name, el.rect))
        return sorted(rows, key=lambda row: row[1]['y'])

    def _cards_below(self, title: dict) -> list:
        """The card elements of the row right under a theme name, left to right."""
        cards = [(el, el.rect) for el in self.finds(self.CARD, timeout=5) or []]
        cards = [(el, r) for el, r in cards if r['y'] >= title['y'] + title['height']]
        if not cards:
            return []
        top = min(r['y'] for _, r in cards)
        return [el for el, r in sorted(cards, key=lambda c: c[1]['x']) if abs(r['y'] - top) <= 5]

    def first_row(self):
        """(name, [card rects]) of the first theme row in view."""
        rows = self._rows()
        if not rows:
            return '', []
        return rows[0][0], [el.rect for el in self._cards_below(rows[0][1])]

    def card_texts(self) -> list:
        return self.texts_of(self.CARD_TEXTS, timeout=1)

    def is_first_card_moving(self) -> bool:
        return self.is_moving(self.CARD)

    def shelf_to_top(self, max_swipes: int = 10) -> None:
        last = None
        for _ in range(max_swipes):
            now = self._rows()[:1]
            if now == last:
                return
            last = now
            self._swipe_in(self.SHELF, 0.25, 0.8, duration=400)

    def scroll_to_last_row(self, max_swipes: int = 12):
        """Scroll the Home to its end: (theme names in order, whether a 'See all' was seen on the way)."""
        self.shelf_to_top()
        names, see_all, last = [], False, None
        for _ in range(max_swipes):
            rows = self._rows()
            names += [name for name, _ in rows if name not in names]
            see_all = see_all or self.is_exist(self.SEE_ALL, timeout=0.5)
            if rows == last:
                break
            last = rows
            self._swipe_in(self.SHELF, 0.75, 0.35)
        return names, see_all

    def _first_card_of(self, theme: str, max_swipes: int = 12):
        """The first card of a theme's row, scrolled fully into view; None when the row is not on the Home."""
        self.shelf_to_top()
        for _ in range(max_swipes):
            shelf = self.find(self.SHELF, timeout=3).rect
            for name, title in self._rows():
                cards = self._cards_below(title) if name.startswith(theme) else []
                if cards and cards[0].rect['y'] + cards[0].rect['height'] < shelf['y'] + shelf['height'] - 5:
                    return cards[0]
            self._swipe_in(self.SHELF, 0.6, 0.35)
        return None

    # ------------------------------------------------------------------ template preview
    def is_on_template_preview(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.USE, timeout=timeout) and not self.is_exist(self.GENERATE, timeout=0.5)

    def open_template(self, theme: str, name: str, max_swipes: int = 8) -> bool:
        """Open the first card of `theme`, then swipe up in the preview until `name` is shown.

        Only a row's first card plays its example at once (AI Transition KF-009), so later ones are reached by swiping.
        """
        if not self._tap_el(self._first_card_of(theme)) or not self.is_on_template_preview():
            return False
        # First template ever opened on this phone: the swipe hint lies over the video for about 3 s
        if self.is_exist(self.SWIPE_HINT, timeout=1):
            self.wait_gone(self.SWIPE_HINT, timeout=10)
        for _ in range(max_swipes):
            if self.template_name() == name:
                return True
            self._swipe_in(self.PAGER, 0.75, 0.2, duration=350)
        return self.template_name() == name

    def template_name(self) -> str:
        return self.text_of(self.TPL_NAME, timeout=5)

    def video_position(self):
        text = self.text_of(self.TPL_TIMELINE, timeout=0.5)
        try:
            return float(text)
        except ValueError:
            return None

    def video_advances(self, timeout: float = 12.0) -> bool:
        """The example plays: its timeline moves on by itself, twice in a row."""
        deadline, last, moves = time.time() + timeout, None, 0
        while time.time() < deadline:
            now = self.video_position()
            if now is not None and last is not None and now != last:
                moves += 1
                if moves >= 2:
                    return True
            last = now
            time.sleep(0.7)
        return False

    def player_share(self):
        """(width, height) of the example video as shares of the screen."""
        el, size = self.find(self.PLAYER, timeout=3), self.driver.get_window_size()
        return (el.rect['width'] / size['width'], el.rect['height'] / size['height']) if el else (0, 0)

    def timeline_under_video(self) -> bool:
        """The timeline spans the screen's width right under the video."""
        bar, video = self.find(self.TPL_TIMELINE, timeout=3), self.find(self.PLAYER, timeout=3)
        if not bar or not video:
            return False
        b, v = bar.rect, video.rect
        return b['width'] >= 0.95 * v['width'] and abs(b['y'] - (v['y'] + v['height'])) <= 0.03 * v['height']

    def open_first_card_and_watch(self, theme: str, seconds: float = 12.0) -> dict:
        """Open the first card of `theme` and read the preview without touching it.

        {'opened', 'hint' (its text was shown), 'hint_seconds' (None while it is still up), 'played',
        'stall' (the longest time in seconds the example stood still after it had started)}
        """
        seen = {'opened': False, 'hint': False, 'hint_seconds': None, 'played': False, 'stall': 0.0}
        if not self._tap_el(self._first_card_of(theme)):
            return seen
        start, first_hint, last, moved_at = time.time(), None, None, None
        while time.time() - start < seconds:
            hint = self.is_exist(self.SWIPE_HINT_TEXT, timeout=0.2)
            now, position = time.time(), self.video_position()
            seen['opened'] = seen['opened'] or position is not None
            if hint:
                seen['hint'], first_hint = True, first_hint or now
            elif first_hint and seen['hint_seconds'] is None:
                seen['hint_seconds'] = now - first_hint
            if position is not None and last is not None and position != last:
                seen['played'], moved_at = True, now
            elif moved_at and position is not None:
                seen['stall'] = max(seen['stall'], now - moved_at)
            last = position if position is not None else last
        seen['opened'] = seen['opened'] or self.is_on_template_preview(timeout=2)
        return seen

    def tap_use(self) -> bool:
        return self._tap(self.USE) and self.is_on_add_media()

    # ------------------------------------------------------------------ Add Media
    def is_on_add_media(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.ADD_TITLE, timeout=timeout)

    def type_tabs(self) -> list:
        return [name for name, loc in self.TYPE_TAB_TEXTS.items() if self.text_of(loc, timeout=1) == name]

    def switch_type(self, name: str) -> bool:
        return self.click(self.TYPE_TABS[name], timeout=5) and self.is_type_selected(name)

    def is_type_selected(self, name: str) -> bool:
        return self.is_selected(self.TYPE_TABS[name], timeout=3)

    def list_from_top(self, name: str) -> bool:
        """Show a type tab scrolled to its top: it opens there only when it is switched to from another tab (KF-006)."""
        if self.is_type_selected(name):
            other = next((t for t in ('All', 'Video') if t != name and self.is_exist(self.TYPE_TABS[t], timeout=0.5)), None)
            if other is None:                       # a photo template has the 'Photo' tab only
                for _ in range(4):
                    self._swipe_in(self.TILE_AREA, 0.3, 0.75, duration=300)
                return True
            self.switch_type(other)
        return self.switch_type(name)

    def shown_album(self) -> str:
        return self.text_of(self.ALBUM_TEXT)

    def whole_tiles(self) -> list:
        """[(rect, length tag or '')] of the tiles that are wholly in view."""
        grid, panel = self.find(self.TILE_AREA, timeout=5), self.find(self.PANEL, timeout=0.5)
        if grid is None:
            return []
        top, bottom = grid.rect['y'], panel.rect['y'] if panel else grid.rect['y'] + grid.rect['height']
        tags = [(el.rect, (el.text or '').strip()) for el in self.finds(self.TILE_LENGTH, timeout=1) or []]
        tiles = [el.rect for el in self.finds(self.TILE, timeout=3) or []]
        tiles = [r for r in tiles if r['y'] > top and r['y'] + r['height'] < bottom and r['height'] >= 0.95 * r['width']]
        return [(r, next((text for tag, text in tags if self._inside(tag, r)), '')) for r in tiles]

    def counter(self) -> str:
        return self.text_of(self.COUNTER)

    def picked_count(self):
        """How many files the bottom panel says are picked: 6 for both '6 clips selected' and 'Select 6 photos (6/6)'."""
        text = self.counter()
        m = re.search(r'(\d+)/\d+', text) or re.search(r'(\d+)', text)
        return int(m.group(1)) if m else 0

    def wait_picked(self, expected: int, timeout: float = 5.0):
        """picked_count(), polled until it is `expected`."""
        deadline = time.time() + timeout
        count = self.picked_count()
        while count != expected and time.time() < deadline:
            time.sleep(0.5)
            count = self.picked_count()
        return count

    def order_numbers(self) -> list:
        """The order numbers on the tiles in view ('1' and '01' both read 1)."""
        return sorted(int(t) for t in self.texts_of(self.TILE_NUMBER) if t.isdigit())

    def is_next_shown(self) -> bool:
        return self.is_exist(self.NEXT, timeout=1)

    def tap_next(self) -> bool:
        return self.click(self.NEXT, timeout=5)

    # ------------------------------------------------------------------ preview page
    def is_on_preview_page(self, timeout: float = 20.0) -> bool:
        return self.is_exist(self.GENERATE, timeout=timeout)

    def wait_media_counter(self, expected: str, timeout: float = 5.0) -> str:
        deadline = time.time() + timeout
        value = self.text_of(self.MEDIA_COUNTER)
        while value != expected and time.time() < deadline:
            time.sleep(0.5)
            value = self.text_of(self.MEDIA_COUNTER)
        return value

    def item_count(self) -> int:
        return len(self.finds(self.ITEM, timeout=5) or [])

    def delete_count(self) -> int:
        return len(self.finds(self.ITEM_DELETE, timeout=5) or [])

    def is_add_cell_first(self) -> bool:
        """The '+' cell is shown before every file (upper left of the grid)."""
        cell = self.find(self.ADD_CELL, timeout=3)
        if cell is None:
            return False
        c = cell.rect
        return all((c['y'], c['x']) <= (el.rect['y'] + 5, el.rect['x']) for el in self.finds(self.ITEM, timeout=3) or [])

    def delete_item(self, kind: str = '') -> bool:
        """Tap the X of the first file, or of the first 'clip' / 'photo' (a clip carries its length)."""
        lengths = [el.rect for el in self.finds(self.ITEM_LENGTH, timeout=1) or []]
        deletes = self.finds(self.ITEM_DELETE, timeout=5) or []
        for item in self.finds(self.ITEM, timeout=5) or []:
            r = item.rect
            is_clip = any(self._inside(length, r) for length in lengths)
            if kind and is_clip != (kind == 'clip'):
                continue
            return self._tap_el(next((el for el in deletes if self._inside(el.rect, r)), None))
        return False

    def tap_add_cell(self) -> bool:
        return self._tap(self.ADD_CELL) and self.is_on_add_media()

    def price(self):
        return self._number(self.text_of(self.PRICE))

    def is_generate_enabled(self) -> bool:
        return self.is_enable(self.GENERATE_LABEL, timeout=3)

    def tap_generate(self) -> bool:
        return self._tap(self.GENERATE)

    def language(self) -> str:
        return self.text_of(self.LANGUAGE_VALUE)

    def open_language_menu(self) -> bool:
        return self._tap(self.LANGUAGE_BOX) and self.is_exist(self.MENU, timeout=5)

    def language_field_top(self):
        el = self.find(self.LANGUAGE_BOX, timeout=3)
        return el.rect['y'] if el else None

    def menu_bottom(self):
        el = self.find(self.MENU, timeout=3)
        return el.rect['y'] + el.rect['height'] if el else None

    def menu_names(self) -> list:
        return self.texts_of(self.MENU_LABEL)

    def ticked_language(self) -> str:
        """The language on the same line as the tick."""
        tick = self.find(self.MENU_TICK, timeout=3)
        if tick is None:
            return ''
        middle = tick.rect['y'] + tick.rect['height'] / 2
        for el in self.finds(self.MENU_LABEL, timeout=3) or []:
            if el.rect['y'] <= middle <= el.rect['y'] + el.rect['height']:
                return (el.text or '').strip()
        return ''

    def scroll_menu(self, down: bool = True) -> bool:
        return self._swipe_in(self.MENU, 0.8, 0.25) if down else self._swipe_in(self.MENU, 0.25, 0.8)

    def all_menu_names(self, max_swipes: int = 10) -> list:
        """Every language of the open menu, read while scrolling to its end."""
        names = []
        for _ in range(max_swipes):
            new = [name for name in self.menu_names() if name not in names]
            if not new:
                break
            names += new
            self.scroll_menu()
        return names

    def pick_language(self, name: str, max_swipes: int = 10) -> bool:
        """Tap a language in the open menu: look on from where it stands, then from the bottom up."""
        target = xpath_(f'//*[contains(@resource-id, "id/reelCreatorDropdownItemLabel") and @text="{name}"]')
        for down in (True, False):
            for _ in range(max_swipes):
                if self.is_exist(target, timeout=0.5):
                    return self._tap(target) and bool(self.wait_gone(self.MENU, timeout=5))
                self.scroll_menu(down)
        return False

    def tap_outside_menu(self) -> bool:
        """Touch beside the menu, half way between the screen's left edge and the menu."""
        el = self.find(self.MENU, timeout=3)
        if el is None:
            return False
        r = el.rect
        self.driver.tap([(r['x'] // 2, r['y'] + r['height'] // 2)])
        return bool(self.wait_gone(self.MENU, timeout=5))

    # ------------------------------------------------------------------ Recent Task
    def is_on_recent_task(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.TASK_TITLE, timeout=timeout)

    def tap_history(self) -> bool:
        return self._tap(self.HISTORY) and self.is_on_recent_task()

    def cards(self) -> list:
        """The task cards in view, newest first: {'name', 'date', 'length', 'action', 'mask', 'left', 'bar'} ('' when absent)."""
        found = {key: [(el.rect, (el.text or '').strip()) for el in self.finds(loc, timeout=0.5) or []]
                 for key, loc in self.TASK_FIELDS.items()}
        boxes = sorted((el.rect for el in self.finds(self.TASK_CARD, timeout=5) or []), key=lambda r: r['y'])
        return [{key: next((text for r, text in values if self._inside(r, box)), '') for key, values in found.items()} for box in boxes]

    def top_card(self) -> dict:
        cards = self.cards()
        return cards[0] if cards else {key: '' for key in self.TASK_FIELDS}

    def task_ids(self) -> list:
        """(name, date) of the cards in view, to see that no task was added or lost."""
        return [(card['name'], card['date']) for card in self.cards() if card['name']]

    def has_top_thumbnail(self) -> bool:
        box, picture = self.find(self.TASK_CARD, timeout=3), self.find(self.TASK_THUMBNAIL, timeout=3)
        return bool(box and picture) and self._inside(picture.rect, box.rect)

    def watch_top_card(self, seconds: float = 60.0) -> dict:
        """Read the newest card for a while: {'left' (first time left shown), 'still' (longest time nothing on it changed)}."""
        seen, last, since = {'left': '', 'still': 0.0}, None, time.time()
        deadline = since + seconds
        while time.time() < deadline:
            card = self.top_card()
            seen['left'] = seen['left'] or card['left']
            now = time.time()
            if card != last:
                last, since = card, now
            seen['still'] = max(seen['still'], now - since)
            if card['action'] == 'View':
                break
            time.sleep(1)
        return seen

    def wait_top_card_done(self, timeout: float = 1500.0) -> str:
        """Wait for the newest card's button: 'View' when it finished, 'View Details' when it failed."""
        deadline = time.time() + timeout
        action = self.top_card()['action']
        while action not in ('View', 'View Details') and time.time() < deadline:
            time.sleep(4)
            action = self.top_card()['action']
        return action

    def tap_view(self) -> bool:
        """Tap 'View' on the newest card that has one (a failed card reads 'View Details')."""
        pills = [el for el in self.finds(self.TASK_FIELDS['action'], timeout=5) or [] if (el.text or '').strip() == 'View']
        return self._tap_el(min(pills, key=lambda el: el.rect['y'])) if pills else False

    def task_back(self) -> bool:
        return self.click(self.TASK_BACK, timeout=5)

    def task_home(self) -> bool:
        return self.click(self.TASK_HOME, timeout=5)

    # ------------------------------------------------------------------ result page and the saved file
    def is_on_result(self, timeout: float = 120.0) -> bool:
        # A bare spinner shows until the reel is downloaded, up to about a minute in the runs (KF-021)
        return self.is_exist(self.SAVE, timeout=timeout)

    def tap_save(self) -> str:
        """Tap 'Save'; the toast it shows ('' when none shows within 30 s)."""
        return self.wait_toast(timeout=30) if self._tap(self.SAVE) else ''

    def result_back(self) -> bool:
        return self._tap(self.BACK)

    def _adb(self, *args, timeout: int = 60) -> str:
        cmd = ['adb']
        caps = getattr(self.driver, 'capabilities', None) or {}
        udid = caps.get('udid') or caps.get('deviceUDID')
        if udid:
            cmd += ['-s', str(udid)]
        return subprocess.run(cmd + list(args), capture_output=True, text=True, timeout=timeout).stdout

    def newest_saved_video(self):
        """The newest video MediaStore lists: {'path', 'width', 'height', 'duration_ms'}; None when it lists none."""
        out = self._adb('shell', 'content', 'query', '--uri', 'content://media/external/video/media',
                        '--projection', '_data:width:height:duration', '--sort', 'date_added\\ DESC')
        for line in out.splitlines():
            m = re.search(r'_data=(.+?), width=(\d+), height=(\d+), duration=(\d+)', line)
            if m:
                return {'path': m.group(1), 'width': int(m.group(2)), 'height': int(m.group(3)), 'duration_ms': int(m.group(4))}
        return None

    def wait_new_saved_video(self, before, timeout: float = 30.0):
        deadline = time.time() + timeout
        while time.time() < deadline:
            newest = self.newest_saved_video()
            if newest and (not before or newest['path'] != before['path']):
                return newest
            time.sleep(1)
        return None

    # ------------------------------------------------------------------ completion notice
    def send_to_background(self) -> str:
        """Press the phone's Home key; returns the app's package, to know it when it comes back."""
        package = self.driver.current_package
        self.driver.press_keycode(3)
        time.sleep(1)
        return package

    def wait_push(self, timeout: float = 1500.0) -> str:
        """Open the notification shade and wait for the completion notification; its text, '' when none comes."""
        self.driver.open_notifications()
        deadline = time.time() + timeout
        while time.time() < deadline:
            text = self.text_of(self.NOTICE_TEXT, timeout=5)
            if text:
                return text
        return ''

    def tap_push(self) -> bool:
        return self._tap(self.NOTICE_TEXT)

    def wait_app_in_front(self, package: str, timeout: float = 20.0) -> bool:
        deadline = time.time() + timeout
        while time.time() < deadline:
            if self.driver.current_package == package:
                return True
            time.sleep(0.5)
        return False

    def where_am_i(self) -> str:
        """A name for the screen shown, used to record where a notification leads."""
        if self.is_exist(self.SAVE, timeout=1):
            return 'result page'
        if self.is_on_recent_task(timeout=1):
            return 'Recent Task'
        if self.is_exist(self.TAB_HOME, timeout=1):
            return 'launcher'
        return 'another screen'

    # ------------------------------------------------------------------ AI Magic tab, My Artwork
    def open_ai_magic(self) -> bool:
        return self.click(self.TAB_AI_MAGIC, timeout=5) and self.is_exist(self.MY_ARTWORK, timeout=10)

    def open_my_artwork(self) -> bool:
        return self.click(self.MY_ARTWORK, timeout=5) and self.is_on_my_artwork()

    def is_on_my_artwork(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.ARTWORK_CATEGORY, timeout=timeout) and self.is_selected(self.MY_ARTWORK, timeout=3)

    def find_artwork_row(self, max_swipes: int = 6) -> bool:
        for _ in range(max_swipes):
            if self.is_exist(self.ARTWORK_ROW, timeout=2) and self._artwork_tiles():
                return True
            self.swipe_up(ratio=0.3, duration=600)
        return False

    def _artwork_block(self):
        """(top, bottom) of the 'Reel Creator' block: from its name to the next block's name."""
        title = self.find(self.ARTWORK_ROW, timeout=3)
        if title is None:
            return None
        top = title.rect['y']
        below = [el.rect['y'] for el in self.finds(self.ARTWORK_CATEGORY, timeout=2) or [] if el.rect['y'] > top]
        return top, min(below) if below else self.driver.get_window_size()['height']

    def _in_artwork_block(self, locator) -> list:
        block = self._artwork_block()
        return [el for el in self.finds(locator, timeout=3) or [] if block[0] < el.rect['y'] < block[1]] if block else []

    def _artwork_tiles(self) -> list:
        return sorted(self._in_artwork_block(self.ARTWORK_TILE), key=lambda el: el.rect['x'])

    def blank_artwork_tiles(self) -> list:
        """Positions (from 1) of the block's tiles that show no picture: a one-colour tile makes a tiny PNG."""
        # TODO: confirm the 3000-byte limit on a phone (a 241 x 253 tile of one colour stays far below it, a photo far above)
        return [i for i, el in enumerate(self._artwork_tiles(), 1) if len(el.screenshot_as_png) < 3000]

    def artwork_tile_count(self) -> int:
        return len(self._artwork_tiles())

    def artwork_more(self) -> str:
        """'+11' on the block's last tile."""
        els = self._in_artwork_block(self.ARTWORK_MORE)
        return (els[0].text or '').strip() if els else ''

    def open_artwork_row(self) -> bool:
        tiles = self._artwork_tiles()
        return bool(tiles) and self._tap_el(tiles[0]) and self.is_on_recent_task()

    def artwork_balance(self):
        return self._number(self.text_of(self.ARTWORK_CREDIT, timeout=10))

    def wait_artwork_balance(self, expected: int, timeout: float = 20.0):
        deadline = time.time() + timeout
        balance = self.artwork_balance()
        while balance != expected and time.time() < deadline:
            time.sleep(1)
            balance = self.artwork_balance()
        return balance
