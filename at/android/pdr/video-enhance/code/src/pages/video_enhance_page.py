import re
import shutil
import subprocess
import tempfile
import time

from src.pages.base_page import BasePage
from src.core.locator_type import *


class VideoEnhancePage(BasePage):
    """
    Page object for AI Video Enhance: Demo page, panel, processing and leave dialogs, Recent task,
    Result, completion banner and the Credit page (spec agent v2 table pdr/video-enhance android v16).

    Note:
        Every resource-id below was read from the page sources the spec agent v2 runs saved
        (2026-11-18-r2-full to 2026-12-01-r5-full, PowerDirector 16.9.0 (2611251, 2611301), Samsung SM-A5360).
        Not recorded, and marked TODO where used: the rows of Credit Details, and where the trim
        handles sit inside trim_track (one custom view; the run dragged them by coordinates).
        This file has not been run on a phone yet.
    """

    # ---- Demo page ----
    DEMO_PREVIEW = id_('vp_preview')
    DONT_SHOW_AGAIN = id_('dont_show_again_checkbox')
    TRY_IT_NOW = id_('tv_try_it_now')
    DEMO_DESCRIPTION = id_('tv_sub_title')     # 'Make blurry, noisy or dark videos look sharp and clear.'

    # ---- Add Media opened by the feature ----
    PICKER_VIDEO_TAB = id_('video_switch')
    PICKER_BACK = id_('top_toolbar_back')      # '‹' on Add Media

    # ---- AI Magic tab ----
    AI_MAGIC_LIST = id_('ai_magic_recycler_view')
    # the card under 'AI Enhance' on the AI Magic tab. Run R5 tapped it only by position (card_view, TC-002 / TC-352);
    # the tab's card titles are tv_title ('AI Video Upscaler' beside it), the launcher tile is tv_name (TC-114) and a
    # menu entry label (TC-003). The old tv_name-only locator found nothing on the AT phone (SFT #795 / #799).
    AI_MAGIC_CARD = xpath_('//*[(contains(@resource-id, "id/tv_title") or contains(@resource-id, "id/label")'
                           ' or contains(@resource-id, "id/tv_name")) and @text="AI Video Enhance"]')

    # ---- Panel ----
    BTN_BACK = id_('iv_back')                  # also the Demo page's and the Result's back button
    TITLE = id_('tv_title')
    CREDIT_PILL = id_('layout_credit')
    TV_CREDIT = id_('tv_credit')
    BTN_HISTORY = id_('iv_history')            # Recent task icon
    SOURCE_INFO = id_('tv_source_info')        # '60fps · 1080p' at the Preview's lower right
    PREVIEW_TIME = id_('tv_preview_time')      # '00:00/12:30'
    BTN_PLAY = id_('iv_play')                  # panel Preview and Result share this id
    BTN_FULL_SCREEN = id_('iv_full_screen')
    SELECTED_LENGTH = id_('tv_selected_length')
    TRIM_TRACK = id_('trim_track')             # one custom view: strip, both handles and the playhead
    PANEL_SCROLL = id_('panel_scroll')
    CHIPS = {
        'Standard': id_('chip_mode_standard'), 'Professional': id_('chip_mode_professional'),
        'Natural': id_('chip_style_natural'), 'Sharp': id_('chip_style_sharp'),
        '30fps': id_('chip_fps_30'), '60fps': id_('chip_fps_60'), '120fps': id_('chip_fps_120'),
        '720p': id_('chip_resolution_720p'), '1080p': id_('chip_resolution_1080p'), '4K': id_('chip_resolution_4k'),
    }
    CTA = id_('btn_cta')
    CTA_ENHANCE = id_('layout_enhance')        # the CTA's content for an account that may enhance
    CTA_COST = id_('tv_enhance_cost')          # the price in the CTA
    CTA_UNLOCK = id_('tv_unlock')              # 'Unlock Pro to Enhance' for a Free account
    CHARGE_LINE = id_('tv_charge_per_second')
    TOAST = id_('tv_toast')                    # the panel's own toast (Professional length limit)
    SYSTEM_TOAST = xpath_('//android.widget.Toast')

    # ---- Processing dialog ----
    PROGRESS_TEXT = id_('progress_text_view')  # '25%'
    LOADING_TEXT = id_('loading_text')         # 'Video uploading...'
    LOADING_SUBTEXT = id_('loading_subtext')   # 'Please keep the app open'
    BTN_CANCEL = id_('cancel_button')

    # ---- 'Sure You Want to Leave?' dialog ----
    DIALOG_TITLE = id_('titleTextView')
    DIALOG_TEXT = id_('descriptionTextView')
    BTN_LEAVE = id_('action1Button')
    BTN_KEEP = id_('action2Button')

    # ---- Recent task ----
    RECENT_BACK = id_('btnBack')
    RECENT_TITLE = id_('recent_task_title')
    TASK_LIST = id_('task_recycler_view')
    TASK_ACTION = id_('btn_action')            # 'View' on a completed card, 'Retry' on a failed one

    # ---- Result ----
    SEG_ORIGINAL = id_('tv_segment_original')
    SEG_RESULT = id_('tv_segment_result')
    RESULT_SEEK = id_('seek_bar')
    RESULT_TIME = id_('tv_time')               # '00:00/00:03'
    TOOL_SAVE = id_('tool_save')
    TOOL_ADD = id_('tool_add_to_timeline')
    TOOL_MORE = id_('tool_enhance_more')

    # ---- Completion banner on the launcher ----
    BANNER_VIEW = id_('tv_view')
    BANNER_CLOSE = id_('tv_close')
    BANNER_TEXT = xpath_('//*[starts-with(@text, "Good news!")]')

    # ---- Credit page / purchase page ----
    CREDIT_TITLE = id_('credit_info_title')
    BTN_DETAIL = id_('btn_detail')
    IAP_TITLE = id_('dialog_title')
    IAP_CONTINUE = id_('continueBtn')

    # Where the handles sit inside trim_track, as a share of its width (run R4: track 68-1012 px, handles
    # dragged from x=98 and x=982). TODO: confirm on a phone; the run only recorded coordinates.
    HANDLE_INSET = 0.032
    # Handle positions in pixels, kept between steps (a new page object is made for every test method).
    _trim = {'left': None, 'right': None, 'px_per_s': None}

    # ------------------------------------------------------------------ small readers
    def text_of(self, locator, timeout: float = 3.0) -> str:
        el = self.find(locator, timeout=timeout)
        return (el.text or '') if el else ''

    @staticmethod
    def _seconds(text: str):
        m = re.fullmatch(r'(\d+):(\d{2})', (text or '').strip())
        return int(m.group(1)) * 60 + int(m.group(2)) if m else None

    # ------------------------------------------------------------------ Demo page and entries
    def is_on_demo_page(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.TRY_IT_NOW, timeout=timeout)

    def demo_title(self) -> str:
        return self.text_of(self.TITLE)

    def tap_try_it_now(self) -> bool:
        return self.click(self.TRY_IT_NOW, timeout=5)

    def is_demo_video_playing(self, gap: float = 1.0) -> bool:
        """Two pictures of the Demo page's sample video, gap seconds apart, differ (run R5: 1 s, the whole box)."""
        el = self.find(self.DEMO_PREVIEW, timeout=5)
        if el is None:
            return False
        before = el.screenshot_as_png
        time.sleep(gap)
        return el.screenshot_as_png != before

    def is_on_ai_magic(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.AI_MAGIC_LIST, timeout=timeout)

    def find_in_ai_magic(self, max_swipes: int = 6) -> bool:
        """On the AI Magic tab: scroll until the 'AI Video Enhance' card (section 'AI Enhance') is on screen."""
        if self.is_exist(self.AI_MAGIC_CARD, timeout=10):   # the tab loads its cards first (spinner, SFT #799)
            return True
        for _ in range(max_swipes):
            self.swipe_up(ratio=0.4, duration=600)   # short swipe: the default fling skips rows
            if self.is_exist(self.AI_MAGIC_CARD, timeout=2):
                return True
        return False

    # ------------------------------------------------------------------ panel
    def is_on_panel(self, timeout: float = 20.0) -> bool:
        """True when the panel is up. Also forgets the remembered handle positions: call it right after the
        panel opens on a video, before any trim."""
        shown = self.is_exist(self.SELECTED_LENGTH, timeout=timeout)
        if shown:
            type(self)._trim = {'left': None, 'right': None, 'px_per_s': None}
        return shown

    def tap_back(self) -> bool:
        return self.click(self.BTN_BACK, timeout=5)

    def credit_balance(self):
        text = self.text_of(self.TV_CREDIT).replace(',', '')
        return int(text) if text.isdigit() else None

    def wait_balance(self, expected: int, timeout: float = 20.0):
        """The pill is refreshed a moment after the panel comes back; poll until it reads `expected`."""
        deadline = time.time() + timeout
        balance = self.credit_balance()
        while balance != expected and time.time() < deadline:
            time.sleep(1)
            balance = self.credit_balance()
        return balance

    def source_info(self) -> str:
        return self.text_of(self.SOURCE_INFO)

    def preview_time(self) -> str:
        return self.text_of(self.PREVIEW_TIME)

    def selected_length(self) -> str:
        return self.text_of(self.SELECTED_LENGTH)

    def show_chip(self, name: str) -> bool:
        """Bring a chip into view: the Resolution row sits below the fold of panel_scroll on some phones."""
        locator = self.CHIPS[name]
        for swipe in range(3):
            if self.is_exist(locator, timeout=1):
                return True
            area = self.find(self.PANEL_SCROLL)
            if not area:
                return False
            r = area.rect
            x = r['x'] + r['width'] // 2
            top, bottom = r['y'] + int(r['height'] * 0.25), r['y'] + int(r['height'] * 0.7)
            self.gestures.swipe((x, bottom), (x, top), duration=500)
        return self.is_exist(locator, timeout=1)

    def is_chip_selected(self, name: str) -> bool:
        return self.show_chip(name) and self.is_selected(self.CHIPS[name])

    def is_chip_enabled(self, name: str) -> bool:
        return self.show_chip(name) and self.is_enable(self.CHIPS[name])

    def select_chip(self, name: str) -> bool:
        return self.show_chip(name) and self.click(self.CHIPS[name])

    def selected_chips(self) -> set:
        return {name for name in self.CHIPS if self.is_chip_selected(name)}

    def disabled_chips(self) -> set:
        return {name for name in self.CHIPS if self.show_chip(name) and not self.is_enable(self.CHIPS[name])}

    def is_cta_enhance(self) -> bool:
        return self.is_exist(self.CTA_ENHANCE, timeout=3)

    def is_cta_enabled(self) -> bool:
        return self.is_enable(self.CTA)

    def cta_price(self):
        text = self.text_of(self.CTA_COST).replace(',', '')
        return int(text) if text.isdigit() else None

    def charge_line(self) -> str:
        return self.text_of(self.CHARGE_LINE)

    def tap_cta(self) -> bool:
        return self.click(self.CTA, timeout=5)

    def wait_toast(self, timeout: float = 5.0) -> str:
        """The panel's toast text, '' when none shows within `timeout`."""
        return self.text_of(self.TOAST, timeout=timeout)

    # ------------------------------------------------------------------ trim handles
    def _handle_x(self, side: str) -> int:
        r = self.find(self.TRIM_TRACK).rect
        if type(self)._trim[side] is None:
            inset = int(r['width'] * self.HANDLE_INSET)
            type(self)._trim[side] = r['x'] + inset if side == 'left' else r['x'] + r['width'] - inset
        return type(self)._trim[side]

    def _drag_handle(self, side: str, dx: int) -> None:
        r = self.find(self.TRIM_TRACK).rect
        y = r['y'] + r['height'] // 2
        x = self._handle_x(side)
        low, high = r['x'] + 2, r['x'] + r['width'] - 2
        to = max(low, min(high, x + dx))
        self.gestures.swipe((x, y), (to, y), duration=900)   # slow: a quick drag is taken as a fling
        type(self)._trim[side] = to
        time.sleep(0.5)

    def trim_to_length(self, seconds: int, tries: int = 10) -> bool:
        """Drag the right handle until 'Selected Length' reads `seconds`, correcting by what each drag did."""
        r = self.find(self.TRIM_TRACK).rect
        for _ in range(tries):
            current = self._seconds(self.selected_length())
            if current is None:
                return False
            if current == seconds:
                return True
            scale = type(self)._trim['px_per_s'] or r['width'] * (1 - 2 * self.HANDLE_INSET) / max(current, 1)
            dx = int(round((seconds - current) * scale)) or (1 if seconds > current else -1)
            before_x = self._handle_x('right')
            self._drag_handle('right', dx)
            after = self._seconds(self.selected_length())
            moved = type(self)._trim['right'] - before_x
            if after is not None and after != current and moved:
                type(self)._trim['px_per_s'] = abs(moved / (after - current))
        return self._seconds(self.selected_length()) == seconds

    def trim_to_range(self, start: int, end: int, tries: int = 10) -> bool:
        """Selection start-end in seconds: the left handle first (the Preview time follows it), then the length."""
        r = self.find(self.TRIM_TRACK).rect
        for _ in range(tries):
            at = self._seconds(self.preview_time().split('/')[0])
            if at is None:
                return False
            if at == start:
                break
            scale = type(self)._trim['px_per_s'] or r['width'] * (1 - 2 * self.HANDLE_INSET) / 480
            self._drag_handle('left', int(round((start - at) * scale)) or (1 if start > at else -1))
        return self.trim_to_length(end - start, tries=tries)

    def trim_right_to_minimum(self) -> None:
        r = self.find(self.TRIM_TRACK).rect
        self._drag_handle('right', -r['width'])
        type(self)._trim['right'] = None   # it stops at the minimum, not where the finger went

    def trim_right_to_end(self) -> None:
        r = self.find(self.TRIM_TRACK).rect
        type(self)._trim['right'] = self._handle_x('left') + int(r['width'] * 0.1)   # near the left handle after the minimum
        self._drag_handle('right', r['width'])
        type(self)._trim['right'] = None

    # ------------------------------------------------------------------ processing and leave dialogs
    def is_processing_dialog(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.LOADING_TEXT, timeout=timeout)

    def progress_text(self) -> str:
        return self.text_of(self.PROGRESS_TEXT)

    def tap_cancel(self) -> bool:
        return self.click(self.BTN_CANCEL, timeout=5)

    def leave_dialog_texts(self):
        return self.text_of(self.DIALOG_TITLE, timeout=5), self.text_of(self.DIALOG_TEXT)

    def tap_leave(self) -> bool:
        return self.click(self.BTN_LEAVE, timeout=5)

    def tap_keep_uploading(self) -> bool:
        return self.click(self.BTN_KEEP, timeout=5)

    def wait_upload_finished(self, timeout: float = 900.0) -> bool:
        """The upload ends by opening Recent task (65 s for the 3.2 s clip in run R4, far longer for long clips)."""
        return self.is_exist(self.RECENT_TITLE, timeout=timeout)

    def longest_progress_freeze(self, timeout: float = 900.0):
        """Watch the ring until the dialog closes: the longest time one percentage stayed, and that value."""
        longest, worst, value, since = 0.0, '', self.progress_text(), time.time()
        deadline = time.time() + timeout
        while time.time() < deadline and self.is_exist(self.LOADING_TEXT, timeout=1):
            now_value = self.progress_text()
            if now_value != value:
                value, since = now_value, time.time()
            elif time.time() - since > longest:
                longest, worst = time.time() - since, value
            time.sleep(0.5)
        return longest, worst

    # ------------------------------------------------------------------ Recent task
    def is_on_recent_task(self, timeout: float = 5.0) -> bool:
        return self.is_exist(self.RECENT_TITLE, timeout=timeout)

    def recent_back(self) -> bool:
        return self.click(self.RECENT_BACK, timeout=5)

    def in_first_card(self, short_id: str):
        """An element of the newest card. Scoped to the list's first child: every card repeats the same ids.
        TODO: confirm on a phone that each card is one direct child of task_recycler_view."""
        return xpath_(f'(//*[contains(@resource-id, "id/task_recycler_view")]/*)[1]'
                      f'/descendant-or-self::*[contains(@resource-id, "id/{short_id}")]')

    def first_card_state(self) -> str:
        """'processing', 'completed', 'retry' or '' for the newest card."""
        if self.is_exist(self.in_first_card('mask'), timeout=1) or self.is_exist(self.in_first_card('remaining_time'), timeout=1):
            return 'processing'
        action = self.text_of(self.in_first_card('btn_action'), timeout=1)
        return {'View': 'completed', 'Retry': 'retry'}.get(action, '')

    def completed_card_count(self) -> int:
        return sum(1 for el in self.finds(self.TASK_ACTION, timeout=2) or [] if el.text == 'View')

    def wait_first_card_completed(self, timeout: float = 900.0) -> bool:
        deadline = time.time() + timeout
        while time.time() < deadline:
            state = self.first_card_state()
            if state in ('completed', 'retry'):
                return state == 'completed'
            time.sleep(3)
        return False

    def tap_view_first(self) -> bool:
        return self.click(self.in_first_card('btn_action'), timeout=5)

    # ------------------------------------------------------------------ Result
    def is_on_result(self, timeout: float = 10.0) -> bool:
        return self.is_exist(self.TOOL_SAVE, timeout=timeout)

    def result_time(self) -> str:
        return self.text_of(self.RESULT_TIME)

    def result_seconds(self):
        return self._seconds(self.result_time().split('/')[0])

    def result_time_moves(self, wait: float = 4.0) -> bool:
        before = self.result_time()
        deadline = time.time() + wait
        while time.time() < deadline:
            if self.result_time() != before:
                return True
            time.sleep(0.3)
        return False

    def result_plays(self) -> bool:
        """The Result plays on opening; when it has already reached the end, play it again from the start."""
        if self.result_time_moves(wait=2.0):
            return True
        self.result_seek(0.0)
        self.click(self.BTN_PLAY)
        return self.result_time_moves()

    def result_seek(self, share: float) -> bool:
        return self.drag_slider_to_percent(self.RESULT_SEEK, share)

    def tap_save(self) -> str:
        """Tap 'Save Result' and return the toast it shows ('' when none shows within 10 s)."""
        if not self.click(self.TOOL_SAVE, timeout=5):
            return ''
        return self.text_of(self.SYSTEM_TOAST, timeout=10) or self.text_of(self.TOAST, timeout=1)

    def tap_enhance_more(self) -> bool:
        return self.click(self.TOOL_MORE, timeout=5)

    # ------------------------------------------------------------------ saved file (read from the phone, not the UI)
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

    def video_fps(self, device_path: str):
        """Frame rate of a file on the phone, read with ffprobe on this computer; None when ffprobe is missing."""
        if not shutil.which('ffprobe'):
            return None
        with tempfile.TemporaryDirectory() as folder:
            local = f'{folder}/saved.mp4'
            self._adb('pull', device_path, local, timeout=180)
            out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate',
                                  '-of', 'csv=p=0', local], capture_output=True, text=True, timeout=60).stdout.strip()
        m = re.fullmatch(r'(\d+)/(\d+)', out)
        return int(m.group(1)) / int(m.group(2)) if m and int(m.group(2)) else None

    # ------------------------------------------------------------------ banner, credits
    def wait_banner(self, timeout: float = 600.0) -> str:
        """The completion banner's text on the launcher, '' when it does not show."""
        return self.text_of(self.BANNER_TEXT, timeout=timeout)

    def open_credit_page(self) -> bool:
        return self.click(self.CREDIT_PILL, timeout=5) and self.is_exist(self.CREDIT_TITLE, timeout=10)

    def history_texts(self):
        """Every text on Credit Details, top to bottom. TODO: its rows were in no recorded page source; replace
        this with the row's own locators once they are read on a phone."""
        time.sleep(1)
        return [el.text for el in self.finds(xpath_('//android.widget.TextView'), timeout=5) or [] if el.text]
