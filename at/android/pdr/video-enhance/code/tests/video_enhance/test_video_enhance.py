"""AI Video Enhance, spec agent v2 table pdr/video-enhance android v16, priority P1 (converted 2026-12-01, refreshed from run R5 2026-12-03).

Checklist: at/android/video-enhance/checklist.txt in the spec-agent-v2 repo; flow.json there names the
spec agent v2 case (TC-...) behind every step. Each class is one continuous walk that follows the segments of run
2026-12-01-r5-full (16.9.0, 2611301, Samsung SM-A5360), whose records it was written from (R4 for the
steps written before the refresh). Not run yet.

A check known to fail on that build is recorded where it happens and asserted in the last steps of its class, so
the steps after it still run.

Needs on the phone and account:
    - Signed in with a Pro account with credits (about 20: one generation of 8 and one cancelled upload of 4), except
      Test_ai_video_enhance_as_a_free_user_from_shortcut, which needs a Free account.
    - The Demo page never dismissed with 'Don't show again' on this install.
    - Nothing for file names: the launch flow turns Preferences > 'Display file name in library' on
      (MediaPickerPage.select_file_name needs it), so no class here uses skip_relaunch.
    - The AT material album (test_folder) with its own files (video.mp4, 20min.mp4 and
      'Project_02-02(3)_Full HD 1080p_HIGH_FR60.mp4' stand in for four of the spec agent v2's videos) and the 19
      videos made for these checks (12:30, 01:30, 00:30 and 3.96 s lengths, 1/24/29/50/59/120 fps, 360/480/718/722/900p,
      the 3.2 s 720p clip of the one generation), added on 2026-12-07 (the constants below).
    - ffprobe on the test computer, for the frame rate of saved videos.

Known failures on 16.9.0 (2611251, still in 2611301), asserted as the spec expects (marked '# Fails on' at the assertion):
    DRA262611P0115 (1 fps source), DRA262611P0078 (progress ring freezes), DRA262611P0096 (save toast wording),
    DRA262611P0076 (00:30 720p clip reads 00:31), the Credit Details entry name (open question R-203) and, from
    AI Magic, back on 'Add Media' skipping the Demo page (Q-9, eBug draft ISS-VEA-66).

One generation only (user, 2026-12-01): 'Enhance' is tapped once for a task that completes (Standard, Natural,
30fps, 1080p on the 3.2 s clip) and everything after the tap is judged on it; the other entries are walked to the
row before the tap (flow.json > partial says per case what that leaves out). The setting combinations are one walk
that taps one chip per combination (36 combinations, 35 taps) and checks the selected chips, that no chip is
disabled, the charge line and the price: the price proves the server rate of each combination is applied (user,
2026-12-03).

Not checked by this script: whether 'Result' looks enhanced over 'Original', a judgement of the picture; TC-042 / TC-214 (frame follows the handle during the drag), TC-095 (purchase) and TC-170 / TC-171 / TC-173
(a task that fails on the server, and its refund about 3 h later) are left out.
"""
import pytest

from src.core.locator_type import *
from src.core.file_names import *
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.timeline_page import TimelinePage
from src.pages.media_picker_page import MediaPickerPage
from src.pages.video_enhance_page import VideoEnhancePage

# Test material: the AT phones' album (test_folder, 00PDRa_Testing_Material). Each file stands in for a spec agent v2
# fixture video with every property its steps check (frame rate and size from the album's file data, 2026-12-04).
VIDEO_FPS30 = 'video.mp4'  # 30 fps, 1920 x 1080, 21.1 s (was ve-fps30-1080p)
VIDEO_0600_30 = VIDEO_FPS30  # Free user: only the CTA, price and 1080p charge line are checked (was ve-0600-1080p30)
VIDEO_FPS60 = 'Project_02-02(3)_Full HD 1080p_HIGH_FR60.mp4'  # 60 fps, 1920 x 1080, 5.4 s (was ve-fps60-1080p)
VIDEO_RES720 = '20min.mp4'  # 30 fps, 1280 x 720, 20 min (was ve-res720p)

# Videos made for these checks and added to the AT album (user, 2026-12-07): each tests a length, a boundary, a frame
# rate or a size the album had no file for. Made by spec-agent-v2 library/pdr/video-enhance/fixtures/make-videos.ts;
# handed to the AT coordinator as at/android/video-enhance/material/video-enhance-at-videos.zip.
VIDEO_1230_60 = 've-1230-1080p60.mp4'
VIDEO_1230_30 = 've-1230-1080p30.mp4'
VIDEO_0130_60 = 've-0130-1080p60.mp4'
VIDEO_0130_30 = 've-0130-1080p30.mp4'
VIDEO_0030_1080 = 've-0030-1080p30.mp4'
VIDEO_0030_720 = 've-0030-720p30.mp4'
VIDEO_000396 = 've-000396-1080p30.mp4'
VIDEO_000320 = 've-real-000320-720p30.mp4'
VIDEO_FPS1 = 've-fps1-1080p.mp4'
VIDEO_FPS24 = 've-fps24-1080p.mp4'
VIDEO_FPS29 = 've-fps29-1080p.mp4'
VIDEO_FPS50 = 've-fps50-1080p.mp4'
VIDEO_FPS59 = 've-fps59-1080p.mp4'
VIDEO_FPS120 = 've-fps120-1080p.mp4'
VIDEO_RES360 = 've-res360p.mp4'
VIDEO_RES480 = 've-res480p.mp4'
VIDEO_RES718 = 've-res718p.mp4'
VIDEO_RES722 = 've-res722p.mp4'
VIDEO_RES900 = 've-res900p.mp4'


