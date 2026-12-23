"""Cinematic Reel Creator, spec agent v2 table pdr/cinematic-reel-recommendation android v5, priority P1 (converted 2026-12-03).

Checklist: at/android/cinematic-reel-recommendation/checklist.txt in the spec-agent-v2 repo; flow.json
there names the spec agent v2 case (TC-...) behind every step. Each class is one continuous walk that follows segments
R4-a and R4-b of run 2026-12-01-r4-full (16.9.0, 2611301, Samsung SM-A5560), whose records it was written from, with
locators from the page sources saved by the design check of 2026-11-30. Not run yet.

A check known to fail on that build is recorded where it happens and asserted in the last steps of its class, so
the steps after it still run.

Needs on the phone and account:
    - Signed in, with credits for one Micro Cinema reel (48 in run R4) for Test_cinematic_reel_creator_from_launcher.
    - The Cinematic Reel Creator tutorial dismissed before (the template page opens directly).
    - Nothing for file names: the launch flow turns Preferences > 'Display file name in library' on
      (MediaPickerPage.select_file_name needs it), so no class here uses skip_relaunch.
    - In the AT album: GENERATION_PHOTO for the reel and PROJECT_PHOTO for the editor project (two different photos).

Known failures on 16.9.0 (2611251, 2611301), asserted as the spec expects (marked '# Fails on' at the assertion):
    Q-10 / DRA262611P0359 (PM): no spec draws system Back on the result page (it leads to the task list); the step
    fails until PM's answer is written in. Q-8 / Q-9 (ISS-CRA-08 drafted for PM): 'Cinematic Reel Creator' is a
    first-layer button of the Photo and PIP Photo Toolbars, not under their 'Effects' menus as the toolbar sheet
    lists it; the walk goes on through the first-layer button.

One generation only (user, 2026-12-01): 'Generate' is tapped once, from the launcher, on GENERATION_PHOTO with the
Micro Cinema template, and everything after the tap (task list, charge, result page, system Back there, no new
project, My Artwork) is judged on that task for every entry. The AI Magic tab and editor entries are walked to the
row before the tap ('Generate' enabled, the launcher's price) and their ways back through the task list; system Back
while a reel is being generated from those entries is not pressed (flow.json > partial).

Not checked by this script: how the photo tips sheet looks (bold, bar colours, badges), whether the preview shows
the very photo picked, and whether each Add Media source tab loads its photos (it is checked to stay open).
TC-099 (Generate from the PIP Photo Toolbar) has no step: the run could not walk it (credits ran out).
"""
import pytest

from src.core.locator_type import *
from src.core.file_names import *
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.timeline_page import TimelinePage
from src.pages.media_picker_page import MediaPickerPage
from src.pages.cinematic_reel_creator_page import CinematicReelCreatorPage

# Test material (src/core/file_names.py): a photo not in the editor project for the reel, another for the project
GENERATION_PHOTO = photo_jpg
PROJECT_PHOTO = photo_9_16

SHEET_LINE = 'For best results with the Micro Cinema template, follow this advice:'
# The region's CMS order, as the launcher entry showed it in run R4 (every other entry must show the same)
FIRST_CARDS = ['Horror Movie', 'Micro Cinema', 'Fast Cut']
# The launcher entry's price in run R4; used only when the launcher class did not run first
LAUNCHER_PRICE = 48


