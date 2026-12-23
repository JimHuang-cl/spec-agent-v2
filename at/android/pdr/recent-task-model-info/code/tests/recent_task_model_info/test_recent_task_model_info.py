"""Recent Task Model Info (model tag on Recent task cards), spec agent v2 table pdr/recent-task-model-info android v6, priority P1 (converted 2026-12-03).

Checklist: at/android/recent-task-model-info/checklist.txt in the spec-agent-v2 repo; flow.json there names
the spec agent v2 case (TC-...) behind every step. Each class is one continuous walk along the segments of run
2026-12-01-r2-full (16.9.0, 2611301, Stage server, Samsung SM-A5560), whose records it was written from. Not run yet.

Generations (one per kind of card the feature checks, each tapped once in the whole file, all in
Test_recent_task_model_info_from_ai_magic):
    - Image to Video template 'Breakthrough' (the card without a model tag), 25 credits;
    - Image to Video Custom with 'Vidu Q2' (tag, processing card, banner, result), 15 credits, about 80 s;
    - Text to Video with 'Wan 2.7' (tag, processing card, banner, back after Generate), 40 credits, about 3 min;
    - Text to Image (no tag, no banner, newest first), 3 credits.
The other classes walk each entry to the row before 'Generate' (photo, model and the button enabled), then open the
entry's Recent tasks and check that the AI Magic tasks are there, newest first, with their tags. So the classes after
the first depend on its generations having finished.

A check known to fail on that build is recorded where it happens and asserted in the last steps of its class, so the
steps after it still run.

Needs on the phone and account:
    - Signed in on a Pro account with at least 85 credits (25 + 15 + 40 + 3).
    - At least one finished Cinematic Reel Creator task on the account (its Recent tasks must have cards).
    - The tools' intros may show or be dismissed: 'Try It Now' is tapped when it shows.
    - Photos in the gallery: the tool's own picker takes the third tile, as the run did; the editor class uses
      photo_jpg and photo_9_16 of test_folder.

Known failures on 16.9.0 (2611251, still in 2611301), asserted as the spec expects (marked '# Fails on' at the assertion):
    DRA262611P0354 (back from the Text to Video Recent tasks after Generate skips the Text to Video page),
    Q-10 / DRA262611P0345, P0357 (the photo is deselected after Photo / PIP Photo › Tools › Text to Image),
    no completion banner for Text to Image, no 'Text to Image' card in 'AI-Powered Creation', the PIP Photo 'Tools'
    entry named 'Text to Image' instead of 'AI Text to Image' (questions for PM), and the Text to Image Recent tasks
    sorting day groups by day number across a month boundary (O-2).

Not checked by this script (flow.json > partial says per case): the 120 pt card and 20 pt tag sizes against the Design,
a tag staying on one line, the empty line where a tag would be, and the tag value 'Kling 4.0' of TC-003 - TC-005 /
TC-016 - TC-018 (the generations use Vidu Q2 and Wan 2.7).
"""
import pytest

from src.core.locator_type import *
from src.core.file_names import *
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.timeline_page import TimelinePage
from src.pages.media_picker_page import MediaPickerPage
from src.pages.recent_task_model_info_page import RecentTaskModelInfoPage

# What the checks compare with (16.9.0, 2611301; run 2026-12-01-r2-full)
TEMPLATE_NAME = 'Breakthrough'   # the first Image to Video template; its cards are named 'Breakthrough N'
I2V_PROMPT = 'The bicycle rolls slowly along the street'
T2V_PROMPT = 'A red kite flying over a sunny beach'
T2I_PROMPT = 'A green hot air balloon over hills'
# the model list of each tool, as the picker names the models
I2V_MODELS = ['Kling 4.0', 'Vidu Q2', 'Seedance 2.0', 'Happy Horse 1.1', 'Wan 2.7', 'Seedance 2.5',
              'Gemini Omni Flash 1.1', 'Pixverse V6', 'Kling O3', 'Veo 3.1']
T2V_MODELS = ['Kling 4.0', 'Wan 3.0', 'Seedance 2.5', 'Seedance 2.0', 'Gemini Omni Flash', 'Happy Horse 1.1',
              'Wan 2.7', 'Veo 3.1', 'Kling O3']


