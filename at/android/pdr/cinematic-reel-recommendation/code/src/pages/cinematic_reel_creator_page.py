import re
import time

from src.pages.base_page import BasePage
from src.core.locator_type import *


class CinematicReelCreatorPage(BasePage):
    """
    Page object for Cinematic Reel Creator: its entries (launcher, AI Magic tab, editor toolbars), the template
    page, the photo tips sheet, the Add Media room it opens, the preview with 'Generate', Analyzing & Generating,
    the task list and the result page (spec agent v2 table pdr/cinematic-reel-recommendation android v5).

    Note:
        Locators are the resource-ids the spec agent v2 run 2026-12-01-r4-full recorded on the phone (actions.jsonl,
        PowerDirector 16.9.0 (2611301), Samsung SM-A5560) and the page sources the design check saved on
        2026-11-30 (runs/2026-11-30-design-2, 16.9.0 (2611251)). Texts used as locators are labels under test
        or texts those runs read on the screen.
        Not recorded, and marked TODO where used: the reel tiles of My Artwork's 'Cinematic Reel Creator' block.
        This file has not been run on a phone yet.
    """

    # ---- Launcher, its tabs, AI Magic tab, My Artwork, Project tab ----
    LAUNCHER_ENTRY = xpath_('//*[contains(@resource-id, "id/tv_name") and @text="Cinematic Reel Creator"]')
    TAB_HOME = id_('tv_home')
    TAB_AI_MAGIC = id_('tv_ai_magic')
    TAB_PROJECT = id_('layout_project')
    AI_MAGIC_TITLE = id_('tv_ai_magic_title')        # 'AI Magic' heading of the AI Magic tab
    AI_MAGIC_ENTRY = xpath_('//*[contains(@resource-id, "id/tv_title") and @text="Cinematic Reel Creator"]')
    MY_ARTWORK = id_('tv_my_artwork_title')
    MY_ARTWORK_BLOCK = text_('Cinematic Reel Creator')  # the block's heading on My Artwork (the label under test)
    PROJECT_TITLE = id_('tv_title')                  # each project's name on the Project tab

    # ---- Tutorial (only after an install or cleared data) ----
    TUTORIAL_CLOSE = id_('iv_close')
    TUTORIAL_TEXT = id_('tv_content')                # 'Turn One Photo into a Cinematic Reel.'

    # ---- Template page ----
    PAGER = id_('view_pager_template')
    CARD_TITLE = id_('tv_title')                     # 'Micro Cinema'; the preview shows the same id
    PHOTO_TIPS = id_('btn_photo_tips')               # the 'View photo tips' chip
    PHOTO_TIPS_ICON = id_('iv_photo_tips')           # the chip's lightbulb
    PHOTO_TIPS_TEXT = id_('tv_photo_tips')
    IMPORT = id_('btn_import')                       # 'Import a photo'
    BACK = id_('iv_back')                            # '‹' of the template page, the preview and the result page
    CREDIT_PILL = id_('layout_credit')
    TV_CREDIT = id_('tv_credit')
    HELP = id_('iv_tutorial')                        # '?' in the template page header
    HISTORY = id_('iv_history')                      # recent task button

    # ---- Photo tips sheet ----
    SHEET = id_('layout_cine_story_photo_tips')
    SHEET_DIM = id_('touch_outside')                 # the dimmed area above the sheet
    SHEET_TEXT = id_('tv_cine_story_photo_tips_description')
    GOT_IT = id_('btn_cine_story_photo_tips_got_it')
    AVOID_SCROLL = id_('scroll_cine_story_photo_tips_avoid')
    REC_NAMES = xpath_('//*[contains(@resource-id, "id/layout_cine_story_photo_tips_recommendation")]'
                       '//*[contains(@resource-id, "id/tv_photo_tip_name")]')
    AVOID_NAMES = xpath_('//*[contains(@resource-id, "id/layout_cine_story_photo_tips_avoid")]'
                         '//*[contains(@resource-id, "id/tv_photo_tip_name")]')

    # ---- Add Media opened by 'Import a photo' ----
    ADD_MEDIA_TITLE = id_('top_toolbar_title')       # 'Add Media'
    ADD_MEDIA_BACK = id_('top_toolbar_back')
    ADD_MEDIA_HELP = id_('btn_cine_story_photo_tips')  # '?' in the Add Media header
    GETTY = id_('pickerGetty')
    PEXELS = id_('pickerPexels')
    ALBUM_BUTTON = id_('select_album_area')
    ALBUM_TEXT = id_('album_text')                   # the album shown, and each album in the album list
    SORT = id_('iv_sort_button')
    SORT_OPTIONS = contains_('Sort by')              # the sort sheet's 'Sort by Name / Date …' (read in run R4)

    # ---- Preview ----
    GENERATE = id_('btn_generate')
    GENERATE_COST = id_('tv_credit_cost')            # '48'
    SELECTED_PHOTO = id_('iv_selected_photo')

    # ---- Analyzing & Generating ----
    GENERATING_TITLE = id_('tv_generating_title')    # 'Analyzing & Generating…'

    # ---- Task list ----
    TASK_TITLE = id_('recent_task_title')            # 'Cinematic Reel Creator'
    TASK_BACK = id_('btnBack')
    TASK_NAME = id_('style_name')                    # 'Micro Cinema 01': named by a counter (KP-125)

    # ---- Result page ----
    RESULT_COVER = id_('iv_preview')
    ADD_TEXT = id_('tv_action_add_text')
    EDIT_MUSIC = id_('tv_action_edit_music')

    # ---- Editor ----
    TOOLBAR_LABEL = id_('label')                     # Global Toolbar buttons and the AI Magic menu items
    TOOL_LABEL = id_('tool_entry_label')             # Photo / PIP Photo Toolbar buttons ('Split', 'Cinematic Reel Creator', 'Effects')
    THUMBNAIL = id_('item_view_thumbnail_view')      # a clip on the timeline: main track first, then the overlay
    EFFECTS_MENU_ITEM = text_('Auto Mosaic')         # first item of the photo 'Effects' menu (read in run R4)

    # What one class keeps for another (a new page object is made for every test method): the price and the
    # balance read from the launcher entry.
    kept = {'price': None}

    # ------------------------------------------------------------------ small readers
    def text_of(self, locator, timeout: float = 3.0) -> str:
        el = self.find(locator, timeout=timeout)
        return (el.text or '') if el else ''

    def texts_of(self, locator, timeout: float = 3.0) -> list:
        return [el.text or '' for el in self.finds(locator, timeout=timeout) or []]

    @staticmethod
    def _number(text: str):
        digits = (text or '').replace(',', '').strip()
        return int(digits) if digits.isdigit() else None

    def _swipe_in(self, locator, start: float, end: float, duration: int = 600) -> bool:
        """Swipe sideways across an element, from `start` to `end` as shares of its width."""
        el = self.find(locator, timeout=3)
        if el is None:
            return False
        r = el.rect
        y = r['y'] + r['height'] // 2
        self.gestures.swipe((r['x'] + int(r['width'] * start), y), (r['x'] + int(r['width'] * end), y), duration=duration)
        time.sleep(0.8)
        return True

    # ------------------------------------------------------------------ entries
    def open_from_launcher(self) -> bool:
        if not self.click(self.LAUNCHER_ENTRY, timeout=5):
            return False
        self._close_intro()
        return self.is_on_template_page(timeout=15)

    def _close_intro(self) -> None:
        # First open on a phone: a 'What is Reel Creator?' intro with an X lies over the cards (SFT #799 screenshot on
        # 17.0.0; the run phone had closed it, as the module's 'Needs on the phone' asks). Closed with Back, on the
        # first entry (the launcher class runs first) only; later entries assert it stays shut. Title from that screenshot.
        # 16.9.x titles it 'What is Cinematic Reel Creator?' (the steps' own wording), 17.0.0 'What is Reel Creator?'
        if self.is_exist(xpath_('//*[starts-with(@text, "What is ") and contains(@text, "Reel Creator?")]'), timeout=4):
            self.press_back()

    def is_on_ai_magic(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.AI_MAGIC_TITLE, timeout=timeout)

    def find_in_ai_magic(self, max_swipes: int = 5) -> bool:
        for _ in range(max_swipes):
            if self.is_exist(self.AI_MAGIC_ENTRY, timeout=1):
                return True
            self.swipe_up(ratio=0.4, duration=600)   # short swipe: a fling skips rows
        return self.is_exist(self.AI_MAGIC_ENTRY, timeout=1)

    def open_from_ai_magic(self) -> bool:
        # no _close_intro here: the steps from AI Magic check that the intro does not open
        return self.click(self.AI_MAGIC_ENTRY, timeout=5) and self.is_on_template_page(timeout=15)

    def is_tutorial_shown(self) -> bool:
        return self.is_exist(self.TUTORIAL_CLOSE, timeout=1) and self.is_exist(self.TUTORIAL_TEXT, timeout=1)

    def project_titles(self) -> list:
        return self.texts_of(self.PROJECT_TITLE, timeout=5)

    # ------------------------------------------------------------------ template page
    def is_on_template_page(self, timeout: float = 10.0) -> bool:
        """The cards are up and no preview or Add Media lies over them (an overlay's page source keeps the page under it)."""
        return (self.is_exist(self.PAGER, timeout=timeout) and not self.is_exist(self.GENERATE, timeout=1)
                and not self.is_exist(self.ADD_MEDIA_TITLE, timeout=1))

    def current_card(self) -> str:
        """Title of the card in the middle of the pager (a neighbour card may be in the page source too)."""
        pager = self.find(self.PAGER, timeout=5)
        if pager is None:
            return ''
        mid = pager.rect['x'] + pager.rect['width'] / 2
        for el in self.finds(self.CARD_TITLE, timeout=3) or []:
            r = el.rect
            if r['x'] <= mid <= r['x'] + r['width']:
                return el.text or ''
        return ''

    def swipe_cards(self, to_left: bool = True) -> bool:
        return self._swipe_in(self.PAGER, 0.83, 0.18) if to_left else self._swipe_in(self.PAGER, 0.18, 0.83)

    def swipe_to_card(self, name: str, max_swipes: int = 8) -> bool:
        """Swipe the cards until `name` is in the middle: leftwards first, then back rightwards."""
        for to_left in (True, False):
            for _ in range(max_swipes):
                if self.current_card() == name:
                    return True
                self.swipe_cards(to_left)
        return self.current_card() == name

    def first_cards(self, count: int = 3) -> list:
        """Names of the first `count` cards, read from the first card on; leaves the pager on the first card."""
        self.swipe_to_first()
        names = [self.current_card()]
        for _ in range(count - 1):
            self.swipe_cards(True)
            names.append(self.current_card())
        self.swipe_to_first()
        return names

    def swipe_to_first(self, max_swipes: int = 8) -> None:
        last = None
        for _ in range(max_swipes):
            now = self.current_card()
            if now == last:
                return
            last = now
            self.swipe_cards(False)

    def credit_balance(self):
        return self._number(self.text_of(self.TV_CREDIT))

    def wait_balance(self, expected: int, timeout: float = 20.0):
        """The pill is refreshed a moment after the page opens; poll until it reads `expected`."""
        deadline = time.time() + timeout
        balance = self.credit_balance()
        while balance != expected and time.time() < deadline:
            time.sleep(1)
            balance = self.credit_balance()
        return balance

    def has_chip(self) -> bool:
        return self.is_exist(self.PHOTO_TIPS, timeout=3) and self.text_of(self.PHOTO_TIPS_TEXT) == 'View photo tips'

    def has_chip_icon(self) -> bool:
        return self.is_exist(self.PHOTO_TIPS_ICON, timeout=2)

    def tap_chip(self) -> bool:
        return self.click(self.PHOTO_TIPS, timeout=5)

    def tap_import(self) -> bool:
        return self.click(self.IMPORT, timeout=5)

    def tap_back(self) -> bool:
        return self.click(self.BACK, timeout=5)

    def tap_history(self) -> bool:
        return self.click(self.HISTORY, timeout=5)

    def nothing_brought_in(self) -> bool:
        """The card offers 'Import a photo' and no preview with a picked photo is open."""
        return (self.is_exist(self.IMPORT, timeout=3) and not self.is_exist(self.SELECTED_PHOTO, timeout=1)
                and not self.is_exist(self.GENERATE, timeout=1))

    # ------------------------------------------------------------------ photo tips sheet
    def is_sheet_open(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.SHEET_TEXT, timeout=timeout)

    def is_sheet_dimmed(self) -> bool:
        return self.is_exist(self.SHEET_DIM, timeout=2)

    def sheet_text(self) -> str:
        return self.text_of(self.SHEET_TEXT, timeout=5)

    def recommendation_names(self) -> list:
        return self.texts_of(self.REC_NAMES)

    def avoid_names(self) -> list:
        return self.texts_of(self.AVOID_NAMES)

    def swipe_avoid_left(self) -> bool:
        return self._swipe_in(self.AVOID_SCROLL, 0.85, 0.15)

    def got_it_width_share(self) -> float:
        """Width of 'Got it' as a share of the sheet's width (full width ≈ 0.9 and more, after the sheet's margins)."""
        button, sheet = self.find(self.GOT_IT, timeout=3), self.find(self.SHEET, timeout=3)
        if not button or not sheet:
            return 0.0
        return button.rect['width'] / max(sheet.rect['width'], 1)

    def tap_got_it(self) -> bool:
        return self.click(self.GOT_IT, timeout=5)

    def wait_sheet_closed(self, timeout: float = 5.0) -> bool:
        return self.wait_gone(self.SHEET_TEXT, timeout=timeout) and not self.is_exist(self.SHEET_DIM, timeout=1)

    # ------------------------------------------------------------------ Add Media
    def is_on_add_media(self, timeout: float = 10.0) -> bool:
        return self.text_of(self.ADD_MEDIA_TITLE, timeout=timeout) == 'Add Media'

    def tap_add_media_help(self) -> bool:
        return self.click(self.ADD_MEDIA_HELP, timeout=5)

    def tap_getty(self) -> bool:
        return self.click(self.GETTY, timeout=5)

    def tap_pexels(self) -> bool:
        return self.click(self.PEXELS, timeout=5)

    def open_album_list(self) -> bool:
        return self.click(self.ALBUM_BUTTON, timeout=5)

    def album_names(self) -> list:
        return self.texts_of(self.ALBUM_TEXT)

    def pick_album(self, name: str) -> bool:
        target = xpath_(f'//*[contains(@resource-id, "id/album_text") and @text="{name}"]')
        return self.click(target, timeout=5)

    def shown_album(self) -> str:
        return self.text_of(self.ALBUM_TEXT)

    def tap_sort(self) -> bool:
        return self.click(self.SORT, timeout=5)

    def is_sort_open(self, timeout: float = 3.0) -> bool:
        return self.is_exist(self.SORT_OPTIONS, timeout=timeout)

    def add_media_back(self) -> bool:
        return self.click(self.ADD_MEDIA_BACK, timeout=5)

    # ------------------------------------------------------------------ preview and generation
    def is_on_preview(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.GENERATE, timeout=timeout)

    def preview_template(self) -> str:
        return self.text_of(self.CARD_TITLE)

    def has_selected_photo(self) -> bool:
        el = self.find(self.SELECTED_PHOTO, timeout=3)
        return bool(el) and el.rect['width'] > 0 and el.rect['height'] > 0

    def price(self):
        return self._number(self.text_of(self.GENERATE_COST))

    def is_generate_enabled(self) -> bool:
        return self.is_enable(self.GENERATE)

    def tap_generate(self) -> bool:
        return self.click(self.GENERATE, timeout=5)

    def is_generating(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.GENERATING_TITLE, timeout=timeout)

    # ------------------------------------------------------------------ task list
    def is_on_task_list(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.TASK_TITLE, timeout=timeout)

    def task_back(self) -> bool:
        return self.click(self.TASK_BACK, timeout=5)

    def newest_task(self, prefix: str = 'Micro Cinema') -> str:
        """The task with the highest counter ('Micro Cinema 05' after '04'): the newest one (KP-125)."""
        best, best_n = '', -1
        for name in self.texts_of(self.TASK_NAME, timeout=5):
            m = re.fullmatch(rf'{re.escape(prefix)} (\d+)', name.strip())
            if m and int(m.group(1)) > best_n:
                best, best_n = name.strip(), int(m.group(1))
        return best

    def _in_card(self, name: str, short_id: str):
        # TODO: confirm on a phone that task_area is one card (it held one task's ids in the saved page sources)
        return xpath_(f'//*[contains(@resource-id, "id/task_area")][.//*[@text="{name}"]]'
                      f'//*[contains(@resource-id, "id/{short_id}")]')

    def task_state(self, name: str) -> str:
        """'processing', 'done', 'failed' or '' for the card named `name`."""
        if self.is_exist(self._in_card(name, 'mask'), timeout=1) or self.is_exist(self._in_card(name, 'remaining_time'), timeout=1):
            return 'processing'
        action = self.text_of(self._in_card(name, 'btn_action'), timeout=1)
        return {'View': 'done', 'Retry': 'failed'}.get(action, '')

    def wait_task_done(self, name: str, timeout: float = 1800.0) -> str:
        """Wait for the card to stop processing; returns its last state (the run's reels took 5 to 12 minutes)."""
        deadline = time.time() + timeout
        state = self.task_state(name)
        while state in ('processing', '') and time.time() < deadline:
            time.sleep(10)
            state = self.task_state(name)
        return state

    def tap_view(self, name: str) -> bool:
        return self.click(self._in_card(name, 'btn_action'), timeout=5)

    # ------------------------------------------------------------------ result page
    def is_on_result(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.ADD_TEXT, timeout=timeout)

    def where_am_i(self) -> str:
        """A name for the screen shown, used to record where an undrawn exit leads."""
        if self.is_on_result(timeout=1):
            return 'result page'
        if self.is_on_task_list(timeout=1):
            return 'task list'
        if self.is_on_preview(timeout=1):
            return 'preview'
        if self.is_on_template_page(timeout=1):
            return 'template page'
        return 'another screen'

    # ------------------------------------------------------------------ editor
    def _toolbar_item(self, name: str):
        return xpath_(f'//*[contains(@resource-id, "id/label") and @text="{name}"]')

    def _tool_item(self, name: str):
        return xpath_(f'//*[contains(@resource-id, "id/tool_entry_label") and @text="{name}"]')

    def tap_toolbar(self, name: str, max_swipes: int = 3) -> bool:
        """Tap a Global Toolbar button or an AI Magic menu item ('AI Magic' sits past the first screen of the toolbar)."""
        for _ in range(max_swipes + 1):
            if self.is_exist(self._toolbar_item(name), timeout=1):
                return self.click(self._toolbar_item(name), timeout=3)
            anchor = self.find(self.TOOLBAR_LABEL, timeout=2)
            if anchor is None:
                return False
            size = self.driver.get_window_size()
            y = anchor.rect['y'] + anchor.rect['height'] // 2
            self.gestures.swipe((int(size['width'] * 0.88), y), (int(size['width'] * 0.14), y), duration=600)
            time.sleep(0.8)
        return False

    def has_toolbar_item(self, name: str, timeout: float = 3.0) -> bool:
        return self.is_exist(self._toolbar_item(name), timeout=timeout)

    def is_global_toolbar(self) -> bool:
        """Nothing selected: the Global Toolbar ('Overlay') is up and no clip toolbar ('Split')."""
        return self.has_toolbar_item('Overlay', timeout=2) and not self.is_exist(self._tool_item('Split'), timeout=1)

    def is_photo_toolbar(self) -> bool:
        """A photo is selected: its toolbar shows 'Split' and 'Cinematic Reel Creator' (run R4, 2nd button)."""
        return self.is_exist(self._tool_item('Split'), timeout=3) and self.is_exist(self._tool_item('Cinematic Reel Creator'), timeout=1)

    def tap_tool(self, name: str) -> bool:
        return self.click(self._tool_item(name), timeout=5)

    def is_effects_menu(self) -> bool:
        return self.is_exist(self.EFFECTS_MENU_ITEM, timeout=3) and not self.is_exist(self._tool_item('Split'), timeout=1)

    def effects_menu_has(self, name: str) -> bool:
        return self.is_exist(text_(name), timeout=1)

    def clips(self) -> list:
        """The clips on the timeline, as their content-desc in track order (the fixture has two photos)."""
        return [el.get_attribute('content-desc') or '' for el in self.finds(self.THUMBNAIL, timeout=5) or []]

    def tap_clip(self, index: int) -> bool:
        items = self.finds(self.THUMBNAIL, timeout=5) or []
        if len(items) <= index:
            return False
        items[index].click()
        time.sleep(0.8)
        return True