class Test_cinematic_reel_creator_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.cinematic_reel_creator = CinematicReelCreatorPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_001'])
    def test_002(self):
        """Tap 'Project' tab → Show the project list"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.TAB_PROJECT), "Cannot tap 'Project' tab"
        assert not self.base.is_exist(page.LAUNCHER_ENTRY, timeout=2), 'Still on the Home tab'
        type(self).projects_before = page.project_titles()

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_002'])
    def test_003(self):
        """Tap 'Home' tab → Back to launcher"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.TAB_HOME), "Cannot tap 'Home' tab"
        assert self.base.is_exist(page.LAUNCHER_ENTRY, timeout=10), "Launcher not shown: no 'Cinematic Reel Creator' entry"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_003'])
    def test_004(self):
        """Tap 'Cinematic Reel Creator' → Enter template page"""
        page = self.cinematic_reel_creator
        assert self.home.find_shortcut('Cinematic Reel Creator'), "Entry 'Cinematic Reel Creator' not found on the launcher"
        assert page.open_from_launcher(), 'Template page not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_004'])
    def test_005(self):
        """Check credit button → Show the balance"""
        page = self.cinematic_reel_creator
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"
        type(self).balance_before = balance

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_004'])
    def test_006(self):
        """Swipe the template cards to 'Micro Cinema' → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.swipe_to_card('Micro Cinema'), f"The card shown is '{page.current_card()}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_006'])
    def test_007(self):
        """Check 'View photo tips' → Chip with its lightbulb is shown on the card"""
        page = self.cinematic_reel_creator
        assert page.has_chip(), "'View photo tips' chip not shown"
        assert page.has_chip_icon(), 'The chip has no lightbulb icon'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_006'])
    def test_008(self):
        """Tap 'View photo tips' → Photo tips sheet opens over the dimmed page"""
        page = self.cinematic_reel_creator
        assert page.tap_chip(), "Cannot tap 'View photo tips'"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'
        assert page.is_sheet_dimmed(), 'No dimmed area above the sheet'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_009(self):
        """Check back button → Back button is shown behind the sheet"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.BACK), "back button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_010(self):
        """Check credit button → Credit button is shown behind the sheet"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.CREDIT_PILL), "credit button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_011(self):
        """Check help button → '?' is shown behind the sheet"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HELP), "'?' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_012(self):
        """Check recent task button → Recent task button is shown behind the sheet"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HISTORY), "recent task button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_013(self):
        """Check the sheet's first line → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_014(self):
        """Check 'Recommendation' → Show 'Mid-Distance Framing' and 'Rich Visual Details'"""
        page = self.cinematic_reel_creator
        names = page.recommendation_names()
        for name in ('Mid-Distance Framing', 'Rich Visual Details'):
            assert name in names, f"'{name}' not under 'Recommendation': {names}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_015(self):
        """Check 'Avoid' → Show 'Flat Composition' and 'Visible Text or Logos'"""
        page = self.cinematic_reel_creator
        names = page.avoid_names()
        for name in ('Flat Composition', 'Visible Text or Logos'):
            assert name in names, f"'{name}' not under 'Avoid': {names}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_008'])
    def test_016(self):
        """Swipe the 'Avoid' row left → Show 'Extreme Close-up'"""
        page = self.cinematic_reel_creator
        assert page.swipe_avoid_left(), "'Avoid' row not found"
        names = page.avoid_names()
        assert 'Extreme Close-up' in names, f"'Extreme Close-up' not under 'Avoid': {names}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_016'])
    def test_017(self):
        """Check 'Got it' button → Full-width 'Got it' is shown"""
        page = self.cinematic_reel_creator
        share = page.got_it_width_share()
        assert share >= 0.85, f"'Got it' spans {share:.0%} of the sheet's width"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_016'])
    def test_018(self):
        """Tap 'Got it' → Sheet closes and the dim is gone"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_018'])
    def test_019(self):
        """Check the card → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.is_on_template_page(timeout=3), 'Template page not shown'
        value = page.current_card()
        assert value == 'Micro Cinema', f"The card shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_018'])
    def test_020(self):
        """Tap 'View photo tips' → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        assert page.tap_chip(), "Cannot tap 'View photo tips'"
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_020'])
    def test_021(self):
        """Tap 'Got it' → Sheet closes"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_021'])
    def test_022(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_022'])
    def test_023(self):
        """Check help button → '?' is shown in the header"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.ADD_MEDIA_HELP), "No '?' in the 'Add Media' header"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_022'])
    def test_024(self):
        """Tap '?' in the header → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_024'])
    def test_025(self):
        """Check 'Recommendation' → Show 'Mid-Distance Framing' and 'Rich Visual Details'"""
        page = self.cinematic_reel_creator
        names = page.recommendation_names()
        for name in ('Mid-Distance Framing', 'Rich Visual Details'):
            assert name in names, f"'{name}' not under 'Recommendation': {names}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_024'])
    def test_026(self):
        """Check 'Avoid' → Show 'Flat Composition', 'Visible Text or Logos' and 'Extreme Close-up'"""
        page = self.cinematic_reel_creator
        names = page.avoid_names()
        if 'Extreme Close-up' not in names:   # the third item may sit past the right edge
            page.swipe_avoid_left()
            names += page.avoid_names()
        for name in ('Flat Composition', 'Visible Text or Logos', 'Extreme Close-up'):
            assert name in names, f"'{name}' not under 'Avoid': {names}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_024'])
    def test_027(self):
        """Tap 'Got it' → Back to 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_027'])
    def test_028(self):
        """Select the generation photo → Enter preview"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(GENERATION_PHOTO), f'{GENERATION_PHOTO} not found in Add Media'
        assert page.is_on_preview(), 'Preview not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_028'])
    def test_029(self):
        """Check the selected photo → Photo is shown"""
        page = self.cinematic_reel_creator
        assert page.has_selected_photo(), 'No photo on the preview'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_028'])
    def test_030(self):
        """Check 'Generate' → Show the price"""
        page = self.cinematic_reel_creator
        price = page.price()
        assert price, f"'Generate' shows '{page.text_of(page.GENERATE_COST)}'"
        type(self).price = price
        CinematicReelCreatorPage.kept['price'] = price

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_028'])
    def test_031(self):
        """Tap 'Generate' → Show 'Analyzing & Generating…'"""
        page = self.cinematic_reel_creator
        # The one generation of the checklist: every other entry stops before this tap.
        assert page.tap_generate(), "Cannot tap 'Generate'"
        assert page.is_generating(), "'Analyzing & Generating…' not shown: a notice or a credit dialog may have opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_031'])
    def test_032(self):
        """Wait for the task list → Show a 'Micro Cinema' task in progress"""
        page = self.cinematic_reel_creator
        assert page.is_on_task_list(timeout=120), 'Analyzing & Generating did not hand over to the task list'
        name = page.newest_task()
        assert name, 'No Micro Cinema task in the list'
        type(self).task = name
        state = page.task_state(name)
        assert state == 'processing', f"'{name}' is '{state}', not in progress"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_032'])
    def test_033(self):
        """Tap back button → Back to template page"""
        page = self.cinematic_reel_creator
        if page.is_on_task_list(timeout=2):
            assert page.task_back(), 'Cannot tap back on the task list'
        elif not page.is_on_template_page(timeout=1):
            assert page.tap_back(), 'Cannot tap back'
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_033'])
    def test_034(self):
        """Tap back button → Back to launcher"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert self.base.is_exist(page.LAUNCHER_ENTRY, timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_034'])
    def test_035(self):
        """Tap 'Cinematic Reel Creator' → Enter template page"""
        page = self.cinematic_reel_creator
        assert self.home.find_shortcut('Cinematic Reel Creator'), "Entry 'Cinematic Reel Creator' not found on the launcher"
        assert page.open_from_launcher(), 'Template page not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_035'])
    def test_036(self):
        """Check credit button → Balance is lower by the price"""
        page = self.cinematic_reel_creator
        # The pill of a page left open is stale (KP-008): the page was reopened before this read.
        expected = type(self).balance_before - type(self).price
        balance = page.wait_balance(expected)
        assert balance == expected, f'Balance {balance}, expected {type(self).balance_before} - {type(self).price} = {expected}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_035'])
    def test_037(self):
        """Tap recent task button → Enter task list"""
        page = self.cinematic_reel_creator
        assert page.tap_history(), 'Cannot tap the recent task button'
        assert page.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_037'])
    def test_038(self):
        """Wait for the task to finish → Task shows 'View'"""
        page = self.cinematic_reel_creator
        state = page.wait_task_done(type(self).task)
        assert state == 'done', f"'{type(self).task}' ended '{state}', not with 'View'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_038'])
    def test_039(self):
        """Tap 'View' → Enter result page"""
        page = self.cinematic_reel_creator
        assert page.tap_view(type(self).task), f"Cannot tap 'View' on '{type(self).task}'"
        assert page.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_039'])
    def test_040(self):
        """Check the reel's cover → Cover is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.RESULT_COVER), "The reel's cover not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_039'])
    def test_041(self):
        """Check 'Add Text' → Show 'Add Text'"""
        page = self.cinematic_reel_creator
        value = page.text_of(page.ADD_TEXT)
        assert value == 'Add Text', f"Quick action reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_039'])
    def test_042(self):
        """Check 'Edit Music' → Show 'Edit Music'"""
        page = self.cinematic_reel_creator
        value = page.text_of(page.EDIT_MUSIC)
        assert value == 'Edit Music', f"Quick action reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_039'])
    def test_043(self):
        """Press system Back → Leave the result page"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        # Q-10: no spec draws this exit; what it leads to is kept and judged in the class's last step.
        type(self).back_from_result = page.where_am_i()
        assert type(self).back_from_result != 'result page', 'System Back left the result page open'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_043'])
    def test_044(self):
        """Tap back button → Back to template page"""
        page = self.cinematic_reel_creator
        if page.is_on_task_list(timeout=2):
            assert page.task_back(), 'Cannot tap back on the task list'
        elif not page.is_on_template_page(timeout=1):
            assert page.tap_back(), 'Cannot tap back'
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_044'])
    def test_045(self):
        """Tap back button → Back to launcher"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert self.base.is_exist(page.LAUNCHER_ENTRY, timeout=10), 'Launcher not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_045'])
    def test_046(self):
        """Tap 'Project' tab → Show the project list"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.TAB_PROJECT), "Cannot tap 'Project' tab"
        assert not self.base.is_exist(page.LAUNCHER_ENTRY, timeout=2), 'Still on the Home tab'
        type(self).projects_after = page.project_titles()

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_046'])
    def test_047(self):
        """Check the project list → No new project"""
        new = [t for t in type(self).projects_after if t not in type(self).projects_before]
        assert not new, f'New project(s) after the reel: {new}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_046'])
    def test_048(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.TAB_AI_MAGIC), "Cannot tap 'AI Magic' tab"
        assert page.is_on_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_048'])
    def test_049(self):
        """Tap 'My Artwork' → Enter 'My Artwork'"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.MY_ARTWORK), "Cannot tap 'My Artwork'"
        # TODO: confirm on a phone that the 'My Artwork' tab reads selected once open (no run saved its page source)
        assert self.base.is_selected(page.MY_ARTWORK, timeout=5), "'My Artwork' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_049'])
    def test_050(self):
        """Check the 'Cinematic Reel Creator' block → Show the reel"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.MY_ARTWORK_BLOCK, timeout=10), "No 'Cinematic Reel Creator' block on My Artwork"
        # TODO: locator not recorded (the reel tiles in My Artwork's 'Cinematic Reel Creator' block)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher::test_049'])
    def test_051(self):
        """Check where system Back on the result page led → The screen PM rules on DRA262611P0359"""
        seen = type(self).back_from_result
        # Fails on 16.9.0 (2611251, 2611301): Q-10, DRA262611P0359 (PM): no spec draws system Back on the result page;
        # the run saw it lead to the task list. TODO: assert the screen PM rules once the ticket is answered.
        pytest.fail(f"Q-10 open (DRA262611P0359): system Back on the result page led to the {seen}; no screen is specified yet")


class Test_cinematic_reel_creator_from_launcher_ai_magic:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.cinematic_reel_creator = CinematicReelCreatorPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_001'])
    def test_002(self):
        """Tap 'AI Magic' tab → Enter 'AI Magic' tab"""
        page = self.cinematic_reel_creator
        assert self.base.click(page.TAB_AI_MAGIC), "Cannot tap 'AI Magic' tab"
        assert page.is_on_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_002'])
    def test_003(self):
        """Check 'Cinematic Reel Creator' → Show 'Cinematic Reel Creator' in the list"""
        page = self.cinematic_reel_creator
        assert page.find_in_ai_magic(), "'Cinematic Reel Creator' not in the AI Magic list"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_002'])
    def test_004(self):
        """Tap 'Cinematic Reel Creator' → Enter template page with no tutorial"""
        page = self.cinematic_reel_creator
        assert page.open_from_ai_magic(), 'Template page not opened from the AI Magic tab'
        assert not page.is_tutorial_shown(), "The tutorial 'What is Cinematic Reel Creator?' opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_005(self):
        """Check 'View photo tips' → Chip is shown on the card"""
        page = self.cinematic_reel_creator
        assert page.has_chip(), "'View photo tips' chip not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_006(self):
        """Check 'Import a Photo' → Button is shown on the card"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.IMPORT), "'Import a photo' not shown on the card"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_007(self):
        """Check back button → Back button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.BACK), "back button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_008(self):
        """Check credit button → Show the balance"""
        page = self.cinematic_reel_creator
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_009(self):
        """Check help button → '?' is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HELP), "'?' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_010(self):
        """Check recent task button → Recent task button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HISTORY), "recent task button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_011(self):
        """Check the first three cards → Show 'Horror Movie', 'Micro Cinema' and 'Fast Cut'"""
        page = self.cinematic_reel_creator
        names = page.first_cards(3)
        assert names == FIRST_CARDS, f'The first three cards are {names}, the launcher showed {FIRST_CARDS}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_004'])
    def test_012(self):
        """Swipe the template cards to 'Micro Cinema' → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.swipe_to_card('Micro Cinema'), f"The card shown is '{page.current_card()}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_012'])
    def test_013(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_013'])
    def test_014(self):
        """Tap '?' in the header → Photo tips sheet opens over 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'
        assert page.is_on_add_media(timeout=1), "'Add Media' is not under the sheet"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_014'])
    def test_015(self):
        """Check the sheet's first line → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_014'])
    def test_016(self):
        """Tap 'Got it' → Back to 'Add Media' with no photo picked"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"
        assert not page.is_on_preview(timeout=1), 'A photo was picked: the preview opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_016'])
    def test_017(self):
        """Tap '?' in the header → Photo tips sheet opens"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_017'])
    def test_018(self):
        """Press system Back → Back to 'Add Media'"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_sheet_closed(), 'The sheet is still open'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_018'])
    def test_019(self):
        """Tap 'gettyimages | iStock' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_getty(), "Cannot tap 'gettyimages | iStock'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_019'])
    def test_020(self):
        """Tap 'Pexels' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_pexels(), "Cannot tap 'Pexels'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_020'])
    def test_021(self):
        """Tap the album button → Show the album list"""
        page = self.cinematic_reel_creator
        assert page.open_album_list(), 'Cannot tap the album button'
        names = page.album_names()
        assert len(names) > 1, f'No album list: {names}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_021'])
    def test_022(self):
        """Select 'All' → Album 'All' is shown"""
        page = self.cinematic_reel_creator
        assert page.pick_album('All'), "'All' not in the album list"
        value = page.shown_album()
        assert value == 'All', f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_022'])
    def test_023(self):
        """Tap sort button → Show the sort options"""
        page = self.cinematic_reel_creator
        assert page.tap_sort(), 'Cannot tap the sort button'
        assert page.is_sort_open(), 'Sort options not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_023'])
    def test_024(self):
        """Press system Back → Sort options close"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_gone(page.SORT_OPTIONS, timeout=5), 'Sort options still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_024'])
    def test_025(self):
        """Tap back button → Back to template page on 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        assert page.add_media_back(), "Cannot tap back on 'Add Media'"
        assert page.is_on_template_page(), 'Template page not shown'
        value = page.current_card()
        assert value == 'Micro Cinema', f"The card shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_025'])
    def test_026(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_026'])
    def test_027(self):
        """Press system Back → Back to template page"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_027'])
    def test_028(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_028'])
    def test_029(self):
        """Select the generation photo → Enter preview"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(GENERATION_PHOTO), f'{GENERATION_PHOTO} not found in Add Media'
        assert page.is_on_preview(), 'Preview not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_029'])
    def test_030(self):
        """Check the template → Show 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        value = page.preview_template()
        assert value == 'Micro Cinema', f"The preview's template is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_029'])
    def test_031(self):
        """Check the selected photo → Photo is shown"""
        page = self.cinematic_reel_creator
        assert page.has_selected_photo(), 'No photo on the preview'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_029'])
    def test_032(self):
        """Check the price on 'Generate' → Same price as from the launcher"""
        page = self.cinematic_reel_creator
        # The launcher class keeps its price; run on its own, this class uses the price run R4 saw there.
        expected = CinematicReelCreatorPage.kept['price'] or LAUNCHER_PRICE
        price = page.price()
        assert price == expected, f"'Generate' shows {price}, the launcher {expected}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_029'])
    def test_033(self):
        """Check 'Generate' button → Button is enabled"""
        page = self.cinematic_reel_creator
        # Generate is tapped once in this checklist, from the launcher: this entry stops here.
        assert page.is_generate_enabled(), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_029'])
    def test_034(self):
        """Tap back button → Leave the preview with no photo kept"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the preview'
        assert not page.is_on_preview(timeout=2), 'Still on the preview'
        if page.is_on_template_page(timeout=5):
            assert page.nothing_brought_in(), 'The template page kept the photo'
        else:
            assert page.is_on_add_media(timeout=1), f'Neither the template page nor Add Media: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_034'])
    def test_035(self):
        """Tap recent task button → Enter task list"""
        page = self.cinematic_reel_creator
        assert page.tap_history(), 'Cannot tap the recent task button'
        assert page.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_035'])
    def test_036(self):
        """Tap back button → Back to template page"""
        page = self.cinematic_reel_creator
        if page.is_on_task_list(timeout=2):
            assert page.task_back(), 'Cannot tap back on the task list'
        elif not page.is_on_template_page(timeout=1):
            assert page.tap_back(), 'Cannot tap back'
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_036'])
    def test_037(self):
        """Tap back button → Back to 'AI Magic' tab"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert page.is_on_ai_magic(), "'AI Magic' tab not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_037'])
    def test_038(self):
        """Tap 'Cinematic Reel Creator' → Enter template page"""
        page = self.cinematic_reel_creator
        assert page.open_from_ai_magic(), 'Template page not opened from the AI Magic tab'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_launcher_ai_magic::test_038'])
    def test_039(self):
        """Press system Back → Back to 'AI Magic' tab"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_on_ai_magic(), "'AI Magic' tab not shown"


class Test_cinematic_reel_creator_from_editor:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.cinematic_reel_creator = CinematicReelCreatorPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_001'])
    def test_002(self):
        """Tap 'New Project' button → Enter media picker"""
        assert self.home.new_project(), "Cannot tap 'New Project'"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_002'])
    def test_003(self):
        """Switch to 'Photo' tab → 'Photo' tab is selected"""
        self.media.switch_to_photo_tab()
        assert self.base.is_selected(id_('library_menu_photo_text')), "'Photo' tab not selected"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_003'])
    def test_004(self):
        """Select a photo → Photo selected"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(PROJECT_PHOTO), f'{PROJECT_PHOTO} not found'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_004'])
    def test_005(self):
        """Tap 'Next' button → Enter timeline"""
        assert self.media.confirm_selection(), "Cannot tap 'Next'"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_005'])
    def test_006(self):
        """Tap 'Overlay' → Show 'Photo'"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('Overlay'), "Cannot tap 'Overlay'"
        assert page.has_toolbar_item('Photo'), "No 'Photo' under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_006'])
    def test_007(self):
        """Tap 'Photo' → Enter media picker"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('Photo'), "Cannot tap 'Photo'"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_007'])
    def test_008(self):
        """Select a photo → Overlay photo is added"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(PROJECT_PHOTO), f'{PROJECT_PHOTO} not found'
        self.base.click(text_('Got it'), timeout=3)   # the overlay hint the run closed ('tapif Got it'); absent later
        # on the AT phone the hint is a coach mark with no button ('Swipe anywhere on the preview to move…', SFT #799
        # screenshot): a tap on it closes it. Text from that screenshot, not a run record.
        self.base.click(contains_('Swipe anywhere on the preview'), timeout=3)
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not shown'
        clips = page.clips()
        assert len(clips) == 2, f'{len(clips)} clip(s) on the timeline, expected the photo and the overlay photo'
        type(self).clips = clips

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_008'])
    def test_009(self):
        """Press system Back → Nothing is selected on the timeline"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        # TODO: confirm on a phone that system Back clears the overlay selection (the run tapped the preview instead)
        assert page.is_global_toolbar(), 'A clip is still selected'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_009'])
    def test_010(self):
        """Tap 'AI Magic' on the toolbar → Show 'Cinematic Reel Creator' in the menu"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('AI Magic'), "'AI Magic' not on the toolbar"
        assert page.has_toolbar_item('Cinematic Reel Creator'), "'Cinematic Reel Creator' not in the AI Magic menu"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_010'])
    def test_011(self):
        """Tap 'Cinematic Reel Creator' → Enter template page with no tutorial"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('Cinematic Reel Creator'), "'Cinematic Reel Creator' not in the AI Magic menu"
        assert page.is_on_template_page(timeout=15), 'Template page not opened'
        assert not page.is_tutorial_shown(), "The tutorial 'What is Cinematic Reel Creator?' opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_012(self):
        """Check 'View photo tips' → Chip is shown on the card"""
        page = self.cinematic_reel_creator
        assert page.has_chip(), "'View photo tips' chip not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_013(self):
        """Check 'Import a Photo' → Button is shown on the card"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.IMPORT), "'Import a photo' not shown on the card"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_014(self):
        """Check back button → Back button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.BACK), "back button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_015(self):
        """Check credit button → Show the balance"""
        page = self.cinematic_reel_creator
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_016(self):
        """Check help button → '?' is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HELP), "'?' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_017(self):
        """Check recent task button → Recent task button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HISTORY), "recent task button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_018(self):
        """Check the first three cards → Show 'Horror Movie', 'Micro Cinema' and 'Fast Cut'"""
        page = self.cinematic_reel_creator
        names = page.first_cards(3)
        assert names == FIRST_CARDS, f'The first three cards are {names}, the launcher showed {FIRST_CARDS}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_019(self):
        """Check 'Import a Photo' on the first card → No photo is brought in from the project"""
        page = self.cinematic_reel_creator
        assert page.nothing_brought_in(), 'A photo was brought in from the project'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_011'])
    def test_020(self):
        """Swipe the template cards to 'Micro Cinema' → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.swipe_to_card('Micro Cinema'), f"The card shown is '{page.current_card()}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_020'])
    def test_021(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_021'])
    def test_022(self):
        """Tap '?' in the header → Photo tips sheet opens over 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'
        assert page.is_on_add_media(timeout=1), "'Add Media' is not under the sheet"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_022'])
    def test_023(self):
        """Check the sheet's first line → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_022'])
    def test_024(self):
        """Tap 'Got it' → Back to 'Add Media' with no photo picked"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"
        assert not page.is_on_preview(timeout=1), 'A photo was picked: the preview opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_024'])
    def test_025(self):
        """Tap '?' in the header → Photo tips sheet opens"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_025'])
    def test_026(self):
        """Press system Back → Back to 'Add Media'"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_sheet_closed(), 'The sheet is still open'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_026'])
    def test_027(self):
        """Tap 'gettyimages | iStock' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_getty(), "Cannot tap 'gettyimages | iStock'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_027'])
    def test_028(self):
        """Tap 'Pexels' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_pexels(), "Cannot tap 'Pexels'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_028'])
    def test_029(self):
        """Tap the album button → Show the album list"""
        page = self.cinematic_reel_creator
        assert page.open_album_list(), 'Cannot tap the album button'
        names = page.album_names()
        assert len(names) > 1, f'No album list: {names}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_029'])
    def test_030(self):
        """Select 'All' → Album 'All' is shown"""
        page = self.cinematic_reel_creator
        assert page.pick_album('All'), "'All' not in the album list"
        value = page.shown_album()
        assert value == 'All', f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_030'])
    def test_031(self):
        """Tap sort button → Show the sort options"""
        page = self.cinematic_reel_creator
        assert page.tap_sort(), 'Cannot tap the sort button'
        assert page.is_sort_open(), 'Sort options not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_031'])
    def test_032(self):
        """Press system Back → Sort options close"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_gone(page.SORT_OPTIONS, timeout=5), 'Sort options still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_032'])
    def test_033(self):
        """Tap back button → Back to template page on 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        assert page.add_media_back(), "Cannot tap back on 'Add Media'"
        assert page.is_on_template_page(), 'Template page not shown'
        value = page.current_card()
        assert value == 'Micro Cinema', f"The card shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_033'])
    def test_034(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_034'])
    def test_035(self):
        """Press system Back → Back to template page"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_035'])
    def test_036(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_036'])
    def test_037(self):
        """Select the generation photo → Enter preview"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(GENERATION_PHOTO), f'{GENERATION_PHOTO} not found in Add Media'
        assert page.is_on_preview(), 'Preview not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_037'])
    def test_038(self):
        """Check the template → Show 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        value = page.preview_template()
        assert value == 'Micro Cinema', f"The preview's template is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_037'])
    def test_039(self):
        """Check the selected photo → Photo is shown"""
        page = self.cinematic_reel_creator
        assert page.has_selected_photo(), 'No photo on the preview'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_037'])
    def test_040(self):
        """Check the price on 'Generate' → Same price as from the launcher"""
        page = self.cinematic_reel_creator
        # The launcher class keeps its price; run on its own, this class uses the price run R4 saw there.
        expected = CinematicReelCreatorPage.kept['price'] or LAUNCHER_PRICE
        price = page.price()
        assert price == expected, f"'Generate' shows {price}, the launcher {expected}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_037'])
    def test_041(self):
        """Check 'Generate' button → Button is enabled"""
        page = self.cinematic_reel_creator
        # Generate is tapped once in this checklist, from the launcher: this entry stops here.
        assert page.is_generate_enabled(), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_037'])
    def test_042(self):
        """Tap back button → Leave the preview with no photo kept"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the preview'
        assert not page.is_on_preview(timeout=2), 'Still on the preview'
        if page.is_on_template_page(timeout=5):
            assert page.nothing_brought_in(), 'The template page kept the photo'
        else:
            assert page.is_on_add_media(timeout=1), f'Neither the template page nor Add Media: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_042'])
    def test_043(self):
        """Tap recent task button → Enter task list"""
        page = self.cinematic_reel_creator
        assert page.tap_history(), 'Cannot tap the recent task button'
        assert page.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_043'])
    def test_044(self):
        """Tap back button → Back to template page"""
        page = self.cinematic_reel_creator
        if page.is_on_task_list(timeout=2):
            assert page.task_back(), 'Cannot tap back on the task list'
        elif not page.is_on_template_page(timeout=1):
            assert page.tap_back(), 'Cannot tap back'
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_044'])
    def test_045(self):
        """Tap back button → Back to timeline"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert self.timeline.is_on_timeline_page(timeout=15), 'Editor not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_045'])
    def test_046(self):
        """Check the timeline → Same two photos"""
        page = self.cinematic_reel_creator
        clips = page.clips()
        assert clips == type(self).clips, f'Timeline clips {clips}, before {type(self).clips}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_045'])
    def test_047(self):
        """Check the toolbar → Nothing is selected"""
        page = self.cinematic_reel_creator
        assert page.is_global_toolbar(), 'A clip is selected'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_045'])
    def test_048(self):
        """Tap 'AI Magic' on the toolbar → Show 'Cinematic Reel Creator' in the menu"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('AI Magic'), "'AI Magic' not on the toolbar"
        assert page.has_toolbar_item('Cinematic Reel Creator'), "'Cinematic Reel Creator' not in the AI Magic menu"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_048'])
    def test_049(self):
        """Tap 'Cinematic Reel Creator' → Enter template page"""
        page = self.cinematic_reel_creator
        assert page.tap_toolbar('Cinematic Reel Creator'), "'Cinematic Reel Creator' not in the AI Magic menu"
        assert page.is_on_template_page(timeout=15), 'Template page not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_049'])
    def test_050(self):
        """Press system Back → Back to timeline"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert self.timeline.is_on_timeline_page(timeout=15), f'Editor not shown: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_050'])
    def test_051(self):
        """Check the toolbar → Nothing is selected"""
        page = self.cinematic_reel_creator
        assert page.is_global_toolbar(), 'A clip is selected'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_050'])
    def test_052(self):
        """Check the timeline → Same two photos"""
        page = self.cinematic_reel_creator
        clips = page.clips()
        assert clips == type(self).clips, f'Timeline clips {clips}, before {type(self).clips}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_050'])
    def test_053(self):
        """Tap the photo on the main track → Photo Toolbar is shown"""
        page = self.cinematic_reel_creator
        assert page.tap_clip(0), 'Clip not on the timeline'
        assert page.is_photo_toolbar(), 'Photo toolbar not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_053'])
    def test_054(self):
        """Tap 'Effects' → Show the 'Effects' menu"""
        page = self.cinematic_reel_creator
        assert page.tap_tool('Effects'), "'Effects' not on the toolbar"
        assert page.is_effects_menu(), "'Effects' menu not opened"
        # Fails on 16.9.0 (2611251, 2611301): not in the menu (Q-8 / Q-9); kept and asserted in the class's last steps
        type(self).effects_photo_lists = page.effects_menu_has('Cinematic Reel Creator')

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_054'])
    def test_055(self):
        """Press system Back → Back to Photo Toolbar"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_photo_toolbar(), 'Photo toolbar not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_055'])
    def test_056(self):
        """Tap 'Cinematic Reel Creator' on the Photo Toolbar → Enter template page with no tutorial"""
        page = self.cinematic_reel_creator
        # TODO: the toolbar sheet puts it under 'Effects' (Q-8 / Q-9, ISS-CRA-08 drafted for PM); the app has it as
        # the toolbar's 2nd button, which is what this step taps
        assert page.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not on the toolbar"
        assert page.is_on_template_page(timeout=15), 'Template page not opened'
        assert not page.is_tutorial_shown(), "The tutorial 'What is Cinematic Reel Creator?' opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_057(self):
        """Check 'View photo tips' → Chip is shown on the card"""
        page = self.cinematic_reel_creator
        assert page.has_chip(), "'View photo tips' chip not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_058(self):
        """Check 'Import a Photo' → Button is shown on the card"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.IMPORT), "'Import a photo' not shown on the card"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_059(self):
        """Check back button → Back button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.BACK), "back button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_060(self):
        """Check credit button → Show the balance"""
        page = self.cinematic_reel_creator
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_061(self):
        """Check help button → '?' is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HELP), "'?' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_062(self):
        """Check recent task button → Recent task button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HISTORY), "recent task button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_063(self):
        """Check the first three cards → Show 'Horror Movie', 'Micro Cinema' and 'Fast Cut'"""
        page = self.cinematic_reel_creator
        names = page.first_cards(3)
        assert names == FIRST_CARDS, f'The first three cards are {names}, the launcher showed {FIRST_CARDS}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_064(self):
        """Check 'Import a Photo' on the first card → No photo is brought in from the project"""
        page = self.cinematic_reel_creator
        assert page.nothing_brought_in(), 'A photo was brought in from the project'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_056'])
    def test_065(self):
        """Swipe the template cards to 'Micro Cinema' → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.swipe_to_card('Micro Cinema'), f"The card shown is '{page.current_card()}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_065'])
    def test_066(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_066'])
    def test_067(self):
        """Tap '?' in the header → Photo tips sheet opens over 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'
        assert page.is_on_add_media(timeout=1), "'Add Media' is not under the sheet"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_067'])
    def test_068(self):
        """Check the sheet's first line → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_067'])
    def test_069(self):
        """Tap 'Got it' → Back to 'Add Media' with no photo picked"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"
        assert not page.is_on_preview(timeout=1), 'A photo was picked: the preview opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_069'])
    def test_070(self):
        """Tap '?' in the header → Photo tips sheet opens"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_070'])
    def test_071(self):
        """Press system Back → Back to 'Add Media'"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_sheet_closed(), 'The sheet is still open'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_071'])
    def test_072(self):
        """Tap 'gettyimages | iStock' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_getty(), "Cannot tap 'gettyimages | iStock'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_072'])
    def test_073(self):
        """Tap 'Pexels' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_pexels(), "Cannot tap 'Pexels'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_073'])
    def test_074(self):
        """Tap the album button → Show the album list"""
        page = self.cinematic_reel_creator
        assert page.open_album_list(), 'Cannot tap the album button'
        names = page.album_names()
        assert len(names) > 1, f'No album list: {names}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_074'])
    def test_075(self):
        """Select 'All' → Album 'All' is shown"""
        page = self.cinematic_reel_creator
        assert page.pick_album('All'), "'All' not in the album list"
        value = page.shown_album()
        assert value == 'All', f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_075'])
    def test_076(self):
        """Tap sort button → Show the sort options"""
        page = self.cinematic_reel_creator
        assert page.tap_sort(), 'Cannot tap the sort button'
        assert page.is_sort_open(), 'Sort options not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_076'])
    def test_077(self):
        """Press system Back → Sort options close"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_gone(page.SORT_OPTIONS, timeout=5), 'Sort options still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_077'])
    def test_078(self):
        """Tap back button → Back to template page on 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        assert page.add_media_back(), "Cannot tap back on 'Add Media'"
        assert page.is_on_template_page(), 'Template page not shown'
        value = page.current_card()
        assert value == 'Micro Cinema', f"The card shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_078'])
    def test_079(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_079'])
    def test_080(self):
        """Press system Back → Back to template page"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_080'])
    def test_081(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_081'])
    def test_082(self):
        """Select the generation photo → Enter preview"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(GENERATION_PHOTO), f'{GENERATION_PHOTO} not found in Add Media'
        assert page.is_on_preview(), 'Preview not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_082'])
    def test_083(self):
        """Check the template → Show 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        value = page.preview_template()
        assert value == 'Micro Cinema', f"The preview's template is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_082'])
    def test_084(self):
        """Check the selected photo → Photo is shown"""
        page = self.cinematic_reel_creator
        assert page.has_selected_photo(), 'No photo on the preview'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_082'])
    def test_085(self):
        """Check the price on 'Generate' → Same price as from the launcher"""
        page = self.cinematic_reel_creator
        # The launcher class keeps its price; run on its own, this class uses the price run R4 saw there.
        expected = CinematicReelCreatorPage.kept['price'] or LAUNCHER_PRICE
        price = page.price()
        assert price == expected, f"'Generate' shows {price}, the launcher {expected}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_082'])
    def test_086(self):
        """Check 'Generate' button → Button is enabled"""
        page = self.cinematic_reel_creator
        # Generate is tapped once in this checklist, from the launcher: this entry stops here.
        assert page.is_generate_enabled(), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_082'])
    def test_087(self):
        """Tap back button → Leave the preview with no photo kept"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the preview'
        assert not page.is_on_preview(timeout=2), 'Still on the preview'
        if page.is_on_template_page(timeout=5):
            assert page.nothing_brought_in(), 'The template page kept the photo'
        else:
            assert page.is_on_add_media(timeout=1), f'Neither the template page nor Add Media: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_087'])
    def test_088(self):
        """Tap recent task button → Enter task list"""
        page = self.cinematic_reel_creator
        assert page.tap_history(), 'Cannot tap the recent task button'
        assert page.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_088'])
    def test_089(self):
        """Tap back button → Back to template page"""
        page = self.cinematic_reel_creator
        if page.is_on_task_list(timeout=2):
            assert page.task_back(), 'Cannot tap back on the task list'
        elif not page.is_on_template_page(timeout=1):
            assert page.tap_back(), 'Cannot tap back'
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_089'])
    def test_090(self):
        """Tap back button → Back to timeline"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert self.timeline.is_on_timeline_page(timeout=15), 'Editor not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_090'])
    def test_091(self):
        """Check the timeline → Same two photos"""
        page = self.cinematic_reel_creator
        clips = page.clips()
        assert clips == type(self).clips, f'Timeline clips {clips}, before {type(self).clips}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_090'])
    def test_092(self):
        """Check the main-track photo → Still selected"""
        page = self.cinematic_reel_creator
        # The Photo and PIP Photo toolbars show the same buttons; the main-track photo is the only one tapped before this
        assert page.is_photo_toolbar(), 'The main-track photo is no longer selected'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_090'])
    def test_093(self):
        """Tap 'Cinematic Reel Creator' on the Photo Toolbar → Enter template page"""
        page = self.cinematic_reel_creator
        # TODO: the toolbar sheet puts it under 'Effects' (Q-8 / Q-9, ISS-CRA-08 drafted for PM); the app has it as
        # the toolbar's 2nd button, which is what this step taps
        assert page.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not on the toolbar"
        assert page.is_on_template_page(timeout=15), 'Template page not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_093'])
    def test_094(self):
        """Press system Back → Back to timeline"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert self.timeline.is_on_timeline_page(timeout=15), f'Editor not shown: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_094'])
    def test_095(self):
        """Check the main-track photo → Still selected"""
        page = self.cinematic_reel_creator
        # The Photo and PIP Photo toolbars show the same buttons; the main-track photo is the only one tapped before this
        assert page.is_photo_toolbar(), 'The main-track photo is no longer selected'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_094'])
    def test_096(self):
        """Check the timeline → Same two photos"""
        page = self.cinematic_reel_creator
        clips = page.clips()
        assert clips == type(self).clips, f'Timeline clips {clips}, before {type(self).clips}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_094'])
    def test_097(self):
        """Tap the photo on the overlay track → PIP Photo Toolbar is shown"""
        page = self.cinematic_reel_creator
        assert page.tap_clip(1), 'Clip not on the timeline'
        assert page.is_photo_toolbar(), 'Photo toolbar not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_097'])
    def test_098(self):
        """Tap 'Effects' → Show the 'Effects' menu"""
        page = self.cinematic_reel_creator
        assert page.tap_tool('Effects'), "'Effects' not on the toolbar"
        assert page.is_effects_menu(), "'Effects' menu not opened"
        # Fails on 16.9.0 (2611251, 2611301): not in the menu (Q-8 / Q-9); kept and asserted in the class's last steps
        type(self).effects_pip_lists = page.effects_menu_has('Cinematic Reel Creator')

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_098'])
    def test_099(self):
        """Press system Back → Back to PIP Photo Toolbar"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_photo_toolbar(), 'Photo toolbar not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_099'])
    def test_100(self):
        """Tap 'Cinematic Reel Creator' on the PIP Photo Toolbar → Enter template page with no tutorial"""
        page = self.cinematic_reel_creator
        # TODO: the toolbar sheet puts it under 'Effects' (Q-8 / Q-9, ISS-CRA-08 drafted for PM); the app has it as
        # the toolbar's 2nd button, which is what this step taps
        assert page.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not on the toolbar"
        assert page.is_on_template_page(timeout=15), 'Template page not opened'
        assert not page.is_tutorial_shown(), "The tutorial 'What is Cinematic Reel Creator?' opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_101(self):
        """Check 'View photo tips' → Chip is shown on the card"""
        page = self.cinematic_reel_creator
        assert page.has_chip(), "'View photo tips' chip not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_102(self):
        """Check 'Import a Photo' → Button is shown on the card"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.IMPORT), "'Import a photo' not shown on the card"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_103(self):
        """Check back button → Back button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.BACK), "back button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_104(self):
        """Check credit button → Show the balance"""
        page = self.cinematic_reel_creator
        balance = page.credit_balance()
        assert balance is not None, f"Credit pill reads '{page.text_of(page.TV_CREDIT)}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_105(self):
        """Check help button → '?' is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HELP), "'?' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_106(self):
        """Check recent task button → Recent task button is shown"""
        page = self.cinematic_reel_creator
        assert self.base.is_exist(page.HISTORY), "recent task button not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_107(self):
        """Check the first three cards → Show 'Horror Movie', 'Micro Cinema' and 'Fast Cut'"""
        page = self.cinematic_reel_creator
        names = page.first_cards(3)
        assert names == FIRST_CARDS, f'The first three cards are {names}, the launcher showed {FIRST_CARDS}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_108(self):
        """Check 'Import a Photo' on the first card → No photo is brought in from the project"""
        page = self.cinematic_reel_creator
        assert page.nothing_brought_in(), 'A photo was brought in from the project'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_100'])
    def test_109(self):
        """Swipe the template cards to 'Micro Cinema' → Show the 'Micro Cinema' card"""
        page = self.cinematic_reel_creator
        assert page.swipe_to_card('Micro Cinema'), f"The card shown is '{page.current_card()}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_109'])
    def test_110(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_110'])
    def test_111(self):
        """Tap '?' in the header → Photo tips sheet opens over 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'
        assert page.is_on_add_media(timeout=1), "'Add Media' is not under the sheet"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_111'])
    def test_112(self):
        """Check the sheet's first line → Show 'For best results with the Micro Cinema template, follow this advice:'"""
        page = self.cinematic_reel_creator
        value = page.sheet_text()
        assert value == SHEET_LINE, f"The sheet reads '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_111'])
    def test_113(self):
        """Tap 'Got it' → Back to 'Add Media' with no photo picked"""
        page = self.cinematic_reel_creator
        assert page.tap_got_it(), "Cannot tap 'Got it'"
        assert page.wait_sheet_closed(), 'The sheet or its dim is still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"
        assert not page.is_on_preview(timeout=1), 'A photo was picked: the preview opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_113'])
    def test_114(self):
        """Tap '?' in the header → Photo tips sheet opens"""
        page = self.cinematic_reel_creator
        assert page.tap_add_media_help(), "Cannot tap '?' in the 'Add Media' header"
        assert page.is_sheet_open(), 'Photo tips sheet not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_114'])
    def test_115(self):
        """Press system Back → Back to 'Add Media'"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_sheet_closed(), 'The sheet is still open'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_115'])
    def test_116(self):
        """Tap 'gettyimages | iStock' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_getty(), "Cannot tap 'gettyimages | iStock'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_116'])
    def test_117(self):
        """Tap 'Pexels' tab → Stay on 'Add Media' with no error"""
        page = self.cinematic_reel_creator
        assert page.tap_pexels(), "Cannot tap 'Pexels'"
        assert page.is_on_add_media(), "Left 'Add Media'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_117'])
    def test_118(self):
        """Tap the album button → Show the album list"""
        page = self.cinematic_reel_creator
        assert page.open_album_list(), 'Cannot tap the album button'
        names = page.album_names()
        assert len(names) > 1, f'No album list: {names}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_118'])
    def test_119(self):
        """Select 'All' → Album 'All' is shown"""
        page = self.cinematic_reel_creator
        assert page.pick_album('All'), "'All' not in the album list"
        value = page.shown_album()
        assert value == 'All', f"The album shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_119'])
    def test_120(self):
        """Tap sort button → Show the sort options"""
        page = self.cinematic_reel_creator
        assert page.tap_sort(), 'Cannot tap the sort button'
        assert page.is_sort_open(), 'Sort options not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_120'])
    def test_121(self):
        """Press system Back → Sort options close"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.wait_gone(page.SORT_OPTIONS, timeout=5), 'Sort options still shown'
        assert page.is_on_add_media(), "'Add Media' not shown"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_121'])
    def test_122(self):
        """Tap back button → Back to template page on 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        assert page.add_media_back(), "Cannot tap back on 'Add Media'"
        assert page.is_on_template_page(), 'Template page not shown'
        value = page.current_card()
        assert value == 'Micro Cinema', f"The card shown is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_122'])
    def test_123(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_123'])
    def test_124(self):
        """Press system Back → Back to template page"""
        page = self.cinematic_reel_creator
        self.base.press_back()
        assert page.is_on_template_page(), f'Not on the template page: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_124'])
    def test_125(self):
        """Tap 'Import a Photo' → Enter 'Add Media'"""
        page = self.cinematic_reel_creator
        assert page.tap_import(), "Cannot tap 'Import a photo'"
        assert page.is_on_add_media(), "'Add Media' not opened"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_125'])
    def test_126(self):
        """Select the generation photo → Enter preview"""
        page = self.cinematic_reel_creator
        self.media.select_album(test_folder)
        assert self.media.select_file_name(GENERATION_PHOTO), f'{GENERATION_PHOTO} not found in Add Media'
        assert page.is_on_preview(), 'Preview not opened'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_126'])
    def test_127(self):
        """Check the template → Show 'Micro Cinema'"""
        page = self.cinematic_reel_creator
        value = page.preview_template()
        assert value == 'Micro Cinema', f"The preview's template is '{value}'"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_126'])
    def test_128(self):
        """Check the selected photo → Photo is shown"""
        page = self.cinematic_reel_creator
        assert page.has_selected_photo(), 'No photo on the preview'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_126'])
    def test_129(self):
        """Check the price on 'Generate' → Same price as from the launcher"""
        page = self.cinematic_reel_creator
        # The launcher class keeps its price; run on its own, this class uses the price run R4 saw there.
        expected = CinematicReelCreatorPage.kept['price'] or LAUNCHER_PRICE
        price = page.price()
        assert price == expected, f"'Generate' shows {price}, the launcher {expected}"

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_126'])
    def test_130(self):
        """Tap back button → Leave the preview with no photo kept"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the preview'
        assert not page.is_on_preview(timeout=2), 'Still on the preview'
        if page.is_on_template_page(timeout=5):
            assert page.nothing_brought_in(), 'The template page kept the photo'
        else:
            assert page.is_on_add_media(timeout=1), f'Neither the template page nor Add Media: {page.where_am_i()}'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_130'])
    def test_131(self):
        """Tap back button → Back to timeline"""
        page = self.cinematic_reel_creator
        assert page.tap_back(), 'Cannot tap back on the template page'
        assert self.timeline.is_on_timeline_page(timeout=15), 'Editor not shown'

    @pytest.mark.dependency(depends=['Test_cinematic_reel_creator_from_editor::test_131'])
    def test_132(self):
        """Check the 'Effects' menus of the Photo and PIP Photo Toolbars → Both list 'Cinematic Reel Creator'"""
        # Fails on 16.9.0 (2611251, 2611301): Q-8 / Q-9, ISS-CRA-08 drafted for PM (DRA262611P0341 was cancelled for another
        # part): both 'Effects' menus list Auto Mosaic, Filter, Effects, Effect Overlay, Body Effects only
        missing = [bar for bar, listed in (('Photo Toolbar', getattr(type(self), 'effects_photo_lists', False)),
                                           ('PIP Photo Toolbar', getattr(type(self), 'effects_pip_lists', False))) if not listed]
        assert not missing, f"'Cinematic Reel Creator' is not in the 'Effects' menu of the {' and the '.join(missing)}"