class Test_ai_video_enhance_from_shortcut:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_001'])
    def test_002(self):
        """Tap shortcut 'Video Enhance' → Enter Demo page"""
        assert self.home.find_shortcut('Video Enhance'), "Shortcut 'Video Enhance' not found on the launcher"
        assert self.base.click(text_('Video Enhance')), "Cannot tap shortcut 'Video Enhance'"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_002'])
    def test_003(self):
        """Check the title → Show 'AI Video Enhance'"""
        value = self.video_enhance.demo_title()
        assert value == 'AI Video Enhance', f"the title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_002'])
    def test_004(self):
        """Check back button → Back button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_BACK), 'back button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_002'])
    def test_005(self):
        """Check the sample video → Sample video is shown"""
        assert self.base.is_exist(self.video_enhance.DEMO_PREVIEW), 'the sample video not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_002'])
    def test_006(self):
        """Check the 'Don't show again' box → Check box is not selected"""
        box = self.base.find(self.video_enhance.DONT_SHOW_AGAIN)
        assert box is not None, "'Don't show again' not shown"
        assert box.get_attribute('checked') == 'false', "'Don't show again' is already ticked"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_002'])
    def test_007(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_007'])
    def test_008(self):
        """Check the tabs → Only 'Video' tab is shown"""
        assert self.base.is_exist(self.video_enhance.PICKER_VIDEO_TAB), "'Video' tab not shown"
        assert not self.base.is_exist(id_('photo_switch'), timeout=1), "'Photo' tab is offered"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_007'])
    def test_009(self):
        """Tap the 12:30 1080p 60fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_1230_60), f'{VIDEO_1230_60} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_010(self):
        """Check 'Next' button → No 'Next' button"""
        assert not self.base.is_exist(id_('mediaPickerStoryboardOK'), timeout=1), "A 'Next' button is shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_011(self):
        """Check the preview time → Show '00:00/12:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/12:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_012(self):
        """Check the title → Title is 'AI Video Enhance'"""
        value = self.video_enhance.text_of(self.video_enhance.TITLE)
        assert value == 'AI Video Enhance', f"Panel title is '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_013(self):
        """Check back button → Back button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_BACK), 'back button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_014(self):
        """Check credit button → Show the balance"""
        assert self.video_enhance.credit_balance() is not None, 'Credit pill shows no balance'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_015(self):
        """Check recent task button → Recent task button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_HISTORY), 'recent task button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_016(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_017(self):
        """Check play button → Play button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_PLAY), 'play button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_018(self):
        """Check full screen button → Full screen button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_FULL_SCREEN), 'full screen button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_019(self):
        """Check 'Selected Length' → Show '08:00'"""
        value = self.video_enhance.selected_length()
        assert value == '08:00', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_020(self):
        """Check the trim bar → Trim bar is shown"""
        assert self.base.is_exist(self.video_enhance.TRIM_TRACK), 'the trim bar not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_021(self):
        """Check 'Mode' → Show 'Standard' and 'Professional'"""
        for name in ('Standard', 'Professional'):
            assert self.video_enhance.show_chip(name), f"Chip '{name}' not shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_022(self):
        """Check 'Enhancement style' → Show 'Natural' and 'Sharp'"""
        for name in ('Natural', 'Sharp'):
            assert self.video_enhance.show_chip(name), f"Chip '{name}' not shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_023(self):
        """Check 'fps' → Show '30fps', '60fps' and '120fps'"""
        for name in ('30fps', '60fps', '120fps'):
            assert self.video_enhance.show_chip(name), f"Chip '{name}' not shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_024(self):
        """Check 'Resolution' → Show '720p', '1080p' and '4K'"""
        for name in ('720p', '1080p', '4K'):
            assert self.video_enhance.show_chip(name), f"Chip '{name}' not shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_025(self):
        """Check '2K' → No '2K' option"""
        assert not self.base.is_exist(text_('2K'), timeout=1), "A '2K' chip is shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_026(self):
        """Check the CTA → 'Enhance' button is enabled"""
        assert self.video_enhance.is_cta_enhance(), "CTA is not 'Enhance' with a price (is the account Pro?)"
        assert self.video_enhance.is_cta_enabled(), 'CTA is disabled'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_027(self):
        """Check the price → Show '960'"""
        value = self.video_enhance.cta_price()
        assert value == 960, f'CTA price is {value}, expected 960'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_028(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_029(self):
        """Check unlock button → No 'Unlock Pro to Enhance'"""
        assert not self.base.is_exist(self.video_enhance.CTA_UNLOCK, timeout=1), 'An unlock action is shown to a Pro account'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_009'])
    def test_030(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_030'])
    def test_031(self):
        """Tap the 12:30 1080p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_1230_30), f'{VIDEO_1230_30} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_031'])
    def test_032(self):
        """Check the preview time → Show '00:00/12:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/12:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_031'])
    def test_033(self):
        """Check 'Selected Length' → Show '08:00'"""
        value = self.video_enhance.selected_length()
        assert value == '08:00', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_031'])
    def test_034(self):
        """Check 'Mode' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_selected('Standard'), f"'Standard' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_031'])
    def test_035(self):
        """Trim the selection to 00:30-05:30 → 'Selected Length' shows '05:00'"""
        assert self.video_enhance.trim_to_range(30, 330), f"Selected Length is '{self.video_enhance.selected_length()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_035'])
    def test_036(self):
        """Check 'Professional' → Button is enabled"""
        assert self.video_enhance.is_chip_enabled('Professional'), "'Professional' looks disabled before the tap"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_035'])
    def test_037(self):
        """Tap 'Professional' → Pop up toast shows 'Professional supports clips up to 2:30. Shorten your selection to switch.'"""
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        toast = self.video_enhance.wait_toast()
        assert toast == 'Professional supports clips up to 2:30. Shorten your selection to switch.', f"Toast is '{toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_037'])
    def test_038(self):
        """Check 'Mode' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_selected('Standard'), f"'Standard' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_037'])
    def test_039(self):
        """Check 'Selected Length' → Show '05:00'"""
        value = self.video_enhance.selected_length()
        assert value == '05:00', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_037'])
    def test_040(self):
        """Drag right trim handle to '02:20' → 'Selected Length' shows '02:20'"""
        assert self.video_enhance.trim_to_length(140), f"Selected Length is '{self.video_enhance.selected_length()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_040'])
    def test_041(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_041'])
    def test_042(self):
        """Check '1080p' → '1080p' is not selected"""
        assert not self.video_enhance.is_chip_selected('1080p'), "'1080p' is still selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_041'])
    def test_043(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_041'])
    def test_044(self):
        """Check the price → Show '140'"""
        value = self.video_enhance.cta_price()
        assert value == 140, f'CTA price is {value}, expected 140'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_041'])
    def test_045(self):
        """Tap 'Professional' → No toast"""
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        toast = self.video_enhance.wait_toast(timeout=2)
        assert not toast, f"A toast shows: '{toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_045'])
    def test_046(self):
        """Check 'Mode' → 'Professional' is selected"""
        assert self.video_enhance.is_chip_selected('Professional'), f"'Professional' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_045'])
    def test_047(self):
        """Check 'Selected Length' → Show '02:20'"""
        value = self.video_enhance.selected_length()
        assert value == '02:20', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_045'])
    def test_048(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_045'])
    def test_049(self):
        """Check the price → Show '280'"""
        value = self.video_enhance.cta_price()
        assert value == 280, f'CTA price is {value}, expected 280'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_045'])
    def test_050(self):
        """Tap 'Standard' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_enabled('Standard'), "'Standard' is disabled"
        assert self.video_enhance.select_chip('Standard'), "'Standard' not found"
        assert self.video_enhance.is_chip_selected('Standard'), "'Standard' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_050'])
    def test_051(self):
        """Check 'Selected Length' → Show '02:20'"""
        value = self.video_enhance.selected_length()
        assert value == '02:20', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_050'])
    def test_052(self):
        """Check the price → Show '140'"""
        value = self.video_enhance.cta_price()
        assert value == 140, f'CTA price is {value}, expected 140'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_050'])
    def test_053(self):
        """Drag right trim handle to '02:29' → 'Selected Length' shows '02:29'"""
        assert self.video_enhance.trim_to_length(149), f"Selected Length is '{self.video_enhance.selected_length()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_053'])
    def test_054(self):
        """Check the price → Show '149'"""
        value = self.video_enhance.cta_price()
        assert value == 149, f'CTA price is {value}, expected 149'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_053'])
    def test_055(self):
        """Tap 'Professional' → No toast"""
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        toast = self.video_enhance.wait_toast(timeout=2)
        assert not toast, f"A toast shows: '{toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_055'])
    def test_056(self):
        """Check 'Mode' → 'Professional' is selected"""
        assert self.video_enhance.is_chip_selected('Professional'), f"'Professional' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_055'])
    def test_057(self):
        """Check 'Selected Length' → Show '02:29'"""
        value = self.video_enhance.selected_length()
        assert value == '02:29', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_055'])
    def test_058(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_055'])
    def test_059(self):
        """Check the price → Show '298'"""
        value = self.video_enhance.cta_price()
        assert value == 298, f'CTA price is {value}, expected 298'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_055'])
    def test_060(self):
        """Tap 'Standard' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_enabled('Standard'), "'Standard' is disabled"
        assert self.video_enhance.select_chip('Standard'), "'Standard' not found"
        assert self.video_enhance.is_chip_selected('Standard'), "'Standard' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_060'])
    def test_061(self):
        """Check 'Selected Length' → Show '02:29'"""
        value = self.video_enhance.selected_length()
        assert value == '02:29', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_060'])
    def test_062(self):
        """Check the price → Show '149'"""
        value = self.video_enhance.cta_price()
        assert value == 149, f'CTA price is {value}, expected 149'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_060'])
    def test_063(self):
        """Drag right trim handle to '02:30' → 'Selected Length' shows '02:30'"""
        assert self.video_enhance.trim_to_length(150), f"Selected Length is '{self.video_enhance.selected_length()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_063'])
    def test_064(self):
        """Check the price → Show '150'"""
        value = self.video_enhance.cta_price()
        assert value == 150, f'CTA price is {value}, expected 150'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_063'])
    def test_065(self):
        """Tap 'Professional' → No toast"""
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        toast = self.video_enhance.wait_toast(timeout=2)
        assert not toast, f"A toast shows: '{toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_065'])
    def test_066(self):
        """Check 'Mode' → 'Professional' is selected"""
        assert self.video_enhance.is_chip_selected('Professional'), f"'Professional' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_065'])
    def test_067(self):
        """Check 'Selected Length' → Show '02:30'"""
        value = self.video_enhance.selected_length()
        assert value == '02:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_065'])
    def test_068(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_065'])
    def test_069(self):
        """Check the price → Show '300'"""
        value = self.video_enhance.cta_price()
        assert value == 300, f'CTA price is {value}, expected 300'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_065'])
    def test_070(self):
        """Tap 'Standard' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_enabled('Standard'), "'Standard' is disabled"
        assert self.video_enhance.select_chip('Standard'), "'Standard' not found"
        assert self.video_enhance.is_chip_selected('Standard'), "'Standard' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_070'])
    def test_071(self):
        """Check 'Selected Length' → Show '02:30'"""
        value = self.video_enhance.selected_length()
        assert value == '02:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_070'])
    def test_072(self):
        """Check the price → Show '150'"""
        value = self.video_enhance.cta_price()
        assert value == 150, f'CTA price is {value}, expected 150'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_070'])
    def test_073(self):
        """Drag right trim handle to '02:31' → 'Selected Length' shows '02:31'"""
        assert self.video_enhance.trim_to_length(151), f"Selected Length is '{self.video_enhance.selected_length()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_073'])
    def test_074(self):
        """Check the price → Show '151'"""
        value = self.video_enhance.cta_price()
        assert value == 151, f'CTA price is {value}, expected 151'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_073'])
    def test_075(self):
        """Tap 'Professional' → Pop up toast shows 'Professional supports clips up to 2:30. Shorten your selection to switch.'"""
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        toast = self.video_enhance.wait_toast()
        assert toast == 'Professional supports clips up to 2:30. Shorten your selection to switch.', f"Toast is '{toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_075'])
    def test_076(self):
        """Check 'Mode' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_selected('Standard'), f"'Standard' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_075'])
    def test_077(self):
        """Check 'Selected Length' → Show '02:31'"""
        value = self.video_enhance.selected_length()
        assert value == '02:31', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_075'])
    def test_078(self):
        """Check the price → Show '151'"""
        value = self.video_enhance.cta_price()
        assert value == 151, f'CTA price is {value}, expected 151'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_075'])
    def test_079(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_079'])
    def test_080(self):
        """Tap the 01:30 1080p 60fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0130_60), f'{VIDEO_0130_60} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_081(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_082(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_083(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_084(self):
        """Check 'Mode' → 'Standard' is selected"""
        assert self.video_enhance.is_chip_selected('Standard'), f"'Standard' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_085(self):
        """Check 'Enhancement style' → 'Natural' is selected"""
        assert self.video_enhance.is_chip_selected('Natural'), f"'Natural' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_080'])
    def test_086(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_086'])
    def test_087(self):
        """Tap the 50 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS50), f'{VIDEO_FPS50} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_087'])
    def test_088(self):
        """Check the source label → Show '50fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '50fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_087'])
    def test_089(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_087'])
    def test_090(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_087'])
    def test_091(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_091'])
    def test_092(self):
        """Tap the 59 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS59), f'{VIDEO_FPS59} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_092'])
    def test_093(self):
        """Check the source label → Show '59fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '59fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_092'])
    def test_094(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_092'])
    def test_095(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_092'])
    def test_096(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_096'])
    def test_097(self):
        """Tap the 60 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS60), f'{VIDEO_FPS60} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_097'])
    def test_098(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_097'])
    def test_099(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_097'])
    def test_100(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_097'])
    def test_101(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_101'])
    def test_102(self):
        """Tap the 360p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES360), f'{VIDEO_RES360} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_102'])
    def test_103(self):
        """Check the source label → Show '30fps · 360p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 360p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_102'])
    def test_104(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_102'])
    def test_105(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_102'])
    def test_106(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_106'])
    def test_107(self):
        """Tap the 480p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES480), f'{VIDEO_RES480} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_107'])
    def test_108(self):
        """Check the source label → Show '30fps · 480p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 480p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_107'])
    def test_109(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_107'])
    def test_110(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_107'])
    def test_111(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_111'])
    def test_112(self):
        """Tap the 718p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES718), f'{VIDEO_RES718} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_112'])
    def test_113(self):
        """Check the source label → Show '30fps · 718p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 718p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_112'])
    def test_114(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_112'])
    def test_115(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_112'])
    def test_116(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_116'])
    def test_117(self):
        """Tap the 720p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES720), f'{VIDEO_RES720} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_117'])
    def test_118(self):
        """Check the source label → Show '30fps · 720p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 720p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_117'])
    def test_119(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_117'])
    def test_120(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_117'])
    def test_121(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_121'])
    def test_122(self):
        """Tap the 722p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES722), f'{VIDEO_RES722} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_122'])
    def test_123(self):
        """Check the source label → Show '30fps · 722p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 722p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_122'])
    def test_124(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_122'])
    def test_125(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_122'])
    def test_126(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_126'])
    def test_127(self):
        """Tap the 900p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_RES900), f'{VIDEO_RES900} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_127'])
    def test_128(self):
        """Check the source label → Show '30fps · 900p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 900p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_127'])
    def test_129(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_127'])
    def test_130(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_127'])
    def test_131(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_131'])
    def test_132(self):
        """Tap the 30 fps 1080p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS30), f'{VIDEO_FPS30} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_132'])
    def test_133(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_132'])
    def test_134(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_132'])
    def test_135(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_132'])
    def test_136(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_136'])
    def test_137(self):
        """Tap the 24 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS24), f'{VIDEO_FPS24} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_137'])
    def test_138(self):
        """Check the source label → Show '24fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '24fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_137'])
    def test_139(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_137'])
    def test_140(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_137'])
    def test_141(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_141'])
    def test_142(self):
        """Tap the 29 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS29), f'{VIDEO_FPS29} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_142'])
    def test_143(self):
        """Check the source label → Show '29fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '29fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_142'])
    def test_144(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_142'])
    def test_145(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_142'])
    def test_146(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_146'])
    def test_147(self):
        """Tap the 00:03.96 1080p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000396), f'{VIDEO_000396} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_148(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_149(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_150(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_151(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_152(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_147'])
    def test_153(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_153'])
    def test_154(self):
        """Tap the 1 fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS1), f'{VIDEO_FPS1} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_154'])
    def test_155(self):
        """Check the source label → Show '1fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '1fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_154'])
    def test_156(self):
        """Check 'fps' → '30fps' is selected"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0115, no fps chip is selected for a 1 fps source
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_shortcut::test_154'])
    def test_157(self):
        """Check the fps buttons → Buttons are enabled"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0115, all three fps chips are disabled
        for name in ('30fps', '60fps', '120fps'):
            assert self.video_enhance.is_chip_enabled(name), f"'{name}' is disabled for a 1 fps source"


class Test_ai_video_enhance_generate_and_result_from_shortcut:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_001'])
    def test_002(self):
        """Tap shortcut 'Video Enhance' → Enter Demo page"""
        assert self.home.find_shortcut('Video Enhance'), "Shortcut 'Video Enhance' not found on the launcher"
        assert self.base.click(text_('Video Enhance')), "Cannot tap shortcut 'Video Enhance'"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_002'])
    def test_003(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_003'])
    def test_004(self):
        """Tap the 3.2 s 720p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_004'])
    def test_005(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_005'])
    def test_006(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_005'])
    def test_007(self):
        """Tap 'Enhance' → Show 'Video uploading...'"""
        ve = self.video_enhance
        type(self).balance = ve.credit_balance()
        if getattr(type(self), 'first_balance', None) is None:
            type(self).first_balance = type(self).balance
        assert ve.tap_cta(), 'CTA not found'
        assert ve.is_processing_dialog(), 'Processing dialog not shown right after the tap (a confirmation first?)'
        assert ve.text_of(ve.LOADING_TEXT) == 'Video uploading...', f"Dialog text is '{ve.text_of(ve.LOADING_TEXT)}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_007'])
    def test_008(self):
        """Check the hint → Show 'Please keep the app open'"""
        value = self.video_enhance.text_of(self.video_enhance.LOADING_SUBTEXT)
        assert value == 'Please keep the app open', f"Dialog sub-text is '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_007'])
    def test_009(self):
        """Check the progress → Show the percentage"""
        assert '%' in self.video_enhance.progress_text(), f"Progress ring reads '{self.video_enhance.progress_text()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_007'])
    def test_010(self):
        """Check 'Cancel' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_CANCEL), "'Cancel' not shown on the processing dialog"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_007'])
    def test_011(self):
        """Tap 'Cancel' → Pop up 'Sure You Want to Leave?' dialog"""
        assert self.video_enhance.tap_cancel(), "'Cancel' not found on the processing dialog"
        title, _ = self.video_enhance.leave_dialog_texts()
        assert title == 'Sure You Want to Leave?', f"Dialog title is '{title}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_011'])
    def test_012(self):
        """Check the message → Show 'Your video is still uploading. Leaving this page will cancel the process, and the credits will not be restored.'"""
        _, text = self.video_enhance.leave_dialog_texts()
        assert text == 'Your video is still uploading. Leaving this page will cancel the process, and the credits will not be restored.', f"Dialog text is '{text}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_011'])
    def test_013(self):
        """Check the buttons → Show 'Leave' and 'Keep Uploading'"""
        ve = self.video_enhance
        assert ve.text_of(ve.BTN_LEAVE) == 'Leave', f"First button is '{ve.text_of(ve.BTN_LEAVE)}'"
        assert ve.text_of(ve.BTN_KEEP) == 'Keep Uploading', f"Second button is '{ve.text_of(ve.BTN_KEEP)}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_011'])
    def test_014(self):
        """Tap 'Keep Uploading' → Close the dialog"""
        assert self.video_enhance.tap_keep_uploading(), "'Keep Uploading' not found"
        assert not self.base.is_exist(self.video_enhance.DIALOG_TITLE, timeout=2), 'Leave dialog still shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_014'])
    def test_015(self):
        """Watch the progress until the upload finishes → Enter recent task room"""
        type(self).freeze = self.video_enhance.longest_progress_freeze()
        assert self.video_enhance.wait_upload_finished(timeout=60), 'Recent task not opened after the upload'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_016(self):
        """Check the first task → Show 'Processing…'"""
        ve = self.video_enhance
        assert ve.first_card_state() == 'processing', f"Newest card is '{ve.first_card_state()}'"
        value = ve.text_of(ve.in_first_card('mask'))
        assert value == 'Processing…', f"Card reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_017(self):
        """Check the time left → Show the minutes left"""
        value = self.video_enhance.text_of(self.video_enhance.in_first_card('remaining_time'))
        assert 'left' in value, f"Card time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_018(self):
        """Check the task date → Task date is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('create_time')), 'The newest card shows no date'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_019(self):
        """Check the task name → Task name is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('style_name')), 'The newest card shows no name'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_020(self):
        """Check the task progress bar → Task progress bar is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('seekbar')), 'The newest card shows no progress bar'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_021(self):
        """Check cancel button → No cancel button on the task"""
        assert not self.base.is_exist(self.video_enhance.in_first_card('cancel_button'), timeout=1), 'The processing card offers a cancel'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_015'])
    def test_022(self):
        """Tap back button → Back to launcher"""
        for _ in range(5):
            if self.home.is_on_launcher(timeout=3):
                break
            self.base.press_back()
        assert self.home.is_on_launcher(), 'Launcher not reached'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_022'])
    def test_023(self):
        """Wait for the task to complete → Pop up notification 'Good news! Your AI Video Enhance task has been completed. Tap here to view your results.'"""
        text = self.video_enhance.wait_banner()
        assert text == 'Good news! Your AI Video Enhance task has been completed. Tap here to view your results.', f"Banner reads '{text}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_023'])
    def test_024(self):
        """Check the notification buttons → Show 'Close' and 'View'"""
        assert self.base.is_exist(self.video_enhance.BANNER_VIEW), "'View' not shown on the banner"
        assert self.base.is_exist(self.video_enhance.BANNER_CLOSE), "'Close' not shown on the banner"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_023'])
    def test_025(self):
        """Tap 'View' on the notification → Enter result page"""
        assert self.base.click(self.video_enhance.BANNER_VIEW), "'View' not found on the banner"
        assert self.video_enhance.is_on_result(timeout=15), 'Result not opened from the banner'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_026(self):
        """Check the video → Video is playing"""
        ve = self.video_enhance
        total = ve.result_time().split('/')[-1]
        assert total != '00:00', f"Result is an empty player ('{ve.result_time()}')"
        assert ve.result_plays(), f"Result does not play (time '{ve.result_time()}')"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_027(self):
        """Check back button → Back button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_BACK), 'back button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_028(self):
        """Check 'Result' → 'Result' is selected"""
        assert self.base.is_selected(self.video_enhance.SEG_RESULT), "'Result' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_029(self):
        """Check 'Original' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.SEG_ORIGINAL), '"Original" not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_030(self):
        """Check 'Save Result' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.TOOL_SAVE), '"Save Result" not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_031(self):
        """Check 'Add to Timeline' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.TOOL_ADD), '"Add to Timeline" not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_032(self):
        """Check 'Enhance More' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.TOOL_MORE), '"Enhance More" not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_025'])
    def test_033(self):
        """Tap play button → Preview the video"""
        ve = self.video_enhance
        ve.result_seek(0.0)
        assert self.base.click(ve.BTN_PLAY), 'Play not found'
        assert ve.result_time_moves(), f"Time stays '{ve.result_time()}' after play"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_033'])
    def test_034(self):
        """Tap pause button → Video is paused"""
        ve = self.video_enhance
        if not ve.result_time_moves(wait=1.0):
            assert self.base.click(ve.BTN_PLAY), 'Play not found'
        assert self.base.click(ve.BTN_PLAY), 'Pause not found'
        assert not ve.result_time_moves(wait=3.0), f"Time still moves after pause ('{ve.result_time()}')"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_034'])
    def test_035(self):
        """Drag the slider later → Time moves later"""
        ve = self.video_enhance
        ve.result_seek(0.1)
        before = ve.result_seconds()
        ve.result_seek(0.9)
        after = ve.result_seconds()
        assert after > before, f'Time did not move later ({before} s to {after} s)'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_035'])
    def test_036(self):
        """Drag the slider earlier → Time moves earlier"""
        ve = self.video_enhance
        before = ve.result_seconds()
        ve.result_seek(0.1)
        after = ve.result_seconds()
        assert after < before, f'Time did not move earlier ({before} s to {after} s)'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_036'])
    def test_037(self):
        """Tap 'Original' → 'Original' is selected"""
        assert self.base.click(self.video_enhance.SEG_ORIGINAL), "'Original' not found"
        assert self.base.is_selected(self.video_enhance.SEG_ORIGINAL), "'Original' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_037'])
    def test_038(self):
        """Tap 'Result' → 'Result' is selected"""
        assert self.base.click(self.video_enhance.SEG_RESULT), "'Result' not found"
        assert self.base.is_selected(self.video_enhance.SEG_RESULT), "'Result' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_038'])
    def test_039(self):
        """Tap 'Save Result' → Save a new video to the gallery"""
        ve = self.video_enhance
        before = ve.newest_saved_video()
        type(self).save_toast = ve.tap_save()
        type(self).saved = ve.wait_new_saved_video(before)
        assert type(self).saved, 'No new video in the gallery after Save Result'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_039'])
    def test_040(self):
        """Check the saved video size → Size is 1920 x 1080"""
        saved = type(self).saved
        assert (saved['width'], saved['height']) == (1920, 1080), f"Saved video is {saved['width']} x {saved['height']}"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_039'])
    def test_041(self):
        """Check the saved video length → Length is 3.2 s"""
        saved = type(self).saved
        assert abs(saved['duration_ms'] - 3200) <= 300, f"Saved video is {saved['duration_ms']} ms long"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_039'])
    def test_042(self):
        """Check the saved video frame rate → Frame rate is 30 fps"""
        fps = self.video_enhance.video_fps(type(self).saved['path'])
        assert fps is not None, 'Frame rate not read: ffprobe is needed on the test computer'
        assert round(fps) == 30, f'Saved video is {fps} fps'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_039'])
    def test_043(self):
        """Tap 'Enhance More' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_enhance_more(), "'Enhance More' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_043'])
    def test_044(self):
        """Tap the 3.2 s 720p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_044'])
    def test_045(self):
        """Check credit button → Balance is 8 less"""
        balance = self.video_enhance.wait_balance(type(self).first_balance - 8)
        assert balance == type(self).first_balance - 8, f'Balance is {balance}, expected {type(self).first_balance - 8}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_044'])
    def test_046(self):
        """Tap recent task button → Enter recent task room"""
        assert self.base.click(self.video_enhance.BTN_HISTORY), 'Recent task icon not found'
        assert self.video_enhance.is_on_recent_task(), 'Recent task not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_046'])
    def test_047(self):
        """Check the first task → Show 'View' button on the task"""
        assert self.video_enhance.first_card_state() == 'completed', f"Newest card is '{self.video_enhance.first_card_state()}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_046'])
    def test_048(self):
        """Check the task thumbnail → Task thumbnail is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('video_thumbnail')), 'The newest card shows no thumbnail'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_046'])
    def test_049(self):
        """Check the task date → Task date is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('create_time')), 'The newest card shows no date'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_046'])
    def test_050(self):
        """Check the task name → Task name is shown"""
        assert self.base.is_exist(self.video_enhance.in_first_card('style_name')), 'The newest card shows no name'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_046'])
    def test_051(self):
        """Tap 'View' → Enter result page"""
        assert self.video_enhance.tap_view_first(), "'View' not found on the newest card"
        assert self.video_enhance.is_on_result(), 'Result not opened'
        type(self).result_total = self.video_enhance.result_time().split('/')[-1]

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_051'])
    def test_052(self):
        """Tap back button → Back to recent task room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the Result'
        assert self.video_enhance.is_on_recent_task(), 'Not back on Recent task'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_052'])
    def test_053(self):
        """Tap the task thumbnail → Enter the same result page"""
        ve = self.video_enhance
        assert self.base.click(ve.in_first_card('video_thumbnail')), 'Thumbnail not found on the newest card'
        assert ve.is_on_result(), 'Result not opened from the thumbnail'
        total = ve.result_time().split('/')[-1]
        assert total == type(self).result_total, f"Another Result opened (length '{total}', expected '{type(self).result_total}')"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_053'])
    def test_054(self):
        """Tap back button → Back to recent task room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the Result'
        assert self.video_enhance.is_on_recent_task(), 'Not back on Recent task'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_054'])
    def test_055(self):
        """Tap back button → Back to AI Video Enhance room"""
        assert self.video_enhance.recent_back(), 'Back button not found on Recent task'
        assert self.video_enhance.is_on_panel(), 'Panel not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_055'])
    def test_056(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_055'])
    def test_057(self):
        """Tap 'Enhance' → Show 'Video uploading...'"""
        ve = self.video_enhance
        type(self).balance = ve.credit_balance()
        if getattr(type(self), 'first_balance', None) is None:
            type(self).first_balance = type(self).balance
        assert ve.tap_cta(), 'CTA not found'
        assert ve.is_processing_dialog(), 'Processing dialog not shown right after the tap (a confirmation first?)'
        assert ve.text_of(ve.LOADING_TEXT) == 'Video uploading...', f"Dialog text is '{ve.text_of(ve.LOADING_TEXT)}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_057'])
    def test_058(self):
        """Tap 'Cancel' → Pop up 'Sure You Want to Leave?' dialog"""
        assert self.video_enhance.tap_cancel(), "'Cancel' not found on the processing dialog"
        title, _ = self.video_enhance.leave_dialog_texts()
        assert title == 'Sure You Want to Leave?', f"Dialog title is '{title}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_058'])
    def test_059(self):
        """Tap 'Leave' → Back to AI Video Enhance room"""
        assert self.video_enhance.tap_leave(), "'Leave' not found"
        assert self.video_enhance.is_on_panel(), 'Panel not shown after leaving'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_059'])
    def test_060(self):
        """Check the CTA → 'Enhance' button is enabled"""
        assert self.video_enhance.is_cta_enabled(), 'CTA is not enabled after leaving'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_059'])
    def test_061(self):
        """Check credit button → Balance is 4 less"""
        balance = self.video_enhance.wait_balance(type(self).balance - 4)
        assert balance == type(self).balance - 4, f'Balance is {balance}, expected {type(self).balance - 4} (credits are not restored)'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_059'])
    def test_062(self):
        """Tap recent task button → Enter recent task room"""
        assert self.base.click(self.video_enhance.BTN_HISTORY), 'Recent task icon not found'
        assert self.video_enhance.is_on_recent_task(), 'Recent task not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_062'])
    def test_063(self):
        """Check the first task → No 'Processing…' task"""
        assert self.video_enhance.first_card_state() != 'processing', 'A processing card shows for the cancelled task'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_062'])
    def test_064(self):
        """Tap back button → Back to AI Video Enhance room"""
        assert self.video_enhance.recent_back(), 'Back button not found on Recent task'
        assert self.video_enhance.is_on_panel(), 'Panel not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_064'])
    def test_065(self):
        """Tap credit button → Enter credit info room"""
        assert self.video_enhance.open_credit_page(), 'Credit page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_065'])
    def test_066(self):
        """Tap 'Details' → Show a debit of 4"""
        ve = self.video_enhance
        assert self.base.click(ve.BTN_DETAIL), "'Details' not found"
        # TODO: the Credit Details rows were not in any recorded page source; read them on a phone and replace
        # history_texts() with the row's own locators
        type(self).history = ve.history_texts()[:10]
        assert any(t.lstrip('-−') == '4' for t in type(self).history), f'No debit of 4 among the newest entries: {type(self).history}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_066'])
    def test_067(self):
        """Check the debit of the completed task → Show a debit of 8"""
        assert any(t.lstrip('-−') == '8' for t in type(self).history), f'No debit of 8 among the newest entries: {type(self).history}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_066'])
    def test_068(self):
        """Check the refund → No refund entry"""
        assert not any('refund' in t.lower() for t in type(self).history), f'A refund entry shows: {type(self).history}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_066'])
    def test_069(self):
        """Tap back button → Back to credit info room"""
        assert self.base.press_back(), 'Back failed'
        assert self.base.is_exist(self.video_enhance.CREDIT_TITLE, timeout=5), 'Not back on credit info room'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_069'])
    def test_070(self):
        """Tap back button → Back to AI Video Enhance room"""
        assert self.base.press_back(), 'Back failed'
        assert self.video_enhance.is_on_panel(), 'Not back on AI Video Enhance room'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_070'])
    def test_071(self):
        """Tap recent task button → Enter recent task room"""
        assert self.base.click(self.video_enhance.BTN_HISTORY), 'Recent task icon not found'
        assert self.video_enhance.is_on_recent_task(), 'Recent task not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_071'])
    def test_072(self):
        """Tap 'View' → Enter result page"""
        assert self.video_enhance.tap_view_first(), "'View' not found on the newest card"
        assert self.video_enhance.is_on_result(), 'Result not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_072'])
    def test_073(self):
        """Tap 'Add to Timeline' → Enter timeline"""
        assert self.base.click(self.video_enhance.TOOL_ADD), "'Add to Timeline' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Editor not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_073'])
    def test_074(self):
        """Check the main track → Only the enhanced video is on the timeline"""
        count = self.timeline.get_item_count_on_master_track()
        assert count == 1, f'Main track holds {count} clips, expected the enhanced video alone'
        assert self.base.is_exist(xpath_('//*[starts-with(@content-desc, "[AID]TimeLineVideo_VideoEnhance")]')), 'The clip on the main track is not the enhanced video'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_073'])
    def test_075(self):
        """Tap home button → Back to launcher"""
        self.timeline.go_back_to_home()
        assert self.home.is_on_launcher(), 'Launcher not reached'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_075'])
    def test_076(self):
        """Tap 'New Project' → Enter timeline Add Media page"""
        assert self.home.new_project(), 'New Project button not found'
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_076'])
    def test_077(self):
        """Switch to album 'All' → Show the saved video"""
        self.media.switch_to_video_mode()
        self.media.select_album('All')
        assert self.media.scroll_to_find(contains_('VideoEnhance'), max_swipes=3) is not None, "The saved video is not listed under 'All'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_077'])
    def test_078(self):
        """Select the saved video → Video is selected"""
        assert self.base.click(contains_('VideoEnhance')), 'Cannot select the saved video'
        assert self.base.is_exist(id_('mediaPickerStoryboardOK')), "'Next' button not shown after selecting the video"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_078'])
    def test_079(self):
        """Tap 'Next' → Import the video into timeline"""
        assert self.media.confirm_selection(), "'Next' button not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not on timeline page after tapping Next'
        assert self.timeline.get_item_count_on_master_track() == 1, 'The saved video is not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_079'])
    def test_080(self):
        """Tap play button → Preview the video"""
        assert self.timeline.click_play(), 'Play not found on the timeline'
        assert self.timeline.is_preview_playing(), 'The timeline does not play'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_080'])
    def test_081(self):
        """Check the upload progress → Percentage changed within 10 s"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0078, the ring stays at one value for 20 s and more
        longest, value = type(self).freeze
        assert longest <= 10, f"Progress ring stayed at '{value}' for {longest:.0f} s"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_080'])
    def test_082(self):
        """Check the save toast → Toast showed 'Saved to your device'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0096, the toast reads 'Saved to Gallery'
        assert type(self).save_toast == 'Saved to your device', f"Save toast read '{type(self).save_toast}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_generate_and_result_from_shortcut::test_080'])
    def test_083(self):
        """Check the entry name → Showed 'AI Video Enhance'"""
        # Fails on 16.9.0 (2611251, 2611301): the entry is named 'Video Enhancer' (open question R-203)
        assert 'AI Video Enhance' in type(self).history, f"Newest entries are not named 'AI Video Enhance': {type(self).history}"