class Test_recent_task_model_info_from_ai_magic:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_001'])
    def test_002(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_002'])
    def test_003(self):
        """Tap 'Image to Video' → Enter 'Image to Video' page"""
        assert self.rt.open_ai_magic_tool('Image to Video'), "'Image to Video' not found on AI Magic"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_003'])
    def test_004(self):
        """Tap 'Template' tab → 'Template' tab is selected"""
        assert self.rt.tap_template_tab(), "No 'Template' tab"
        assert self.rt.is_template_tab_selected(), "'Template' tab not selected"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_004'])
    def test_005(self):
        """Tap 'Import a Photo of 1 Character' → Enter photo picker"""
        assert self.rt.tap_template_add(), "No 'Import a Photo of 1 Character'"
        assert self.rt.is_on_photo_picker(), 'Photo picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_005'])
    def test_006(self):
        """Select a photo → Show 'Generate for ~ 25'"""
        assert self.rt.select_photo(), 'No photo in the picker'
        label = self.rt.template_generate_label()
        assert label == 'Generate for ~ 25', f"Generate button reads '{label}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_006'])
    def test_007(self):
        """Tap 'Generate for ~ 25' → The template task starts"""
        assert self.rt.tap_template_generate(), 'Cannot tap Generate'
        assert self.rt.has_left_template_page(timeout=30), 'Still on the template page after Generate'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_007'])
    def test_008(self):
        """Tap home button → Back to launcher"""
        if not self.rt.tap_home_button():
            # TODO: no recorded home button id on SFT #799 (17.0.0) though the icon is drawn: confirm its id in the
            # page source. A linking step (no case): Back reaches the launcher so the later generations still run.
            assert self.rt.back_to_launcher_by_back(), 'No home button, and Back did not reach the launcher'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_008'])
    def test_009(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_009'])
    def test_010(self):
        """Tap 'My Artwork' → Enter 'My Artwork' tab"""
        assert self.rt.open_my_artwork(), 'My Artwork tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_010'])
    def test_011(self):
        """Check the 'Image to Video' row → Show 'Image to Video'"""
        assert self.rt.find_category('Image to Video'), "No 'Image to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_010'])
    def test_012(self):
        """Tap the 'Image to Video' row → Enter 'Image to Video' Recent tasks"""
        assert self.rt.open_category('Image to Video'), "Cannot open the 'Image to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_012'])
    def test_013(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_012'])
    def test_014(self):
        """Wait for the template task to finish → First card shows 'View'"""
        # the template took about 5 min in run R2 (12:49 -> 12:54); allow twice that
        assert self.rt.wait_first_card_done(timeout=600), 'The template task did not finish in 10 min'
        self.rt.close_banner_if_shown()

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_014'])
    def test_015(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        dates = [c['date'] for c in cards]
        assert cards and dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_014'])
    def test_016(self):
        """Check the template card → No model tag"""
        first = type(self).cards[0]
        assert first['name'].startswith(TEMPLATE_NAME), f"First card is '{first['name']}', not the new template task"
        assert first['model'] is None, f"Template card shows the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_014'])
    def test_017(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_014'])
    def test_018(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_018'])
    def test_019(self):
        """Tap the 'Cinematic Reel Creator' row → Enter 'Cinematic Reel Creator' Recent tasks"""
        assert self.rt.open_category('Cinematic Reel Creator'), "No 'Cinematic Reel Creator' row (the account needs a finished task)"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_019'])
    def test_020(self):
        """Check the tags → No card shows a model tag"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        tagged = [(c['name'], c['model']) for c in cards if c['model']]
        assert cards and not tagged, f'Cards with a model tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_019'])
    def test_021(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_019'])
    def test_022(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_022'])
    def test_023(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_023'])
    def test_024(self):
        """Tap 'Image to Video' → Enter 'Image to Video' page"""
        assert self.rt.open_ai_magic_tool('Image to Video'), "'Image to Video' not found on AI Magic"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_024'])
    def test_025(self):
        """Tap the photo box → Enter photo picker"""
        assert self.rt.tap_import_tile(), 'No photo box on the Custom tab'
        assert self.rt.is_on_photo_picker(), 'Photo picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_025'])
    def test_026(self):
        """Select a photo → Photo is added"""
        assert self.rt.select_photo(), 'No photo in the picker'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_026'])
    def test_027(self):
        """Input prompt 'The bicycle rolls slowly along the street' → Prompt is shown"""
        assert self.rt.input_i2v_prompt(I2V_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_027'])
    def test_028(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('i2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_028'])
    def test_029(self):
        """Select 'Vidu Q2' → Model row shows 'Vidu Q2'"""
        assert self.rt.pick_model('Vidu Q2'), "'Vidu Q2' not in the model list"
        value = self.rt.model_row('i2v')
        assert value == 'Vidu Q2', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_029'])
    def test_030(self):
        """Tap 'Generate' → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_generate('i2v'), 'Cannot tap Generate'
        assert self.rt.recent_title(timeout=30) == 'Image to Video', 'Image to Video Recent tasks not opened after Generate'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_030'])
    def test_031(self):
        """Check the first card → Show 'Processing...'"""
        first = self.rt.first_card()
        assert first and first['processing'], f'First card is not processing: {first}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_030'])
    def test_032(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = self.rt.first_card()
        assert first['model'] == 'Vidu Q2', f"Processing card has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_030'])
    def test_033(self):
        """Check the button of the first card → No 'View' button"""
        first = self.rt.first_card()
        assert not first['has_view'], "The processing card shows 'View'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_030'])
    def test_034(self):
        """Tap back button → Back to 'Image to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_034'])
    def test_035(self):
        """Tap back button → Back to AI Magic tab"""
        self.base.press_back()
        assert self.rt.is_on_launcher(timeout=10), 'Not back on AI Magic'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_035'])
    def test_036(self):
        """Wait for the completion banner → Show 'Good news! Your Image to Video task has been completed.'"""
        # Vidu Q2 took about 80 s in run R2; the banner came 17 s after the task ended
        text = self.rt.wait_banner('Image to Video', timeout=600)
        assert text.startswith('Good news! Your Image to Video task has been completed'), f"Banner read '{text}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_036'])
    def test_037(self):
        """Tap 'View' on the banner → Enter result page"""
        assert self.rt.tap_banner_view(), "No 'View' on the banner"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_037'])
    def test_038(self):
        """Check the description → Show 'The bicycle rolls slowly along the street'"""
        value = self.rt.result_description()
        assert value == I2V_PROMPT, f"Result description reads '{value}' (another task opened)"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_037'])
    def test_039(self):
        """Tap back button → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_040(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_041(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_042(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_043(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_044(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_045(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_046(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_039'])
    def test_047(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_047'])
    def test_048(self):
        """Tap back button → Back to 'Image to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Image to Video', 'Not back on the Image to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_048'])
    def test_049(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = self.rt.first_card()
        assert first and first['model'] == 'Vidu Q2', f'First card after back: {first}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_048'])
    def test_050(self):
        """Tap home button → Back to launcher"""
        assert self.rt.tap_recent_home(), 'No home button on the Recent tasks'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_050'])
    def test_051(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_051'])
    def test_052(self):
        """Tap 'Text To Video' → Enter 'Text to Video' page"""
        assert self.rt.open_ai_magic_tool('Text To Video'), "'Text To Video' not found on AI Magic"
        assert self.rt.is_on_t2v_page(), 'Text to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_052'])
    def test_053(self):
        """Input prompt 'A red kite flying over a sunny beach' → Prompt is shown"""
        assert self.rt.input_t2v_prompt(T2V_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_053'])
    def test_054(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('t2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_054'])
    def test_055(self):
        """Select 'Wan 2.7' → Model row shows 'Wan 2.7'"""
        assert self.rt.pick_model('Wan 2.7'), "'Wan 2.7' not in the model list"
        value = self.rt.model_row('t2v')
        assert value == 'Wan 2.7', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_055'])
    def test_056(self):
        """Tap 'Generate' → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_generate('t2v'), 'Cannot tap Generate'
        assert self.rt.recent_title(timeout=30) == 'Text to Video', 'Text to Video Recent tasks not opened after Generate'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_056'])
    def test_057(self):
        """Check the first card → Show 'Processing...'"""
        first = self.rt.first_card()
        assert first and first['processing'], f'First card is not processing: {first}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_056'])
    def test_058(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = self.rt.first_card()
        assert first['model'] == 'Wan 2.7', f"Processing card has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_056'])
    def test_059(self):
        """Check the button of the first card → No 'View' button"""
        first = self.rt.first_card()
        assert not first['has_view'], "The processing card shows 'View'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_056'])
    def test_060(self):
        """Tap back button → Leave the Recent tasks"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        # judged in the last steps: back should land on the Text to Video page (DRA262611P0354)
        type(self).back_on_t2v_page = self.rt.is_on_t2v_page(timeout=5)
        assert not self.rt.is_on_recent(timeout=1), 'Still on the Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_060'])
    def test_061(self):
        """Go back to the launcher → Enter launcher"""
        if self.rt.is_on_t2v_page(timeout=1):
            self.rt.tap_t2v_home()
        assert self.rt.is_on_launcher(timeout=10), 'Not on the launcher'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_061'])
    def test_062(self):
        """Wait for the completion banner → Show 'Good news! Your Text To Video task has been completed.'"""
        # Wan 2.7 took 2 - 3 min in run R2; the banner came 157 s after Generate
        text = self.rt.wait_banner('Text To Video', timeout=900)
        assert text.startswith('Good news! Your Text To Video task has been completed'), f"Banner read '{text}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_062'])
    def test_063(self):
        """Tap 'View' on the banner → Enter result page"""
        assert self.rt.tap_banner_view(), "No 'View' on the banner"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_063'])
    def test_064(self):
        """Check the description → Show 'A red kite flying over a sunny beach'"""
        value = self.rt.result_description()
        assert value == T2V_PROMPT, f"Result description reads '{value}' (another task opened)"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_063'])
    def test_065(self):
        """Tap back button → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_066(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_067(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_068(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_069(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_070(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_071(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_065'])
    def test_072(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_072'])
    def test_073(self):
        """Tap back button → Back to 'Text to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Text to Video', 'Not back on the Text to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_073'])
    def test_074(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = self.rt.first_card()
        assert first and first['model'] == 'Wan 2.7', f'First card after back: {first}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_073'])
    def test_075(self):
        """Tap home button → Back to launcher"""
        assert self.rt.tap_recent_home(), 'No home button on the Recent tasks'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_075'])
    def test_076(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_076'])
    def test_077(self):
        """Tap 'My Artwork' → Enter 'My Artwork' tab"""
        assert self.rt.open_my_artwork(), 'My Artwork tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_077'])
    def test_078(self):
        """Check the 'Text to Video' row → Show 'Text to Video'"""
        assert self.rt.find_category('Text to Video'), "No 'Text to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_077'])
    def test_079(self):
        """Tap the 'Text to Video' row → Enter 'Text to Video' Recent tasks"""
        assert self.rt.open_category('Text to Video'), "Cannot open the 'Text to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_079'])
    def test_080(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_079'])
    def test_081(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        dates = [c['date'] for c in cards]
        assert cards and dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_079'])
    def test_082(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_082'])
    def test_083(self):
        """Tap 'AI Magic' → Enter AI Magic tab"""
        assert self.rt.open_ai_magic(), 'AI Magic tab not shown'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_083'])
    def test_084(self):
        """Tap 'Text to Image' → Enter 'Text to Image' page"""
        assert self.rt.open_ai_magic_tool('Text to Image'), "'Text to Image' not found on AI Magic"
        assert self.rt.is_on_t2i_page(), 'Text to Image page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_084'])
    def test_085(self):
        """Input prompt 'A green hot air balloon over hills' → Prompt is shown"""
        assert self.rt.input_t2i_prompt(T2I_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_085'])
    def test_086(self):
        """Tap 'Generate image' → The image is generated"""
        assert self.rt.tap_t2i_generate(), "Cannot tap 'Generate image'"
        # about 30 s in run R2
        assert self.rt.wait_t2i_result(timeout=120), 'No generated image after 2 min'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_086'])
    def test_087(self):
        """Wait 3 minutes for the completion banner → Whether a banner shows is kept for the last step"""
        # judged in the last steps (no banner for Text to Image on 16.9.0, 2611301)
        type(self).t2i_banner = self.rt.wait_banner('Text to Image', timeout=180)
        self.rt.close_banner_if_shown()

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_087'])
    def test_088(self):
        """Tap close button → Back to 'Text to Image' page"""
        assert self.rt.tap_close(), 'No close button on the result'
        assert self.rt.is_on_t2i_page(), 'Not back on the Text to Image page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_088'])
    def test_089(self):
        """Tap recent task button → Enter 'Text to Image' Recent tasks"""
        assert self.rt.tap_history('t2i'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_089'])
    def test_090(self):
        """Check the title → Show 'Text to Image'"""
        title = self.rt.recent_title()
        assert title == 'Text to Image', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_089'])
    def test_091(self):
        """Read the first item → The first prompt is kept for the last step"""
        prompts = self.rt.t2i_prompts()
        assert prompts, 'No item on the Text to Image Recent tasks'
        type(self).firsts = getattr(type(self), 'firsts', {})
        type(self).firsts['ai_magic'] = prompts[0]

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_091'])
    def test_092(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_091'])
    def test_093(self):
        """Tap close button → Back to 'Text to Image' page"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_t2i_page(), 'Not back on the Text to Image page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_093'])
    def test_094(self):
        """Tap close button → Back to AI Magic tab"""
        assert self.rt.tap_close(), 'No close button on the Text to Image page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on AI Magic'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_094'])
    def test_095(self):
        """Tap 'Image to Video' → Enter 'Image to Video' page"""
        assert self.rt.open_ai_magic_tool('Image to Video'), "'Image to Video' not found on AI Magic"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_095'])
    def test_096(self):
        """Tap recent task button → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_history('i2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_097(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_098(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_099(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_100(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_101(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_102(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_103(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_096'])
    def test_104(self):
        """Tap back button → Back to 'Image to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_104'])
    def test_105(self):
        """Tap back button → Back to AI Magic tab"""
        assert self.rt.tap_i2v_back(), 'No back button on the Image to Video page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on AI Magic'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_105'])
    def test_106(self):
        """Tap 'Text To Video' → Enter 'Text to Video' page"""
        assert self.rt.open_ai_magic_tool('Text To Video'), "'Text To Video' not found on AI Magic"
        assert self.rt.is_on_t2v_page(), 'Text to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_106'])
    def test_107(self):
        """Tap recent task button → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_history('t2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_108(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_109(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_110(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_111(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_112(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_113(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_107'])
    def test_114(self):
        """Tap back button → Back to 'Text to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_t2v_page(), 'Not back on the Text to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_114'])
    def test_115(self):
        """Check where back from the new Text to Video task led → Showed 'Text to Video' page"""
        # Fails on 16.9.0 (2611251, 2611301): DRA262611P0354, back skips the Text to Video page after Generate
        assert type(self).back_on_t2v_page, 'Back on the Recent tasks opened after Generate skipped the Text to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_114'])
    def test_116(self):
        """Check the completion banner of Text to Image → A banner with 'View' showed"""
        # Fails on 16.9.0 (2611301): Text to Image shows no completion banner (question for PM at the R2 wrap-up)
        assert type(self).t2i_banner, 'No completion banner within 3 min after the Text to Image task finished'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_magic::test_114'])
    def test_117(self):
        """Check the first Text to Image item → It was 'A green hot air balloon over hills'"""
        # Failed across a month boundary on 16.9.0 (2611301): the day groups sort by day number (O-2)
        first = type(self).firsts['ai_magic']
        assert first == T2I_PROMPT, f"First item was '{first}', not the newest task"


class Test_recent_task_model_info_from_mine:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_001'])
    def test_002(self):
        """Tap 'Pro' tab → Enter 'Pro' page"""
        assert self.rt.open_mine(), "Cannot open the 'Pro' / 'Mine' tab"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_002'])
    def test_003(self):
        """Tap 'My Artwork' → Enter 'My Artwork' page"""
        assert self.rt.tap_text('My Artwork'), "No 'My Artwork' on the Pro page"
        assert self.rt.is_on_my_artwork(), 'My Artwork page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_003'])
    def test_004(self):
        """Check the 'Image to Video' row → Show 'Image to Video'"""
        assert self.rt.find_category('Image to Video'), "No 'Image to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_003'])
    def test_005(self):
        """Check the 'Text to Video' row → Show 'Text to Video'"""
        assert self.rt.find_category('Text to Video'), "No 'Text to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_003'])
    def test_006(self):
        """Check the 'Text to Image' row → Show 'Text to Image'"""
        assert self.rt.find_category('Text to Image'), "No 'Text to Image' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_003'])
    def test_007(self):
        """Check the 'Cinematic Reel Creator' row → Show 'Cinematic Reel Creator'"""
        assert self.rt.find_category('Cinematic Reel Creator'), "No 'Cinematic Reel Creator' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_003'])
    def test_008(self):
        """Tap the 'Image to Video' row → Enter 'Image to Video' Recent tasks"""
        assert self.rt.open_category('Image to Video'), "Cannot open the 'Image to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_009(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_010(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_011(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_012(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_013(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_014(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_015(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_008'])
    def test_016(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_016'])
    def test_017(self):
        """Tap the 'Text to Video' row → Enter 'Text to Video' Recent tasks"""
        assert self.rt.open_category('Text to Video'), "Cannot open the 'Text to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_018(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_019(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_020(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_021(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_022(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_023(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_017'])
    def test_024(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_024'])
    def test_025(self):
        """Tap the 'Text to Image' row → Enter 'Text to Image' Recent tasks"""
        assert self.rt.open_category('Text to Image'), "Cannot open the 'Text to Image' row"
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_025'])
    def test_026(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_025'])
    def test_027(self):
        """Tap close button → Back to 'My Artwork'"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_027'])
    def test_028(self):
        """Tap the 'Cinematic Reel Creator' row → Enter 'Cinematic Reel Creator' Recent tasks"""
        assert self.rt.open_category('Cinematic Reel Creator'), "Cannot open the 'Cinematic Reel Creator' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_028'])
    def test_029(self):
        """Check the tags → No card shows a model tag"""
        cards = self.rt.read_cards()
        tagged = [(c['name'], c['model']) for c in cards if c['model']]
        assert cards and not tagged, f'Cards with a model tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_mine::test_028'])
    def test_030(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'


class Test_recent_task_model_info_from_home_menu:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_001'])
    def test_002(self):
        """Tap 'Home' → Enter 'Home' tab"""
        assert self.rt.open_home_tab(), "Cannot open the 'Home' tab"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_002'])
    def test_003(self):
        """Tap menu button → Show 'My Artwork' in the menu"""
        assert self.rt.open_menu(), 'Menu not opened'
        assert self.base.is_exist(text_('My Artwork'), timeout=5), "No 'My Artwork' in the menu"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_003'])
    def test_004(self):
        """Tap 'My Artwork' → Enter 'My Artwork' tab"""
        assert self.rt.tap_text('My Artwork'), "Cannot tap 'My Artwork'"
        assert self.rt.is_on_my_artwork(), 'My Artwork not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_004'])
    def test_005(self):
        """Check the 'Image to Video' row → Show 'Image to Video'"""
        assert self.rt.find_category('Image to Video'), "No 'Image to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_004'])
    def test_006(self):
        """Check the 'Text to Video' row → Show 'Text to Video'"""
        assert self.rt.find_category('Text to Video'), "No 'Text to Video' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_004'])
    def test_007(self):
        """Check the 'Text to Image' row → Show 'Text to Image'"""
        assert self.rt.find_category('Text to Image'), "No 'Text to Image' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_004'])
    def test_008(self):
        """Check the 'Cinematic Reel Creator' row → Show 'Cinematic Reel Creator'"""
        assert self.rt.find_category('Cinematic Reel Creator'), "No 'Cinematic Reel Creator' row on My Artwork"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_004'])
    def test_009(self):
        """Tap the 'Image to Video' row → Enter 'Image to Video' Recent tasks"""
        assert self.rt.open_category('Image to Video'), "Cannot open the 'Image to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_010(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_011(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_012(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_013(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_014(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_015(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_016(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_009'])
    def test_017(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_017'])
    def test_018(self):
        """Tap the 'Text to Video' row → Enter 'Text to Video' Recent tasks"""
        assert self.rt.open_category('Text to Video'), "Cannot open the 'Text to Video' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_019(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_020(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_021(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_022(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_023(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_024(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_018'])
    def test_025(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_025'])
    def test_026(self):
        """Tap the 'Text to Image' row → Enter 'Text to Image' Recent tasks"""
        assert self.rt.open_category('Text to Image'), "Cannot open the 'Text to Image' row"
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_026'])
    def test_027(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_026'])
    def test_028(self):
        """Tap close button → Back to 'My Artwork'"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_028'])
    def test_029(self):
        """Tap the 'Cinematic Reel Creator' row → Enter 'Cinematic Reel Creator' Recent tasks"""
        assert self.rt.open_category('Cinematic Reel Creator'), "Cannot open the 'Cinematic Reel Creator' row"
        assert self.rt.is_on_recent(), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_029'])
    def test_030(self):
        """Check the tags → No card shows a model tag"""
        cards = self.rt.read_cards()
        tagged = [(c['name'], c['model']) for c in cards if c['model']]
        assert cards and not tagged, f'Cards with a model tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_menu::test_029'])
    def test_031(self):
        """Tap back button → Back to 'My Artwork'"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_my_artwork(), 'Not back on My Artwork'


class Test_recent_task_model_info_from_editor:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_001'])
    def test_002(self):
        """Tap 'New Project' button → Enter media picker"""
        assert self.home.new_project(), 'New Project button not found'
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_002'])
    def test_003(self):
        """Select a photo → Photo selected"""
        self.media.switch_to_photo_tab()
        self.media.select_album(test_folder)
        assert self.media.select_file_name(photo_jpg), f'{photo_jpg} not found in the album'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_003'])
    def test_004(self):
        """Tap 'Next' button → Enter timeline"""
        assert self.media.confirm_selection(), "'Next' button not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not on timeline page after tapping Next'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_004'])
    def test_005(self):
        """Tap 'AI Magic' on the toolbar → Show the AI Magic tools"""
        assert self.timeline.open_ai_magic_toolbar(), "No 'AI Magic' on the toolbar"
        assert self.base.is_exist(text_wrapped_('Image to Video'), timeout=5), "No 'Image to Video' among the AI Magic tools"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_005'])
    def test_006(self):
        """Tap 'Image to Video' → Enter 'Image to Video' page"""
        assert self.rt.tap_editor_tool('Image to Video'), "Cannot tap 'Image to Video'"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_006'])
    def test_007(self):
        """Tap the photo box → Enter photo picker"""
        assert self.rt.tap_import_tile(), 'No photo box on the Custom tab'
        assert self.rt.is_on_photo_picker(), 'Photo picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_007'])
    def test_008(self):
        """Select a photo → Photo is added"""
        assert self.rt.select_photo(), 'No photo in the picker'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_008'])
    def test_009(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('i2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_009'])
    def test_010(self):
        """Select 'Vidu Q2' → Model row shows 'Vidu Q2'"""
        assert self.rt.pick_model('Vidu Q2'), "'Vidu Q2' not in the model list"
        value = self.rt.model_row('i2v')
        assert value == 'Vidu Q2', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_010'])
    def test_011(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('i2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_010'])
    def test_012(self):
        """Tap recent task button → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_history('i2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_013(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_014(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_015(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_016(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_017(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_018(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_019(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_012'])
    def test_020(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_020'])
    def test_021(self):
        """Tap back button → Back to 'Image to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Image to Video', 'Not back on the Image to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_021'])
    def test_022(self):
        """Tap back button → Back to 'Image to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_022'])
    def test_023(self):
        """Tap back button → Back to timeline"""
        assert self.rt.tap_i2v_back(), 'No back button on the Image to Video page'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_023'])
    def test_024(self):
        """Check the timeline → The photo clip is still there"""
        assert self.base.is_exist(aid_(f'[AID]TimeLinePhoto_{photo_jpg}'), timeout=5), 'The photo clip is gone'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_023'])
    def test_025(self):
        """Tap 'AI Magic' on the toolbar → Show the AI Magic tools"""
        assert self.timeline.open_ai_magic_toolbar(), "No 'AI Magic' on the toolbar"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_025'])
    def test_026(self):
        """Tap 'Text to Video' → Enter 'Text to Video' page"""
        assert self.rt.tap_editor_tool('Text to Video'), "Cannot tap 'Text to Video'"
        assert self.rt.is_on_t2v_page(), 'Text to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_026'])
    def test_027(self):
        """Input prompt 'A red kite flying over a sunny beach' → Prompt is shown"""
        assert self.rt.input_t2v_prompt(T2V_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_027'])
    def test_028(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('t2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_028'])
    def test_029(self):
        """Select 'Wan 2.7' → Model row shows 'Wan 2.7'"""
        assert self.rt.pick_model('Wan 2.7'), "'Wan 2.7' not in the model list"
        value = self.rt.model_row('t2v')
        assert value == 'Wan 2.7', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_029'])
    def test_030(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('t2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_029'])
    def test_031(self):
        """Tap recent task button → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_history('t2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_032(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_033(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_034(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_035(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_036(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_037(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_031'])
    def test_038(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_038'])
    def test_039(self):
        """Tap back button → Back to 'Text to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Text to Video', 'Not back on the Text to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_039'])
    def test_040(self):
        """Tap back button → Back to 'Text to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_t2v_page(), 'Not back on the Text to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_040'])
    def test_041(self):
        """Tap home button → Back to timeline"""
        assert self.rt.tap_t2v_home(), 'No home button on the Text to Video page'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_041'])
    def test_042(self):
        """Check the timeline → The photo clip is still there"""
        assert self.base.is_exist(aid_(f'[AID]TimeLinePhoto_{photo_jpg}'), timeout=5), 'The photo clip is gone'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_041'])
    def test_043(self):
        """Tap 'AI Magic' on the toolbar → Show the AI Magic tools"""
        assert self.timeline.open_ai_magic_toolbar(), "No 'AI Magic' on the toolbar"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_043'])
    def test_044(self):
        """Tap 'Text to Image' → Enter 'Text to Image' page"""
        assert self.rt.tap_editor_tool('Text to Image'), "Cannot tap 'Text to Image'"
        assert self.rt.is_on_t2i_page(), 'Text to Image page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_044'])
    def test_045(self):
        """Input prompt 'A yellow umbrella on a rainy street, photoreal' → Prompt is shown"""
        assert self.rt.input_t2i_prompt('A yellow umbrella on a rainy street, photoreal'), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_045'])
    def test_046(self):
        """Check 'Generate image' → 'Generate image' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_t2i_generate_enabled(), "'Generate image' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_045'])
    def test_047(self):
        """Tap recent task button → Enter 'Text to Image' Recent tasks"""
        assert self.rt.tap_history('t2i'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_047'])
    def test_048(self):
        """Check the title → Show 'Text to Image'"""
        title = self.rt.recent_title()
        assert title == 'Text to Image', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_047'])
    def test_049(self):
        """Read the first item → The first prompt is kept for the last step"""
        prompts = self.rt.t2i_prompts()
        assert prompts, 'No item on the Text to Image Recent tasks'
        type(self).firsts = getattr(type(self), 'firsts', {})
        type(self).firsts['editor'] = prompts[0]

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_049'])
    def test_050(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_049'])
    def test_051(self):
        """Tap the first item → Enter the item's preview"""
        assert self.rt.tap_first_t2i_item(), 'Cannot tap the first item'
        assert self.rt.is_on_t2i_preview(), 'Item preview not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_051'])
    def test_052(self):
        """Tap close button → Back to 'Text to Image' Recent tasks"""
        assert self.rt.tap_close(), 'No close button'
        assert self.rt.recent_title(timeout=10) == 'Text to Image', 'Not back on the Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_052'])
    def test_053(self):
        """Tap close button → Back to 'Text to Image' page"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_t2i_page(), 'Not back on the Text to Image page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_053'])
    def test_054(self):
        """Tap close button → Back to timeline"""
        assert self.rt.tap_close(), 'No close button on the Text to Image page'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_054'])
    def test_055(self):
        """Check the timeline → The photo clip is still there"""
        assert self.base.is_exist(aid_(f'[AID]TimeLinePhoto_{photo_jpg}'), timeout=5), 'The photo clip is gone'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_054'])
    def test_056(self):
        """Tap the photo clip → Clip is selected"""
        assert self.base.click(aid_(f'[AID]TimeLinePhoto_{photo_jpg}')), 'Photo clip not found on the timeline'
        assert self.timeline.find_toolbar('Tools'), "'Tools' not found in the clip toolbar"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_056'])
    def test_057(self):
        """Tap 'Tools' → Show 'Text to Image'"""
        assert self.base.click(self.rt.TOOLS_ENTRY), "Cannot tap 'Tools'"
        assert self.base.is_exist(text_wrapped_('Text to Image'), timeout=5), "'Tools' offers no 'Text to Image'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_057'])
    def test_058(self):
        """Tap 'Text to Image' → Enter 'Text to Image' page"""
        assert self.rt.tap_editor_tool('Text to Image'), "Cannot tap 'Text to Image'"
        assert self.rt.is_on_t2i_page(), 'Text to Image page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_058'])
    def test_059(self):
        """Input prompt 'A yellow umbrella on a rainy street, photoreal' → Prompt is shown"""
        assert self.rt.input_t2i_prompt('A yellow umbrella on a rainy street, photoreal'), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_059'])
    def test_060(self):
        """Check 'Generate image' → 'Generate image' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_t2i_generate_enabled(), "'Generate image' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_059'])
    def test_061(self):
        """Tap recent task button → Enter 'Text to Image' Recent tasks"""
        assert self.rt.tap_history('t2i'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_061'])
    def test_062(self):
        """Check the title → Show 'Text to Image'"""
        title = self.rt.recent_title()
        assert title == 'Text to Image', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_061'])
    def test_063(self):
        """Read the first item → The first prompt is kept for the last step"""
        prompts = self.rt.t2i_prompts()
        assert prompts, 'No item on the Text to Image Recent tasks'
        type(self).firsts = getattr(type(self), 'firsts', {})
        type(self).firsts['photo'] = prompts[0]

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_063'])
    def test_064(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_063'])
    def test_065(self):
        """Tap the first item → Enter the item's preview"""
        assert self.rt.tap_first_t2i_item(), 'Cannot tap the first item'
        assert self.rt.is_on_t2i_preview(), 'Item preview not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_065'])
    def test_066(self):
        """Tap close button → Back to 'Text to Image' Recent tasks"""
        assert self.rt.tap_close(), 'No close button'
        assert self.rt.recent_title(timeout=10) == 'Text to Image', 'Not back on the Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_066'])
    def test_067(self):
        """Tap close button → Back to 'Text to Image' page"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_t2i_page(), 'Not back on the Text to Image page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_067'])
    def test_068(self):
        """Tap close button → Back to timeline"""
        assert self.rt.tap_close(), 'No close button on the Text to Image page'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'
        # judged in the last steps (Q-10: the photo is no longer selected on 16.9.0)
        type(self).photo_selected = self.timeline.find_toolbar('Tools')

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_068'])
    def test_069(self):
        """Tap 'Overlay' → Show 'Photo'"""
        # the photo is left unselected after Text to Image closes (R2, Q-10), so the global toolbar shows
        assert self.timeline.find_toolbar('Overlay'), "'Overlay' not found in the toolbar"
        assert self.base.click(text_('Overlay')), "Cannot tap 'Overlay'"
        assert self.base.is_exist(text_('Photo'), timeout=5), "'Photo' not found under 'Overlay'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_069'])
    def test_070(self):
        """Tap 'Photo' → Enter media picker"""
        assert self.base.click(text_('Photo')), "Cannot tap 'Photo'"
        assert self.media.is_on_media_picker(), 'Media picker not opened for the overlay'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_070'])
    def test_071(self):
        """Select a photo → Import the photo as an overlay"""
        self.media.select_album(test_folder)
        assert self.media.select_file_name(photo_9_16), f'{photo_9_16} not found in the album'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back in the editor after adding the overlay'
        assert self.base.is_exist(aid_(f'[AID]TimeLinePhoto_{photo_9_16}'), timeout=5), 'Overlay photo not on the timeline'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_071'])
    def test_072(self):
        """Tap the overlay photo → Clip is selected"""
        assert self.base.click(aid_(f'[AID]TimeLinePhoto_{photo_9_16}')), 'Overlay photo not found on the timeline'
        assert self.timeline.find_toolbar('Tools'), "'Tools' not found in the overlay toolbar"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_072'])
    def test_073(self):
        """Tap 'Tools' → Show the Text to Image tool"""
        assert self.base.click(self.rt.TOOLS_ENTRY), "Cannot tap 'Tools'"
        # the entry's name is judged in the last steps (spec: 'AI Text to Image'; 16.9.0 reads 'Text to Image')
        type(self).pip_tool_named_ai = self.base.is_exist(text_wrapped_('AI Text to Image'), timeout=3)
        assert type(self).pip_tool_named_ai or self.base.is_exist(text_wrapped_('Text to Image'), timeout=2), "'Tools' offers no Text to Image tool"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_073'])
    def test_074(self):
        """Tap the Text to Image tool → Enter 'Text to Image' page"""
        name = 'AI Text to Image' if type(self).pip_tool_named_ai else 'Text to Image'
        assert self.rt.tap_editor_tool(name), f"Cannot tap '{name}'"
        assert self.rt.is_on_t2i_page(), 'Text to Image page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_074'])
    def test_075(self):
        """Input prompt 'A yellow umbrella on a rainy street, photoreal' → Prompt is shown"""
        assert self.rt.input_t2i_prompt('A yellow umbrella on a rainy street, photoreal'), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_075'])
    def test_076(self):
        """Check 'Generate image' → 'Generate image' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_t2i_generate_enabled(), "'Generate image' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_075'])
    def test_077(self):
        """Tap recent task button → Enter 'Text to Image' Recent tasks"""
        assert self.rt.tap_history('t2i'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_077'])
    def test_078(self):
        """Check the title → Show 'Text to Image'"""
        title = self.rt.recent_title()
        assert title == 'Text to Image', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_077'])
    def test_079(self):
        """Read the first item → The first prompt is kept for the last step"""
        prompts = self.rt.t2i_prompts()
        assert prompts, 'No item on the Text to Image Recent tasks'
        type(self).firsts = getattr(type(self), 'firsts', {})
        type(self).firsts['pip'] = prompts[0]

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_079'])
    def test_080(self):
        """Check the items → No model tag"""
        assert not self.rt.has_model_tag(), 'A model tag shows on the Text to Image Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_079'])
    def test_081(self):
        """Tap the first item → Enter the item's preview"""
        assert self.rt.tap_first_t2i_item(), 'Cannot tap the first item'
        assert self.rt.is_on_t2i_preview(), 'Item preview not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_081'])
    def test_082(self):
        """Tap close button → Back to 'Text to Image' Recent tasks"""
        assert self.rt.tap_close(), 'No close button'
        assert self.rt.recent_title(timeout=10) == 'Text to Image', 'Not back on the Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_082'])
    def test_083(self):
        """Tap close button → Back to 'Text to Image' page"""
        assert self.rt.tap_close(), 'No close button on the Recent tasks'
        assert self.rt.is_on_t2i_page(), 'Not back on the Text to Image page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_083'])
    def test_084(self):
        """Tap close button → Back to timeline"""
        assert self.rt.tap_close(), 'No close button on the Text to Image page'
        assert self.timeline.is_on_timeline_page(timeout=10), 'Not back in the editor'
        # judged in the last steps (Q-10)
        type(self).overlay_selected = self.timeline.find_toolbar('Tools')

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_084'])
    def test_085(self):
        """Check the first Text to Image item of every visit → It was 'A green hot air balloon over hills'"""
        # Failed across a month boundary on 16.9.0 (2611301): the day groups sort by day number (O-2)
        wrong = {k: v for k, v in type(self).firsts.items() if v != T2I_PROMPT}
        assert not wrong, f'First item was not the newest task: {wrong}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_084'])
    def test_086(self):
        """Check the overlay photo's Tools entry → It was named 'AI Text to Image'"""
        # Fails on 16.9.0 (2611251, 2611301): the entry reads 'Text to Image' (question for PM)
        assert type(self).pip_tool_named_ai, "The PIP Photo 'Tools' entry reads 'Text to Image'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_084'])
    def test_087(self):
        """Check the photo after Text to Image closed → The photo was still selected"""
        # Fails on 16.9.0 (2611251, 2611301): Q-10, DRA262611P0345 / P0357, the photo is deselected
        assert type(self).photo_selected, 'The photo was no longer selected'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_editor::test_084'])
    def test_088(self):
        """Check the overlay photo after Text to Image closed → The overlay photo was still selected"""
        # Fails on 16.9.0 (2611251, 2611301): Q-10, DRA262611P0345 / P0357, the overlay photo is deselected
        assert type(self).overlay_selected, 'The overlay photo was no longer selected'


