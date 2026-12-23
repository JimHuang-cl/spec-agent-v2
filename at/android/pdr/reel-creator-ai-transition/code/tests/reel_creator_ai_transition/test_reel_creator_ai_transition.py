"""Reel Creator, AI Transition (photo) templates, spec agent v2 table pdr/reel-creator-ai-transition android v1, priority P1 (converted 2026-12-17).

Checklist: at/android/reel-creator-ai-transition/checklist.txt in the spec-agent-v2 repo; flow.json there names the
spec agent v2 case (TC-...) behind every step. Each class is one continuous walk that follows the segments of run
2026-12-16-r8-full (17.0.0, 2612101, Samsung SM-A5560), whose records it was written from, with locators also from
the page sources of the run of 2026-12-10. Not run yet.

A check known to fail is recorded where it happens and asserted in the last steps of its class, so the steps after
it still run.

Needs on the phone and account:
    - Signed in, app language English, with credits for one Memory Quest reel (90 in run R8).
    - Notifications allowed for PowerDirector, and no older Reel Creator notification in the shade
      (Test_..._generation waits for the new one there).
    - The template server sends Paper Play (Trending), Micro Cinema (Cinematic), Snap & Sway (Transitions, 6 Photos)
      and Memory Quest (Year-End Recap). It has no '2-10 Photos' template: Snap & Sway, Memory Quest and Paper Play
      stand in as they did in the run, and the expected texts carry their numbers (6 for '2-10').
    - At least five Reel Creator tasks on the account, one of them finished (Test_..._from_launcher_my_artwork), with
      their source photos still on the phone.
    - adb on the test computer, to read the saved video from the phone's media list.
    - Nothing for file names: the launch flow turns Preferences > 'Display file name in library' on
      (MediaPickerPage.select_file_name needs it), so no class here uses skip_relaunch.
    - Test_reel_creator_ai_transition_first_entry clears the app's data (reset_app), which also signs the account out.
      It is the last class for that reason: whatever runs after it has to sign in again.

Known failures on 17.0.0 (2612101), asserted as the spec expects (marked '# Fails on' at the assertion):
    DRA262612P0083 (no panel or 'Next' before the first pick), DRA262612P0090 (the panel counts 'clips' without the
    number needed), DRA262612P0115 (language names), no settings card on photo templates (Q-16), TC-062 (no time left,
    nothing moves on the task card: DRA262612P0189, KP-272 proposes Won't Fix) and TC-071 (a tap on the push may end on the launcher).
    Failed in the run but not seen by a script: TC-013 (67 ms of black), TC-054 (a server error), TC-085 (blank
    thumbnails once the source photos are hidden).

One generation only (user, 2026-12-01): 'Generate' is tapped once for a task that completes, in
Test_reel_creator_ai_transition_generation (Memory Quest, ten photos, English), and everything after the tap is
judged on it. TC-042 taps the disabled 'Generate', which generates nothing.

Not checked by this script: flow.json > partial says per case what is left to the eye or the ear. TC-059 (too few
credits), TC-060 (a purchase) and TC-069 (notice with the app in front) are left out.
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
from src.pages.reel_creator_ai_transition_page import ReelCreatorAiTransitionPage

CLOUD_NOTICE = 'Tasks are stored on the cloud for 1 Year. Please download any you want to keep in local storage.'
NOTICE = 'Good news! Your Reel Creator task has been completed. Tap here to view your results.'
TRADITIONAL_CHINESE = '中文 (台灣)'   # how the language menu names it

# Test material: photos of the AT album (test_folder). The first ten make the one reel.
PHOTOS = ['photo_9_16.jpg', 'photo_16_9.jpg', '9_16.jpg', '16_9.jpg', 'photo.jpg', 'jpg.jpg', 'hdr.jpg', 'png.png',
          '1706856000410.jpg', '9_16_1.jpg', '16_9_1.jpg', 'celebrity.JPG']


class Test_reel_creator_ai_transition_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_ai_transition = ReelCreatorAiTransitionPage(driver)

    def _pick(self, *names):
        """Pick photos of the test album by name, in this order, each looked for from the top of the list."""
        page = self.reel_creator_ai_transition
        for name in names:
            assert page.list_from_top('Photo'), "'Photo' tab not selected"
            assert self.media.select_file_name(name), f'{name} not found in Add Media'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_001'])
    def test_002(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_002'])
    def test_003(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_ai_transition
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_003'])
    def test_004(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home with no Demo page"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        opened = page.open_from_launcher()
        assert opened == 'home', f"'Reel Creator' opened '{opened or 'nothing'}', not the Home alone"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_ai_transition
        assert self.base.click(page.BACK), 'Cannot tap back on Reel Creator Home'
        assert page.is_on_launcher(timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_005'])
    def test_006(self):
        """Close AP and launch it again → Enter launcher"""
        page = self.reel_creator_ai_transition
        page.restart_app()
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after the relaunch'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_006'])
    def test_007(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home with no Demo page"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        opened = page.open_from_launcher()
        assert opened == 'home', f"'Reel Creator' opened '{opened or 'nothing'}', not the Home alone"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_008(self):
        """Check back button → Back button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.BACK), 'No back button on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_009(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_ai_transition
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_010(self):
        """Check help button → '?' is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HELP), "No '?' on Reel Creator Home"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_011(self):
        """Check recent task button → Recent task button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HISTORY), 'No recent task button on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_012(self):
        """Check the tabs → No tab is shown"""
        page = self.reel_creator_ai_transition
        assert page.is_on_home(timeout=3), 'Reel Creator Home not shown'
        assert not page.has_tab_bar(), 'A tab bar is shown on Reel Creator Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_013(self):
        """Check the first theme → Theme name is above a row of cards"""
        page = self.reel_creator_ai_transition
        name, cards = page.first_row()
        assert name, 'No theme name at the top of Reel Creator Home'
        assert len(cards) >= 2, f"'{name}' has {len(cards)} card(s) in a row under it"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_014(self):
        """Check the template cards → Cards are 9:16"""
        page = self.reel_creator_ai_transition
        _, cards = page.first_row()
        ratio = cards[0]['width'] / cards[0]['height'] if cards else 0   # the first card is never cut by the screen's edge
        assert abs(ratio - 9 / 16) <= 0.02, f'The first card is {cards[:1]}, width / height {ratio:.3f}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_015(self):
        """Check the first card → Example video is playing"""
        page = self.reel_creator_ai_transition
        assert page.is_first_card_moving(), 'The picture of the first card does not move'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_016(self):
        """Check the labels on the cards → No input label on the cards"""
        page = self.reel_creator_ai_transition
        assert page.is_on_home(timeout=3), 'Reel Creator Home not shown'
        texts = page.card_texts()
        assert not texts, f'Text on the template cards: {texts}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_007'])
    def test_017(self):
        """Scroll to the last theme → Every theme has a name"""
        page = self.reel_creator_ai_transition
        names, see_all = page.scroll_to_last_row()
        type(self).see_all = see_all
        assert len(names) >= 2, f'Themes found: {names}'
        assert all(names), f'A theme row has no name: {names}'
        self.base.logger.info(f'Reel Creator themes, top to bottom: {names}')   # names and order come from the CMS (Q-4)

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_017'])
    def test_018(self):
        """Check 'See all' → 'See all' is not shown on any theme"""
        assert type(self).see_all is False, "A theme row shows 'See all'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_017'])
    def test_019(self):
        """Open template 'Paper Play' → Enter template preview"""
        page = self.reel_creator_ai_transition
        assert page.open_template('Trending', 'Paper Play'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_020(self):
        """Check the example video → Video is playing"""
        page = self.reel_creator_ai_transition
        assert page.video_advances(), f'The timeline stands at {page.video_position()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_021(self):
        """Check the video size → Video fills the screen"""
        page = self.reel_creator_ai_transition
        width, height = page.player_share()
        assert width >= 0.98 and height >= 0.75, f'The video takes {width:.0%} x {height:.0%} of the screen'   # the top bar is above it

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_022(self):
        """Check back button → Back button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.BACK), 'No back button on the template preview'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_023(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_ai_transition
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_024(self):
        """Check help button → '?' is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HELP), "No '?' on the template preview"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_025(self):
        """Check recent task button → Recent task button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HISTORY), 'No recent task button on the template preview'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_026(self):
        """Check the template name → Show 'Paper Play'"""
        page = self.reel_creator_ai_transition
        value = page.template_name()
        assert value == 'Paper Play', f"The template name reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_027(self):
        """Check the description → Description is shown"""
        page = self.reel_creator_ai_transition
        assert page.text_of(page.TPL_DESCRIPTION), 'No description under the template name'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_028(self):
        """Check the input label → Show 'Photos & Videos' with its icon"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TPL_INPUT)
        assert value == 'Photos & Videos', f"The input label reads '{value}'"
        assert self.base.is_exist(page.TPL_INPUT_ICON), 'No icon beside the input label'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_029(self):
        """Check the output length → Show the length with the clock icon"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TPL_LENGTH)
        assert page.seconds(value), f"The output length reads '{value}'"
        assert self.base.is_exist(page.TPL_CLOCK), 'No clock icon beside the output length'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_030(self):
        """Check volume button → Volume button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.TPL_VOLUME), 'No volume button'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_031(self):
        """Check 'Use' → Show 'Use'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.USE)
        assert value == 'Use', f"The button reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_032(self):
        """Check the timeline → Timeline runs along the bottom of the video"""
        page = self.reel_creator_ai_transition
        assert page.timeline_under_video(), 'The timeline is not right under the video, or not as wide'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_019'])
    def test_033(self):
        """Go back to Reel Creator Home → Reel Creator Home is shown"""
        page = self.reel_creator_ai_transition
        assert page.back_to_home(), 'Reel Creator Home not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_033'])
    def test_034(self):
        """Open template 'Micro Cinema' → Enter template preview"""
        page = self.reel_creator_ai_transition
        assert page.open_template('Cinematic', 'Micro Cinema'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_035(self):
        """Check the input label → Show '1 Photo' with its icon"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TPL_INPUT)
        assert value == '1 Photo', f"The input label reads '{value}'"
        assert self.base.is_exist(page.TPL_INPUT_ICON), 'No icon beside the input label'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_036(self):
        """Check the output length → Show '0:08'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TPL_LENGTH)
        assert value == '0:08', f"The output length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_037(self):
        """Check the template name → Show 'Micro Cinema'"""
        page = self.reel_creator_ai_transition
        value = page.template_name()
        assert value == 'Micro Cinema', f"The template name reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_038(self):
        """Check the description → Description is shown"""
        page = self.reel_creator_ai_transition
        assert page.text_of(page.TPL_DESCRIPTION), 'No description under the template name'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_039(self):
        """Check 'Use' → Show 'Use'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.USE)
        assert value == 'Use', f"The button reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_034'])
    def test_040(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_040'])
    def test_041(self):
        """Check the type tabs → Show only 'Photo'"""
        page = self.reel_creator_ai_transition
        tabs = page.type_tabs()
        assert tabs == ['Photo'], f'Type tabs: {tabs}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_040'])
    def test_042(self):
        """Check 'Next' → 'Next' is not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_on_add_media(timeout=2), "'Add Media' not shown"
        assert not page.is_next_shown(), "'Next' is shown for a 1-photo template"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_040'])
    def test_043(self):
        """Check the bottom panel → No bottom panel"""
        page = self.reel_creator_ai_transition
        assert page.is_on_add_media(timeout=2), "'Add Media' not shown"
        assert not self.base.is_exist(page.PANEL, timeout=1), f"A bottom panel is shown: '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_040'])
    def test_044(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_ai_transition
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_044'])
    def test_045(self):
        """Check the list → No video is shown"""
        page = self.reel_creator_ai_transition
        tiles = page.whole_tiles()
        assert tiles, 'No whole tile in view'
        tags = [tag for _, tag in tiles if tag]
        assert not tags, f'Videos in the list, by their lengths: {tags}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_044'])
    def test_046(self):
        """Select a photo → Enter preview page"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[0])
        type(self).pick_toast = page.wait_toast(timeout=1)
        assert page.is_on_preview_page(), 'The preview page did not open on the first pick'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_047(self):
        """Check for a toast → No toast was shown"""
        assert type(self).pick_toast == '', f"A toast showed: '{type(self).pick_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_048(self):
        """Check 'Your media' → Show '1/1'"""
        page = self.reel_creator_ai_transition
        assert page.text_of(page.YOUR_MEDIA) == 'Your media', f"The heading reads '{page.text_of(page.YOUR_MEDIA)}'"
        value = page.wait_media_counter('1/1')
        assert value == '1/1', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_049(self):
        """Check the photo → One photo is shown"""
        page = self.reel_creator_ai_transition
        count = page.item_count()
        assert count == 1, f"{count} photos under 'Your media'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_050(self):
        """Check '+' → '+' is not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_on_preview_page(timeout=2), 'Preview page not shown'
        assert not self.base.is_exist(page.ADD_CELL, timeout=1), "'+' is shown for a 1-photo template"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_051(self):
        """Check 'Language' → 'Language' is not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_on_preview_page(timeout=2), 'Preview page not shown'
        type(self).one_photo_ratio = page.has_text('Aspect Ratio')
        assert not self.base.is_exist(page.LANGUAGE_ROW, timeout=1), "'Language' is shown for a template with no text"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_052(self):
        """Check the price → Price is shown"""
        page = self.reel_creator_ai_transition
        # TC-056 stops here: 'Generate' is tapped once in this checklist, in Test_reel_creator_ai_transition_generation
        assert page.price(), f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_053(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_ai_transition
        assert page.is_generate_enabled(), "'Generate' is disabled with one photo"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_046'])
    def test_054(self):
        """Tap remove button on the photo → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.delete_item(), 'No photo to remove'
        assert page.is_on_add_media(), "'Add Media' not opened after the removal"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_054'])
    def test_055(self):
        """Check 'Add Media' → 'Add Media' is open to choose again"""
        page = self.reel_creator_ai_transition
        assert page.is_on_add_media(timeout=2), "'Add Media' not shown"
        assert page.type_tabs() == ['Photo'], f'Type tabs: {page.type_tabs()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_054'])
    def test_056(self):
        """Select another photo → Enter preview page"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[1])
        assert page.is_on_preview_page(), 'The preview page did not open on the pick'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_056'])
    def test_057(self):
        """Check 'Your media' → Show '1/1'"""
        page = self.reel_creator_ai_transition
        value = page.wait_media_counter('1/1')
        assert value == '1/1', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_056'])
    def test_058(self):
        """Go back to Reel Creator Home → Reel Creator Home is shown"""
        page = self.reel_creator_ai_transition
        assert page.back_to_home(), 'Reel Creator Home not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_058'])
    def test_059(self):
        """Open template 'Snap & Sway' → Enter template preview"""
        page = self.reel_creator_ai_transition
        assert page.open_template('Transitions', 'Snap & Sway'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_059'])
    def test_060(self):
        """Check the input label → Show '6 Photos'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TPL_INPUT)
        assert value == '6 Photos', f"The input label reads '{value}': the rows below need a six-photo template"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_059'])
    def test_061(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_use(), "'Add Media' not opened"
        # The panel and 'Next' with nothing selected are judged in the last steps of this class
        type(self).panel = {0: page.counter()}
        type(self).next_at_0 = page.is_next_shown()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_061'])
    def test_062(self):
        """Check the type tabs → Show only 'Photo'"""
        page = self.reel_creator_ai_transition
        tabs = page.type_tabs()
        assert tabs == ['Photo'], f'Type tabs: {tabs}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_061'])
    def test_063(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_ai_transition
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_063'])
    def test_064(self):
        """Check the list → No video is shown"""
        page = self.reel_creator_ai_transition
        tiles = page.whole_tiles()
        assert tiles, 'No whole tile in view'
        tags = [tag for _, tag in tiles if tag]
        assert not tags, f'Videos in the list, by their lengths: {tags}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_063'])
    def test_065(self):
        """Select a photo → One photo is selected"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[0])
        assert page.wait_picked(1) == 1, f"The panel reads '{page.counter()}'"
        type(self).panel[1] = page.counter()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_065'])
    def test_066(self):
        """Check the number on the photo → Number 1 is shown"""
        page = self.reel_creator_ai_transition
        numbers = page.order_numbers()
        assert {1} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_065'])
    def test_067(self):
        """Check the bottom panel → Photo is shown with a remove button"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.PANEL_ITEM), 'The photo is not in the bottom panel'
        assert self.base.is_exist(page.PANEL_DELETE), 'No X on the photo in the bottom panel'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_065'])
    def test_068(self):
        """Tap 'Next' → Stay on 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        type(self).next_toast = page.wait_toast()
        assert page.is_on_add_media(timeout=2) and not page.is_on_preview_page(timeout=1), "'Add Media' was left with one photo"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_068'])
    def test_069(self):
        """Check the toast → Showed 'At least 6 photos are required.'"""
        assert type(self).next_toast == 'At least 6 photos are required.', f"The toast read '{type(self).next_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_068'])
    def test_070(self):
        """Check 'Add Media' → Stay on 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.is_on_add_media(timeout=2), "'Add Media' was left"
        assert page.picked_count() == 1, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_068'])
    def test_071(self):
        """Select a second photo → Two photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[1])
        assert page.wait_picked(2) == 2, f"The panel reads '{page.counter()}'"
        type(self).panel[2] = page.counter()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_071'])
    def test_072(self):
        """Check the number on the photo → Number 2 is shown"""
        page = self.reel_creator_ai_transition
        numbers = page.order_numbers()
        assert {2} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_071'])
    def test_073(self):
        """Select four more photos → Six photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(*PHOTOS[2:6])
        assert page.wait_picked(6) == 6, f"The panel reads '{page.counter()}'"
        type(self).panel[6] = page.counter()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_073'])
    def test_074(self):
        """Check the number on the last photo → Number 6 is shown"""
        page = self.reel_creator_ai_transition
        numbers = page.order_numbers()
        assert {6} <= set(numbers), f'Order numbers shown: {numbers}'   # '1' and '01' both pass (Q-8)

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_073'])
    def test_075(self):
        """Tap a seventh photo → Show 'Up to 6 photos for this template.'"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[6])
        toast = page.wait_toast()
        assert toast == 'Up to 6 photos for this template.', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_075'])
    def test_076(self):
        """Check the number of photos → Still six photos"""
        page = self.reel_creator_ai_transition
        assert page.picked_count() == 6, f"The panel reads '{page.counter()}'"
        assert 7 not in page.order_numbers(), f'Order numbers shown: {page.order_numbers()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_075'])
    def test_077(self):
        """Tap two more photos quickly → Still six photos"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[7], PHOTOS[8])
        assert page.wait_picked(6) == 6, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_077'])
    def test_078(self):
        """Wait for the toast to go → Toast is gone by itself"""
        page = self.reel_creator_ai_transition
        assert page.wait_toast_gone(), f"Still shown: '{page.wait_toast(timeout=1)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_078'])
    def test_079(self):
        """Tap 'Next' → Enter preview page"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_080(self):
        """Check 'Your media' → Show '6/6'"""
        page = self.reel_creator_ai_transition
        assert page.text_of(page.YOUR_MEDIA) == 'Your media', f"The heading reads '{page.text_of(page.YOUR_MEDIA)}'"
        value = page.wait_media_counter('6/6')
        assert value == '6/6', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_081(self):
        """Check the photos → Six photos are shown"""
        page = self.reel_creator_ai_transition
        count = page.item_count()
        assert count == 6, f"{count} photos under 'Your media'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_082(self):
        """Check back button → Back button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.BACK), 'No back button on the preview page'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_083(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_ai_transition
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_084(self):
        """Check help button → '?' is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HELP), "No '?' on the preview page"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_085(self):
        """Check recent task button → Recent task button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.HISTORY), 'No recent task button on the preview page'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_086(self):
        """Check the template picture → Picture card is shown"""
        page = self.reel_creator_ai_transition
        card, size = self.base.find(page.COVER), self.driver.get_window_size()
        assert card, 'No template picture'
        assert card.rect['width'] <= 0.5 * size['width'], f"The template picture is {card.rect['width']} px wide: no small card (Q-16)"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_087(self):
        """Check the template name → Show 'Snap & Sway'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.PAGE_TEMPLATE)
        assert value == 'Snap & Sway', f"The template name reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_088(self):
        """Check the input label → Show '6 Photos'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.PAGE_INPUT)
        assert value == '6 Photos', f"The input label reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_089(self):
        """Check the output length → Show '0:06'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.PAGE_LENGTH)
        assert value == '0:06', f"The output length reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_090(self):
        """Check '+' → '+' is the first cell"""
        page = self.reel_creator_ai_transition
        assert page.is_add_cell_first(), "'+' is not shown before the photos"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_091(self):
        """Check remove button on the photos → Every photo has a remove button"""
        page = self.reel_creator_ai_transition
        count = page.delete_count()
        assert count == 6, f'{count} of 6 photos have an X'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_092(self):
        """Check the numbers on the photos → No order number"""
        page = self.reel_creator_ai_transition
        assert page.item_count() == 6, 'The six photos are not shown'
        assert not self.base.is_exist(page.TILE_NUMBER, timeout=1), f'Order numbers on the preview page: {page.order_numbers()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_093(self):
        """Check 'Auto Arrange' → 'Auto Arrange' is not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_on_preview_page(timeout=2), 'Preview page not shown'
        type(self).six_photo_settings = (self.base.is_exist(page.LANGUAGE_ROW, timeout=1), page.has_text('Aspect Ratio'))
        assert not page.has_text('Auto Arrange'), "'Auto Arrange' is shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_094(self):
        """Check the price → 'Generate' shows the price"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.GENERATE_LABEL)
        assert value == 'Generate', f"The button reads '{value}'"
        assert page.price(), f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_079'])
    def test_095(self):
        """Tap remove button on a photo → Show '5/6'"""
        page = self.reel_creator_ai_transition
        assert page.delete_item(), 'No photo to remove'
        type(self).last_toast = page.wait_toast()
        value = page.wait_media_counter('5/6')
        assert value == '5/6', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_095'])
    def test_096(self):
        """Check the toast → Showed 'At least 6 photos are required.'"""
        assert type(self).last_toast == 'At least 6 photos are required.', f"The toast read '{type(self).last_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_095'])
    def test_097(self):
        """Check 'Generate' → 'Generate' is disabled"""
        page = self.reel_creator_ai_transition
        assert page.is_on_preview_page(timeout=2), 'Preview page not shown'
        assert not page.is_generate_enabled(), "'Generate' is enabled with five photos"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_095'])
    def test_098(self):
        """Tap 'Generate' → Stay on the preview page"""
        page = self.reel_creator_ai_transition
        type(self).balance = page.credit_balance()
        assert page.tap_generate(), "Cannot tap 'Generate'"   # disabled: nothing is generated
        assert not page.is_on_recent_task(timeout=5), 'Recent Task opened: something was generated'
        assert page.is_on_preview_page(timeout=2), 'The preview page was left'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_098'])
    def test_099(self):
        """Check credit button → Balance is unchanged"""
        page = self.reel_creator_ai_transition
        balance = page.credit_balance()
        assert balance is not None and balance == type(self).balance, f'Balance {balance}, was {type(self).balance}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_098'])
    def test_100(self):
        """Tap '+' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_add_cell(), "'Add Media' not opened from '+'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_100'])
    def test_101(self):
        """Select one more photo → Six photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[6])
        assert page.wait_picked(6) == 6, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_101'])
    def test_102(self):
        """Tap 'Next' → Show '6/6' on the preview page"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'
        value = page.wait_media_counter('6/6')
        assert value == '6/6', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_102'])
    def test_103(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_ai_transition
        assert page.is_generate_enabled(), "'Generate' is disabled with six photos"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_102'])
    def test_104(self):
        """Tap remove button on two photos → Show '4/6'"""
        page = self.reel_creator_ai_transition
        for left in (5, 4):
            assert page.delete_item(), 'No photo to remove'
            assert page.wait_media_counter(f'{left}/6') == f'{left}/6', f"The counter reads '{page.text_of(page.MEDIA_COUNTER)}'"
        value = page.wait_media_counter('4/6')
        assert value == '4/6', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_104'])
    def test_105(self):
        """Tap '+' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_add_cell(), "'Add Media' not opened from '+'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_105'])
    def test_106(self):
        """Check the number of photos → Four photos are still selected"""
        page = self.reel_creator_ai_transition
        assert page.wait_picked(4) == 4, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_105'])
    def test_107(self):
        """Select two more photos → Six photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(PHOTOS[7], PHOTOS[8])
        assert page.wait_picked(6) == 6, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_107'])
    def test_108(self):
        """Tap 'Next' → Show '6/6' on the preview page"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'
        value = page.wait_media_counter('6/6')
        assert value == '6/6', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_108'])
    def test_109(self):
        """Check the photos → Six photos are shown"""
        page = self.reel_creator_ai_transition
        count = page.item_count()
        assert count == 6, f"{count} photos under 'Your media'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_108'])
    def test_110(self):
        """Go back to Reel Creator Home → Reel Creator Home is shown"""
        page = self.reel_creator_ai_transition
        assert page.back_to_home(), 'Reel Creator Home not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_110'])
    def test_111(self):
        """Open template 'Memory Quest' → Enter template preview"""
        page = self.reel_creator_ai_transition
        assert page.open_template('Year-End Recap', 'Memory Quest'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_111'])
    def test_112(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_112'])
    def test_113(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_ai_transition
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_113'])
    def test_114(self):
        """Select 12 photos → 12 photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(*PHOTOS[:12])
        assert page.wait_picked(12) == 12, f"The panel reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_114'])
    def test_115(self):
        """Tap 'Next' → Show '12/40' on the preview page"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'
        value = page.wait_media_counter('12/40')
        assert value == '12/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_115'])
    def test_116(self):
        """Tap remove button on a photo → Show '11/40'"""
        page = self.reel_creator_ai_transition
        assert page.delete_item(), 'No photo to remove'
        type(self).remove_toast = page.wait_toast(timeout=2)
        value = page.wait_media_counter('11/40')
        assert value == '11/40', f"The counter reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_116'])
    def test_117(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_ai_transition
        assert page.is_generate_enabled(), "'Generate' is disabled with 11 photos"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_116'])
    def test_118(self):
        """Check for a toast → No toast was shown"""
        assert type(self).remove_toast == '', f"A toast showed: '{type(self).remove_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_116'])
    def test_119(self):
        """Tap 'Language' → Language menu opens"""
        page = self.reel_creator_ai_transition
        type(self).field_top = page.language_field_top()
        assert page.open_language_menu(), 'The language menu did not open'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_119'])
    def test_120(self):
        """Check the menu → Menu is above the field"""
        page = self.reel_creator_ai_transition
        bottom = page.menu_bottom()
        assert bottom is not None and type(self).field_top is not None, 'No menu, or no Language field'
        assert bottom <= type(self).field_top + 20, f'The menu ends at {bottom} px, the field starts at {type(self).field_top} px'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_119'])
    def test_121(self):
        """Check the selected language → English is ticked"""
        page = self.reel_creator_ai_transition
        type(self).ticked = page.ticked_language()
        assert type(self).ticked.startswith('English'), f"The ticked language is '{type(self).ticked}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_119'])
    def test_122(self):
        """Scroll the menu to its end → More than six languages"""
        page = self.reel_creator_ai_transition
        type(self).languages = page.all_menu_names()
        assert len(type(self).languages) > 6, f'Languages in the menu: {type(self).languages}'
        self.base.logger.info(f'Reel Creator languages: {type(self).languages}')   # recorded for Q-17

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_122'])
    def test_123(self):
        """Select 'Traditional Chinese' → Menu closes"""
        page = self.reel_creator_ai_transition
        # The menu names it '中文 (台灣)'; its wording is judged in the class's last step
        assert page.pick_language(TRADITIONAL_CHINESE), f"'{TRADITIONAL_CHINESE}' not in the menu, or the menu stayed open"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_123'])
    def test_124(self):
        """Check 'Language' → Selected language is shown in the field"""
        page = self.reel_creator_ai_transition
        type(self).field_text = page.language()
        assert type(self).field_text == TRADITIONAL_CHINESE, f"'Language' reads '{type(self).field_text}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_123'])
    def test_125(self):
        """Tap 'Language' → Language menu opens"""
        page = self.reel_creator_ai_transition
        assert page.open_language_menu(), 'The language menu did not open'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_125'])
    def test_126(self):
        """Tap outside the menu → Menu closes"""
        page = self.reel_creator_ai_transition
        assert page.tap_outside_menu(), 'The language menu is still open'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_127(self):
        """Check 'Language' → Field is unchanged"""
        page = self.reel_creator_ai_transition
        value = page.language()
        assert value == TRADITIONAL_CHINESE, f"'Language' reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_128(self):
        """Check the price → Price is shown"""
        page = self.reel_creator_ai_transition
        # TC-054 stops here: 'Generate' is tapped once in this checklist, in Test_reel_creator_ai_transition_generation
        assert page.price(), f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_129(self):
        """Check 'Generate' → 'Generate' is enabled"""
        page = self.reel_creator_ai_transition
        assert page.is_generate_enabled(), "'Generate' is disabled with 11 photos and Traditional Chinese"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_130(self):
        """Check the panel with no photo selected → Showed 'Select 6 photos (0/6)'"""
        # Fails on 17.0.0 (2612101): DRA262612P0083, no bottom panel before the first pick
        assert type(self).panel[0] == 'Select 6 photos (0/6)', f"The panel read '{type(self).panel[0]}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_131(self):
        """Check 'Next' with no photo selected → 'Next' was shown"""
        # Fails on 17.0.0 (2612101): DRA262612P0083, no 'Next' before the first pick
        assert type(self).next_at_0, "'Next' was not shown with nothing selected"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_132(self):
        """Check the panel with one photo selected → Showed 'Select 6 photos (1/6)'"""
        # Fails on 17.0.0 (2612101): DRA262612P0090, the panel reads '1 clip selected'
        assert type(self).panel[1] == 'Select 6 photos (1/6)', f"The panel read '{type(self).panel[1]}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_133(self):
        """Check the panel with two photos selected → Showed 'Select 6 photos (2/6)'"""
        # Fails on 17.0.0 (2612101): DRA262612P0090, the panel reads '2 clips selected'
        assert type(self).panel[2] == 'Select 6 photos (2/6)', f"The panel read '{type(self).panel[2]}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_134(self):
        """Check the panel with six photos selected → Showed 'Select 6 photos (6/6)'"""
        # Fails on 17.0.0 (2612101): DRA262612P0090, the panel reads '6 clips selected'
        assert type(self).panel[6] == 'Select 6 photos (6/6)', f"The panel read '{type(self).panel[6]}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_135(self):
        """Check 'Language' of 'Snap & Sway' → 'Language' was shown"""
        # Fails on 17.0.0 (2612101): photo templates have no settings card (Q-16, KF-016)
        assert type(self).six_photo_settings[0], "No 'Language' on the preview page of 'Snap & Sway'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_136(self):
        """Check 'Aspect Ratio' of 'Snap & Sway' → 'Aspect Ratio' was shown"""
        # Fails on 17.0.0 (2612101): photo templates have no settings card (Q-16, KF-016)
        assert type(self).six_photo_settings[1], "No 'Aspect Ratio' on the preview page of 'Snap & Sway'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_137(self):
        """Check 'Aspect Ratio' of 'Micro Cinema' → 'Aspect Ratio' was shown"""
        # Fails on 17.0.0 (2612101): photo templates have no settings card (Q-16, KF-011)
        assert type(self).one_photo_ratio, "No 'Aspect Ratio' on the preview page of 'Micro Cinema'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_138(self):
        """Check the languages of the menu → Show 'English' and 'Traditional Chinese'"""
        # Fails on 17.0.0 (2612101): DRA262612P0115 (Q-17), regional names: 'English (United States)' and '中文 (台灣)'
        missing = [name for name in ('English', 'Traditional Chinese') if name not in type(self).languages]
        assert not missing, f'Not in the menu: {missing}. It lists {type(self).languages}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher::test_126'])
    def test_139(self):
        """Check the field after the selection → Showed 'Traditional Chinese'"""
        # Fails on 17.0.0 (2612101): DRA262612P0115 (Q-17), the field reads '中文 (台灣)'
        assert type(self).field_text == 'Traditional Chinese', f"'Language' read '{type(self).field_text}'"