class Test_ai_video_enhance_setting_combinations_from_shortcut:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_001'])
    def test_002(self):
        """Tap shortcut 'Video Enhance' → Enter Demo page"""
        assert self.home.find_shortcut('Video Enhance'), "Shortcut 'Video Enhance' not found on the launcher"
        assert self.base.click(text_('Video Enhance')), "Cannot tap shortcut 'Video Enhance'"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_002'])
    def test_003(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_003'])
    def test_004(self):
        """Tap the 3.2 s 720p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_004'])
    def test_005(self):
        """Check the selected chips → Selected: 'Standard / Natural / 30fps / 720p'"""
        expected = {'Standard', 'Natural', '30fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_004'])
    def test_006(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_004'])
    def test_007(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_004'])
    def test_008(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_004'])
    def test_009(self):
        """Drag right trim handle to the left end → Price shows '1'"""
        self.video_enhance.trim_right_to_minimum()
        value = self.video_enhance.cta_price()
        assert value == 1, f'CTA price is {value}, expected 1 (1 s x 1)'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_009'])
    def test_010(self):
        """Drag right trim handle to the right end → Price shows '4'"""
        self.video_enhance.trim_right_to_end()
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_010'])
    def test_011(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_011'])
    def test_012(self):
        """Check the selected chips → Selected: 'Standard / Natural / 30fps / 1080p'"""
        expected = {'Standard', 'Natural', '30fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_011'])
    def test_013(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_011'])
    def test_014(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_011'])
    def test_015(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_011'])
    def test_016(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_016'])
    def test_017(self):
        """Check the selected chips → Selected: 'Standard / Natural / 30fps / 4K'"""
        expected = {'Standard', 'Natural', '30fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_016'])
    def test_018(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_016'])
    def test_019(self):
        """Check the charge line → Show 'Charge 3 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 3 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_016'])
    def test_020(self):
        """Check the price → Show '12'"""
        value = self.video_enhance.cta_price()
        assert value == 12, f'CTA price is {value}, expected 12'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_016'])
    def test_021(self):
        """Tap '60fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_enabled('60fps'), "'60fps' is disabled"
        assert self.video_enhance.select_chip('60fps'), "'60fps' not found"
        assert self.video_enhance.is_chip_selected('60fps'), "'60fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_021'])
    def test_022(self):
        """Check the selected chips → Selected: 'Standard / Natural / 60fps / 4K'"""
        expected = {'Standard', 'Natural', '60fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_021'])
    def test_023(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_021'])
    def test_024(self):
        """Check the charge line → Show 'Charge 6 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 6 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_021'])
    def test_025(self):
        """Check the price → Show '24'"""
        value = self.video_enhance.cta_price()
        assert value == 24, f'CTA price is {value}, expected 24'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_021'])
    def test_026(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_026'])
    def test_027(self):
        """Check the selected chips → Selected: 'Standard / Natural / 60fps / 1080p'"""
        expected = {'Standard', 'Natural', '60fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_026'])
    def test_028(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_026'])
    def test_029(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_026'])
    def test_030(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_026'])
    def test_031(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_031'])
    def test_032(self):
        """Check the selected chips → Selected: 'Standard / Natural / 60fps / 720p'"""
        expected = {'Standard', 'Natural', '60fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_031'])
    def test_033(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_031'])
    def test_034(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_031'])
    def test_035(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_031'])
    def test_036(self):
        """Tap '120fps' → '120fps' is selected"""
        assert self.video_enhance.is_chip_enabled('120fps'), "'120fps' is disabled"
        assert self.video_enhance.select_chip('120fps'), "'120fps' not found"
        assert self.video_enhance.is_chip_selected('120fps'), "'120fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_036'])
    def test_037(self):
        """Check the selected chips → Selected: 'Standard / Natural / 120fps / 720p'"""
        expected = {'Standard', 'Natural', '120fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_036'])
    def test_038(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_036'])
    def test_039(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_036'])
    def test_040(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_036'])
    def test_041(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_041'])
    def test_042(self):
        """Check the selected chips → Selected: 'Standard / Natural / 120fps / 1080p'"""
        expected = {'Standard', 'Natural', '120fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_041'])
    def test_043(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_041'])
    def test_044(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_041'])
    def test_045(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_041'])
    def test_046(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_046'])
    def test_047(self):
        """Check the selected chips → Selected: 'Standard / Natural / 120fps / 4K'"""
        expected = {'Standard', 'Natural', '120fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_046'])
    def test_048(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_046'])
    def test_049(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_046'])
    def test_050(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_046'])
    def test_051(self):
        """Tap 'Sharp' → 'Sharp' is selected"""
        assert self.video_enhance.is_chip_enabled('Sharp'), "'Sharp' is disabled"
        assert self.video_enhance.select_chip('Sharp'), "'Sharp' not found"
        assert self.video_enhance.is_chip_selected('Sharp'), "'Sharp' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_051'])
    def test_052(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 120fps / 4K'"""
        expected = {'Standard', 'Sharp', '120fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_051'])
    def test_053(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_051'])
    def test_054(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_051'])
    def test_055(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_051'])
    def test_056(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_056'])
    def test_057(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 120fps / 1080p'"""
        expected = {'Standard', 'Sharp', '120fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_056'])
    def test_058(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_056'])
    def test_059(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_056'])
    def test_060(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_056'])
    def test_061(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_061'])
    def test_062(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 120fps / 720p'"""
        expected = {'Standard', 'Sharp', '120fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_061'])
    def test_063(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_061'])
    def test_064(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_061'])
    def test_065(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_061'])
    def test_066(self):
        """Tap '60fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_enabled('60fps'), "'60fps' is disabled"
        assert self.video_enhance.select_chip('60fps'), "'60fps' not found"
        assert self.video_enhance.is_chip_selected('60fps'), "'60fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_066'])
    def test_067(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 60fps / 720p'"""
        expected = {'Standard', 'Sharp', '60fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_066'])
    def test_068(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_066'])
    def test_069(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_066'])
    def test_070(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_066'])
    def test_071(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_071'])
    def test_072(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 60fps / 1080p'"""
        expected = {'Standard', 'Sharp', '60fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_071'])
    def test_073(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_071'])
    def test_074(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_071'])
    def test_075(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_071'])
    def test_076(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_076'])
    def test_077(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 60fps / 4K'"""
        expected = {'Standard', 'Sharp', '60fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_076'])
    def test_078(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_076'])
    def test_079(self):
        """Check the charge line → Show 'Charge 6 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 6 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_076'])
    def test_080(self):
        """Check the price → Show '24'"""
        value = self.video_enhance.cta_price()
        assert value == 24, f'CTA price is {value}, expected 24'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_076'])
    def test_081(self):
        """Tap '30fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_enabled('30fps'), "'30fps' is disabled"
        assert self.video_enhance.select_chip('30fps'), "'30fps' not found"
        assert self.video_enhance.is_chip_selected('30fps'), "'30fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_081'])
    def test_082(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 30fps / 4K'"""
        expected = {'Standard', 'Sharp', '30fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_081'])
    def test_083(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_081'])
    def test_084(self):
        """Check the charge line → Show 'Charge 3 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 3 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_081'])
    def test_085(self):
        """Check the price → Show '12'"""
        value = self.video_enhance.cta_price()
        assert value == 12, f'CTA price is {value}, expected 12'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_081'])
    def test_086(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_086'])
    def test_087(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 30fps / 1080p'"""
        expected = {'Standard', 'Sharp', '30fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_086'])
    def test_088(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_086'])
    def test_089(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_086'])
    def test_090(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_086'])
    def test_091(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_091'])
    def test_092(self):
        """Check the selected chips → Selected: 'Standard / Sharp / 30fps / 720p'"""
        expected = {'Standard', 'Sharp', '30fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_091'])
    def test_093(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_091'])
    def test_094(self):
        """Check the charge line → Show 'Charge 1 credit per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 1 credit per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_091'])
    def test_095(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_091'])
    def test_096(self):
        """Tap 'Professional' → 'Professional' is selected"""
        assert self.video_enhance.is_chip_enabled('Professional'), "'Professional' is disabled"
        assert self.video_enhance.select_chip('Professional'), "'Professional' not found"
        assert self.video_enhance.is_chip_selected('Professional'), "'Professional' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_096'])
    def test_097(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 30fps / 720p'"""
        expected = {'Professional', 'Sharp', '30fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_096'])
    def test_098(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_096'])
    def test_099(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_096'])
    def test_100(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_096'])
    def test_101(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_101'])
    def test_102(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 30fps / 1080p'"""
        expected = {'Professional', 'Sharp', '30fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_101'])
    def test_103(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_101'])
    def test_104(self):
        """Check the charge line → Show 'Charge 4 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 4 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_101'])
    def test_105(self):
        """Check the price → Show '16'"""
        value = self.video_enhance.cta_price()
        assert value == 16, f'CTA price is {value}, expected 16'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_101'])
    def test_106(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_106'])
    def test_107(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 30fps / 4K'"""
        expected = {'Professional', 'Sharp', '30fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_106'])
    def test_108(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_106'])
    def test_109(self):
        """Check the charge line → Show 'Charge 12 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 12 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_106'])
    def test_110(self):
        """Check the price → Show '48'"""
        value = self.video_enhance.cta_price()
        assert value == 48, f'CTA price is {value}, expected 48'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_106'])
    def test_111(self):
        """Tap '60fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_enabled('60fps'), "'60fps' is disabled"
        assert self.video_enhance.select_chip('60fps'), "'60fps' not found"
        assert self.video_enhance.is_chip_selected('60fps'), "'60fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_111'])
    def test_112(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 60fps / 4K'"""
        expected = {'Professional', 'Sharp', '60fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_111'])
    def test_113(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_111'])
    def test_114(self):
        """Check the charge line → Show 'Charge 24 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 24 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_111'])
    def test_115(self):
        """Check the price → Show '96'"""
        value = self.video_enhance.cta_price()
        assert value == 96, f'CTA price is {value}, expected 96'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_111'])
    def test_116(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_116'])
    def test_117(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 60fps / 1080p'"""
        expected = {'Professional', 'Sharp', '60fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_116'])
    def test_118(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_116'])
    def test_119(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_116'])
    def test_120(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_116'])
    def test_121(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_121'])
    def test_122(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 60fps / 720p'"""
        expected = {'Professional', 'Sharp', '60fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_121'])
    def test_123(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_121'])
    def test_124(self):
        """Check the charge line → Show 'Charge 4 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 4 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_121'])
    def test_125(self):
        """Check the price → Show '16'"""
        value = self.video_enhance.cta_price()
        assert value == 16, f'CTA price is {value}, expected 16'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_121'])
    def test_126(self):
        """Tap '120fps' → '120fps' is selected"""
        assert self.video_enhance.is_chip_enabled('120fps'), "'120fps' is disabled"
        assert self.video_enhance.select_chip('120fps'), "'120fps' not found"
        assert self.video_enhance.is_chip_selected('120fps'), "'120fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_126'])
    def test_127(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 120fps / 720p'"""
        expected = {'Professional', 'Sharp', '120fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_126'])
    def test_128(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_126'])
    def test_129(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_126'])
    def test_130(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_126'])
    def test_131(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_131'])
    def test_132(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 120fps / 1080p'"""
        expected = {'Professional', 'Sharp', '120fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_131'])
    def test_133(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_131'])
    def test_134(self):
        """Check the charge line → Show 'Charge 16 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 16 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_131'])
    def test_135(self):
        """Check the price → Show '64'"""
        value = self.video_enhance.cta_price()
        assert value == 64, f'CTA price is {value}, expected 64'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_131'])
    def test_136(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_136'])
    def test_137(self):
        """Check the selected chips → Selected: 'Professional / Sharp / 120fps / 4K'"""
        expected = {'Professional', 'Sharp', '120fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_136'])
    def test_138(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_136'])
    def test_139(self):
        """Check the charge line → Show 'Charge 48 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 48 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_136'])
    def test_140(self):
        """Check the price → Show '192'"""
        value = self.video_enhance.cta_price()
        assert value == 192, f'CTA price is {value}, expected 192'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_136'])
    def test_141(self):
        """Tap 'Natural' → 'Natural' is selected"""
        assert self.video_enhance.is_chip_enabled('Natural'), "'Natural' is disabled"
        assert self.video_enhance.select_chip('Natural'), "'Natural' not found"
        assert self.video_enhance.is_chip_selected('Natural'), "'Natural' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_141'])
    def test_142(self):
        """Check the selected chips → Selected: 'Professional / Natural / 120fps / 4K'"""
        expected = {'Professional', 'Natural', '120fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_141'])
    def test_143(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_141'])
    def test_144(self):
        """Check the charge line → Show 'Charge 48 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 48 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_141'])
    def test_145(self):
        """Check the price → Show '192'"""
        value = self.video_enhance.cta_price()
        assert value == 192, f'CTA price is {value}, expected 192'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_141'])
    def test_146(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_146'])
    def test_147(self):
        """Check the selected chips → Selected: 'Professional / Natural / 120fps / 1080p'"""
        expected = {'Professional', 'Natural', '120fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_146'])
    def test_148(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_146'])
    def test_149(self):
        """Check the charge line → Show 'Charge 16 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 16 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_146'])
    def test_150(self):
        """Check the price → Show '64'"""
        value = self.video_enhance.cta_price()
        assert value == 64, f'CTA price is {value}, expected 64'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_146'])
    def test_151(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_151'])
    def test_152(self):
        """Check the selected chips → Selected: 'Professional / Natural / 120fps / 720p'"""
        expected = {'Professional', 'Natural', '120fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_151'])
    def test_153(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_151'])
    def test_154(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_151'])
    def test_155(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_151'])
    def test_156(self):
        """Tap '60fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_enabled('60fps'), "'60fps' is disabled"
        assert self.video_enhance.select_chip('60fps'), "'60fps' not found"
        assert self.video_enhance.is_chip_selected('60fps'), "'60fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_156'])
    def test_157(self):
        """Check the selected chips → Selected: 'Professional / Natural / 60fps / 720p'"""
        expected = {'Professional', 'Natural', '60fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_156'])
    def test_158(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_156'])
    def test_159(self):
        """Check the charge line → Show 'Charge 4 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 4 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_156'])
    def test_160(self):
        """Check the price → Show '16'"""
        value = self.video_enhance.cta_price()
        assert value == 16, f'CTA price is {value}, expected 16'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_156'])
    def test_161(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_161'])
    def test_162(self):
        """Check the selected chips → Selected: 'Professional / Natural / 60fps / 1080p'"""
        expected = {'Professional', 'Natural', '60fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_161'])
    def test_163(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_161'])
    def test_164(self):
        """Check the charge line → Show 'Charge 8 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 8 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_161'])
    def test_165(self):
        """Check the price → Show '32'"""
        value = self.video_enhance.cta_price()
        assert value == 32, f'CTA price is {value}, expected 32'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_161'])
    def test_166(self):
        """Tap '4K' → '4K' is selected"""
        assert self.video_enhance.is_chip_enabled('4K'), "'4K' is disabled"
        assert self.video_enhance.select_chip('4K'), "'4K' not found"
        assert self.video_enhance.is_chip_selected('4K'), "'4K' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_166'])
    def test_167(self):
        """Check the selected chips → Selected: 'Professional / Natural / 60fps / 4K'"""
        expected = {'Professional', 'Natural', '60fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_166'])
    def test_168(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_166'])
    def test_169(self):
        """Check the charge line → Show 'Charge 24 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 24 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_166'])
    def test_170(self):
        """Check the price → Show '96'"""
        value = self.video_enhance.cta_price()
        assert value == 96, f'CTA price is {value}, expected 96'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_166'])
    def test_171(self):
        """Tap '30fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_enabled('30fps'), "'30fps' is disabled"
        assert self.video_enhance.select_chip('30fps'), "'30fps' not found"
        assert self.video_enhance.is_chip_selected('30fps'), "'30fps' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_171'])
    def test_172(self):
        """Check the selected chips → Selected: 'Professional / Natural / 30fps / 4K'"""
        expected = {'Professional', 'Natural', '30fps', '4K'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_171'])
    def test_173(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_171'])
    def test_174(self):
        """Check the charge line → Show 'Charge 12 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 12 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_171'])
    def test_175(self):
        """Check the price → Show '48'"""
        value = self.video_enhance.cta_price()
        assert value == 48, f'CTA price is {value}, expected 48'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_171'])
    def test_176(self):
        """Tap '1080p' → '1080p' is selected"""
        assert self.video_enhance.is_chip_enabled('1080p'), "'1080p' is disabled"
        assert self.video_enhance.select_chip('1080p'), "'1080p' not found"
        assert self.video_enhance.is_chip_selected('1080p'), "'1080p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_176'])
    def test_177(self):
        """Check the selected chips → Selected: 'Professional / Natural / 30fps / 1080p'"""
        expected = {'Professional', 'Natural', '30fps', '1080p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_176'])
    def test_178(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_176'])
    def test_179(self):
        """Check the charge line → Show 'Charge 4 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 4 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_176'])
    def test_180(self):
        """Check the price → Show '16'"""
        value = self.video_enhance.cta_price()
        assert value == 16, f'CTA price is {value}, expected 16'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_176'])
    def test_181(self):
        """Tap '720p' → '720p' is selected"""
        assert self.video_enhance.is_chip_enabled('720p'), "'720p' is disabled"
        assert self.video_enhance.select_chip('720p'), "'720p' not found"
        assert self.video_enhance.is_chip_selected('720p'), "'720p' is not selected"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_181'])
    def test_182(self):
        """Check the selected chips → Selected: 'Professional / Natural / 30fps / 720p'"""
        expected = {'Professional', 'Natural', '30fps', '720p'}
        value = self.video_enhance.selected_chips()
        assert value == expected, f'selected chips are {sorted(value)}, expected {sorted(expected)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_181'])
    def test_183(self):
        """Check every chip → None is disabled"""
        value = self.video_enhance.disabled_chips()
        assert not value, f'disabled chips: {sorted(value)}'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_181'])
    def test_184(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_setting_combinations_from_shortcut::test_181'])
    def test_185(self):
        """Check the price → Show '8'"""
        value = self.video_enhance.cta_price()
        assert value == 8, f'CTA price is {value}, expected 8'


class Test_ai_video_enhance_as_a_free_user_from_shortcut:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_001'])
    def test_002(self):
        """Tap shortcut 'Video Enhance' → Enter Demo page"""
        assert self.home.find_shortcut('Video Enhance'), "Shortcut 'Video Enhance' not found on the launcher"
        assert self.base.click(text_('Video Enhance')), "Cannot tap shortcut 'Video Enhance'"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_002'])
    def test_003(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_003'])
    def test_004(self):
        """Tap the 1080p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0600_30), f'{VIDEO_0600_30} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_004'])
    def test_005(self):
        """Check the CTA → Show 'Unlock Pro to Enhance'"""
        value = self.video_enhance.text_of(self.video_enhance.CTA_UNLOCK)
        assert value == 'Unlock Pro to Enhance', f"CTA reads '{value}' (is the account Free?)"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_004'])
    def test_006(self):
        """Check the price → No price"""
        assert not self.base.is_exist(self.video_enhance.CTA_COST, timeout=1), 'The unlock CTA shows a price'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_004'])
    def test_007(self):
        """Check the charge line → Show 'Charge 2 credits per second'"""
        value = self.video_enhance.charge_line()
        assert value == 'Charge 2 credits per second', f"the charge line reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_004'])
    def test_008(self):
        """Tap 'Unlock Pro to Enhance' → Enter 'PowerDirector Pro' page"""
        ve = self.video_enhance
        assert ve.tap_cta(), 'CTA not found'
        assert self.base.is_exist(ve.IAP_CONTINUE, timeout=30), 'Purchase page not opened'
        value = ve.text_of(ve.IAP_TITLE)
        assert value == 'PowerDirector Pro', f"Purchase page title is '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_as_a_free_user_from_shortcut::test_008'])
    def test_009(self):
        """Check the tabs → No 'Pro+' tab"""
        assert not self.base.is_exist(text_('Pro+'), timeout=1), "A 'Pro+' tab is shown"


class Test_ai_video_enhance_from_launcher_ai_magic:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_001'])
    def test_002(self):
        """Switch to AI Magic → There is an entry for AI Video Enhance"""
        assert self.home.navigate_to_ai_magic(), "'AI Magic' not found in the bottom bar"
        assert self.base.is_exist(self.video_enhance.AI_MAGIC_LIST, timeout=10), 'AI Magic tab not shown'
        assert self.video_enhance.find_in_ai_magic(), "'AI Video Enhance' card not found under 'AI Enhance'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_002'])
    def test_003(self):
        """Tap 'AI Video Enhance' → Enter Demo page"""
        assert self.base.click(self.video_enhance.AI_MAGIC_CARD), "'AI Video Enhance' card not found"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_004(self):
        """Check back button → Back button is shown"""
        assert self.base.is_exist(self.video_enhance.BTN_BACK), 'back button not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_005(self):
        """Check the title → Show 'AI Video Enhance'"""
        value = self.video_enhance.demo_title()
        assert value == 'AI Video Enhance', f"the title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_006(self):
        """Check the sample video → Sample video is playing"""
        assert self.video_enhance.is_demo_video_playing(), 'the sample video is not playing (two pictures 1 s apart are the same)'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_007(self):
        """Check the description → Description is shown"""
        value = self.video_enhance.text_of(self.video_enhance.DEMO_DESCRIPTION)
        assert value, 'the description is not shown'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_008(self):
        """Check the 'Don't show again' box → Check box is not selected"""
        box = self.base.find(self.video_enhance.DONT_SHOW_AGAIN)
        assert box is not None, "'Don't show again' not shown"
        assert box.get_attribute('checked') == 'false', "'Don't show again' is already ticked"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_009(self):
        """Check 'Try It Now' → Button is shown"""
        assert self.base.is_exist(self.video_enhance.TRY_IT_NOW), "'Try It Now' not shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_003'])
    def test_010(self):
        """Tap back button → Back to AI Magic, not the launcher"""
        assert self.video_enhance.tap_back(), 'Back button not found on the Demo page'
        assert self.video_enhance.is_on_ai_magic(), 'Not back on the AI Magic tab'
        assert not self.home.is_on_home_page(), 'Back went to the launcher'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_010'])
    def test_011(self):
        """Tap 'AI Video Enhance' → Enter Demo page"""
        assert self.video_enhance.find_in_ai_magic(), "'AI Video Enhance' card not found under 'AI Enhance'"
        assert self.base.click(self.video_enhance.AI_MAGIC_CARD), "'AI Video Enhance' card not found"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_011'])
    def test_012(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_012'])
    def test_013(self):
        """Check the tabs → Only 'Video' tab is shown"""
        assert self.base.is_exist(self.video_enhance.PICKER_VIDEO_TAB), "'Video' tab not shown"
        assert not self.base.is_exist(id_('photo_switch'), timeout=1), "'Photo' tab is offered"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_012'])
    def test_014(self):
        """Tap back button → Leave 'Add Media' room"""
        assert self.base.click(self.video_enhance.PICKER_BACK, timeout=5), "Back button not found on 'Add Media'"
        # Where it went is asserted in the last step of this class (fails on 16.9.0 (2611301), see there).
        if self.video_enhance.is_on_demo_page(timeout=5):
            type(self).back_from_picker = 'Demo page'
        elif self.video_enhance.is_on_ai_magic(timeout=2):
            type(self).back_from_picker = 'AI Magic tab'
        else:
            type(self).back_from_picker = 'another screen'
        assert not self.media.is_on_media_picker(), "Still on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_014'])
    def test_015(self):
        """Go back to Demo page → Demo page is shown (tap 'AI Video Enhance' if AI Magic is shown)"""
        if not self.video_enhance.is_on_demo_page(timeout=2):
            assert self.video_enhance.is_on_ai_magic(), f'On {type(self).back_from_picker}, neither the Demo page nor AI Magic'
            assert self.video_enhance.find_in_ai_magic(), "'AI Video Enhance' card not found under 'AI Enhance'"
            assert self.base.click(self.video_enhance.AI_MAGIC_CARD), "'AI Video Enhance' card not found"
        assert self.video_enhance.is_on_demo_page(), 'Demo page not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_015'])
    def test_016(self):
        """Tap 'Try It Now' → Enter 'Add Media' room"""
        assert self.video_enhance.tap_try_it_now(), "'Try It Now' not found"
        assert self.media.is_on_media_picker(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_016'])
    def test_017(self):
        """Tap the 24 fps 1080p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS24), f'{VIDEO_FPS24} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_018(self):
        """Check the source label → Show '24fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '24fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_019(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_020(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_021(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_022(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_023(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_017'])
    def test_024(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_024'])
    def test_025(self):
        """Tap the 00:30 1080p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0030_1080), f'{VIDEO_0030_1080} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_026(self):
        """Check 'Next' button → No 'Next' button"""
        assert not self.base.is_exist(id_('mediaPickerStoryboardOK'), timeout=1), "A 'Next' button is shown"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_027(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_028(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_029(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_030(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_031(self):
        """Check 'Selected Length' → Show '00:30'"""
        value = self.video_enhance.selected_length()
        assert value == '00:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_032(self):
        """Check the price → Show '60'"""
        value = self.video_enhance.cta_price()
        assert value == 60, f'CTA price is {value}, expected 60'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_025'])
    def test_033(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_033'])
    def test_034(self):
        """Tap the 01:30 1080p 60fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0130_60), f'{VIDEO_0130_60} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_035(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_036(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_037(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_038(self):
        """Check the preview time → Show '00:00/01:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/01:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_039(self):
        """Check 'Selected Length' → Show '01:30'"""
        value = self.video_enhance.selected_length()
        assert value == '01:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_040(self):
        """Check the price → Show '180'"""
        value = self.video_enhance.cta_price()
        assert value == 180, f'CTA price is {value}, expected 180'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_034'])
    def test_041(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_041'])
    def test_042(self):
        """Tap the 120 fps 1080p video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS120), f'{VIDEO_FPS120} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_043(self):
        """Check the source label → Show '120fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '120fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_044(self):
        """Check 'fps' → '120fps' is selected"""
        assert self.video_enhance.is_chip_selected('120fps'), f"'120fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_045(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_046(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_047(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_048(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_042'])
    def test_049(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_049'])
    def test_050(self):
        """Tap the 00:30 720p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0030_720), f'{VIDEO_0030_720} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_050'])
    def test_051(self):
        """Check the source label → Show '30fps · 720p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 720p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_050'])
    def test_052(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_050'])
    def test_053(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_050'])
    def test_054(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"
        type(self).late_length = self.video_enhance.selected_length()
        type(self).late_price = self.video_enhance.cta_price()

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_050'])
    def test_055(self):
        """Tap back button → Back to 'Add Media' room"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.media.is_on_media_picker(), "Not back on 'Add Media'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_055'])
    def test_056(self):
        """Tap the 3.2 s 720p 30fps video → Enter AI Video Enhance room"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_056'])
    def test_057(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_056'])
    def test_058(self):
        """Check the CTA → 'Enhance' button is enabled"""
        assert self.video_enhance.is_cta_enhance(), "CTA is not 'Enhance' with a price"
        assert self.video_enhance.is_cta_enabled(), 'CTA is disabled'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_056'])
    def test_059(self):
        """Check 'Selected Length' of the 00:30 720p video → Showed '00:30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_length == '00:30', f"Selected Length read '{type(self).late_length}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_056'])
    def test_060(self):
        """Check the price of the 00:30 720p video → Showed '30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_price == 30, f'CTA price was {type(self).late_price}, expected 30'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_launcher_ai_magic::test_056'])
    def test_061(self):
        """Check where back button on 'Add Media' went → Went back to Demo page"""
        # Fails on 16.9.0 (2611301): back on 'Add Media' goes to the AI Magic tab, skipping the Demo page
        # (Q-9; eBug draft ISS-VEA-66, DRA242410-0142 closed earlier)
        assert type(self).back_from_picker == 'Demo page', f"Back on 'Add Media' went to the {type(self).back_from_picker}"


class Test_ai_video_enhance_from_timeline:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    def _select_clip(self, file_name):
        # the clip may be off screen on a long timeline: swipe the tracks until its content-desc shows
        clip = aid_(f'[AID]TimeLineVideo_{file_name}')
        for _ in range(8):
            if self.base.is_exist(clip, timeout=1):
                break
            self.base.swipe_left(ratio=0.5, duration=600)
        assert self.base.click(clip), f'Clip {file_name} not found on the timeline'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_001'])
    def test_002(self):
        """Tap 'New Project' → Enter timeline Add Media page"""
        assert self.home.new_project(), 'New Project button not found'
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_002'])
    def test_003(self):
        """Select the five test videos → Videos are selected"""
        self.media.switch_to_video_mode()
        self.media.select_album(test_folder)
        for name in (VIDEO_FPS24, VIDEO_0030_1080, VIDEO_0130_60, VIDEO_FPS120, VIDEO_0030_720,):
            assert self.media.select_file_name(name), f'{name} not found in the album'
        assert self.base.is_exist(id_('mediaPickerStoryboardOK')), "'Next' button not shown after selecting"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_003'])
    def test_004(self):
        """Select the 3.2 s 720p 30fps video → Video is selected"""
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_004'])
    def test_005(self):
        """Tap 'Next' → Enter timeline"""
        assert self.media.confirm_selection(), "'Next' button not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not on timeline page after tapping Next'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_005'])
    def test_006(self):
        """Tap the 24 fps 1080p clip → Clip is selected"""
        self._select_clip(VIDEO_FPS24)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_006'])
    def test_007(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_007'])
    def test_008(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_009(self):
        """Check the source label → Show '24fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '24fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_010(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_011(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_012(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_013(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_014(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_008'])
    def test_015(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_015'])
    def test_016(self):
        """Tap the 00:30 1080p 30fps clip → Clip is selected"""
        self._select_clip(VIDEO_0030_1080)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_016'])
    def test_017(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_017'])
    def test_018(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_019(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_020(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_021(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_022(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_023(self):
        """Check 'Selected Length' → Show '00:30'"""
        value = self.video_enhance.selected_length()
        assert value == '00:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_024(self):
        """Check the price → Show '60'"""
        value = self.video_enhance.cta_price()
        assert value == 60, f'CTA price is {value}, expected 60'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_018'])
    def test_025(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_025'])
    def test_026(self):
        """Tap the 01:30 1080p 60fps clip → Clip is selected"""
        self._select_clip(VIDEO_0130_60)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_026'])
    def test_027(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_027'])
    def test_028(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_029(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_030(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_031(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_032(self):
        """Check the preview time → Show '00:00/01:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/01:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_033(self):
        """Check 'Selected Length' → Show '01:30'"""
        value = self.video_enhance.selected_length()
        assert value == '01:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_034(self):
        """Check the price → Show '180'"""
        value = self.video_enhance.cta_price()
        assert value == 180, f'CTA price is {value}, expected 180'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_028'])
    def test_035(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_035'])
    def test_036(self):
        """Tap the 120 fps 1080p clip → Clip is selected"""
        self._select_clip(VIDEO_FPS120)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_036'])
    def test_037(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_037'])
    def test_038(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_039(self):
        """Check the source label → Show '120fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '120fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_040(self):
        """Check 'fps' → '120fps' is selected"""
        assert self.video_enhance.is_chip_selected('120fps'), f"'120fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_041(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_042(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_043(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_044(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_038'])
    def test_045(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_045'])
    def test_046(self):
        """Tap the 00:30 720p 30fps clip → Clip is selected"""
        self._select_clip(VIDEO_0030_720)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_046'])
    def test_047(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_047'])
    def test_048(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_048'])
    def test_049(self):
        """Check the source label → Show '30fps · 720p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 720p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_048'])
    def test_050(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_048'])
    def test_051(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_048'])
    def test_052(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"
        type(self).late_length = self.video_enhance.selected_length()
        type(self).late_price = self.video_enhance.cta_price()

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_048'])
    def test_053(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_053'])
    def test_054(self):
        """Tap the 3.2 s clip → Clip is selected"""
        self._select_clip(VIDEO_000320)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_054'])
    def test_055(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_055'])
    def test_056(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_056'])
    def test_057(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_056'])
    def test_058(self):
        """Check the CTA → 'Enhance' button is enabled"""
        assert self.video_enhance.is_cta_enhance(), "CTA is not 'Enhance' with a price"
        assert self.video_enhance.is_cta_enabled(), 'CTA is disabled'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_056'])
    def test_059(self):
        """Check 'Selected Length' of the 00:30 720p video → Showed '00:30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_length == '00:30', f"Selected Length read '{type(self).late_length}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline::test_056'])
    def test_060(self):
        """Check the price of the 00:30 720p video → Showed '30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_price == 30, f'CTA price was {type(self).late_price}, expected 30'


class Test_ai_video_enhance_from_timeline_pip_video:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.video_enhance = VideoEnhancePage(driver)

    def _select_clip(self, file_name):
        # the clip may be off screen on a long timeline: swipe the tracks until its content-desc shows
        clip = aid_(f'[AID]TimeLineVideo_{file_name}')
        for _ in range(8):
            if self.base.is_exist(clip, timeout=1):
                break
            self.base.swipe_left(ratio=0.5, duration=600)
        assert self.base.click(clip), f'Clip {file_name} not found on the timeline'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_001'])
    def test_002(self):
        """Tap 'New Project' → Enter timeline Add Media page"""
        assert self.home.new_project(), 'New Project button not found'
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_002'])
    def test_003(self):
        """Select the 00:30 1080p 30fps video → Video is selected"""
        self.media.switch_to_video_mode()
        self.media.select_album(test_folder)
        for name in (VIDEO_0030_1080,):
            assert self.media.select_file_name(name), f'{name} not found in the album'
        assert self.base.is_exist(id_('mediaPickerStoryboardOK')), "'Next' button not shown after selecting"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_003'])
    def test_004(self):
        """Tap 'Next' → Enter timeline"""
        assert self.media.confirm_selection(), "'Next' button not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not on timeline page after tapping Next'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_004'])
    def test_005(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_005'])
    def test_006(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_006'])
    def test_007(self):
        """Select the 01:30 1080p 30fps video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0130_30), f'{VIDEO_0130_30} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_0130_30}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_007'])
    def test_008(self):
        """Tap the 01:30 1080p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0130_30)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_008'])
    def test_009(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_009'])
    def test_010(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_011(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_012(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_013(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_014(self):
        """Check the preview time → Show '00:00/01:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/01:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_015(self):
        """Check 'Selected Length' → Show '01:30'"""
        value = self.video_enhance.selected_length()
        assert value == '01:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_016(self):
        """Check the price → Show '180'"""
        value = self.video_enhance.cta_price()
        assert value == 180, f'CTA price is {value}, expected 180'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_010'])
    def test_017(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_017'])
    def test_018(self):
        """Tap the 01:30 1080p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0130_30)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_018'])
    def test_019(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_0130_30}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_019'])
    def test_020(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_020'])
    def test_021(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_021'])
    def test_022(self):
        """Select the 24 fps 1080p video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS24), f'{VIDEO_FPS24} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_FPS24}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_022'])
    def test_023(self):
        """Tap the 24 fps 1080p overlay clip → Clip is selected"""
        self._select_clip(VIDEO_FPS24)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_023'])
    def test_024(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_024'])
    def test_025(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_026(self):
        """Check the source label → Show '24fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '24fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_027(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_028(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_029(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_030(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_031(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_025'])
    def test_032(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_032'])
    def test_033(self):
        """Tap the 24 fps 1080p overlay clip → Clip is selected"""
        self._select_clip(VIDEO_FPS24)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_033'])
    def test_034(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_FPS24}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_034'])
    def test_035(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_035'])
    def test_036(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_036'])
    def test_037(self):
        """Select the 00:30 1080p 30fps video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0030_1080), f'{VIDEO_0030_1080} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_0030_1080}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_037'])
    def test_038(self):
        """Tap the 00:30 1080p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0030_1080)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_038'])
    def test_039(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_039'])
    def test_040(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_041(self):
        """Check the source label → Show '30fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_042(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_043(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_044(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_045(self):
        """Check 'Selected Length' → Show '00:30'"""
        value = self.video_enhance.selected_length()
        assert value == '00:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_046(self):
        """Check the price → Show '60'"""
        value = self.video_enhance.cta_price()
        assert value == 60, f'CTA price is {value}, expected 60'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_040'])
    def test_047(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_047'])
    def test_048(self):
        """Tap the 00:30 1080p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0030_1080)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_048'])
    def test_049(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_0030_1080}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_049'])
    def test_050(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_050'])
    def test_051(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_051'])
    def test_052(self):
        """Select the 01:30 1080p 60fps video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0130_60), f'{VIDEO_0130_60} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_0130_60}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_052'])
    def test_053(self):
        """Tap the 01:30 1080p 60fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0130_60)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_053'])
    def test_054(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_054'])
    def test_055(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_056(self):
        """Check the source label → Show '60fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '60fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_057(self):
        """Check 'fps' → '60fps' is selected"""
        assert self.video_enhance.is_chip_selected('60fps'), f"'60fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_058(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_059(self):
        """Check the preview time → Show '00:00/01:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/01:30', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_060(self):
        """Check 'Selected Length' → Show '01:30'"""
        value = self.video_enhance.selected_length()
        assert value == '01:30', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_061(self):
        """Check the price → Show '180'"""
        value = self.video_enhance.cta_price()
        assert value == 180, f'CTA price is {value}, expected 180'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_055'])
    def test_062(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_062'])
    def test_063(self):
        """Tap the 01:30 1080p 60fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0130_60)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_063'])
    def test_064(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_0130_60}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_064'])
    def test_065(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_065'])
    def test_066(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_066'])
    def test_067(self):
        """Select the 120 fps 1080p video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_FPS120), f'{VIDEO_FPS120} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_FPS120}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_067'])
    def test_068(self):
        """Tap the 120 fps 1080p overlay clip → Clip is selected"""
        self._select_clip(VIDEO_FPS120)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_068'])
    def test_069(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_069'])
    def test_070(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_071(self):
        """Check the source label → Show '120fps · 1080p'"""
        value = self.video_enhance.source_info()
        assert value == '120fps · 1080p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_072(self):
        """Check 'fps' → '120fps' is selected"""
        assert self.video_enhance.is_chip_selected('120fps'), f"'120fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_073(self):
        """Check 'Resolution' → '1080p' is selected"""
        assert self.video_enhance.is_chip_selected('1080p'), f"'1080p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_074(self):
        """Check the preview time → Show '00:00/00:10'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:10', f"the preview time reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_075(self):
        """Check 'Selected Length' → Show '00:10'"""
        value = self.video_enhance.selected_length()
        assert value == '00:10', f"Selected Length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_076(self):
        """Check the price → Show '20'"""
        value = self.video_enhance.cta_price()
        assert value == 20, f'CTA price is {value}, expected 20'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_070'])
    def test_077(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_077'])
    def test_078(self):
        """Tap the 120 fps 1080p overlay clip → Clip is selected"""
        self._select_clip(VIDEO_FPS120)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_078'])
    def test_079(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_FPS120}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_079'])
    def test_080(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_080'])
    def test_081(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_081'])
    def test_082(self):
        """Select the 00:30 720p 30fps video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_0030_720), f'{VIDEO_0030_720} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_0030_720}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_082'])
    def test_083(self):
        """Tap the 00:30 720p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0030_720)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_083'])
    def test_084(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_084'])
    def test_085(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_085'])
    def test_086(self):
        """Check the source label → Show '30fps · 720p'"""
        value = self.video_enhance.source_info()
        assert value == '30fps · 720p', f"the source label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_085'])
    def test_087(self):
        """Check 'fps' → '30fps' is selected"""
        assert self.video_enhance.is_chip_selected('30fps'), f"'30fps' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_085'])
    def test_088(self):
        """Check 'Resolution' → '720p' is selected"""
        assert self.video_enhance.is_chip_selected('720p'), f"'720p' is not selected (selected: {self.video_enhance.selected_chips()})"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_085'])
    def test_089(self):
        """Check the preview time → Show '00:00/00:30'"""
        value = self.video_enhance.preview_time()
        assert value == '00:00/00:30', f"the preview time reads '{value}'"
        type(self).late_length = self.video_enhance.selected_length()
        type(self).late_price = self.video_enhance.cta_price()

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_085'])
    def test_090(self):
        """Tap back button → Back to timeline"""
        assert self.video_enhance.tap_back(), 'Back button not found on the panel'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_090'])
    def test_091(self):
        """Tap the 00:30 720p 30fps overlay clip → Clip is selected"""
        self._select_clip(VIDEO_0030_720)

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_091'])
    def test_092(self):
        """Tap delete button → Overlay clip is removed"""
        self.timeline.delete_clip()
        assert self.base.wait_gone(aid_(f'[AID]TimeLineVideo_{VIDEO_0030_720}'), timeout=10), 'Overlay clip still on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_092'])
    def test_093(self):
        """Tap 'Overlay' → Show overlay tools"""
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Video'), timeout=5), "'Video' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_093'])
    def test_094(self):
        """Tap 'Video' → Enter Add Media page"""
        assert self.base.click(text_('Video')), "Cannot tap 'Video'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_094'])
    def test_095(self):
        """Select the 3.2 s 720p 30fps video → Import the video as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(VIDEO_000320), f'{VIDEO_000320} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        if self.timeline.is_pip_hint_shown(timeout=2):
            self.timeline.tap_screen()
        assert self.base.is_exist(aid_(f'[AID]TimeLineVideo_{VIDEO_000320}')), 'Overlay clip not on the timeline'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_095'])
    def test_096(self):
        """Tap the 3.2 s overlay clip → Clip is selected"""
        self._select_clip(VIDEO_000320)
        assert self.timeline.find_toolbar('Enhance'), "'Enhance' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_096'])
    def test_097(self):
        """Tap 'Enhance' → Show 'AI Video Enhance' tool"""
        assert self.base.click(text_('Enhance')), "Cannot tap 'Enhance'"
        assert self.base.is_exist(text_('AI Video Enhance'), timeout=5), "'AI Video Enhance' not in the 'Enhance' group"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_097'])
    def test_098(self):
        """Tap 'AI Video Enhance' → Enter AI Video Enhance room"""
        assert self.base.click(text_('AI Video Enhance')), "'AI Video Enhance' not found"
        assert not self.video_enhance.is_on_demo_page(timeout=1), 'Demo page shown'
        assert not self.media.is_on_media_picker(timeout=1), "'Add Media' shown"
        assert self.video_enhance.is_on_panel(), 'Panel not opened'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_098'])
    def test_099(self):
        """Check the price → Show '4'"""
        value = self.video_enhance.cta_price()
        assert value == 4, f'CTA price is {value}, expected 4'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_098'])
    def test_100(self):
        """Check the CTA → 'Enhance' button is enabled"""
        assert self.video_enhance.is_cta_enhance(), "CTA is not 'Enhance' with a price"
        assert self.video_enhance.is_cta_enabled(), 'CTA is disabled'

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_098'])
    def test_101(self):
        """Check 'Selected Length' of the 00:30 720p video → Showed '00:30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_length == '00:30', f"Selected Length read '{type(self).late_length}'"

    @pytest.mark.dependency(depends=['Test_ai_video_enhance_from_timeline_pip_video::test_098'])
    def test_102(self):
        """Check the price of the 00:30 720p video → Showed '30'"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0076, reads '00:31' and 'Enhance 31'
        assert type(self).late_price == 30, f'CTA price was {type(self).late_price}, expected 30'
