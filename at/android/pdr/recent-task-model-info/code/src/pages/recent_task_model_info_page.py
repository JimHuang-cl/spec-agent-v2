import time

from src.pages.base_page import BasePage
from src.core.locator_type import *


class RecentTaskModelInfoPage(BasePage):
    """
    Page object for the model tag on Recent task cards (Image to Video, Text to Video, Text to Image) and the ways
    to their Recent tasks: AI Magic and its My Artwork tab, Pro / Mine › My Artwork, Home menu › My Artwork, the
    editor's AI Magic and Tools, Home shortcuts, Home › AI-Powered Creation and the completion banner
    (spec agent v2 table pdr/recent-task-model-info android v6).

    Note:
        Every resource-id below was recorded by the spec agent v2 run 2026-12-01-r2-full (actions.jsonl; PowerDirector
        16.9.0 (2611301), Stage server, Samsung SM-A5560) or read from the page sources the design run
        2026-11-30-design saved (the Recent task card: recent_task_title, task_area, create_time, style_name,
        tv_model; the result page: description_content; My Artwork: my_artwork_category). Texts used as locators
        were pressed or waited for by those runs. This file has not been run on a phone yet.
    """

    # ---- Launcher bottom bar and AI Magic tab ----
    TAB_AI_MAGIC = id_('layout_ai_magic')        # bottom bar 'AI Magic'
    TAB_HOME = id_('tv_home')                    # bottom bar 'Home'
    TAB_MINE = id_('tv_premium')                 # bottom bar 'Mine' ('Pro' on a Pro account)
    AI_MAGIC_TITLE = id_('tv_ai_magic_title')    # 'AI Magic' tab at the top of the AI Magic page
    MY_ARTWORK_TITLE = id_('tv_my_artwork_title')
    TOOL_TITLE = 'tv_title'                      # a tool card's name on AI Magic; also the banner's text
    TRY_IT_NOW = id_('tv_try_it_now')            # a tool's intro

    # ---- My Artwork (AI Magic tab, and the separate page Mine and the Home menu open) ----
    CATEGORY = id_('tv_category')                # a feature row's name; the name itself is not a tap target

    # ---- Image to Video tool ----
    I2V_HISTORY = id_('ivHistory')               # recent task button
    I2V_BACK = id_('ivBack')
    I2V_HOME = id_('btnHome')                    # home button top right
    TAB_TEMPLATE = id_('tvTabTemplate')
    TEMPLATE_ADD = id_('tv_add')                 # 'Import a Photo of 1 Character'
    TEMPLATE_GENERATE = id_('tv_generate')       # 'Generate for ~ 25'
    IMPORT_TILE = id_('importTile')              # the Custom tab's photo box
    PHOTO = id_('source_image_view')             # a photo in the tool's own picker
    I2V_PROMPT = id_('etPrompt')
    I2V_MODEL = id_('tvModelName')               # the model row, and every row of the model list
    MODEL_ROW_ITEM = id_('modelRowItem')         # a row of the model list (only while the list is open)
    I2V_GENERATE = id_('tvGenerateLabel')

    # ---- Text to Video tool ----
    T2V_PROMPT = id_('etv_input')
    T2V_MODEL = id_('tv_model_name')             # the model row; the list's rows are tvModelName
    T2V_GENERATE = id_('tv_generate_label')
    HISTORY = id_('iv_history')                  # recent task button of Text to Video and Text to Image
    HOME_BUTTON = id_('iv_home')                 # Text to Video's home button (leaves to the entry); also the
                                                 # Recent tasks' home icon after the banner, and Text to Image's

    # ---- Text to Image tool and its Recent tasks ----
    T2I_PROMPT = id_('et_prompt')
    T2I_GENERATE = id_('btn_generate')
    T2I_DONE = text_('Image to Video')           # the result's 'Image to Video' button (run waited for it)
    CLOSE = id_('iv_close')                      # close button of the tool, its result, its Recent tasks, a preview
    T2I_PROMPT_TEXT = id_('tv_prompt')           # an item's prompt on the Recent tasks
    T2I_ITEM = id_('card_view')                  # an item's image tile
    T2I_MANAGE = id_('tv_manage')                # 'Manage', only on the Text to Image Recent tasks

    # ---- Recent tasks (Image to Video, Text to Video, Cinematic Reel Creator) ----
    RECENT_TITLE = id_('recent_task_title')
    RECENT_BACK = id_('btnBack')
    TASK_LIST = id_('task_recycler_view')
    TASK_AREA = id_('task_area')                 # one card
    CARD_DATE = id_('create_time')               # '2026/12/01 · 0:05'
    CARD_NAME = id_('style_name')                # 'Custom 2', 'Breakthrough 1'
    CARD_MODEL = id_('tv_model')                 # the model tag
    CARD_VIEW = id_('btn_action')                # 'View'
    CARD_PROCESSING = id_('tv_processing_text')  # 'Processing...'

    # ---- Result page ----
    RESULT_BACK = id_('back_button')
    RESULT_DESCRIPTION = id_('description_content')

    # ---- Completion banner ----
    BANNER_TEXT = xpath_('//*[starts-with(@text, "Good news!")]')
    BANNER_VIEW = id_('tv_view')
    BANNER_CLOSE = id_('tv_close')

    # ---- Home ----
    MENU = id_('iv_menu')                        # ☰ top left
    SMART_TOOLS = id_('tv_smart_tools')          # 'AI-Powered Creation'
    SMART_CARD = 'card_container'                # a card of 'AI-Powered Creation'
    SHORTCUT = 'shortcut_entry_item'

    # ---- Editor ----
    TOOLS_ENTRY = xpath_('//*[contains(@resource-id, "id/tool_entry_label") and @text="Tools"]')

    # ------------------------------------------------------------------ small helpers
    def text_of(self, locator, timeout: float = 3.0) -> str:
        el = self.find(locator, timeout=timeout)
        return (el.text or '') if el else ''

    def tap_text(self, text: str) -> bool:
        return self.click(text_(text), timeout=5)

    def _swipe_in(self, el, up: bool = True, share: float = 0.45):
        """A short vertical swipe inside an element: the default fling skips cards."""
        r = el.rect
        x = r['x'] + r['width'] // 2
        top, bottom = r['y'] + int(r['height'] * 0.25), r['y'] + int(r['height'] * (0.25 + share))
        start, end = ((x, bottom), (x, top)) if up else ((x, top), (x, bottom))
        self.gestures.swipe(start, end, duration=600)

    @staticmethod
    def _child(el, locator):
        found = el.find_elements(*locator)
        return found[0] if found else None

    # ------------------------------------------------------------------ launcher, AI Magic, My Artwork
    def is_on_launcher(self, timeout: float = 5.0) -> bool:
        # the bottom bar shows only on the launcher; an open Recent tasks page would hide it
        return self.is_exist(self.TAB_AI_MAGIC, timeout=timeout) and not self.is_exist(self.RECENT_TITLE, timeout=1)

    def open_ai_magic(self) -> bool:
        self.close_banner_if_shown()
        if not self.click(self.TAB_AI_MAGIC, timeout=5):
            return False
        self.click(self.AI_MAGIC_TITLE, timeout=3)   # the page opens on its last tab; pick 'AI Magic'
        return self.is_exist(xpath_(f'//*[contains(@resource-id, "id/{self.TOOL_TITLE}")]'), timeout=5)

    def open_my_artwork(self) -> bool:
        return self.click(self.MY_ARTWORK_TITLE, timeout=5) and self.is_on_my_artwork()

    def is_on_my_artwork(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.CATEGORY, timeout=timeout)

    def open_mine(self) -> bool:
        return self.click(self.TAB_MINE, timeout=5) and self.is_exist(text_('My Artwork'), timeout=5)

    def open_home_tab(self) -> bool:
        return self.click(self.TAB_HOME, timeout=5) and self.is_exist(self.MENU, timeout=5)

    def open_menu(self) -> bool:
        return self.click(self.MENU, timeout=5)

    def _category(self, name: str):
        return xpath_(f'//*[contains(@resource-id, "id/tv_category") and @text="{name}"]')

    def find_category(self, name: str, max_swipes: int = 6) -> bool:
        """Scroll My Artwork until the feature row 'name' is on screen (rows exist only for features with tasks)."""
        for _ in range(max_swipes):
            if self.is_exist(self._category(name), timeout=1):
                return True
            area = self.find(self.CATEGORY)
            if not area:
                return False
            self.swipe_up(ratio=0.4, duration=600)
        return self.is_exist(self._category(name), timeout=1)

    def open_category(self, name: str) -> bool:
        """Tap the first tile of a feature row. In the page source (design run 2026-11-30) the name sits in
        my_artwork_category and its tiles in the next sibling (root_container › rv_result › layout_normal)."""
        if not self.find_category(name):
            return False
        tile = xpath_(f'//*[contains(@resource-id, "id/my_artwork_category")][*[@text="{name}"]]'
                      f'/following-sibling::*[1]//*[contains(@resource-id, "id/layout_normal")]')
        if not self.is_exist(tile, timeout=2):
            self.swipe_up(ratio=0.3, duration=600)   # the row's tiles are below the fold
        return self.click(tile, timeout=3)

    def open_ai_magic_tool(self, name: str, max_swipes: int = 6) -> bool:
        """On the AI Magic tab: scroll to the tool card 'name', tap it and pass its intro ('Try It Now') if shown."""
        card = xpath_(f'//*[contains(@resource-id, "id/{self.TOOL_TITLE}") and @text="{name}"]')
        for _ in range(max_swipes):
            if self.is_exist(card, timeout=1):
                break
            self.swipe_up(ratio=0.4, duration=600)
        if not self.click(card, timeout=2):
            return False
        self.tap_try_it_now_if_shown()
        return True

    def tap_try_it_now_if_shown(self):
        if self.is_exist(self.TRY_IT_NOW, timeout=4):
            self.click(self.TRY_IT_NOW)

    # ------------------------------------------------------------------ the tools
    def is_on_i2v_page(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.I2V_HISTORY, timeout=timeout) and not self.is_exist(self.RECENT_TITLE, timeout=1)

    def is_on_t2v_page(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.T2V_PROMPT, timeout=timeout)

    def is_on_t2i_page(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.T2I_PROMPT, timeout=timeout)

    def tap_template_tab(self) -> bool:
        return self.click(self.TAB_TEMPLATE, timeout=5)

    def is_template_tab_selected(self) -> bool:
        return self.is_selected(self.TAB_TEMPLATE, timeout=3)

    def tap_template_add(self) -> bool:
        return self.click(self.TEMPLATE_ADD, timeout=5)

    def is_on_photo_picker(self, timeout: float = 10.0) -> bool:
        # On a phone that never opened the tool, an advice sheet ('For the best results, follow this advice:' with
        # 'Continue') covers the picker first (SFT #799 screenshots; the run phone had passed it). Texts from that
        # screenshot, not a run record.
        if self.is_exist(contains_('follow this advice'), timeout=3):
            self.click(text_('Continue'), timeout=3)
        return self.is_exist(self.PHOTO, timeout=timeout)

    def select_photo(self, index: int = 2) -> bool:
        """Tap a photo in the tool's own picker. The run took the third tile (the first photo of the gallery, not
        AI-made); tiles carry no name, so the index is the only choice."""
        photos = self.finds(self.PHOTO, timeout=10)
        if len(photos) <= index:
            return False
        photos[index].click()
        return True

    def template_generate_label(self) -> str:
        return self.text_of(self.TEMPLATE_GENERATE, timeout=10)

    def tap_template_generate(self) -> bool:
        return self.click(self.TEMPLATE_GENERATE, timeout=5)

    def has_left_template_page(self, timeout: float = 30.0) -> bool:
        return self.wait_gone(self.TEMPLATE_GENERATE, timeout=timeout)

    def tap_home_button(self) -> bool:
        """The run left the template's next screen with btnHome (top right, TC-034, 17 s after Generate) or iv_home,
        whichever it showed. Waits for the Recent tasks page to settle first: on SFT #799 (17.0.0) neither id was
        found within 3 s although the icon was drawn."""
        if self.is_exist(self.I2V_HOME, timeout=10):
            return self.click(self.I2V_HOME)
        if self.is_exist(self.HOME_BUTTON, timeout=3):
            return self.click(self.HOME_BUTTON)
        return False

    def back_to_launcher_by_back(self, presses: int = 4) -> bool:
        """Back until the launcher shows, closing the banner the run met on the way ('Close', tv_close)."""
        for _ in range(presses):
            if self.is_on_launcher(timeout=2):
                return True
            self.press_back()
            self.click(id_('tv_close'), timeout=1)
        return self.is_on_launcher(timeout=5)

    def tap_import_tile(self) -> bool:
        return self.click(self.IMPORT_TILE, timeout=5)

    def _type(self, locator, text: str) -> bool:
        field = self.find(locator, timeout=10)
        if not field:
            return False
        field.click()
        field.clear()
        field.send_keys(text)
        try:
            self.driver.hide_keyboard()
        except Exception:
            pass   # no keyboard up
        return (self.text_of(locator) or '') == text

    def input_i2v_prompt(self, text: str) -> bool:
        return self._type(self.I2V_PROMPT, text)

    def input_t2v_prompt(self, text: str) -> bool:
        return self._type(self.T2V_PROMPT, text)

    def input_t2i_prompt(self, text: str) -> bool:
        return self._type(self.T2I_PROMPT, text)

    def open_model_list(self, tool: str) -> bool:
        row = self.I2V_MODEL if tool == 'i2v' else self.T2V_MODEL
        return self.click(row, timeout=5) and self.is_exist(self.MODEL_ROW_ITEM, timeout=5)

    def pick_model(self, name: str, max_swipes: int = 4) -> bool:
        """In the open model list: scroll to the row named 'name' and tap it (rows share tvModelName)."""
        row = xpath_(f'//*[contains(@resource-id, "id/tvModelName") and @text="{name}"]')
        for _ in range(max_swipes):
            if self.is_exist(row, timeout=1):
                break
            self.swipe_up(ratio=0.3, duration=600)   # short: the list holds 7 rows on screen of about 10
        if not self.click(row, timeout=2):
            return False
        return self.wait_gone(self.MODEL_ROW_ITEM, timeout=5)   # the list closes on a pick

    def model_row(self, tool: str) -> str:
        return self.text_of(self.I2V_MODEL if tool == 'i2v' else self.T2V_MODEL)

    def _generate(self, tool: str):
        return self.I2V_GENERATE if tool == 'i2v' else self.T2V_GENERATE

    def is_generate_enabled(self, tool: str) -> bool:
        return self.is_enable(self._generate(tool), timeout=3)

    def tap_generate(self, tool: str) -> bool:
        return self.click(self._generate(tool), timeout=5)

    def tap_history(self, tool: str) -> bool:
        return self.click(self.I2V_HISTORY if tool == 'i2v' else self.HISTORY, timeout=5)

    def tap_i2v_back(self) -> bool:
        return self.click(self.I2V_BACK, timeout=5)

    def tap_t2v_home(self) -> bool:
        return self.click(self.HOME_BUTTON, timeout=5)

    def is_t2i_generate_enabled(self) -> bool:
        return self.is_enable(self.T2I_GENERATE, timeout=3)

    def tap_t2i_generate(self) -> bool:
        return self.click(self.T2I_GENERATE, timeout=5)

    def wait_t2i_result(self, timeout: float = 120.0) -> bool:
        return self.is_exist(self.T2I_DONE, timeout=timeout)

    def tap_close(self) -> bool:
        return self.click(self.CLOSE, timeout=5)

    # ------------------------------------------------------------------ Recent tasks
    def is_on_recent(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.RECENT_TITLE, timeout=timeout) or self.is_exist(self.T2I_MANAGE, timeout=1)

    def recent_title(self, timeout: float = 10.0) -> str:
        title = self.text_of(self.RECENT_TITLE, timeout=timeout)
        if not title and self.is_exist(self.T2I_MANAGE, timeout=1) and self.is_exist(text_('Text to Image'), timeout=1):
            title = 'Text to Image'   # the Text to Image Recent tasks have their own layout
        return title

    def tap_recent_back(self) -> bool:
        return self.click(self.RECENT_BACK, timeout=5)

    def tap_recent_home(self) -> bool:
        """Reached through the banner, the Recent tasks show a home icon top left instead of '‹' (O-20)."""
        if self.is_exist(self.HOME_BUTTON, timeout=3):
            return self.click(self.HOME_BUTTON)
        return self.click(self.RECENT_BACK, timeout=2)

    def _card(self, el) -> dict:
        def text(loc):
            child = self._child(el, loc)
            return (child.text or '') if child else ''
        tag = self._child(el, self.CARD_MODEL)
        view = self._child(el, self.CARD_VIEW)
        overlaps = False
        if tag is not None and view is not None:
            t, v = tag.rect, view.rect
            overlaps = (t['x'] + t['width'] > v['x'] and v['x'] + v['width'] > t['x']
                        and t['y'] + t['height'] > v['y'] and v['y'] + v['height'] > t['y'])
        return {'name': text(self.CARD_NAME), 'date': text(self.CARD_DATE).split('·')[0].strip(),
                'model': (tag.text or None) if tag is not None else None, 'height': el.rect['height'],
                'overlaps_view': overlaps, 'has_view': view is not None,
                'processing': self._child(el, self.CARD_PROCESSING) is not None, 'el': el}

    def _visible_cards(self) -> list:
        """Cards fully inside the list (a card cut by the list's edge would read a wrong height)."""
        lst = self.find(self.TASK_LIST, timeout=5)
        if not lst:
            return []
        top, bottom = lst.rect['y'], lst.rect['y'] + lst.rect['height']
        cards = []
        for el in lst.find_elements(*self.TASK_AREA):
            r = el.rect
            if r['y'] >= top and r['y'] + r['height'] <= bottom:
                cards.append(self._card(el))
        return sorted(cards, key=lambda c: c['el'].rect['y'])

    def first_card(self):
        cards = self._visible_cards()
        return cards[0] if cards else None

    def read_cards(self, max_swipes: int = 15) -> list:
        """Every card of the list, top to bottom (scrolls down and back to the top)."""
        seen, out = set(), []
        lst = self.find(self.TASK_LIST, timeout=5)
        for swipe in range(max_swipes + 1):
            new = 0
            for c in self._visible_cards():
                key = (c['name'], c['date'], c['model'])
                if key not in seen:
                    seen.add(key)
                    out.append({k: v for k, v in c.items() if k != 'el'})
                    new += 1
            if not new and swipe:
                break
            if lst:
                self._swipe_in(lst, up=True)
        for _ in range(swipe + 1):
            if lst:
                self._swipe_in(lst, up=False)
        return out

    def wait_first_card_done(self, timeout: float = 600.0) -> bool:
        deadline = time.time() + timeout
        while time.time() < deadline:
            first = self.first_card()
            if first and first['has_view']:
                return True
            self.close_banner_if_shown()
            time.sleep(3)
        return False

    def tap_view(self, index: int = 0) -> bool:
        cards = self._visible_cards()
        if len(cards) <= index:
            return False
        view = self._child(cards[index]['el'], self.CARD_VIEW)
        if view is None:
            return False
        view.click()
        return True

    # ------------------------------------------------------------------ result page
    def is_on_result(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.RESULT_BACK, timeout=timeout)

    def result_description(self) -> str:
        return self.text_of(self.RESULT_DESCRIPTION, timeout=5)

    def tap_result_back(self) -> bool:
        return self.click(self.RESULT_BACK, timeout=5)

    # ------------------------------------------------------------------ completion banner
    def wait_banner(self, feature: str, timeout: float = 600.0) -> str:
        """The banner's text once one about 'feature' shows ('' when none came); another feature's banner is closed."""
        deadline = time.time() + timeout
        while time.time() < deadline:
            el = self.find(self.BANNER_TEXT, timeout=5)
            if el is not None:
                text = el.text or ''
                if f'Your {feature} task' in text:
                    return text
                self.click(self.BANNER_CLOSE)
        return ''

    def tap_banner_view(self) -> bool:
        return self.click(self.BANNER_VIEW, timeout=5)

    def close_banner_if_shown(self):
        if self.is_exist(self.BANNER_TEXT, timeout=1):
            self.click(self.BANNER_CLOSE)

    # ------------------------------------------------------------------ Text to Image Recent tasks
    def t2i_prompts(self) -> list:
        items = self.finds(self.T2I_PROMPT_TEXT, timeout=5)
        return [el.text for el in sorted(items, key=lambda e: e.rect['y'])]

    def has_model_tag(self) -> bool:
        return self.is_exist(self.CARD_MODEL, timeout=2)

    def tap_first_t2i_item(self) -> bool:
        items = self.finds(self.T2I_ITEM, timeout=5)
        if not items:
            return False
        min(items, key=lambda e: (e.rect['y'], e.rect['x'])).click()
        return True

    def is_on_t2i_preview(self, timeout: float = 10.0) -> bool:
        # the preview ('Import 1 Image') covers the list: the list's 'Manage' is gone, a close button shows
        return self.wait_gone(self.T2I_MANAGE, timeout=timeout) and self.is_exist(self.CLOSE, timeout=3)

    # ------------------------------------------------------------------ Home entries
    def tap_shortcut(self, name: str) -> bool:
        tile = xpath_(f'//*[contains(@resource-id, "id/{self.SHORTCUT}")][.//*[@text="{name}"]]')
        if not self.click(tile, timeout=5):
            return False
        self.tap_try_it_now_if_shown()
        return True

    def scroll_to_ai_powered(self, max_swipes: int = 8) -> bool:
        for _ in range(max_swipes):
            if self.is_exist(self.SMART_TOOLS, timeout=1):
                return True
            self.swipe_up(ratio=0.4, duration=600)
        return self.is_exist(self.SMART_TOOLS, timeout=1)

    def _swipe_smart_row(self):
        """Swipe the 'AI-Powered Creation' cards to the left, on the row of cards (ratios of the window width)."""
        cards = self.finds(xpath_(f'//*[contains(@resource-id, "id/{self.SMART_CARD}")]'), timeout=3)
        if not cards:
            return
        r = cards[0].rect
        y = r['y'] + r['height'] // 2
        width = self.driver.get_window_size()['width']
        self.gestures.swipe((int(width * 0.85), y), (int(width * 0.15), y), duration=600)

    def _smart_card(self, name: str):
        return xpath_(f'//*[contains(@resource-id, "id/{self.SMART_CARD}")][.//*[@text="{name}"]]')

    def tap_ai_powered_card(self, name: str, max_swipes: int = 6) -> bool:
        for _ in range(max_swipes):
            if self.is_exist(self._smart_card(name), timeout=1):
                break
            self._swipe_smart_row()
        if not self.click(self._smart_card(name), timeout=2):
            return False
        self.tap_try_it_now_if_shown()
        return True

    def ai_powered_card_names(self, max_swipes: int = 6) -> list:
        names = []
        for _ in range(max_swipes):
            for card in self.finds(xpath_(f'//*[contains(@resource-id, "id/{self.SMART_CARD}")]'), timeout=2):
                for el in card.find_elements(*xpath_('.//android.widget.TextView')):
                    if el.text and el.text not in names:
                        names.append(el.text)
            self._swipe_smart_row()
        return names

    # ------------------------------------------------------------------ editor
    def tap_editor_tool(self, name: str) -> bool:
        """A tool of the editor's 'AI Magic' sheet or of a clip's 'Tools' (labels may wrap: 'Text to / Video')."""
        if not self.click(text_wrapped_(name), timeout=5):
            return False
        self.tap_try_it_now_if_shown()
        return True
