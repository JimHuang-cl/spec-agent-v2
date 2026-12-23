import json
import os
import re
import shutil
import subprocess
import tempfile
import time

from src.pages.base_page import BasePage
from src.core.locator_type import *


class AigcWatermarkPage(BasePage):
    """
    Page object for the AIGC watermark: the Menu switch 'Remove AIGC Watermark', My Artwork and its result pages,
    the AI tools' input pages up to their generate buttons, the editor's AI tools, Export / Produce, and the saved
    files themselves (spec agent v2 table pdr/aigc-watermark android v9).

    Note:
        Every resource-id below was recorded by the spec agent v2 runs (actions.jsonl of 2026-12-01-r5-full,
        PowerDirector 16.9.0 (2611301), Samsung SM-A5560). Texts and content-descs used as locators are the ones
        those records show on elements without an id. Where a structure is assumed (the first tile after a
        My Artwork row title, overlay clips inside tracks_of_not_main) a comment says so.
        The saved files are read on the test computer: adb (MediaStore and pull), ffmpeg (frames, with the
        display rotation applied), Pillow (the corner label) and c2patool (Content Credentials).
        This file has not been run on a phone yet.
    """

    # ---- Launcher tabs ----
    TAB_HOME = id_('tv_home')
    TAB_AI_MAGIC = id_('tv_ai_magic')
    TAB_PROJECT = id_('layout_project')
    TAB_MINE = id_('layout_premium')          # the tab reads 'Mine' (Free) or 'Pro' (Pro)
    MY_ARTWORK_TITLE = id_('tv_my_artwork_title')
    MINE_MY_ARTWORK = text_('My Artwork')      # Mine tab entry, a TextView with no id
    TRY_IT_NOW = id_('tv_try_it_now')
    BANNER_CLOSE = id_('tv_close')             # completion banner 'Close'
    PROJECT_TITLE = id_('tv_title')            # project names on the Project tab, shortcuts on Home

    # ---- First launch after clearing app data ----
    GDPR_ACCEPT = id_('gdpr_accept_button')    # 'Get Started'
    CREDITS_OK = id_('ok_button')              # 'Create with AI'

    # ---- Menu ----
    MENU = id_('iv_menu')
    MENU_BACK = id_('iv_back')
    SWITCH = id_('remove_aigc_watermark_switch')
    SWITCH_TITLE = id_('remove_aigc_watermark_title')
    MENU_MY_ARTWORK = id_('btn_my_artwork')
    SIGN_IN = text_('Sign in to CyberLink')    # a TextView with no id
    SIGNED_IN_CONTINUE = id_('got_it_button')  # 'Continue' on "You're signed in"

    # ---- My Artwork ----
    CATEGORY = id_('tv_category')              # a row title: 'Text to Image', 'Image to Video', ...
    TASK_ACTION = id_('btn_action')            # 'View' on a completed task, 'Retry' / 'View Details' otherwise
    CARD = id_('card_view')
    IV_IMAGE = id_('iv_image')

    # ---- Result pages and image viewer ----
    SAVE = id_('save_button')
    SAVED = id_('btn_save_to_camera_roll')     # 'Saved to Gallery'
    QUICK_SAVE = id_('tv_action_save')         # Cinematic Reel Creator: Quick actions 'Save' (no toast)
    IV_DOWNLOAD = id_('iv_download')           # Text to Image result and viewer
    DOWNLOAD = id_('download_button')          # AI Art viewer
    VIEWER_HOME = id_('iv_home')
    TO_I2V = id_('toI2v_button')               # image-to-video button on an AI Art image

    # ---- Text to Image ----
    T2I_PROMPT = id_('et_prompt')
    T2I_SETTINGS = id_('section_setting')
    RATIO_9_16 = text_('9:16')                 # chip with no id
    T2I_APPLY = aid_('Apply')                  # the settings panel's check mark (content-desc 'Apply')
    T2I_GENERATE = id_('tv_generate')          # 'Generate image ~ 3'
    T2I_CLOSE = id_('iv_close')                # Text to Image opened from a clip's Tools
    BTN_GENERATE = id_('btn_generate')         # the generate button of AI Art, Talking Avatar, Cinematic Reel,
                                               # AI Music Generator and Text to Image from the editor (no text)

    # ---- AI Music Generator ----
    GENRE = id_('tv_name')                     # genre / mood / theme chips; also AI Anime and AI Art styles
    MUSIC_GENERATE = id_('btn_generate')

    # ---- Video Edit by Chat ----
    MODEL_ARROW = id_('iv_model_arrow')
    MODEL_NAME = id_('tv_model_name')
    ADD_VIDEO = id_('iv_add_video')
    TRIM_NEXT = id_('tv_ok')                   # 'Next' on the trim page
    VEC_INPUT = id_('etv_input')               # also Text to Video's prompt and Talking Avatar's script
    VEC_GENERATE = id_('tv_generate')          # 'Generate Video ~ 12'

    # ---- Image to Video ----
    IMPORT_TILE = id_('importTile')
    I2V_PROMPT = id_('etPrompt')
    I2V_CLEAR = id_('btnClear')
    I2V_GENERATE = id_('tvGenerateLabel')
    I2V_BACK = id_('ivBack')
    MODEL_ROW_NAME = id_('tvModelName')        # model names in Image to Video's and Text to Video's pickers

    # ---- Text to Video ----
    T2V_INPUT = id_('etv_input')
    T2V_GENERATE = id_('tv_generate_label')

    # ---- Cinematic Reel Creator ----
    CINE_IMPORT = id_('btn_import')
    CINE_GENERATE = id_('btn_generate')
    CINE_TIPS_GOT_IT = id_('btn_cine_story_photo_tips_got_it')

    # ---- AI Anime Video ----
    ANIME_TRY = id_('btn_try_it_now')
    ANIME_PURCHASE = id_('btn_purchase')       # 'Generate for ~40': opens the trim page, nothing is charged yet

    # ---- Talking Avatar ----
    AVATAR_CONTINUE = id_('btn_continue')
    AVATAR_NEXT = id_('btn_next')              # 'Next' on the keyboard bar

    # ---- AI Art ----
    AIART_IMPORT = id_('tv_add')               # 'Import a photo'

    # ---- Common dialogs ----
    CONTINUE = id_('tv_continue')
    LEAVE = id_('action2Button')               # 'Leave' in 'Leave this page?'
    LEAVE_ALT = id_('btn_leave')
    OK_BUTTON = id_('action1Button')           # 'OK' after picking an overlay video

    # ---- Editor ----
    EDITOR_HOME = id_('btn_home')
    UNDO = id_('btn_undo')
    PLAY = id_('btn_play')                     # holds the '[AID]TimeLine_Play' image
    PLAYER_HINT_CLOSE = id_('btn_close')       # the full-screen hint shown on the first Play
    PLAYER_HINT_TEXT = id_('help_view_text')
    TRACKS = id_('container_of_tracks')
    SESSION_BACK = id_('btn_session_back')     # leaves a clip's toolbar
    IMPORT_PINNED = id_('layout_import_vp_pinned')
    ADD_MUSIC = id_('btn_add_music')
    AI_MUSIC_TAB = id_('tab_ai_music_text')
    MY_AUDIO = id_('tv_audio')                 # 'My Audio Sources'
    HISTORY = id_('iv_history')                # 'My AI Music'
    LIB_ADD = id_('library_unit_add')
    LIB_CAPTION = id_('library_unit_caption')
    RANGE_OK = id_('ok_btn')                   # 'Select Range' confirm
    EXPORT = id_('btn_save_menu')
    DIALOG_OK = id_('ok_text')                 # 'Export' in the 'AIGC Watermark' dialog
    DIALOG_CANCEL = id_('cancel_text')
    PRODUCE = id_('btn_produce')
    PRODUCE_DONE = id_('btn_cancel')           # 'Done' on the share sheet after Produce
    APPLY = id_('apply_btn')
    APPLYING = id_('tv_applying')              # 'Applied'
    PANEL_OK = id_('btn_ok')                   # the panel's check mark (voice, style, text)
    VOICE_NAME = id_('iv_voice_name')
    AVC_BUTTON = id_('btn_ai_voice_changer')   # Audio Tools of an audio clip
    STYLE_TAB = id_('library_category_tab_text')
    STYLE_ITEM = id_('itemName')
    TTS_TEXT = id_('editText')
    TTS_NAME = id_('tts_name')
    TTS_CONFIRM = id_('tv_confirm')            # 'Generate voice for ~ 2'
    ANY_TEXT_VIEW = xpath_('//android.widget.TextView')   # 'Professional' in AI Voice Changer has no id

    _local = {}                                # device path -> pulled copy, shared by every step of a run

    # ------------------------------------------------------------------ small helpers
    def text_of(self, locator, timeout: float = 3.0) -> str:
        el = self.find(locator, timeout=timeout)
        return (el.text or '') if el else ''

    def button_text_around(self, locator) -> str:
        """The texts inside a button that has none of its own (btn_generate is a LinearLayout)."""
        el = self.find(locator, timeout=3)
        if el is None:
            return ''
        return ' '.join(t.text for t in el.find_elements('xpath', './/android.widget.TextView') if t.text)

    @staticmethod
    def price_in(text: str):
        numbers = re.findall(r'\d+', (text or '').replace(',', ''))
        return int(numbers[-1]) if numbers else None

    def click_text(self, locator, text: str, timeout: float = 5.0) -> bool:
        """Click the element of `locator` whose text is `text` (several share the id)."""
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                for el in self.finds(locator, timeout=1) or []:
                    if ' '.join((el.text or '').split()) == text:
                        el.click()
                        return True
            except Exception:      # the list redrew under us; look again
                pass
            time.sleep(0.5)
        return False

    def click_nth(self, locator, index: int) -> bool:
        items = self.finds(locator, timeout=5) or []
        if len(items) <= index:
            return False
        items[index].click()
        return True

    def wait_text(self, locator, text: str, timeout: float = 60.0) -> bool:
        deadline = time.time() + timeout
        while time.time() < deadline:
            if self.text_of(locator, timeout=1) == text:
                return True
            time.sleep(1)
        return False

    def input_text(self, locator, text: str) -> bool:
        el = self.find(locator, timeout=10)
        if el is None:
            return False
        el.click()
        el.clear()
        el.send_keys(text)
        self.hide_keyboard()
        return True

    def hide_keyboard(self) -> None:
        try:
            self.driver.hide_keyboard()
        except Exception:
            pass

    def is_chosen(self, locator) -> bool:
        el = self.find(locator, timeout=3)
        return bool(el) and 'true' in (el.get_attribute('selected'), el.get_attribute('checked'))

    def _scroll_until(self, locator, swipes: int = 8) -> bool:
        for _ in range(swipes):
            if self.is_exist(locator, timeout=1):
                return True
            self.swipe_up(ratio=0.4, duration=600)   # short swipe: the default fling skips rows
        return self.is_exist(locator, timeout=1)

    @staticmethod
    def _text_xpath(ids, text: str):
        cond = ' or '.join(f'contains(@resource-id, "id/{i}")' for i in ids)
        return xpath_(f'//*[({cond}) and normalize-space(@text)="{text}"]')

    def close_banner_if_shown(self) -> None:
        if self.is_exist(self.BANNER_CLOSE, timeout=1):
            self.click(self.BANNER_CLOSE)

    def continue_if_asked(self) -> None:
        if self.is_exist(self.CONTINUE, timeout=2):
            self.click(self.CONTINUE)

    def got_it_if_asked(self) -> None:
        if self.is_exist(self.CINE_TIPS_GOT_IT, timeout=2):
            self.click(self.CINE_TIPS_GOT_IT)

    def confirm_if_asked(self) -> None:
        if self.is_exist(self.OK_BUTTON, timeout=2):
            self.click(self.OK_BUTTON)

    def confirm_range_if_asked(self) -> None:
        if self.is_exist(self.RANGE_OK, timeout=3):
            self.click(self.RANGE_OK)

    def leave_if_asked(self) -> None:
        for loc in (self.LEAVE, self.LEAVE_ALT):
            if self.is_exist(loc, timeout=1):
                self.click(loc)
                return

    # ------------------------------------------------------------------ launcher, first launch
    def pass_first_launch(self) -> None:
        if self.is_exist(self.GDPR_ACCEPT, timeout=15):
            self.click(self.GDPR_ACCEPT)
        if self.is_exist(self.CREDITS_OK, timeout=10):
            self.click(self.CREDITS_OK)

    def tap_home_tab(self) -> bool:
        self.close_banner_if_shown()
        return self.click(self.TAB_HOME, timeout=5) and self.is_exist(self.MENU, timeout=5)

    def tap_ai_magic_tab(self) -> bool:
        self.close_banner_if_shown()
        return self.click(self.TAB_AI_MAGIC, timeout=5)

    def tap_my_artwork_title(self) -> bool:
        return self.click(self.MY_ARTWORK_TITLE, timeout=5) and self.is_exist(self.CATEGORY, timeout=10)

    def tap_project_tab(self) -> bool:
        self.close_banner_if_shown()
        return self.click(self.TAB_PROJECT, timeout=5)

    def tap_mine_tab(self) -> bool:
        self.close_banner_if_shown()
        return self.click(self.TAB_MINE, timeout=5)

    def back_to_launcher(self, presses: int = 3) -> bool:
        for _ in range(presses + 1):
            self.close_banner_if_shown()
            if self.is_exist(self.TAB_HOME, timeout=2):
                return True
            self.press_back()
        return self.is_exist(self.TAB_HOME, timeout=2)

    def open_ai_magic_tool(self, name: str) -> bool:
        """On the AI Magic tab: scroll to the tool's card (its title is tv_title or tv_name) and open it."""
        card = self._text_xpath(('tv_title', 'tv_name'), name)
        return self._scroll_until(card) and self.click(card)

    def open_launcher_shortcut(self, name: str) -> bool:
        shortcut = self._text_xpath(('tv_title',), name)
        return self._scroll_until(shortcut, swipes=3) and self.click(shortcut)

    def tap_try_it_now_if_shown(self) -> None:
        if self.is_exist(self.TRY_IT_NOW, timeout=4):
            self.click(self.TRY_IT_NOW)

    def open_project(self, name: str) -> bool:
        project = self._text_xpath(('tv_title',), name)
        return self._scroll_until(project) and self.click(project)

    # ------------------------------------------------------------------ Menu and the switch
    def open_menu(self) -> bool:
        self.close_banner_if_shown()
        if not self.is_exist(self.MENU, timeout=2):
            self.click(self.TAB_HOME, timeout=3)
        return self.click(self.MENU, timeout=5) and self.is_on_menu(timeout=10)

    def is_on_menu(self, timeout: float = 3.0) -> bool:
        return self.is_exist(self.MENU_MY_ARTWORK, timeout=timeout) or self.is_exist(self.SWITCH_TITLE, timeout=1)

    def show_switch(self) -> bool:
        return self._scroll_until(self.SWITCH, swipes=6)

    def switch_is_on(self):
        """True / False as the switch reads, None when it is not on screen."""
        el = self.find(self.SWITCH, timeout=3)
        return None if el is None else el.get_attribute('checked') == 'true'

    def tap_switch(self) -> bool:
        ok = self.click(self.SWITCH, timeout=3)
        time.sleep(0.5)
        return ok

    def set_switch(self, on: bool) -> bool:
        if self.switch_is_on() is not on:
            self.tap_switch()
        return self.switch_is_on() is on

    def menu_back(self) -> bool:
        return self.click(self.MENU_BACK, timeout=3) and self.is_exist(self.MENU, timeout=10)

    # ------------------------------------------------------------------ media picker → timeline
    def dismiss_hd_conversion(self) -> bool:
        """The album's first video on the AT phones is 4K, so after 'Next' the app asks 'Converting for Better
        Performance' before the timeline (SFT #799 screenshots; the run's 1080p clips never showed it). Taps 'OK'
        when it is up; texts read from the AT phone's screenshot, no run recorded this dialog."""
        if self.is_exist(text_('Converting for Better Performance'), timeout=5):
            return self.click(text_('OK'), timeout=3)
        return False

    # ------------------------------------------------------------------ My Artwork
    def show_category(self, name: str) -> bool:
        return self._scroll_until(self._text_xpath(('tv_category',), name))

    def category_names(self, swipes: int = 6):
        names = []
        for _ in range(swipes):
            for el in self.finds(self.CATEGORY, timeout=2) or []:
                if el.text and el.text not in names:
                    names.append(el.text)
            self.swipe_up(ratio=0.4, duration=600)
        return names

    def open_first_tile(self, category: str) -> bool:
        """The first tile under the row's title (newest first). The run tapped layout_normal, card_view or
        selection_view tiles under the title (by position: the run records no link between title and tile), so the
        tile is found by geometry: the top-left one below the title. No XPath axis: UiAutomator2's XPath engine
        crashes on following:: (ClassCastException in FollowingAxis, SFT #799, 2026-12-04)."""
        title = self.find(self._text_xpath(('tv_category',), category), timeout=5)
        if not title:
            return False
        bottom = title.rect['y'] + title.rect['height']
        tiles = []
        for locator in (id_('layout_normal'), id_('card_view'), id_('selection_view')):
            tiles += [el for el in self.finds(locator, timeout=2) or [] if el.rect['y'] >= bottom]
        if not tiles:
            return False
        first = min(tiles, key=lambda el: (el.rect['y'], el.rect['x']))
        first.click()
        return True

    def is_on_task_list(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.TASK_ACTION, timeout=timeout)

    def view_task(self, index: int = 0) -> bool:
        """'View' on the index-th completed task, newest first."""
        for _ in range(3):
            try:
                views = [el for el in self.finds(self.TASK_ACTION, timeout=5) or [] if el.text == 'View']
                if len(views) > index:
                    views[index].click()
                    return True
            except Exception:
                pass
            time.sleep(1)
        return False

    def is_on_result(self, timeout: float = 15.0) -> bool:
        return self.is_exist(self.SAVE, timeout=timeout) or self.is_exist(self.QUICK_SAVE, timeout=1)

    def tap_save(self) -> bool:
        return self.click(self.SAVE, timeout=5)

    def tap_quick_save(self) -> bool:
        return self.click(self.QUICK_SAVE, timeout=5)

    def wait_saved_toast(self, timeout: float = 60.0) -> bool:
        return self.is_exist(self.SAVED, timeout=timeout)

    def open_newest_image(self) -> bool:
        if self.is_exist(self.IV_IMAGE, timeout=3):
            self.click_nth(self.IV_IMAGE, 0)
        elif self.is_exist(self.CARD, timeout=3):
            self.click_nth(self.CARD, 0)
        return any(self.is_exist(loc, timeout=10 if i == 0 else 1) for i, loc in enumerate((self.IV_DOWNLOAD, self.DOWNLOAD)))

    def tap_download(self) -> bool:
        return self.click(self.IV_DOWNLOAD, timeout=2) or self.click(self.DOWNLOAD, timeout=2)

    def viewer_home(self) -> bool:
        self.click(self.VIEWER_HOME, timeout=3)
        return self.back_to_launcher()

    # ------------------------------------------------------------------ AI tool pages
    def select_genre(self, name: str) -> bool:
        return self.click_text(self.GENRE, name)

    def pick_i2v_model(self, name: str) -> bool:
        """Open the picker from the current model's name, then pick `name` (the picker scrolls)."""
        if not self.click_nth(self.MODEL_ROW_NAME, 0):
            return False
        option = self._text_xpath(('tvModelName',), name)
        return self._scroll_until(option, swipes=4) and self.click(option)

    def wait_style_applied(self, timeout: float = 90.0) -> bool:
        """A style is done when the panel's check mark can be pressed again (the run waited 10-20 s)."""
        return bool(self.wait_clickable(self.PANEL_OK, timeout=timeout))

    def leave_tool(self, back=None, presses: int = 3) -> bool:
        """Leave an AI tool page for the editor: its own back button when given, else system Back."""
        if back is not None and self.is_exist(back, timeout=2):
            self.click(back)
        for _ in range(presses + 1):
            self.leave_if_asked()
            self.close_banner_if_shown()
            if self.is_exist(self.EDITOR_HOME, timeout=2):
                return True
            self.press_back()
        return self.is_exist(self.EDITOR_HOME, timeout=2)

    # ------------------------------------------------------------------ editor
    def tap_tool(self, name: str, swipes: int = 3) -> bool:
        """A toolbar or panel entry by its label ('AI Magic', 'Effects', 'Text to Speech' ...). The run pressed
        label / tool_entry_label texts, or the clickable around an icon whose first text is the name."""
        label = self._text_xpath(('label', 'tool_entry_label'), name)
        around = xpath_(f'//*[@clickable="true"][.//*[normalize-space(@text)="{name}"]]')
        for i in range(swipes + 1):
            for loc in (label, around):
                if self.is_exist(loc, timeout=1):
                    return self.click(loc)
            size = self.driver.get_window_size()   # the toolbar scrolls sideways: swipe along its row
            y = int(size['height'] * 0.93)
            self.gestures.swipe((int(size['width'] * 0.85), y), (int(size['width'] * 0.15), y), duration=500)
        return False

    def deselect_all(self) -> None:
        """Leave a clip's toolbar so the global toolbar shows."""
        for _ in range(2):
            if not self.is_exist(self.SESSION_BACK, timeout=1):
                return
            self.click(self.SESSION_BACK)

    def select_clip(self, which: str) -> bool:
        """'main video', 'main photo', 'overlay video' or 'overlay photo'. Clips carry the content-desc
        '[AID]TimeLineVideo_<file>' / '[AID]TimeLinePhoto_<file>' (recorded). Overlay clips are assumed to sit
        inside tracks_of_not_main, main-track clips outside it: confirm on a phone."""
        self.deselect_all()
        kind = 'TimeLineVideo_' if which.endswith('video') else 'TimeLinePhoto_'
        clip = (f'//*[contains(@resource-id, "id/item_view_thumbnail_view") and starts-with(@content-desc, "[AID]{kind}")]')
        overlay = 'ancestor::*[contains(@resource-id, "id/tracks_of_not_main")]'
        loc = xpath_(f'{clip}[{overlay}]' if which.startswith('overlay') else f'{clip}[not({overlay})]')
        return self.click(loc, timeout=5) and self.is_exist(xpath_('//*[contains(@resource-id, "id/tool_entry_label")]'), timeout=5)

    def editor_home(self) -> bool:
        self.click(self.EDITOR_HOME, timeout=5)
        return self.back_to_launcher(presses=1)

    def is_export_dialog(self, timeout: float = 5.0) -> bool:
        return self.text_of(self.DIALOG_OK, timeout=timeout) == 'Export' and self.is_exist(self.DIALOG_CANCEL, timeout=1)

    def play_from_start_and_capture(self, at=(0.5, 1.2, 2.6)):
        """Back to 0:00, Play, and screenshots of the whole screen at the given seconds after the tap
        (the full-screen hint of the first Play is closed and Play pressed again)."""
        tracks = self.find(self.TRACKS, timeout=5)
        if tracks is not None:
            r = tracks.rect
            y = r['y'] + int(r['height'] * 0.3)
            for _ in range(3):   # drag the timeline to its start (the run used two drags)
                self.gestures.swipe((r['x'] + int(r['width'] * 0.15), y), (r['x'] + int(r['width'] * 0.95), y), duration=400)
        if not self.click(self.PLAY, timeout=3):
            return []
        if self.is_exist(self.PLAYER_HINT_TEXT, timeout=2):
            self.click(self.PLAYER_HINT_CLOSE)
            if not self.click(self.PLAY, timeout=3):
                return []
        start, shots = time.time(), []
        for t in at:
            time.sleep(max(0.0, start + t - time.time()))
            shots.append(self.driver.get_screenshot_as_png())
        return shots

    # ------------------------------------------------------------------ saved files (read from the phone, not the UI)
    def _adb(self, *args, timeout: int = 60) -> str:
        cmd = ['adb']
        caps = getattr(self.driver, 'capabilities', None) or {}
        udid = caps.get('udid') or caps.get('deviceUDID')
        if udid:
            cmd += ['-s', str(udid)]
        return subprocess.run(cmd + list(args), capture_output=True, text=True, timeout=timeout).stdout

    def newest_saved(self, kind: str):
        """The newest image or video MediaStore lists: {'path', 'width', 'height', 'duration_ms'}; None if none."""
        uri = 'content://media/external/images/media' if kind == 'image' else 'content://media/external/video/media'
        projection = '_data:width:height' if kind == 'image' else '_data:width:height:duration'
        out = self._adb('shell', 'content', 'query', '--uri', uri, '--projection', projection, '--sort', '_id\\ DESC')
        for line in out.splitlines():
            m = re.search(r'_data=(.+?), width=(\d+|NULL), height=(\d+|NULL)(?:, duration=(\d+|NULL))?', line)
            if m:
                num = lambda v: int(v) if v and v.isdigit() else 0
                return {'path': m.group(1), 'width': num(m.group(2)), 'height': num(m.group(3)), 'duration_ms': num(m.group(4))}
        return None

    def wait_new_saved(self, kind: str, before, timeout: float = 60.0):
        deadline = time.time() + timeout
        while time.time() < deadline:
            newest = self.newest_saved(kind)
            if newest and (not before or newest['path'] != before['path']):
                if kind == 'video' and newest['width'] and newest['height']:
                    # MediaStore gives the stored size; the frames read below are upright, so take theirs
                    shape = self._video_shape(newest['path'])
                    if shape:
                        newest['width'], newest['height'] = shape
                return newest
            time.sleep(1)
        return None

    def _pull(self, device_path: str) -> str:
        if device_path not in self._local:
            folder = tempfile.mkdtemp(prefix='aigc-')
            local = os.path.join(folder, os.path.basename(device_path))
            self._adb('pull', device_path, local, timeout=300)
            self._local[device_path] = local
        return self._local[device_path]

    def _frame(self, saved, t: float):
        """The video's frame at t seconds, upright (ffmpeg applies the display rotation), as a Pillow image."""
        from PIL import Image
        if not shutil.which('ffmpeg'):
            raise RuntimeError('ffmpeg is not installed on the test computer')
        local = self._pull(saved['path'])
        png = f'{local}.{t:.2f}.png'
        if not os.path.exists(png):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', local, '-frames:v', '1', png],
                           capture_output=True, timeout=120)
        return Image.open(png).convert('RGB')

    def _video_shape(self, device_path: str):
        try:
            img = self._frame({'path': device_path}, 0.0)
            return img.size
        except Exception:
            return None

    def middle_and_last(self, saved):
        seconds = (saved.get('duration_ms') or 0) / 1000.0
        return (seconds / 2, max(seconds - 0.1, 0.0)) if seconds else (2.5, 3.9)

    @staticmethod
    def _label_box(img):
        """The corner AI label of a picture, from run R5's files: a dark rounded square whose outer box (margin
        included) is 12% of the short side, the margin about 17% of that box, white glyphs inside it and no white
        in the margin. Returns {'found', 'outer', 'short', 'square'}; thresholds are read from R5's crops."""
        w, h = img.size
        short = min(w, h)
        expect = 0.12 * short
        margin = max(1, round(expect * 22 / 130))
        inner = max(4, round(expect) - 2 * margin)
        gray = img.convert('L')
        px = gray.load()

        def share(x0, y0, x1, y1, test):
            n = hits = 0
            for y in range(max(0, y0), min(h, y1)):
                for x in range(max(0, x0), min(w, x1)):
                    n += 1
                    hits += test(px[x, y])
            return hits / n if n else 0.0

        box = (margin, margin, margin + inner, margin + inner)
        bright_in = share(*box, lambda v: v > 200)
        dark_in = share(*box, lambda v: v < 70)
        ring_bright = max(share(0, 0, margin + inner, max(1, margin // 2), lambda v: v > 200),
                          share(0, 0, max(1, margin // 2), margin + inner, lambda v: v > 200))
        found = 0.02 <= bright_in <= 0.45 and dark_in + bright_in >= 0.75 and ring_bright < 0.02
        # extent: columns / rows where the square's dark pixels are the majority
        span = int(expect * 1.6)

        def edges(axis):
            run = []
            for i in range(span):
                if axis == 'x':
                    frac = share(i, margin, i + 1, margin + inner, lambda v: v < 70 or v > 200)
                else:
                    frac = share(margin, i, margin + inner, i + 1, lambda v: v < 70 or v > 200)
                run.append(frac > 0.6)
            first = next((i for i, on in enumerate(run) if on), None)
            if first is None:
                return None, None
            last = first
            while last + 1 < len(run) and run[last + 1]:
                last += 1
            return first, last

        left, right = edges('x')
        top, bottom = edges('y')
        outer = (right + 1 + left) if left is not None else 0
        square = ((right - left + 1) if left is not None else 0, (bottom - top + 1) if top is not None else 0)
        return {'found': found, 'outer': outer, 'short': short, 'square': square}

    def video_label(self, saved, t: float):
        info = self._label_box(self._frame(saved, t))
        return info['found'], info['outer'], info['short']

    def _image(self, saved):
        from PIL import Image, ImageOps
        return ImageOps.exif_transpose(Image.open(self._pull(saved['path']))).convert('RGB')

    def image_label(self, saved):
        info = self._label_box(self._image(saved))
        return info['found'], info['outer'], info['short']

    def label_looks_like_ai_badge(self, saved) -> bool:
        """A square (width and height within 15%) dark box with white glyphs in the corner."""
        info = self._label_box(self._image(saved))
        sw, sh = info['square']
        return info['found'] and sw > 0 and sh > 0 and abs(sw - sh) <= 0.15 * max(sw, sh)

    def changed_outside_label(self, off, on, t: float) -> float:
        """Share of pixels outside the corner label that differ between two saves of one result at t seconds."""
        a, b = self._frame(off, t), self._frame(on, t)
        if b.size != a.size:
            b = b.resize(a.size)
        ga, gb = a.convert('L').load(), b.convert('L').load()
        w, h = a.size
        corner = int(0.16 * min(w, h))
        n = diff = 0
        for y in range(0, h, 2):
            for x in range(0, w, 2):
                if x < corner and y < corner:
                    continue
                n += 1
                diff += abs(ga[x, y] - gb[x, y]) > 40
        return diff / n if n else 1.0

    def content_credentials(self, saved):
        """c2patool's report of the saved file: {'manifests', 'valid', 'status', 'signer', 'ingredients',
        'source_type'}; None when c2patool is missing or the file has no manifest store."""
        if not shutil.which('c2patool'):
            return None
        out = subprocess.run(['c2patool', self._pull(saved['path'])], capture_output=True, text=True, timeout=120).stdout
        try:
            report = json.loads(out)
        except ValueError:
            return None
        manifests = report.get('manifests') or {}
        active = manifests.get(report.get('active_manifest')) or {}
        status = report.get('validation_state') or ''
        problems = [s.get('code') for s in report.get('validation_status') or [] if s.get('code') != 'signingCredential.untrusted']
        sig = active.get('signature_info') or {}
        kinds = []
        for a in active.get('assertions') or []:
            if str(a.get('label', '')).startswith('c2pa.actions'):
                kinds += [x.get('digitalSourceType', '') for x in (a.get('data') or {}).get('actions') or []]
        return {'manifests': len(manifests), 'valid': (status in ('Valid', 'Trusted') or not status) and not problems,
                'status': status or ', '.join(problems) or 'none', 'signer': sig.get('issuer') or sig.get('common_name') or '',
                'ingredients': active.get('ingredients') or [], 'source_type': next((k for k in kinds if k), '')}
