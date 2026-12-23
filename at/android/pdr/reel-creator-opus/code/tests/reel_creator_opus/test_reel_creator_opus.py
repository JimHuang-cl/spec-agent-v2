"""Reel Creator, Photos & Videos templates, spec agent v2 table pdr/reel-creator-opus android v1, priority P1 (converted 2026-12-17).

Checklist: at/android/reel-creator-opus/checklist.txt in the spec-agent-v2 repo; flow.json there names the spec
agent v2 case (TC-...) behind every step. Each class is one continuous walk that follows the segments of run
2026-12-16-r5-full (17.0.0, 2612151, Samsung SM-A5360), whose records it was written from, with locators also from
the page sources of the runs of 2026-12-09 and 2026-12-10. Not run yet.

A check known to fail is recorded where it happens and asserted in the last steps of its class, so the steps after
it still run.

Needs on the phone and account:
    - Signed in, app language English, with credits for one Paper Play reel (90 in run R5).
    - The template server sends the 'Trending' theme with Paper Play in it: 10 to 40 files, 05:00 of video.
    - At least five Reel Creator tasks on the account, one of them finished (Test_..._from_launcher_my_artwork).
    - adb on the test computer, to read the saved video from the phone's media list.
    - Nothing for file names: the launch flow turns Preferences > 'Display file name in library' on
      (MediaPickerPage.select_file_name needs it), so no class here uses skip_relaunch.
    - Test_reel_creator_opus_first_entry clears the app's data (reset_app), which also signs the account out. It is
      the last class for that reason: whatever runs after it has to sign in again.
    - Test_reel_creator_opus_file_and_video_limits needs files the AT material album does not have yet: eight videos
      and 27 photos (the constants marked TODO below). The class fails at its first pick until they are added.
      make-media.ts in library/pdr/reel-creator-opus/fixtures makes them (--m 300 --photos 42).

Album files that stand in for the run's 5-second clips (CLIP_1 to CLIP_5): the counter adds the real lengths and cuts
to whole seconds, and these give the same counters as the run: 5.397 = 00:05, + 4.693 = 00:10, + 3.029 + 7.666 = 00:20,
+ 4.544 = 00:25.

Known failures on 17.0.0 (2612151), asserted as the spec expects (marked '# Fails on' at the assertion):
    TC-067: the task card shows no time left and nothing on it moves (DRA262612P0189, KP-272 proposes Won't Fix).
    TC-009: the first example video stops for 4 - 5 s right after the hint (ISS-RCO-41, drafted); 3 of 4 tries.
    TC-059: English captions in a Traditional Chinese reel (ISS-RCO-38, drafted) is not asserted: it is in the picture.

One generation only (user, 2026-12-01): 'Generate' is tapped once for a task that completes, in
Test_reel_creator_opus_generation (Paper Play, four videos and six photos, English), and everything after the tap is
judged on it. TC-047 taps the disabled 'Generate', which generates nothing.

Not checked by this script: flow.json > partial says per case what is left to the eye or the ear. TC-076 (push
notification) is left out: the one reel finishes with the app in front.
"""
import re
import time

import pytest

from src.core.locator_type import *
from src.core.file_names import *
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.timeline_page import TimelinePage
from src.pages.media_picker_page import MediaPickerPage
from src.pages.reel_creator_opus_page import ReelCreatorOpusPage

CLOUD_NOTICE = 'Tasks are stored on the cloud for 1 Year. Please download any you want to keep in local storage.'
NOTICE = 'Good news! Your Reel Creator task has been completed. Tap here to view your results.'
TRADITIONAL_CHINESE = '中文 (台灣)'   # how the language menu names it

# Test material: files of the AT album (test_folder). The five clips stand in for the run's 5-second ones (see above).
CLIP_1 = 'Project_02-02(3)_Full HD 1080p_HIGH_FR60.mp4'  # 5.397 s
CLIP_2 = 'stt_eng.mp4'  # 4.693 s
CLIP_3 = '4k3sec.mp4'  # 3.029 s
CLIP_4 = 'video_16_9.mp4'  # 7.666 s
CLIP_5 = 'stt_chs.mp4'  # 4.544 s
ALBUM_PHOTOS = ['photo_9_16.jpg', 'photo_16_9.jpg', '9_16.jpg', '16_9.jpg', 'photo.jpg', 'jpg.jpg', 'hdr.jpg', 'png.png',
                '1706856000410.jpg', '9_16_1.jpg', '16_9_1.jpg', 'celebrity.JPG', 'low_resolution.JPG']

# Not in the album yet: exact lengths around the 05:00 limit, and enough photos for 40 files
VIDEO_0450 = 'rc-vid-m-minus10.mp4'  # TODO: add rc-vid-m-minus10.mp4 (04:50) to the AT material
VIDEO_0500 = 'rc-vid-m.mp4'  # TODO: add rc-vid-m.mp4 (05:00) to the AT material
VIDEO_6S = 'rc-vid-6s.mp4'  # TODO: add rc-vid-6s.mp4 to the AT material
VIDEO_3S = 'rc-vid-3s.mp4'  # TODO: add rc-vid-3s.mp4 to the AT material
VIDEO_5S = [f'rc-vid-5s-{n:02d}.mp4' for n in range(1, 5)]  # TODO: add rc-vid-5s-01.mp4 to rc-vid-5s-04.mp4 to the AT material
PHOTOS = ALBUM_PHOTOS + [f'rc-photo-{n:02d}.jpg' for n in range(1, 28)]  # TODO: add rc-photo-01.jpg to rc-photo-27.jpg to the AT material