class Test_reel_creator_ai_transition_generation:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_ai_transition = ReelCreatorAiTransitionPage(driver)

    def _pick(self, *names):
        """Pick photos of the test album by name, in this order, each looked for from the top of the list."""
        page = self.reel_creator_ai_transition
        for name in names:
            assert page.list_from_top('Photo'), "'Photo' tab not selected"
            assert self.media.select_file_name(name), f'{name} not found in Add Media'

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_001'])
    def test_002(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_002'])
    def test_003(self):
        """Open template 'Memory Quest' → Enter template preview"""
        page = self.reel_creator_ai_transition
        assert page.open_template('Year-End Recap', 'Memory Quest'), f"The template shown is '{page.template_name()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_003'])
    def test_004(self):
        """Tap 'Use' → Enter 'Add Media'"""
        page = self.reel_creator_ai_transition
        assert page.tap_use(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_004'])
    def test_005(self):
        """Select the test album → Test album is shown"""
        page = self.reel_creator_ai_transition
        self.media.select_album(test_folder)
        value = page.shown_album()
        assert value == test_folder, f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_005'])
    def test_006(self):
        """Select ten photos → Ten photos are selected"""
        page = self.reel_creator_ai_transition
        self._pick(*PHOTOS[:10])
        assert page.wait_picked(10) == 10, f"The counter reads '{page.counter()}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_006'])
    def test_007(self):
        """Tap 'Next' → Enter preview page"""
        page = self.reel_creator_ai_transition
        assert page.tap_next(), "Cannot tap 'Next'"
        assert page.is_on_preview_page(), 'Preview page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_007'])
    def test_008(self):
        """Check the output length → Length is shown"""
        page = self.reel_creator_ai_transition
        type(self).length = page.seconds(page.text_of(page.PAGE_LENGTH))
        assert type(self).length, f"The length reads '{page.text_of(page.PAGE_LENGTH)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_007'])
    def test_009(self):
        """Check 'Language' → Show 'English (United States)'"""
        page = self.reel_creator_ai_transition
        value = page.language()
        assert value.startswith('English'), f"'Language' reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_007'])
    def test_010(self):
        """Check the price → Price is shown"""
        page = self.reel_creator_ai_transition
        type(self).price = page.price()
        assert type(self).price, f"'Generate' shows '{page.text_of(page.PRICE)}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_007'])
    def test_011(self):
        """Check credit button → Show the balance"""
        page = self.reel_creator_ai_transition
        type(self).balance = page.credit_balance()
        assert type(self).balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"
        assert type(self).balance >= type(self).price, f'{type(self).balance} credits do not pay for {type(self).price}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_007'])
    def test_012(self):
        """Tap 'Generate' → Enter Recent Task"""
        page = self.reel_creator_ai_transition
        # The one generation of the checklist: every other generating case stops before this tap
        assert page.tap_generate(), "Cannot tap 'Generate'"
        type(self).generate_toast = page.wait_toast(timeout=1)
        assert page.is_on_recent_task(timeout=30), 'Recent Task not opened after Generate'
        type(self).first_card = page.top_card()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_013(self):
        """Check for a toast after 'Generate' → No toast was shown"""
        assert type(self).generate_toast == '', f"A toast showed: '{type(self).generate_toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_014(self):
        """Check for a leave message → No 'View later' or 'Create another one'"""
        page = self.reel_creator_ai_transition
        for text in ('View later', 'Create another one', "let you know when it's ready"):
            assert not page.has_text(text), f"'{text}' is shown after Generate"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_015(self):
        """Check the new task → Show 'Processing...'"""
        page = self.reel_creator_ai_transition
        card = type(self).first_card
        # Right after the tap the card may read 'Retry' for some seconds while the files upload (Opus KF-020)
        deadline = time.time() + 30
        while not card['mask'].startswith('Processing') and time.time() < deadline:
            time.sleep(1)
            card = page.top_card()
        type(self).first_card = card
        type(self).tasks = page.task_ids()
        assert card['mask'].startswith('Processing'), f'The newest card reads {card}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_016(self):
        """Check the title → Show 'Reel Creator'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TASK_TITLE)
        assert value == 'Reel Creator', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_017(self):
        """Check 'Select' → Show 'Select'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TASK_SELECT)
        assert value == 'Select', f"The button reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_018(self):
        """Check the notice → Show the one-year cloud storage notice"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TASK_NOTICE)
        assert value == CLOUD_NOTICE, f"The notice reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_019(self):
        """Check the thumbnail of the new task → Thumbnail is shown"""
        page = self.reel_creator_ai_transition
        assert page.has_top_thumbnail(), 'The newest card has no thumbnail'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_020(self):
        """Check the date of the new task → Show today's date"""
        today = self.driver.get_device_time('YYYY/MM/DD')
        value = type(self).first_card['date']
        assert value == today, f"The card's date is '{value}', the phone's {today}"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_021(self):
        """Check the name of the new task → Show 'Memory Quest'"""
        value = type(self).first_card['name']
        assert value.startswith('Memory Quest'), f"The card's name is '{value}'"   # the app may add a counter (KP-125)

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_022(self):
        """Check the length of the new task → Show the length of the template"""
        page = self.reel_creator_ai_transition
        value = type(self).first_card['length']
        assert page.seconds(value) == type(self).length, f"The card's length is '{value}', the template's {type(self).length} s"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_012'])
    def test_023(self):
        """Stay on Recent Task for one minute → New task is still in the list"""
        page = self.reel_creator_ai_transition
        # What the card shows meanwhile is judged in the class's last steps
        type(self).watch = page.watch_top_card(60)
        assert page.task_ids()[:1] == type(self).tasks[:1], f'The newest card changed: {page.task_ids()[:1]}, was {type(self).tasks[:1]}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_023'])
    def test_024(self):
        """Tap home button → Back to launcher"""
        page = self.reel_creator_ai_transition
        assert page.task_home(), 'Cannot tap the home button of Recent Task'
        assert page.is_on_launcher(timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_024'])
    def test_025(self):
        """Tap 'Image to Video' → Enter 'Image to Video'"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Image to Video'), "Shortcut 'Image to Video' not found on the launcher"
        assert page.open_i2v(), "'Image to Video' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_025'])
    def test_026(self):
        """Wait for one minute → 'Image to Video' stays open"""
        page = self.reel_creator_ai_transition
        assert page.stay_on_i2v(60), "'Image to Video' was left"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_026'])
    def test_027(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_ai_transition
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_027'])
    def test_028(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_ai_transition
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_028'])
    def test_029(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_ai_transition
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_029'])
    def test_030(self):
        """Check credit button → Balance is lower by the price"""
        page = self.reel_creator_ai_transition
        expected = type(self).balance - type(self).price
        balance = page.wait_artwork_balance(expected)
        assert balance == expected, f'Balance {balance}, expected {type(self).balance} - {type(self).price} = {expected}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_029'])
    def test_031(self):
        """Tap the 'Reel Creator' block → Enter Recent Task"""
        page = self.reel_creator_ai_transition
        assert page.find_artwork_row(), "No 'Reel Creator' block on My Artwork"
        assert page.open_artwork_row(), 'Recent Task not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_031'])
    def test_032(self):
        """Check the new task → Same task is processing or finished"""
        page = self.reel_creator_ai_transition
        card = page.top_card()
        assert (card['name'], card['date']) == type(self).tasks[0], f'The newest card is {card}, was {type(self).tasks[0]}'
        assert card['mask'].startswith('Processing') or card['action'] == 'View', f'The card reads {card}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_031'])
    def test_033(self):
        """Check the number of tasks → No extra task"""
        page = self.reel_creator_ai_transition
        tasks = page.task_ids()
        assert tasks == type(self).tasks, f'Tasks {tasks}, were {type(self).tasks}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_031'])
    def test_034(self):
        """Tap back button → Back to launcher"""
        page = self.reel_creator_ai_transition
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_034'])
    def test_035(self):
        """Press the home key → PowerDirector is in the background"""
        page = self.reel_creator_ai_transition
        type(self).package = page.send_to_background()
        assert self.driver.current_package != type(self).package, 'PowerDirector is still in front'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_035'])
    def test_036(self):
        """Wait for the push notification → Notification is shown"""
        page = self.reel_creator_ai_transition
        type(self).push = page.wait_push()
        assert type(self).push, 'No completion notification within 25 minutes'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_036'])
    def test_037(self):
        """Check the notification → Show the 'Reel Creator task has been completed' message"""
        assert type(self).push == NOTICE, f"The notification reads '{type(self).push}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_036'])
    def test_038(self):
        """Tap the notification → PowerDirector opens"""
        page = self.reel_creator_ai_transition
        assert page.tap_push(), 'Cannot tap the notification'
        assert page.wait_app_in_front(type(self).package), f'In front: {self.driver.current_package}'
        # The result page may show a bare spinner first. Where it ends is judged in the class's last step
        type(self).landed = 'result page' if page.is_on_result(timeout=90) else page.where_am_i()

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_038'])
    def test_039(self):
        """Go back to launcher → Launcher is shown"""
        page = self.reel_creator_ai_transition
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_039'])
    def test_040(self):
        """Tap 'Reel Creator' → Enter Reel Creator Home"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert page.enter_home(), 'Reel Creator Home not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_040'])
    def test_041(self):
        """Tap recent task button → Enter Recent Task"""
        page = self.reel_creator_ai_transition
        assert page.tap_history(), 'Recent Task not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_041'])
    def test_042(self):
        """Wait for the new task to show 'View' → Task is finished"""
        page = self.reel_creator_ai_transition
        action = page.wait_top_card_done(timeout=120)
        assert action == 'View', f"The card's button reads '{action}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_042'])
    def test_043(self):
        """Check the finished task → It is the same task"""
        page = self.reel_creator_ai_transition
        card = page.top_card()
        assert (card['name'], card['date']) == type(self).tasks[0], f'The newest card is {card}, was {type(self).tasks[0]}'
        assert card['action'] == 'View', f'The card reads {card}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_042'])
    def test_044(self):
        """Tap 'View' → Enter result page"""
        page = self.reel_creator_ai_transition
        assert page.tap_view(), "No card with 'View' in Recent Task"
        assert page.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_044'])
    def test_045(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        page = self.reel_creator_ai_transition
        type(self).gallery_before = page.newest_saved_video()
        toast = page.tap_save()
        assert toast == 'Saved to Gallery', f"The toast reads '{toast}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_045'])
    def test_046(self):
        """Check the gallery → New video is saved"""
        page = self.reel_creator_ai_transition
        type(self).saved = page.wait_new_saved_video(type(self).gallery_before)
        assert type(self).saved, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_045'])
    def test_047(self):
        """Check the length of the saved video → Same length as the template"""
        seconds = type(self).saved['duration_ms'] / 1000
        assert abs(seconds - type(self).length) <= 1, f'The saved video is {seconds:.1f} s, the template {type(self).length} s'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_045'])
    def test_048(self):
        """Check the ratio of the saved video → Ratio is 9:16"""
        width, height = type(self).saved['width'], type(self).saved['height']
        assert abs(width / height - 9 / 16) <= 0.01, f'The saved video is {width} x {height}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_045'])
    def test_049(self):
        """Go back to launcher → Launcher is shown"""
        page = self.reel_creator_ai_transition
        assert page.back_to_launcher(), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_049'])
    def test_050(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_ai_transition
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_050'])
    def test_051(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_ai_transition
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_051'])
    def test_052(self):
        """Check credit button → Price was charged only once"""
        page = self.reel_creator_ai_transition
        expected = type(self).balance - type(self).price
        balance = page.wait_artwork_balance(expected)
        assert balance == expected, f'Balance {balance}, expected {type(self).balance} - {type(self).price} = {expected}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_051'])
    def test_053(self):
        """Check the time left on the new task → Card showed 'N minutes left'"""
        # Fails on 17.0.0 (2612101): no time left and an empty, still bar for the 14 minutes of the task (DRA262612P0189, proposed Won't Fix, KP-272)
        assert re.match(r'\d+ minutes? left', type(self).watch['left']), f"Time left read in the first minute: '{type(self).watch['left']}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_051'])
    def test_054(self):
        """Check the progress of the new task → Card never stood still over 10 seconds"""
        # Fails on 17.0.0 (2612101): no time left and an empty, still bar for the 14 minutes of the task (DRA262612P0189, proposed Won't Fix, KP-272)
        assert type(self).watch['still'] <= 10, f"Nothing on the card changed for {type(self).watch['still']:.0f} s"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_generation::test_051'])
    def test_055(self):
        """Check where the notification led → Result page opened"""
        # Fails on 17.0.0 (2612101): one of two taps ended on the launcher with 'An error has occurred' (R8, no ticket)
        assert type(self).landed == 'result page', f'The notification led to the {type(self).landed}'