class Test_recent_task_model_info_from_home_shortcut:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_001'])
    def test_002(self):
        """Tap shortcut 'Image to Video' → Enter 'Image to Video' page"""
        assert self.home.find_shortcut('Image to Video'), "Shortcut 'Image to Video' not found on Home"
        assert self.rt.tap_shortcut('Image to Video'), "Cannot tap shortcut 'Image to Video'"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_002'])
    def test_003(self):
        """Tap the photo box → Enter photo picker"""
        assert self.rt.tap_import_tile(), 'No photo box on the Custom tab'
        assert self.rt.is_on_photo_picker(), 'Photo picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_003'])
    def test_004(self):
        """Select a photo → Photo is added"""
        assert self.rt.select_photo(), 'No photo in the picker'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_004'])
    def test_005(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('i2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_005'])
    def test_006(self):
        """Select 'Vidu Q2' → Model row shows 'Vidu Q2'"""
        assert self.rt.pick_model('Vidu Q2'), "'Vidu Q2' not in the model list"
        value = self.rt.model_row('i2v')
        assert value == 'Vidu Q2', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_006'])
    def test_007(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('i2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_006'])
    def test_008(self):
        """Tap recent task button → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_history('i2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_009(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_010(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_011(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_012(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_013(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_014(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_015(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_008'])
    def test_016(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_016'])
    def test_017(self):
        """Tap back button → Back to 'Image to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Image to Video', 'Not back on the Image to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_017'])
    def test_018(self):
        """Tap back button → Back to 'Image to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_018'])
    def test_019(self):
        """Tap back button → Back to 'Home' tab"""
        assert self.rt.tap_i2v_back(), 'No back button on the Image to Video page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on Home'
        self.rt.close_banner_if_shown()

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_019'])
    def test_020(self):
        """Tap shortcut 'Text To Video' → Enter 'Text to Video' page"""
        assert self.home.find_shortcut('Text To Video'), "Shortcut 'Text To Video' not found on Home"
        assert self.rt.tap_shortcut('Text To Video'), "Cannot tap shortcut 'Text To Video'"
        assert self.rt.is_on_t2v_page(), 'Text to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_020'])
    def test_021(self):
        """Input prompt 'A red kite flying over a sunny beach' → Prompt is shown"""
        assert self.rt.input_t2v_prompt(T2V_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_021'])
    def test_022(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('t2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_022'])
    def test_023(self):
        """Select 'Wan 2.7' → Model row shows 'Wan 2.7'"""
        assert self.rt.pick_model('Wan 2.7'), "'Wan 2.7' not in the model list"
        value = self.rt.model_row('t2v')
        assert value == 'Wan 2.7', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_023'])
    def test_024(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('t2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_023'])
    def test_025(self):
        """Tap recent task button → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_history('t2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_026(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_027(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_028(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_029(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_030(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_031(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_025'])
    def test_032(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_032'])
    def test_033(self):
        """Tap back button → Back to 'Text to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Text to Video', 'Not back on the Text to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_033'])
    def test_034(self):
        """Tap back button → Back to 'Text to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_t2v_page(), 'Not back on the Text to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_home_shortcut::test_034'])
    def test_035(self):
        """Tap home button → Back to 'Home' tab"""
        assert self.rt.tap_t2v_home(), 'No home button on the Text to Video page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on Home'
        self.rt.close_banner_if_shown()


class Test_recent_task_model_info_from_ai_powered_creation:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.rt = RecentTaskModelInfoPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_001'])
    def test_002(self):
        """Scroll to 'AI-Powered Creation' → Show 'AI-Powered Creation'"""
        assert self.rt.scroll_to_ai_powered(), "No 'AI-Powered Creation' on Home"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_002'])
    def test_003(self):
        """Tap 'Animate your image' → Enter 'Image to Video' page"""
        # the section has no card titled 'Image to Video'; 'Animate your image' opens the tool (R1, R2)
        assert self.rt.tap_ai_powered_card('Animate your image'), "No 'Animate your image' card"
        assert self.rt.is_on_i2v_page(), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_003'])
    def test_004(self):
        """Tap the photo box → Enter photo picker"""
        assert self.rt.tap_import_tile(), 'No photo box on the Custom tab'
        assert self.rt.is_on_photo_picker(), 'Photo picker not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_004'])
    def test_005(self):
        """Select a photo → Photo is added"""
        assert self.rt.select_photo(), 'No photo in the picker'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_005'])
    def test_006(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('i2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_006'])
    def test_007(self):
        """Select 'Vidu Q2' → Model row shows 'Vidu Q2'"""
        assert self.rt.pick_model('Vidu Q2'), "'Vidu Q2' not in the model list"
        value = self.rt.model_row('i2v')
        assert value == 'Vidu Q2', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_007'])
    def test_008(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('i2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_007'])
    def test_009(self):
        """Tap recent task button → Enter 'Image to Video' Recent tasks"""
        assert self.rt.tap_history('i2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_010(self):
        """Check the title → Show 'Image to Video'"""
        title = self.rt.recent_title()
        assert title == 'Image to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_011(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_012(self):
        """Check the tag of the first card → Show 'Vidu Q2'"""
        first = type(self).cards[0]
        assert first['model'] == 'Vidu Q2', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_013(self):
        """Check the template card → No model tag"""
        templates = [c for c in type(self).cards if c['name'].startswith(TEMPLATE_NAME)]
        assert templates, f"No '{TEMPLATE_NAME}' template card in the list"
        tagged = [(c['name'], c['model']) for c in templates if c['model']]
        assert not tagged, f'Template cards with a tag: {tagged}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_014(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in I2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_015(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_016(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_009'])
    def test_017(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_017'])
    def test_018(self):
        """Tap back button → Back to 'Image to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Image to Video', 'Not back on the Image to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_018'])
    def test_019(self):
        """Tap back button → Back to 'Image to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_i2v_page(), 'Not back on the Image to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_019'])
    def test_020(self):
        """Tap back button → Back to 'Home' tab"""
        assert self.rt.tap_i2v_back(), 'No back button on the Image to Video page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on Home'
        self.rt.close_banner_if_shown()

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_020'])
    def test_021(self):
        """Scroll to 'AI-Powered Creation' → Show 'AI-Powered Creation'"""
        assert self.rt.scroll_to_ai_powered(), "No 'AI-Powered Creation' on Home"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_021'])
    def test_022(self):
        """Tap 'Text To Video' → Enter 'Text to Video' page"""
        assert self.rt.tap_ai_powered_card('Text To Video'), "No 'Text To Video' card"
        assert self.rt.is_on_t2v_page(), 'Text to Video page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_022'])
    def test_023(self):
        """Input prompt 'A red kite flying over a sunny beach' → Prompt is shown"""
        assert self.rt.input_t2v_prompt(T2V_PROMPT), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_023'])
    def test_024(self):
        """Tap the model row → Model list opens"""
        assert self.rt.open_model_list('t2v'), 'Model list not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_024'])
    def test_025(self):
        """Select 'Wan 2.7' → Model row shows 'Wan 2.7'"""
        assert self.rt.pick_model('Wan 2.7'), "'Wan 2.7' not in the model list"
        value = self.rt.model_row('t2v')
        assert value == 'Wan 2.7', f"Model row reads '{value}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_025'])
    def test_026(self):
        """Check 'Generate' → 'Generate' is enabled"""
        # one generation only: the task of 'Recent Task Model Info from AI Magic' stands for this one
        assert self.rt.is_generate_enabled('t2v'), "'Generate' is disabled"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_025'])
    def test_027(self):
        """Tap recent task button → Enter 'Text to Video' Recent tasks"""
        assert self.rt.tap_history('t2v'), 'No recent task button'
        assert self.rt.is_on_recent(timeout=10), 'Recent tasks not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_028(self):
        """Check the title → Show 'Text to Video'"""
        title = self.rt.recent_title()
        assert title == 'Text to Video', f"Recent tasks title reads '{title}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_029(self):
        """Check the order of the cards → Cards are newest first"""
        cards = self.rt.read_cards()
        type(self).cards = cards
        assert cards, 'No card on the Recent tasks'
        dates = [c['date'] for c in cards]
        assert dates == sorted(dates, reverse=True), f'Cards are not newest first: {dates}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_030(self):
        """Check the tag of the first card → Show 'Wan 2.7'"""
        first = type(self).cards[0]
        assert first['model'] == 'Wan 2.7', f"First card '{first['name']}' has the tag '{first['model']}'"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_031(self):
        """Check the other tags → Each tag is a model of the model list"""
        bad = [(c['name'], c['model']) for c in type(self).cards if c['model'] and c['model'] not in T2V_MODELS]
        assert not bad, f'Tags that name no model of the list: {bad}'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_032(self):
        """Check the tags and 'View' → No tag overlaps 'View'"""
        bad = [c['name'] for c in type(self).cards if c['overlaps_view']]
        assert not bad, f"Tags that reach 'View': {bad}"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_033(self):
        """Check the card heights → Every card is equally tall"""
        heights = sorted({c['height'] for c in type(self).cards})
        assert len(heights) == 1, f'Card heights differ: {heights} px'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_027'])
    def test_034(self):
        """Tap 'View' on the first card → Enter result page"""
        assert self.rt.tap_view(0), "No 'View' on the first card"
        assert self.rt.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_034'])
    def test_035(self):
        """Tap back button → Back to 'Text to Video' Recent tasks"""
        assert self.rt.tap_result_back(), 'No back button on the result page'
        assert self.rt.recent_title(timeout=10) == 'Text to Video', 'Not back on the Text to Video Recent tasks'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_035'])
    def test_036(self):
        """Tap back button → Back to 'Text to Video' page"""
        assert self.rt.tap_recent_back(), 'No back button on the Recent tasks'
        assert self.rt.is_on_t2v_page(), 'Not back on the Text to Video page'

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_036'])
    def test_037(self):
        """Tap home button → Back to 'Home' tab"""
        assert self.rt.tap_t2v_home(), 'No home button on the Text to Video page'
        assert self.rt.is_on_launcher(timeout=10), 'Not back on Home'
        self.rt.close_banner_if_shown()

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_037'])
    def test_038(self):
        """Scroll to 'AI-Powered Creation' → Show 'AI-Powered Creation'"""
        assert self.rt.scroll_to_ai_powered(), "No 'AI-Powered Creation' on Home"

    @pytest.mark.dependency(depends=['Test_recent_task_model_info_from_ai_powered_creation::test_038'])
    def test_039(self):
        """Check the cards of 'AI-Powered Creation' → Show a 'Text to Image' card"""
        # Fails on 16.9.0 (2611251, 2611301): the section has no Text to Image card (question for PM)
        names = self.rt.ai_powered_card_names()
        assert any(n.lower() == 'text to image' for n in names), f"No 'Text to Image' card among {names}"