class Test_reel_creator_opus_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_opus = ReelCreatorOpusPage(driver)

    def _pick(self, *names):
        """Pick files of the test album by name, in this order, each looked for from the top of its type tab."""
        page = self.reel_creator_opus
        for name in names:
            kind = 'Video' if name.endswith('mp4') else 'Photo'
            assert page.list_from_top(kind), f"'{kind}' tab not selected"
            assert self.media.select_file_name(name), f'{name} not found in Add Media'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_001'])
    def test_002(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_002'])
    def test_003(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_opus
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_003'])
    def test_004(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home with no Demo page"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        opened = page.open_from_launcher()
        assert opened == 'home', f"'Reel Creator' opened '{opened or 'nothing'}', not the Home alone"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_opus
        assert self.base.click(page.BACK), 'Cannot tap back on Reel Creator Home'
        assert page.is_on_launcher(timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_005'])
    def test_006(self):
        """Close AP and launch it again → Enter launcher"""
        page = self.reel_creator_opus
        page.restart_app()
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after the relaunch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_006'])
    def test_007(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home with no Demo page"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        opened = page.open_from_launcher()
        assert opened == 'home', f"'Reel Creator' opened '{opened or 'nothing'}', not the Home alone"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_008(self):
        """Check back button → Back button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.BACK), 'No back button on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_009(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_opus
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_010(self):
        """Check help button → '?' is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.HELP), "No '?' on Reel Creator Home"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_011(self):
        """Check recent task button → Recent task button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.HISTORY), 'No recent task button on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_012(self):
        """Check the tabs → No tab is shown"""
        page = self.reel_creator_opus
        assert page.is_on_home(timeout=3), 'Reel Creator Home not shown'
        assert not page.has_tab_bar(), 'A tab bar is shown on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_013(self):
        """Check the first theme → Theme name is above a row of cards"""
        page = self.reel_creator_opus
        name, cards = page.first_row()
        assert name, 'No theme name at the top of Reel Creator Home'
        assert len(cards) >= 2, f"'{name}' has {len(cards)} card(s) in a row under it"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_014(self):
        """Check the template cards → Cards are 9:16"""
        page = self.reel_creator_opus
        _, cards = page.first_row()
        ratio = cards[0]['width'] / cards[0]['height'] if cards else 0   # the first card is never cut by the screen's edge
        assert abs(ratio - 9 / 16) <= 0.02, f'The first card is {cards[:1]}, width / height {ratio:.3f}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_015(self):
        """Check the first card → Example video is playing"""
        page = self.reel_creator_opus
        assert page.is_first_card_moving(), 'The picture of the first card does not move'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_016(self):
        """Check the labels on the cards → No input label on the cards"""
        page = self.reel_creator_opus
        assert page.is_on_home(timeout=3), 'Reel Creator Home not shown'
        texts = page.card_texts()
        assert not texts, f'Text on the template cards: {texts}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_007'])
    def test_017(self):
        """Scroll to the last theme → Every theme has a name"""
        page = self.reel_creator_opus
        names, see_all = page.scroll_to_last_row()
        type(self).see_all = see_all
        assert len(names) >= 2, f'Themes found: {names}'
        assert all(names), f'A theme row has no name: {names}'
        self.base.logger.info(f'Reel Creator themes, top to bottom: {names}')   # names and order come from the CMS (Q-4)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_017'])
    def test_018(self):
        """Check 'See all' → 'See all' is not shown on any theme"""
        assert type(self).see_all is False, "A theme row shows 'See all'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_017'])
    def test_019(self):
        """Open template 'Paper Play' → Enter template preview"""
        page = self.reel_creator_opus
        assert page.open_template('Trending', 'Paper Play'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_020(self):
        """Check the example video → Video is playing"""
        page = self.reel_creator_opus
        assert page.video_advances(), f'The timeline stands at {page.video_position()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_021(self):
        """Check the video size → Video fills the screen"""
        page = self.reel_creator_opus
        width, height = page.player_share()
        assert width >= 0.98 and height >= 0.75, f'The video takes {width:.0%} x {height:.0%} of the screen'   # the top bar is above it

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_022(self):
        """Check back button → Back button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.BACK), 'No back button on the template preview'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_023(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_opus
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_024(self):
        """Check help button → '?' is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.HELP), "No '?' on the template preview"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_025(self):
        """Check recent task button → Recent task button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.HISTORY), 'No recent task button on the template preview'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_026(self):
        """Check the template name → Show 'Paper Play'"""
        page = self.reel_creator_opus
        value = page.template_name()
        assert value == 'Paper Play', f"The template name reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_027(self):
        """Check the description → Description is shown"""
        page = self.reel_creator_opus
        assert page.text_of(page.TPL_DESCRIPTION), 'No description under the template name'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_028(self):
        """Check the input label → Show 'Photos & Videos' with its icon"""
        page = self.reel_creator_opus
        value = page.text_of(page.TPL_INPUT)
        assert value == 'Photos & Videos', f"The input label reads '{value}'"
        assert self.base.is_exist(page.TPL_INPUT_ICON), 'No icon beside the input label'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_029(self):
        """Check the output length → Show the length with the clock icon"""
        page = self.reel_creator_opus
        value = page.text_of(page.TPL_LENGTH)
        assert page.seconds(value), f"The output length reads '{value}'"
        assert self.base.is_exist(page.TPL_CLOCK), 'No clock icon beside the output length'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_030(self):
        """Check volume button → Volume button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.TPL_VOLUME), 'No volume button'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_031(self):
        """Check 'Use' → Show 'Use'"""
        page = self.reel_creator_opus
        value = page.text_of(page.USE)
        assert value == 'Use', f"The button reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_032(self):
        """Check the timeline → Timeline runs along the bottom of the video"""
        page = self.reel_creator_opus
        assert page.timeline_under_video(), 'The timeline is not right under the video, or not as wide'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_019'])
    def test_033(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_opus
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_034(self):
        """Check the title → Show 'Select photos & videos'"""
        page = self.reel_creator_opus
        value = page.text_of(page.ADD_TITLE)
        assert value == 'Select photos & videos', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_035(self):
        """Check the type tabs → Show 'All', 'Video' and 'Photo'"""
        page = self.reel_creator_opus
        tabs = page.type_tabs()
        assert tabs == ['All', 'Video', 'Photo'], f'Type tabs: {tabs}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_036(self):
        """Check 'All' tab → 'All' is selected"""
        page = self.reel_creator_opus
        assert page.is_type_selected('All'), "'All' is not selected"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_037(self):
        """Check the sources → No stock source on 'All' tab"""
        page = self.reel_creator_opus
        assert page.is_on_add_media(timeout=2), "'Add Media' not shown"
        stock = page.stock_tabs()
        assert not stock, f'Stock sources on the All tab: {stock}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_038(self):
        """Check the counter → Show '0/40 files · Video 00:00 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('0/40 files · Video 00:00 / 05:00')
        assert value == '0/40 files · Video 00:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_039(self):
        """Check 'Next' → 'Next' is not shown"""
        page = self.reel_creator_opus
        assert page.counter().startswith('0/'), f"Files are already picked: '{page.counter()}'"
        assert not page.is_next_shown(), "'Next' is shown with nothing picked"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_033'])
    def test_040(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_opus
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_040'])
    def test_041(self):
        """Scroll the list → Photos and videos are shown together"""
        page = self.reel_creator_opus
        assert page.shows_photos_and_videos(), "The 'All' tab shows only one kind of file"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_041'])
    def test_042(self):
        """Tap 'Video' tab → Every video shows its length"""
        page = self.reel_creator_opus
        assert page.switch_type('Video'), "'Video' is not selected"
        tiles = page.whole_tiles()
        assert tiles, 'No whole video tile in view'
        bad = [tag for _, tag in tiles if not re.fullmatch(r'\d{2}:\d{2}', tag)]
        assert not bad, f'Length tags not in two-digit minutes: {bad}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_042'])
    def test_043(self):
        """Check the length tags → All tags have the same width"""
        page = self.reel_creator_opus
        widths = page.length_tag_widths()
        assert widths and max(widths) - min(widths) <= 2, f'Tag widths: {widths}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_042'])
    def test_044(self):
        """Tap 'Photo' tab → No length on the photos"""
        page = self.reel_creator_opus
        assert page.switch_type('Photo'), "'Photo' is not selected"
        tiles = page.whole_tiles()
        assert tiles, 'No whole photo tile in view'
        tags = [tag for _, tag in tiles if tag]
        assert not tags, f'Photos with a length tag: {tags}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_044'])
    def test_045(self):
        """Select a 5-second video → Show '1/40 files · Video 00:05 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(CLIP_1)
        value = page.wait_counter('1/40 files · Video 00:05 / 05:00')
        assert value == '1/40 files · Video 00:05 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_045'])
    def test_046(self):
        """Check the number on the video → Number 1 is shown"""
        page = self.reel_creator_opus
        numbers = page.order_numbers()
        assert {1} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_045'])
    def test_047(self):
        """Check the length in the bottom panel → Show '00:05'"""
        page = self.reel_creator_opus
        lengths = page.panel_lengths()
        assert lengths == ['00:05'], f'Lengths in the bottom panel: {lengths}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_045'])
    def test_048(self):
        """Check remove button in the bottom panel → Remove button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.PANEL_DELETE), 'No X on the file in the bottom panel'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_045'])
    def test_049(self):
        """Tap 'Next' → Show 'At least 10 files are required.'"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        toast = page.wait_toast()
        assert toast == 'At least 10 files are required.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_049'])
    def test_050(self):
        """Check 'Add Media' → Stay on 'Add Media'"""
        page = self.reel_creator_opus
        assert page.is_on_add_media(timeout=2), "'Add Media' was left"
        assert not page.is_on_preview_page(timeout=1), 'The preview page opened with one file'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_049'])
    def test_051(self):
        """Tap back button and 'Use' again → Show '0/40 files · Video 00:00 / 05:00'"""
        page = self.reel_creator_opus
        assert page.reopen_add_media(), "'Add Media' not opened again"
        value = page.wait_counter('0/40 files · Video 00:00 / 05:00')
        assert value == '0/40 files · Video 00:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_051'])
    def test_052(self):
        """Select two photos → Show '2/40 files · Video 00:00 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(*PHOTOS[:2])
        value = page.wait_counter('2/40 files · Video 00:00 / 05:00')
        assert value == '2/40 files · Video 00:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_052'])
    def test_053(self):
        """Check the numbers on the photos → Numbers 1 and 2 are shown"""
        page = self.reel_creator_opus
        numbers = page.order_numbers()
        assert {1, 2} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_052'])
    def test_054(self):
        """Select two videos of 00:10 in total → Show '4/40 files · Video 00:10 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(CLIP_1, CLIP_2)
        value = page.wait_counter('4/40 files · Video 00:10 / 05:00')
        assert value == '4/40 files · Video 00:10 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_054'])
    def test_055(self):
        """Check the number on the last video → Number 4 is shown"""
        page = self.reel_creator_opus
        numbers = page.order_numbers()
        assert {4} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_054'])
    def test_056(self):
        """Select four photos and two videos in turn → Show '10/40 files · Video 00:20 / 05:00'"""
        page = self.reel_creator_opus
        for picked, name in enumerate((PHOTOS[2], PHOTOS[3], CLIP_3, PHOTOS[4], PHOTOS[5], CLIP_4), 5):
            self._pick(name)
            deadline = time.time() + 5
            while page.picked_count() != picked and time.time() < deadline:
                time.sleep(0.5)
            assert page.picked_count() == picked, f"After file {picked} ({name}) the counter reads '{page.counter()}'"
        value = page.wait_counter('10/40 files · Video 00:20 / 05:00')
        assert value == '10/40 files · Video 00:20 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_056'])
    def test_057(self):
        """Check the number on the last video → Number 10 is shown"""
        page = self.reel_creator_opus
        numbers = page.order_numbers()
        assert {10} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_056'])
    def test_058(self):
        """Tap 'Next' → Enter preview page"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened with ten files'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_058'])
    def test_059(self):
        """Check 'Your media' → Show '10/40'"""
        page = self.reel_creator_opus
        assert page.text_of(page.YOUR_MEDIA) == 'Your media', f"The heading reads '{page.text_of(page.YOUR_MEDIA)}'"
        value = page.wait_media_counter('10/40')
        assert value == '10/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_058'])
    def test_060(self):
        """Check the files → Ten files are shown"""
        page = self.reel_creator_opus
        count = page.item_count()
        assert count == 10, f"{count} files under 'Your media'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_058'])
    def test_061(self):
        """Tap '+' → Enter 'Add Media'"""
        page = self.reel_creator_opus
        assert page.tap_add_cell(), "'Add Media' not opened from '+'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_061'])
    def test_062(self):
        """Check the counter → Show '10/40 files · Video 00:20 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('10/40 files · Video 00:20 / 05:00')
        assert value == '10/40 files · Video 00:20 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_061'])
    def test_063(self):
        """Select one more video and two photos → Show '13/40 files · Video 00:25 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(CLIP_5, *PHOTOS[6:8])
        value = page.wait_counter('13/40 files · Video 00:25 / 05:00')
        assert value == '13/40 files · Video 00:25 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_063'])
    def test_064(self):
        """Tap 'Next' → Enter preview page"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_064'])
    def test_065(self):
        """Check 'Your media' → Show '13/40'"""
        page = self.reel_creator_opus
        value = page.wait_media_counter('13/40')
        assert value == '13/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_064'])
    def test_066(self):
        """Check the files → Thirteen files are shown"""
        page = self.reel_creator_opus
        count = page.item_count()
        assert count == 13, f"{count} files under 'Your media'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_064'])
    def test_067(self):
        """Tap remove button on a video → Show '12/40'"""
        page = self.reel_creator_opus
        assert page.delete_item('clip'), 'No video to remove'
        type(self).toasts = [page.wait_toast(timeout=2)]
        value = page.wait_media_counter('12/40')
        assert value == '12/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_067'])
    def test_068(self):
        """Tap remove button on a photo → Show '11/40'"""
        page = self.reel_creator_opus
        assert page.delete_item('photo'), 'No photo to remove'
        type(self).toasts.append(page.wait_toast(timeout=2))
        value = page.wait_media_counter('11/40')
        assert value == '11/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_068'])
    def test_069(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_opus
        assert page.is_generate_enabled(), "'Generate' is disabled with 11 files"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_068'])
    def test_070(self):
        """Check for a toast → No toast was shown"""
        assert type(self).toasts == ['', ''], f'Toasts after the two removals: {type(self).toasts}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_068'])
    def test_071(self):
        """Tap 'Language' → Language menu opens"""
        page = self.reel_creator_opus
        type(self).field_top = page.language_field_top()
        assert page.open_language_menu(), 'The language menu did not open'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_071'])
    def test_072(self):
        """Check the menu → Menu is above the field"""
        page = self.reel_creator_opus
        bottom = page.menu_bottom()
        assert bottom is not None and type(self).field_top is not None, 'No menu, or no Language field'
        assert bottom <= type(self).field_top + 20, f'The menu ends at {bottom} px, the field starts at {type(self).field_top} px'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_071'])
    def test_073(self):
        """Check the selected language → 'English (United States)' is ticked"""
        page = self.reel_creator_opus
        value = page.ticked_language()
        assert value == 'English (United States)', f"The ticked language is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_071'])
    def test_074(self):
        """Scroll the menu → More languages are shown"""
        page = self.reel_creator_opus
        before = page.menu_names()
        assert page.scroll_menu(), 'The language menu is not open'
        after = page.menu_names()
        assert set(after) - set(before), f'The menu did not scroll: {after}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_074'])
    def test_075(self):
        """Select 'Traditional Chinese' → 'Traditional Chinese' is shown in the field"""
        page = self.reel_creator_opus
        # TODO: the menu names each language in its own wording, so Traditional Chinese reads '中文 (台灣)' (Q-17, not a bug)
        assert page.pick_language(TRADITIONAL_CHINESE), f"'{TRADITIONAL_CHINESE}' not in the menu, or the menu stayed open"
        value = page.language()
        assert value == TRADITIONAL_CHINESE, f"'Language' reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_075'])
    def test_076(self):
        """Tap 'Language' → Language menu opens"""
        page = self.reel_creator_opus
        assert page.open_language_menu(), 'The language menu did not open'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_076'])
    def test_077(self):
        """Tap outside the menu → Menu closes"""
        page = self.reel_creator_opus
        assert page.tap_outside_menu(), 'The language menu is still open'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_077'])
    def test_078(self):
        """Check 'Language' → 'Traditional Chinese' is still shown"""
        page = self.reel_creator_opus
        value = page.language()
        assert value == TRADITIONAL_CHINESE, f"'Language' reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_077'])
    def test_079(self):
        """Check the price → Price is shown"""
        page = self.reel_creator_opus
        # TC-059 stops here: 'Generate' is tapped once in this checklist, in Test_reel_creator_opus_generation
        assert page.price(), f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_077'])
    def test_080(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_opus
        assert page.is_generate_enabled(), "'Generate' is disabled with 11 files and Traditional Chinese"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_077'])
    def test_081(self):
        """Remove files until one video and one photo are left → Show '2/40'"""
        page = self.reel_creator_opus
        for kind, keep in (('clip', 1), ('photo', 1)):
            total = page.item_count()
            clips = len(self.base.finds(page.ITEM_LENGTH, timeout=3) or [])
            for _ in range((clips if kind == 'clip' else total - clips) - keep):
                assert page.delete_item(kind), f'No {kind} to remove'
                time.sleep(1)
        value = page.wait_media_counter('2/40')
        assert value == '2/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_081'])
    def test_082(self):
        """Tap remove button on the photo → Show '1/40'"""
        page = self.reel_creator_opus
        assert page.delete_item('photo'), 'No photo to remove'
        value = page.wait_media_counter('1/40')
        assert value == '1/40', f"The counter reads '{value}'"
        page.wait_toast_gone()

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_082'])
    def test_083(self):
        """Tap remove button on the video → Show '0/40'"""
        page = self.reel_creator_opus
        assert page.delete_item('clip'), 'No video to remove'
        type(self).last_toast = page.wait_toast()
        value = page.wait_media_counter('0/40')
        assert value == '0/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_083'])
    def test_084(self):
        """Check the toast → Showed 'At least 10 files are required.'"""
        assert type(self).last_toast == 'At least 10 files are required.', f"The toast read '{type(self).last_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_083'])
    def test_085(self):
        """Check 'Generate' → 'Generate' is disabled"""
        page = self.reel_creator_opus
        assert page.is_on_preview_page(timeout=2), 'Preview page not shown'
        assert not page.is_generate_enabled(), "'Generate' is enabled with no file"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_083'])
    def test_086(self):
        """Tap 'Generate' → Stay on the preview page"""
        page = self.reel_creator_opus
        type(self).balance = page.credit_balance()
        assert page.tap_generate(), "Cannot tap 'Generate'"   # disabled: nothing is generated
        assert not page.is_on_recent_task(timeout=5), 'Recent Task opened: something was generated'
        assert page.is_on_preview_page(timeout=2), 'The preview page was left'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_086'])
    def test_087(self):
        """Check credit button → Balance is unchanged"""
        page = self.reel_creator_opus
        balance = page.credit_balance()
        assert balance is not None and balance == type(self).balance, f'Balance {balance}, was {type(self).balance}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_086'])
    def test_088(self):
        """Tap '+' → Enter 'Add Media'"""
        page = self.reel_creator_opus
        assert page.tap_add_cell(), "'Add Media' not opened from '+'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_088'])
    def test_089(self):
        """Select four videos and six photos → Show '10/40 files · Video 00:20 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(CLIP_1, CLIP_2, CLIP_3, CLIP_4, *PHOTOS[:6])
        value = page.wait_counter('10/40 files · Video 00:20 / 05:00')
        assert value == '10/40 files · Video 00:20 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_089'])
    def test_090(self):
        """Tap 'Next' → Show '10/40' on the preview page"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'
        value = page.wait_media_counter('10/40')
        assert value == '10/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher::test_090'])
    def test_091(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_opus
        assert page.is_generate_enabled(), "'Generate' is disabled with ten files"


class Test_reel_creator_opus_file_and_video_limits:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_opus = ReelCreatorOpusPage(driver)

    def _pick(self, *names):
        """Pick files of the test album by name, in this order, each looked for from the top of its type tab."""
        page = self.reel_creator_opus
        for name in names:
            kind = 'Video' if name.endswith('mp4') else 'Photo'
            assert page.list_from_top(kind), f"'{kind}' tab not selected"
            assert self.media.select_file_name(name), f'{name} not found in Add Media'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_001'])
    def test_002(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_002'])
    def test_003(self):
        """Open template 'Paper Play' → Enter template preview"""
        page = self.reel_creator_opus
        assert page.open_template('Trending', 'Paper Play'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_003'])
    def test_004(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_opus
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_004'])
    def test_005(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_opus
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_005'])
    def test_006(self):
        """Select the 04:50 video → Show '1/40 files · Video 04:50 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_0450)
        value = page.wait_counter('1/40 files · Video 04:50 / 05:00')
        assert value == '1/40 files · Video 04:50 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_006'])
    def test_007(self):
        """Tap the 05:00 video → Show 'Videos can be up to 05:00 in total for this template.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_0500)
        toast = page.wait_toast()
        assert toast == 'Videos can be up to 05:00 in total for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_007'])
    def test_008(self):
        """Check the counter → Show '1/40 files · Video 04:50 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('1/40 files · Video 04:50 / 05:00')
        assert value == '1/40 files · Video 04:50 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_007'])
    def test_009(self):
        """Select the 6-second video → Show '2/40 files · Video 04:56 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_6S)
        value = page.wait_counter('2/40 files · Video 04:56 / 05:00')
        assert value == '2/40 files · Video 04:56 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_009'])
    def test_010(self):
        """Tap remove button on the 6-second video → Show '1/40 files · Video 04:50 / 05:00'"""
        page = self.reel_creator_opus
        assert page.remove_last_pick(), 'No X on the last file of the bottom panel'
        value = page.wait_counter('1/40 files · Video 04:50 / 05:00')
        assert value == '1/40 files · Video 04:50 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_010'])
    def test_011(self):
        """Select a 5-second video → Show '2/40 files · Video 04:55 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[0])
        value = page.wait_counter('2/40 files · Video 04:55 / 05:00')
        assert value == '2/40 files · Video 04:55 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_011'])
    def test_012(self):
        """Tap the 6-second video → Show 'Videos can be up to 05:00 in total for this template.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_6S)
        toast = page.wait_toast()
        assert toast == 'Videos can be up to 05:00 in total for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_012'])
    def test_013(self):
        """Check the counter → Show '2/40 files · Video 04:55 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('2/40 files · Video 04:55 / 05:00')
        assert value == '2/40 files · Video 04:55 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_012'])
    def test_014(self):
        """Select another 5-second video → Show '3/40 files · Video 05:00 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[1])
        value = page.wait_counter('3/40 files · Video 05:00 / 05:00')
        assert value == '3/40 files · Video 05:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_014'])
    def test_015(self):
        """Wait for the toast to go → No toast is shown"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_015'])
    def test_016(self):
        """Tap a third 5-second video → Show 'Videos can be up to 05:00 in total for this template.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[2])
        toast = page.wait_toast()
        assert toast == 'Videos can be up to 05:00 in total for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_016'])
    def test_017(self):
        """Check the counter → Show '3/40 files · Video 05:00 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('3/40 files · Video 05:00 / 05:00')
        assert value == '3/40 files · Video 05:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_016'])
    def test_018(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_018'])
    def test_019(self):
        """Select a photo → Show '4/40 files · Video 05:00 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(PHOTOS[0])
        type(self).photo_toast = page.wait_toast(timeout=1)
        value = page.wait_counter('4/40 files · Video 05:00 / 05:00')
        assert value == '4/40 files · Video 05:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_019'])
    def test_020(self):
        """Check for a toast → No toast was shown"""
        assert type(self).photo_toast == '', f"A toast showed: '{type(self).photo_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_019'])
    def test_021(self):
        """Select a second photo → Show '5/40 files · Video 05:00 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(PHOTOS[1])
        value = page.wait_counter('5/40 files · Video 05:00 / 05:00')
        assert value == '5/40 files · Video 05:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_021'])
    def test_022(self):
        """Tap back button and 'Use' again → Show '0/40 files · Video 00:00 / 05:00'"""
        page = self.reel_creator_opus
        assert page.reopen_add_media(), "'Add Media' not opened again"
        value = page.wait_counter('0/40 files · Video 00:00 / 05:00')
        assert value == '0/40 files · Video 00:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_022'])
    def test_023(self):
        """Select the 04:50 and the 6-second videos → Show '2/40 files · Video 04:56 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_0450, VIDEO_6S)
        value = page.wait_counter('2/40 files · Video 04:56 / 05:00')
        assert value == '2/40 files · Video 04:56 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_023'])
    def test_024(self):
        """Select 38 photos → Show '40/40 files · Video 04:56 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(*PHOTOS[:38])
        value = page.wait_counter('40/40 files · Video 04:56 / 05:00')
        assert value == '40/40 files · Video 04:56 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_024'])
    def test_025(self):
        """Tap a 5-second video → Show 'You've reached the limit of 40 files and 05:00 of video.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[0])
        toast = page.wait_toast()
        assert toast == "You've reached the limit of 40 files and 05:00 of video.", f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_025'])
    def test_026(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_026'])
    def test_027(self):
        """Tap a photo that is not selected → Show 'You can add up to 40 files for this template.'"""
        page = self.reel_creator_opus
        self._pick(PHOTOS[38])
        toast = page.wait_toast()
        assert toast == 'You can add up to 40 files for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_027'])
    def test_028(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_028'])
    def test_029(self):
        """Tap the 3-second video → Show 'You can add up to 40 files for this template.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_3S)
        toast = page.wait_toast()
        assert toast == 'You can add up to 40 files for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_029'])
    def test_030(self):
        """Check the counter → Show '40/40 files · Video 04:56 / 05:00'"""
        page = self.reel_creator_opus
        value = page.wait_counter('40/40 files · Video 04:56 / 05:00')
        assert value == '40/40 files · Video 04:56 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_029'])
    def test_031(self):
        """Tap back button and 'Use' again → Show '0/40 files · Video 00:00 / 05:00'"""
        page = self.reel_creator_opus
        assert page.reopen_add_media(), "'Add Media' not opened again"
        value = page.wait_counter('0/40 files · Video 00:00 / 05:00')
        assert value == '0/40 files · Video 00:00 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_031'])
    def test_032(self):
        """Select two 5-second videos → Show '2/40 files · Video 00:10 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(*VIDEO_5S[:2])
        value = page.wait_counter('2/40 files · Video 00:10 / 05:00')
        assert value == '2/40 files · Video 00:10 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_032'])
    def test_033(self):
        """Select 37 photos → Show '39/40 files · Video 00:10 / 05:00'"""
        page = self.reel_creator_opus
        type(self).fill_toasts = []
        for name in PHOTOS[:37]:
            self._pick(name)
            toast = page.wait_toast(timeout=0.3)
            if toast:
                type(self).fill_toasts.append(f'{name}: {toast}')
        value = page.wait_counter('39/40 files · Video 00:10 / 05:00')
        assert value == '39/40 files · Video 00:10 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_033'])
    def test_034(self):
        """Check for a toast → No toast was shown"""
        assert not type(self).fill_toasts, f'Toasts on the way to 39 files: {type(self).fill_toasts}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_033'])
    def test_035(self):
        """Select one more photo → Show '40/40 files · Video 00:10 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(PHOTOS[37])
        value = page.wait_counter('40/40 files · Video 00:10 / 05:00')
        assert value == '40/40 files · Video 00:10 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_035'])
    def test_036(self):
        """Tap a photo that is not selected → Show 'You can add up to 40 files for this template.'"""
        page = self.reel_creator_opus
        self._pick(PHOTOS[38])
        toast = page.wait_toast()
        assert toast == 'You can add up to 40 files for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_036'])
    def test_037(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_037'])
    def test_038(self):
        """Tap a 5-second video that is not selected → Show 'You can add up to 40 files for this template.'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[2])
        toast = page.wait_toast()
        assert toast == 'You can add up to 40 files for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_038'])
    def test_039(self):
        """Tap two more files quickly → Show '40/40 files · Video 00:10 / 05:00'"""
        page = self.reel_creator_opus
        self._pick(VIDEO_5S[3], PHOTOS[39])
        value = page.wait_counter('40/40 files · Video 00:10 / 05:00')
        assert value == '40/40 files · Video 00:10 / 05:00', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_039'])
    def test_040(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_opus
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_file_and_video_limits::test_040'])
    def test_041(self):
        """Tap 'Next' → Show '40/40' on the preview page"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened with 40 files'
        value = page.wait_media_counter('40/40')
        assert value == '40/40', f"The counter reads '{value}'"


class Test_reel_creator_opus_generation:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_opus = ReelCreatorOpusPage(driver)

    def _pick(self, *names):
        """Pick files of the test album by name, in this order, each looked for from the top of its type tab."""
        page = self.reel_creator_opus
        for name in names:
            kind = 'Video' if name.endswith('mp4') else 'Photo'
            assert page.list_from_top(kind), f"'{kind}' tab not selected"
            assert self.media.select_file_name(name), f'{name} not found in Add Media'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_001'])
    def test_002(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_002'])
    def test_003(self):
        """Open template 'Paper Play' → Enter template preview"""
        page = self.reel_creator_opus
        assert page.open_template('Trending', 'Paper Play'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_003'])
    def test_004(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_opus
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_004'])
    def test_005(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_opus
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_005'])
    def test_006(self):
        """Select four videos and six photos → Ten files are selected"""
        page = self.reel_creator_opus
        self._pick(CLIP_1, CLIP_2, CLIP_3, CLIP_4, *PHOTOS[:6])
        assert page.picked_count() == 10, f"The counter reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_006'])
    def test_007(self):
        """Tap 'Next' → Enter preview page"""
        page = self.reel_creator_opus
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_007'])
    def test_008(self):
        """Check the output length → Length is shown"""
        page = self.reel_creator_opus
        type(self).length = page.seconds(page.text_of(page.PAGE_LENGTH))
        assert type(self).length, f"The length reads '{page.text_of(page.PAGE_LENGTH)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_007'])
    def test_009(self):
        """Check 'Language' → Show 'English (United States)'"""
        page = self.reel_creator_opus
        value = page.language()
        assert value.startswith('English'), f"'Language' reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_007'])
    def test_010(self):
        """Check the price → Price is shown"""
        page = self.reel_creator_opus
        type(self).price = page.price()
        assert type(self).price, f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_007'])
    def test_011(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_opus
        type(self).balance = page.credit_balance()
        assert type(self).balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"
        assert type(self).balance >= type(self).price, f'{type(self).balance} credits do not pay for {type(self).price}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_007'])
    def test_012(self):
        """Tap 'Generate' → Enter Recent Task"""
        page = self.reel_creator_opus
        # The one generation of the checklist: every other generating case stops before this tap
        assert page.tap_generate(), "Cannot tap 'Generate'"
        type(self).generate_toast = page.wait_toast(timeout=1)
        assert page.is_on_recent_task(timeout=30), 'Recent Task not opened after Generate'
        type(self).first_card = page.top_card()

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_013(self):
        """Check for a toast after 'Generate' → No toast was shown"""
        assert type(self).generate_toast == '', f"A toast showed: '{type(self).generate_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_014(self):
        """Check for a leave message → No 'View later' or 'Create another one'"""
        page = self.reel_creator_opus
        for text in ('View later', 'Create another one', "let you know when it's ready"):
            assert not page.has_text(text), f"'{text}' is shown after Generate"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_015(self):
        """Check the new task → Show 'Processing...'"""
        page = self.reel_creator_opus
        card = type(self).first_card
        # Right after the tap the card may read 'Retry' for some seconds while the files upload (Opus KF-020)
        deadline = time.time() + 30
        while not card['mask'].startswith('Processing') and time.time() < deadline:
            time.sleep(1)
            card = page.top_card()
        type(self).first_card = card
        type(self).tasks = page.task_ids()
        assert card['mask'].startswith('Processing'), f'The newest card reads {card}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_016(self):
        """Check the title → Show 'Reel Creator'"""
        page = self.reel_creator_opus
        value = page.text_of(page.TASK_TITLE)
        assert value == 'Reel Creator', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_017(self):
        """Check 'Select' → Show 'Select'"""
        page = self.reel_creator_opus
        value = page.text_of(page.TASK_SELECT)
        assert value == 'Select', f"The button reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_018(self):
        """Check the notice → Show the one-year cloud storage notice"""
        page = self.reel_creator_opus
        value = page.text_of(page.TASK_NOTICE)
        assert value == CLOUD_NOTICE, f"The notice reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_019(self):
        """Check the thumbnail of the new task → Thumbnail is shown"""
        page = self.reel_creator_opus
        assert page.has_top_thumbnail(), 'The newest card has no thumbnail'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_020(self):
        """Check the date of the new task → Show today's date"""
        today = self.driver.get_device_time('YYYY/MM/DD')
        value = type(self).first_card['date']
        assert value == today, f"The card's date is '{value}', the phone's {today}"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_021(self):
        """Check the name of the new task → Show 'Paper Play'"""
        value = type(self).first_card['name']
        assert value.startswith('Paper Play'), f"The card's name is '{value}'"   # the app may add a counter (KP-125)

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_022(self):
        """Check the length of the new task → Show the length of the template"""
        page = self.reel_creator_opus
        value = type(self).first_card['length']
        assert page.seconds(value) == type(self).length, f"The card's length is '{value}', the template's {type(self).length} s"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_012'])
    def test_023(self):
        """Stay on Recent Task for one minute → New task is still in the list"""
        page = self.reel_creator_opus
        # What the card shows meanwhile is judged in the class's last steps
        type(self).watch = page.watch_top_card(60)
        assert page.task_ids()[:1] == type(self).tasks[:1], f'The newest card changed: {page.task_ids()[:1]}, was {type(self).tasks[:1]}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_023'])
    def test_024(self):
        """Tap home button → Back to launcher"""
        page = self.reel_creator_opus
        assert page.task_home(), 'Cannot tap the home button of Recent Task'
        assert page.is_on_launcher(timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_024'])
    def test_025(self):
        """Tap 'Image to Video' → Enter 'Image to Video'"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Image to Video'), "Shortcut 'Image to Video' not found on the launcher"
        assert page.open_i2v(), "'Image to Video' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_025'])
    def test_026(self):
        """Wait for one minute → 'Image to Video' stays open"""
        page = self.reel_creator_opus
        assert page.stay_on_i2v(60), "'Image to Video' was left"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_026'])
    def test_027(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_opus
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_027'])
    def test_028(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_opus
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_028'])
    def test_029(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_opus
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_029'])
    def test_030(self):
        """Check credit button → Balance is lower by the price"""
        page = self.reel_creator_opus
        expected = type(self).balance - type(self).price
        balance = page.wait_artwork_balance(expected)
        assert balance == expected, f'Balance {balance}, expected {type(self).balance} - {type(self).price} = {expected}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_029'])
    def test_031(self):
        """Tap the 'Reel Creator' block → Enter Recent Task"""
        page = self.reel_creator_opus
        assert page.find_artwork_row(), "No 'Reel Creator' block on My Artwork"
        assert page.open_artwork_row(), 'Recent Task not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_031'])
    def test_032(self):
        """Check the new task → Same task is processing or finished"""
        page = self.reel_creator_opus
        card = page.top_card()
        assert (card['name'], card['date']) == type(self).tasks[0], f'The newest card is {card}, was {type(self).tasks[0]}'
        assert card['mask'].startswith('Processing') or card['action'] == 'View', f'The card reads {card}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_031'])
    def test_033(self):
        """Check the number of tasks → No extra task"""
        page = self.reel_creator_opus
        tasks = page.task_ids()
        assert tasks == type(self).tasks, f'Tasks {tasks}, were {type(self).tasks}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_031'])
    def test_034(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_opus
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_034'])
    def test_035(self):
        """Wait for the completion notice → Notice is shown on the launcher"""
        page = self.reel_creator_opus
        type(self).notice = page.wait_notice()
        assert type(self).notice['text'], 'No completion notice within 25 minutes'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_035'])
    def test_036(self):
        """Check the text of the notice → Show the 'Reel Creator task has been completed' message"""
        value = type(self).notice['text']
        assert value == NOTICE, f"The notice reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_035'])
    def test_037(self):
        """Check the picture of the notice → Picture is shown"""
        assert type(self).notice['picture'], 'No picture on the notice'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_035'])
    def test_038(self):
        """Check the buttons of the notice → Show 'Close' and 'View'"""
        buttons = (type(self).notice['close'], type(self).notice['view'])
        assert buttons == ('Close', 'View'), f'The buttons read {buttons}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_035'])
    def test_039(self):
        """Tap 'View' on the notice → Enter result page"""
        page = self.reel_creator_opus
        assert page.tap_notice_view(), "Cannot tap 'View' on the notice"
        assert page.is_on_result(), 'Result page not opened from the notice'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_039'])
    def test_040(self):
        """Tap back button → Back to Recent Task"""
        page = self.reel_creator_opus
        assert page.result_back(), 'Cannot tap back on the result page'
        assert page.is_on_recent_task(), f'Not on Recent Task: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_040'])
    def test_041(self):
        """Check the new task → Show 'View'"""
        page = self.reel_creator_opus
        action = page.wait_top_card_done(timeout=60)
        assert action == 'View', f"The card's button reads '{action}'"
        assert page.top_card()['name'] == type(self).tasks[0][0], f'The newest card is {page.top_card()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_040'])
    def test_042(self):
        """Tap 'View' → Enter result page"""
        page = self.reel_creator_opus
        assert page.tap_view(), "No card with 'View' in Recent Task"
        assert page.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_042'])
    def test_043(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        page = self.reel_creator_opus
        type(self).gallery_before = page.newest_saved_video()
        toast = page.tap_save()
        assert toast == 'Saved to Gallery', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_043'])
    def test_044(self):
        """Check the gallery → New video is saved"""
        page = self.reel_creator_opus
        type(self).saved = page.wait_new_saved_video(type(self).gallery_before)
        assert type(self).saved, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_043'])
    def test_045(self):
        """Check the length of the saved video → Same length as the template"""
        seconds = type(self).saved['duration_ms'] / 1000
        assert abs(seconds - type(self).length) <= 1, f'The saved video is {seconds:.1f} s, the template {type(self).length} s'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_043'])
    def test_046(self):
        """Check the ratio of the saved video → Ratio is 9:16"""
        width, height = type(self).saved['width'], type(self).saved['height']
        assert abs(width / height - 9 / 16) <= 0.01, f'The saved video is {width} x {height}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_043'])
    def test_047(self):
        """Go back to launcher → Launcher is shown"""
        page = self.reel_creator_opus
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_047'])
    def test_048(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_opus
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_048'])
    def test_049(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_opus
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_049'])
    def test_050(self):
        """Check credit button → Price was charged only once"""
        page = self.reel_creator_opus
        expected = type(self).balance - type(self).price
        balance = page.wait_artwork_balance(expected)
        assert balance == expected, f'Balance {balance}, expected {type(self).balance} - {type(self).price} = {expected}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_049'])
    def test_051(self):
        """Check the time left on the new task → Card showed 'N minutes left'"""
        # Fails on 17.0.0 (2612151): no time left and an empty, still bar until 'View' (DRA262612P0189, proposed Won't Fix, KP-272)
        assert re.match(r'\d+ minutes? left', type(self).watch['left']), f"Time left read in the first minute: '{type(self).watch['left']}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_generation::test_049'])
    def test_052(self):
        """Check the progress of the new task → Card never stood still over 10 seconds"""
        # Fails on 17.0.0 (2612151): no time left and an empty, still bar until 'View' (DRA262612P0189, proposed Won't Fix, KP-272)
        assert type(self).watch['still'] <= 10, f"Nothing on the card changed for {type(self).watch['still']:.0f} s"


class Test_reel_creator_opus_from_launcher_my_artwork:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_opus = ReelCreatorOpusPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_001'])
    def test_002(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_opus
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_002'])
    def test_003(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_opus
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_003'])
    def test_004(self):
        """Scroll to 'Reel Creator' → Show 'Reel Creator' block"""
        page = self.reel_creator_opus
        assert page.find_artwork_row(), "No 'Reel Creator' block on My Artwork"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_004'])
    def test_005(self):
        """Check the name of the block → Show 'Reel Creator'"""
        page = self.reel_creator_opus
        names = page.texts_of(page.ARTWORK_CATEGORY)
        assert 'Reel Creator' in names, f'Blocks shown: {names}'
        assert 'Cinematic Reel Creator' not in names, f'A block still has the old name: {names}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_004'])
    def test_006(self):
        """Check the number of tiles → Thumbnails are shown"""
        page = self.reel_creator_opus
        count = page.artwork_tile_count()
        assert count >= 3, f"The 'Reel Creator' block shows {count} tile(s)"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_004'])
    def test_007(self):
        """Check the last tile → Show '+N' for the rest"""
        page = self.reel_creator_opus
        value = page.artwork_more()
        assert re.fullmatch(r'\+ ?\d+', value), f"The last tile reads '{value}': fewer than five Reel Creator tasks on the account?"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_004'])
    def test_008(self):
        """Check the pictures of the tiles → No tile is blank"""
        page = self.reel_creator_opus
        blank = page.blank_artwork_tiles()
        assert page.artwork_tile_count() and not blank, f'Blank tiles (from the left): {blank}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_004'])
    def test_009(self):
        """Tap the 'Reel Creator' block → Enter Recent Task"""
        page = self.reel_creator_opus
        assert page.open_artwork_row(), 'Recent Task not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_009'])
    def test_010(self):
        """Check the title → Show 'Reel Creator'"""
        page = self.reel_creator_opus
        value = page.text_of(page.TASK_TITLE)
        assert value == 'Reel Creator', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_009'])
    def test_011(self):
        """Tap 'View' on a finished task → Enter result page"""
        page = self.reel_creator_opus
        assert page.tap_view(), "No card with 'View' in Recent Task"
        assert page.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_011'])
    def test_012(self):
        """Tap back button → Back to Recent Task"""
        page = self.reel_creator_opus
        assert page.result_back(), 'Cannot tap back on the result page'
        assert page.is_on_recent_task(), f'Not on Recent Task: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_from_launcher_my_artwork::test_012'])
    def test_013(self):
        """Tap back button → Back to 'My Artwork'"""
        page = self.reel_creator_opus
        assert page.task_back(), 'Cannot tap back on Recent Task'
        assert page.is_on_my_artwork(), "'My Artwork' not shown"


@pytest.mark.reset_app
class Test_reel_creator_opus_first_entry:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_opus = ReelCreatorOpusPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        page = self.reel_creator_opus
        # The class starts from cleared app data (@pytest.mark.reset_app): get past the first-launch screens
        page.pass_first_launch()
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_001'])
    def test_002(self):
        """Check shortcut 'Reel Creator' → Show 'Reel Creator'"""
        page = self.reel_creator_opus
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert self.base.is_exist(page.LAUNCHER_ENTRY), "No shortcut reads exactly 'Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_001'])
    def test_003(self):
        """Check shortcut 'Cinematic Reel Creator' → Old name is not shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.LAUNCHER_ENTRY), "No shortcut reads 'Reel Creator'"
        assert not self.base.is_exist(page.LAUNCHER_OLD_ENTRY, timeout=1), "A shortcut still reads 'Cinematic Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_001'])
    def test_004(self):
        """Check the badge of 'Reel Creator' → Show 'NEW' badge"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.LAUNCHER_NEW_BADGE), "No 'NEW' badge on shortcut 'Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_001'])
    def test_005(self):
        """Tap 'Reel Creator' → Demo page opens"""
        page = self.reel_creator_opus
        opened = page.open_from_launcher()
        assert opened == 'demo', f"'Reel Creator' opened '{opened or 'nothing'}', not the Demo page"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_006(self):
        """Check the area above the Demo page → Dimmed area is shown above the panel"""
        page = self.reel_creator_opus
        dim, text = self.base.find(page.DEMO_DIM), self.base.find(page.DEMO_TITLE)
        assert dim and text, 'The Demo page has no dimmed area or no title'
        top = text.rect['y'] - dim.rect['y']
        assert top >= 0.1 * self.driver.get_window_size()['height'], f'The Demo page starts {top} px under the top: no panel over the Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_007(self):
        """Check close button → Close button is shown"""
        page = self.reel_creator_opus
        assert self.base.is_exist(page.DEMO_CLOSE), 'No close button on the Demo page'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_008(self):
        """Check the title → Show 'What is Reel Creator?'"""
        page = self.reel_creator_opus
        value = page.text_of(page.DEMO_TITLE)
        assert value == 'What is Reel Creator?', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_009(self):
        """Check the text → Show 'Pick a template, add your media, and AI turns it into a reel.'"""
        page = self.reel_creator_opus
        value = page.text_of(page.DEMO_TEXT)
        assert value == 'Pick a template, add your media, and AI turns it into a reel.', f"The text reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_010(self):
        """Check the demo video → Video starts by itself"""
        page = self.reel_creator_opus
        assert page.is_moving(page.DEMO_VIDEO), 'The demo video stands still'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_011(self):
        """Check 'Don't show again' → Not shown"""
        page = self.reel_creator_opus
        assert page.is_demo_open(timeout=2), 'Demo page not shown'
        assert not page.has_text('show again'), "The Demo page shows 'Don't show again'"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_012(self):
        """Check 'Each template tells you what to add' → Not shown"""
        page = self.reel_creator_opus
        assert page.is_demo_open(timeout=2), 'Demo page not shown'
        assert not page.has_text('Each template tells you'), "The Demo page shows the 'Each template tells you what to add' block"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_005'])
    def test_013(self):
        """Wait for the demo video to end → Video plays again without a tap"""
        page = self.reel_creator_opus
        # One loop took about 12 s in the runs: past 15 s the video is in its second loop
        end = time.time() + 15
        while time.time() < end:
            assert page.is_demo_open(timeout=2), 'The Demo page closed by itself'
            time.sleep(2)
        assert page.is_moving(page.DEMO_VIDEO), 'The demo video stopped after its first loop'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_013'])
    def test_014(self):
        """Tap close button → Enter Reel Creator Home"""
        page = self.reel_creator_opus
        assert page.close_demo(), 'Reel Creator Home not shown after closing the Demo page'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_014'])
    def test_015(self):
        """Open the first template of 'Trending' → Enter template preview"""
        page = self.reel_creator_opus
        # Read without a touch for 12 s: the hint is gone about 3 s after it appeared, so every check below reads this
        type(self).seen = page.open_first_card_and_watch('Trending')
        assert type(self).seen['opened'], 'Template preview not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_015'])
    def test_016(self):
        """Check the swipe hint → Show 'Swipe up and down to switch templates'"""
        assert type(self).seen['hint'], f"The hint was not shown: {type(self).seen}"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_015'])
    def test_017(self):
        """Check the hint after 3 seconds → Hint is gone by itself"""
        seconds = type(self).seen['hint_seconds']
        assert seconds is not None, f"The hint never went away: {type(self).seen}"
        assert seconds <= 5, f'The hint stayed {seconds:.1f} s'

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_015'])
    def test_018(self):
        """Check the example video → Video started to play"""
        assert type(self).seen['played'], f"The example video never moved: {type(self).seen}"

    @pytest.mark.dependency(depends=['Test_reel_creator_opus_first_entry::test_015'])
    def test_019(self):
        """Check the example video after the hint → Video kept playing"""
        # Fails on 17.0.0 (2612151): the example stands still 4 - 5 s right after the hint on most first entries (ISS-RCO-41, drafted)
        stall = type(self).seen['stall']
        assert stall < 2.5, f'The example video stood still for {stall:.1f} s'