class Test_reel_creator_ai_transition_from_launcher_my_artwork:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_ai_transition = ReelCreatorAiTransitionPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_001'])
    def test_002(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.reel_creator_ai_transition
        assert page.open_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_002'])
    def test_003(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.reel_creator_ai_transition
        assert page.open_my_artwork(), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_003'])
    def test_004(self):
        """Scroll to 'Reel Creator' → Show 'Reel Creator' block"""
        page = self.reel_creator_ai_transition
        assert page.find_artwork_row(), "No 'Reel Creator' block on My Artwork"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_004'])
    def test_005(self):
        """Check the name of the block → Show 'Reel Creator'"""
        page = self.reel_creator_ai_transition
        names = page.texts_of(page.ARTWORK_CATEGORY)
        assert 'Reel Creator' in names, f'Blocks shown: {names}'
        assert 'Cinematic Reel Creator' not in names, f'A block still has the old name: {names}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_004'])
    def test_006(self):
        """Check the number of tiles → Thumbnails are shown"""
        page = self.reel_creator_ai_transition
        count = page.artwork_tile_count()
        assert count >= 3, f"The 'Reel Creator' block shows {count} tile(s)"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_004'])
    def test_007(self):
        """Check the last tile → Show '+N' for the rest"""
        page = self.reel_creator_ai_transition
        value = page.artwork_more()
        assert re.fullmatch(r'\+ ?\d+', value), f"The last tile reads '{value}': fewer than five Reel Creator tasks on the account?"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_004'])
    def test_008(self):
        """Check the pictures of the tiles → No tile is blank"""
        page = self.reel_creator_ai_transition
        # In R8 the tiles of reels whose source photos had been moved or hidden were blank (ISS-RCAT8-01, drafted)
        blank = page.blank_artwork_tiles()
        assert page.artwork_tile_count() and not blank, f'Blank tiles (from the left): {blank}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_004'])
    def test_009(self):
        """Tap the 'Reel Creator' block → Enter Recent Task"""
        page = self.reel_creator_ai_transition
        assert page.open_artwork_row(), 'Recent Task not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_009'])
    def test_010(self):
        """Check the title → Show 'Reel Creator'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.TASK_TITLE)
        assert value == 'Reel Creator', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_009'])
    def test_011(self):
        """Tap 'View' on a finished task → Enter result page"""
        page = self.reel_creator_ai_transition
        assert page.tap_view(), "No card with 'View' in Recent Task"
        assert page.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_011'])
    def test_012(self):
        """Tap back button → Back to Recent Task"""
        page = self.reel_creator_ai_transition
        assert page.result_back(), 'Cannot tap back on the result page'
        assert page.is_on_recent_task(), f'Not on Recent Task: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_from_launcher_my_artwork::test_012'])
    def test_013(self):
        """Tap back button → Back to 'My Artwork'"""
        page = self.reel_creator_ai_transition
        assert page.task_back(), 'Cannot tap back on Recent Task'
        assert page.is_on_my_artwork(), "'My Artwork' not shown"


@pytest.mark.reset_app
class Test_reel_creator_ai_transition_first_entry:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.reel_creator_ai_transition = ReelCreatorAiTransitionPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        page = self.reel_creator_ai_transition
        # The class starts from cleared app data (@pytest.mark.reset_app): get past the first-launch screens
        page.pass_first_launch()
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_001'])
    def test_002(self):
        """Check shortcut 'Reel Creator' → Show 'Reel Creator'"""
        page = self.reel_creator_ai_transition
        assert self.home.find_shortcut('Reel Creator'), "Shortcut 'Reel Creator' not found on the launcher"
        assert self.base.is_exist(page.LAUNCHER_ENTRY), "No shortcut reads exactly 'Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_001'])
    def test_003(self):
        """Check shortcut 'Cinematic Reel Creator' → Old name is not shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.LAUNCHER_ENTRY), "No shortcut reads 'Reel Creator'"
        assert not self.base.is_exist(page.LAUNCHER_OLD_ENTRY, timeout=1), "A shortcut still reads 'Cinematic Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_001'])
    def test_004(self):
        """Check the badge of 'Reel Creator' → Show 'NEW' badge"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.LAUNCHER_NEW_BADGE), "No 'NEW' badge on shortcut 'Reel Creator'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_001'])
    def test_005(self):
        """Tap 'Reel Creator' → Demo page opens"""
        page = self.reel_creator_ai_transition
        opened = page.open_from_launcher()
        assert opened == 'demo', f"'Reel Creator' opened '{opened or 'nothing'}', not the Demo page"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_006(self):
        """Check the area above the Demo page → Dimmed area is shown above the panel"""
        page = self.reel_creator_ai_transition
        dim, text = self.base.find(page.DEMO_DIM), self.base.find(page.DEMO_TITLE)
        assert dim and text, 'The Demo page has no dimmed area or no title'
        top = text.rect['y'] - dim.rect['y']
        assert top >= 0.1 * self.driver.get_window_size()['height'], f'The Demo page starts {top} px under the top: no panel over the Home'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_007(self):
        """Check close button → Close button is shown"""
        page = self.reel_creator_ai_transition
        assert self.base.is_exist(page.DEMO_CLOSE), 'No close button on the Demo page'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_008(self):
        """Check the title → Show 'What is Reel Creator?'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.DEMO_TITLE)
        assert value == 'What is Reel Creator?', f"The title reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_009(self):
        """Check the text → Show 'Pick a template, add your media, and AI turns it into a reel.'"""
        page = self.reel_creator_ai_transition
        value = page.text_of(page.DEMO_TEXT)
        assert value == 'Pick a template, add your media, and AI turns it into a reel.', f"The text reads '{value}'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_010(self):
        """Check the demo video → Video starts by itself"""
        page = self.reel_creator_ai_transition
        assert page.is_moving(page.DEMO_VIDEO), 'The demo video stands still'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_011(self):
        """Check 'Don't show again' → Not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_demo_open(timeout=2), 'Demo page not shown'
        assert not page.has_text('show again'), "The Demo page shows 'Don't show again'"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_012(self):
        """Check 'Each template tells you what to add' → Not shown"""
        page = self.reel_creator_ai_transition
        assert page.is_demo_open(timeout=2), 'Demo page not shown'
        assert not page.has_text('Each template tells you'), "The Demo page shows the 'Each template tells you what to add' block"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_005'])
    def test_013(self):
        """Wait for the demo video to end → Video plays again without a tap"""
        page = self.reel_creator_ai_transition
        # One loop took about 12 s in the runs: past 15 s the video is in its second loop
        end = time.time() + 15
        while time.time() < end:
            assert page.is_demo_open(timeout=2), 'The Demo page closed by itself'
            time.sleep(2)
        assert page.is_moving(page.DEMO_VIDEO), 'The demo video stopped after its first loop'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_013'])
    def test_014(self):
        """Tap close button → Enter Reel Creator Home"""
        page = self.reel_creator_ai_transition
        assert page.close_demo(), 'Reel Creator Home not shown after closing the Demo page'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_014'])
    def test_015(self):
        """Open the first template of 'Trending' → Enter template preview"""
        page = self.reel_creator_ai_transition
        # Read without a touch for 12 s: the hint is gone about 3 s after it appeared, so every check below reads this
        type(self).seen = page.open_first_card_and_watch('Trending')
        assert type(self).seen['opened'], 'Template preview not opened'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_015'])
    def test_016(self):
        """Check the swipe hint → Show 'Swipe up and down to switch templates'"""
        assert type(self).seen['hint'], f"The hint was not shown: {type(self).seen}"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_015'])
    def test_017(self):
        """Check the hint after 3 seconds → Hint is gone by itself"""
        seconds = type(self).seen['hint_seconds']
        assert seconds is not None, f"The hint never went away: {type(self).seen}"
        assert seconds <= 5, f'The hint stayed {seconds:.1f} s'

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_015'])
    def test_018(self):
        """Check the example video → Video started to play"""
        assert type(self).seen['played'], f"The example video never moved: {type(self).seen}"

    @pytest.mark.dependency(depends=['Test_reel_creator_ai_transition_first_entry::test_015'])
    def test_019(self):
        """Check the example video after the hint → Video kept playing"""
        # Passed in R8, but the same screen stops for 4 - 5 s here on most first entries of the Opus run (ISS-RCO-41, drafted)
        stall = type(self).seen['stall']
        assert stall < 2.5, f'The example video stood still for {stall:.1f} s'
