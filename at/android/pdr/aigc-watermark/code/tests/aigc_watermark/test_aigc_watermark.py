"""AIGC Watermark, spec agent v2 table pdr/aigc-watermark android v9, priority P1 (converted 2026-12-03).

Checklist: at/android/aigc-watermark/checklist.txt in the spec-agent-v2 repo; flow.json there names the
spec agent v2 case (TC-...) behind every step. Each class is one continuous walk that follows the segments of run
2026-12-01-r5-full (16.9.0, 2611301, Samsung SM-A5560), whose records (actions.jsonl) it was written from. Not run yet.

Failed cases are included and asserted as the spec expects. A check known to fail on that build is kept where it is
seen and asserted in the last steps of its class, so the steps after it still run.

Needs on the phone and account:
    - Signed in with a Pro account with credits (about 10: the one Text to Image generation of 3, and 5 for the
      music tap that on 16.9.0 generates at once, DRA262611P0229), except
      Test_aigc_watermark_switch_as_a_free_user_from_launcher, which needs a Free account.
    - My Artwork holding at least one finished result of: AI Art, Image to Video (the newest made with Veo 3.1, a
      Google model, for TC-122), Video Edit by Chat, Cinematic Reel Creator, Character Motion Swap, AI Anime Video,
      Talking Avatar, and Text to Video with the newest task 16:9 and the one before it 9:16.
      TODO: make these results once on each AT phone's account (they stay on the cloud for a year).
    - At least one song in AI Music Generator > My AI Music.
    - Five projects whose only AI content is one tool's (PROJECT_* below): a non-AI clip with AI Text to Speech,
      with an AI Voice Changer voice, with an AI Anime Video result clip, with an AI Cartoon photo, with an
      AI Sketch photo. TODO: make them on the AT phones under these names.
    - A voice recording in Music > My Audio Sources > Voice Recorder (for the audio-track entries).
    - The AT material album (test_folder): video.mp4 is picked by name (the launch flow turns
      Preferences > 'Display file name in library' on); a photo is the first in its tab.
    - On the test computer: adb, ffmpeg (frames of saved videos), Pillow and c2patool (Content Credentials).

Known failures on 16.9.0 (2611301), asserted as the spec expects (marked '# Fails on' at the assertion):
    DRA262611P0229 (no AIGC dialog before an AI music generation), DRA262611P0322 (no AI label in the editor preview,
    Q-10), DRA262611P0227 (the switch reads On after app data is cleared), and no AI Cartoon / AI Sketch row in
    My Artwork (E1 question for PM).

One generation only (user, 2026-12-01): 'Generate image' in Text to Image (9:16, 3 credits) is tapped once and every
Text to Image check after it is made on that image; every other result is opened from My Artwork, and every other
AI tool entry is walked to the row before its generate button (flow.json > partial says per case what that leaves
out). AI Voice Changer, AI Cartoon and AI Sketch show no price and charge nothing, so they are applied.

Not checked by this script: anything judged by ear (a spoken clip in AI music: TC-014, TC-058, TC-059, TC-060 are
left out) and TC-373 (needs the editor's completion banner of a long task).
"""
import pytest

from src.core.locator_type import *
from src.core.file_names import *
from src.pages.base_page import BasePage
from src.pages.home_page import HomePage
from src.pages.timeline_page import TimelinePage
from src.pages.media_picker_page import MediaPickerPage
from src.pages.aigc_watermark_page import AigcWatermarkPage

# Inputs typed into the AI tools (the run's own)
PROMPT_T2I = 'A red tulip in a glass vase on a wooden table, photoreal'
PROMPT_VEC = 'Make the background a sunny beach'
PROMPT_I2V = 'The subject slowly turns toward the camera'
PROMPT_T2V = 'A paper lantern floating over a calm lake at night, soft reflections'
SCRIPT_AVATAR = 'Hello everyone. Today I want to show you how easy it is to make a short video with a talking avatar.'
TEXT_TTS = 'Hello, this is a test of the AI voice.'

# The video every class picks, by name: the album's first video is 4K, and a 4K clip stops the walk at
# 'Converting for Better Performance' (SFT #799). video.mp4 is 1920 x 1080, 30 fps, 21.1 s, in the AT album.
AIGC_VIDEO = 'video.mp4'

# Projects that must exist on the phone (Needs on the phone, above). TODO: create them under these names.
PROJECT_TTS = 'AT AIGC Text to Speech'
PROJECT_VC = 'AT AIGC Voice Changer'
PROJECT_ANIME = 'AT AIGC Anime'
PROJECT_CARTOON = 'AT AIGC Cartoon'
PROJECT_SKETCH = 'AT AIGC Sketch'


class Test_aigc_watermark_switch_as_a_free_user_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_004'])
    def test_005(self):
        """Tap 'Remove AIGC Watermark' switch → Switch turns On"""
        w = self.aigc_watermark
        assert w.tap_switch(), "Cannot tap 'Remove AIGC Watermark'"
        assert w.switch_is_on() is True, 'Switch did not turn On'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_005'])
    def test_006(self):
        """Check for a paywall → No paywall, upgrade or sign-in page"""
        # Still on Menu with the switch in view: no purchase page, upgrade prompt or sign-in page opened over it.
        assert self.aigc_watermark.is_on_menu(), 'Another page opened over Menu after the tap'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_005'])
    def test_007(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_007'])
    def test_008(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_008'])
    def test_009(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_009'])
    def test_010(self):
        """Check 'Remove AIGC Watermark' → Switch is On"""
        state = self.aigc_watermark.switch_is_on()
        assert state is True, f'Switch reads {state} after leaving Menu'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_009'])
    def test_011(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False) and w.switch_is_on() is False, 'Cannot turn the switch Off again'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_switch_as_a_free_user_from_launcher::test_011'])
    def test_012(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'


class Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_005'])
    def test_006(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_006'])
    def test_007(self):
        """Tap 'Text to Image' → Enter 'Text to Image'"""
        w = self.aigc_watermark
        assert w.open_ai_magic_tool('Text to Image'), "'Text to Image' not found on AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.T2I_PROMPT, timeout=15), 'Text to Image page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_007'])
    def test_008(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.T2I_PROMPT, PROMPT_T2I), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_008'])
    def test_009(self):
        """Tap the settings row → Show the settings panel"""
        w = self.aigc_watermark
        assert self.base.click(w.T2I_SETTINGS), 'Settings row not found'
        assert self.base.is_exist(w.RATIO_9_16, timeout=5), 'Settings panel not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_009'])
    def test_010(self):
        """Select '9:16' → '9:16' is selected"""
        w = self.aigc_watermark
        assert self.base.click(w.RATIO_9_16), "'9:16' not found"
        assert w.is_chosen(w.RATIO_9_16), "'9:16' is not selected"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_010'])
    def test_011(self):
        """Tap 'Apply' → Settings panel closes"""
        w = self.aigc_watermark
        assert self.base.click(w.T2I_APPLY), "'Apply' not found"
        assert self.base.wait_gone(w.RATIO_9_16, timeout=5), 'Settings panel still open'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_011'])
    def test_012(self):
        """Check the price → Show 'Generate image ~ 3'"""
        text = self.aigc_watermark.text_of(self.aigc_watermark.T2I_GENERATE)
        assert text.replace('\u00a0', ' ').startswith('Generate image') and text.rstrip().endswith('3'), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_011'])
    def test_013(self):
        """Tap 'Generate image' → Generation starts"""
        # The checklist's one generation (3 credits): every later Text to Image check is made on this image.
        w = self.aigc_watermark
        assert self.base.click(w.T2I_GENERATE), "'Generate image' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_013'])
    def test_014(self):
        """Wait for the image → Show the result with download button"""
        assert self.base.is_exist(self.aigc_watermark.IV_DOWNLOAD, timeout=600), 'No result within 10 minutes'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_014'])
    def test_015(self):
        """Tap download button → A new image is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('image')
        assert self.base.click(w.IV_DOWNLOAD), 'Download button not found'
        type(self).t2i_off = w.wait_new_saved('image', before)
        assert type(self).t2i_off, 'No new image in the gallery after download'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_015'])
    def test_016(self):
        """Check the saved image → AI label at the top-left"""
        found, outer, short = self.aigc_watermark.image_label(type(self).t2i_off)
        assert found, 'No AI label at the top-left of the saved image'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_015'])
    def test_017(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.image_label(type(self).t2i_off)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_015'])
    def test_018(self):
        """Check the label artwork → Dark rounded square with white 'AI'"""
        assert self.aigc_watermark.label_looks_like_ai_badge(type(self).t2i_off), 'The corner holds no dark square with white glyphs'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_015'])
    def test_019(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.viewer_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_019'])
    def test_020(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_020'])
    def test_021(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_021'])
    def test_022(self):
        """Scroll to 'AI Art' → Show the 'AI Art' row"""
        assert self.aigc_watermark.show_category('AI Art'), "No 'AI Art' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_022'])
    def test_023(self):
        """Tap the first 'AI Art' tile → Show its images"""
        assert self.aigc_watermark.open_first_tile('AI Art'), "Cannot open the 'AI Art' tile"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_023'])
    def test_024(self):
        """Tap the newest image → Enter the image viewer"""
        assert self.aigc_watermark.open_newest_image(), 'Image viewer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_024'])
    def test_025(self):
        """Tap download button → A new image is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('image')
        assert w.tap_download(), 'Download button not found'
        type(self).aiart_off = w.wait_new_saved('image', before)
        assert type(self).aiart_off, 'No new image in the gallery after download'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_025'])
    def test_026(self):
        """Check the saved image → AI label at the top-left"""
        found, outer, short = self.aigc_watermark.image_label(type(self).aiart_off)
        assert found, 'No AI label at the top-left of the saved image'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_025'])
    def test_027(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.image_label(type(self).aiart_off)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_025'])
    def test_028(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.viewer_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_028'])
    def test_029(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_029'])
    def test_030(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_030'])
    def test_031(self):
        """Scroll to 'Image to Video' → Show the 'Image to Video' row"""
        assert self.aigc_watermark.show_category('Image to Video'), "No 'Image to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_031'])
    def test_032(self):
        """Tap the first 'Image to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Image to Video'), "Cannot open the 'Image to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_032'])
    def test_033(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_033'])
    def test_034(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_034'])
    def test_035(self):
        """Check the gallery → A new video is saved"""
        type(self).itv_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).itv_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_034'])
    def test_036(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).itv_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_034'])
    def test_037(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).itv_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_034'])
    def test_038(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).itv_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_034'])
    def test_039(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_039'])
    def test_040(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_040'])
    def test_041(self):
        """Scroll to 'Video Edit by Chat' → Show the 'Video Edit by Chat' row"""
        assert self.aigc_watermark.show_category('Video Edit by Chat'), "No 'Video Edit by Chat' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_041'])
    def test_042(self):
        """Tap the first 'Video Edit by Chat' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Video Edit by Chat'), "Cannot open the 'Video Edit by Chat' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_042'])
    def test_043(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_043'])
    def test_044(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_044'])
    def test_045(self):
        """Check the gallery → A new video is saved"""
        type(self).vec_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vec_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_044'])
    def test_046(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).vec_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_044'])
    def test_047(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vec_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_044'])
    def test_048(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vec_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_044'])
    def test_049(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_049'])
    def test_050(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_050'])
    def test_051(self):
        """Scroll to 'Cinematic Reel Creator' → Show the 'Cinematic Reel Creator' row"""
        assert self.aigc_watermark.show_category('Cinematic Reel Creator'), "No 'Cinematic Reel Creator' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_051'])
    def test_052(self):
        """Tap the first 'Cinematic Reel Creator' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Cinematic Reel Creator'), "Cannot open the 'Cinematic Reel Creator' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_052'])
    def test_053(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_053'])
    def test_054(self):
        """Tap 'Save' in Quick actions → A new video is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('video')
        assert w.tap_quick_save(), "'Save' not found in Quick actions"
        type(self).cine_off = w.wait_new_saved('video', before, timeout=120)
        assert type(self).cine_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_054'])
    def test_055(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).cine_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_054'])
    def test_056(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).cine_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_054'])
    def test_057(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).cine_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_054'])
    def test_058(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_058'])
    def test_059(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_059'])
    def test_060(self):
        """Scroll to 'Character Motion Swap' → Show the 'Character Motion Swap' row"""
        assert self.aigc_watermark.show_category('Character Motion Swap'), "No 'Character Motion Swap' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_060'])
    def test_061(self):
        """Tap the first 'Character Motion Swap' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Character Motion Swap'), "Cannot open the 'Character Motion Swap' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_061'])
    def test_062(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_062'])
    def test_063(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_063'])
    def test_064(self):
        """Check the gallery → A new video is saved"""
        type(self).swap_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).swap_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_063'])
    def test_065(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).swap_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_063'])
    def test_066(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).swap_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_063'])
    def test_067(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).swap_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_063'])
    def test_068(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_068'])
    def test_069(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_069'])
    def test_070(self):
        """Scroll to 'AI Anime Video' → Show the 'AI Anime Video' row"""
        assert self.aigc_watermark.show_category('AI Anime Video'), "No 'AI Anime Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_070'])
    def test_071(self):
        """Tap the first 'AI Anime Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('AI Anime Video'), "Cannot open the 'AI Anime Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_071'])
    def test_072(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_072'])
    def test_073(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_073'])
    def test_074(self):
        """Check the gallery → A new video is saved"""
        type(self).anime_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).anime_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_073'])
    def test_075(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).anime_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_073'])
    def test_076(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).anime_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_073'])
    def test_077(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).anime_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_073'])
    def test_078(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_078'])
    def test_079(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_079'])
    def test_080(self):
        """Scroll to 'Talking Avatar' → Show the 'Talking Avatar' row"""
        assert self.aigc_watermark.show_category('Talking Avatar'), "No 'Talking Avatar' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_080'])
    def test_081(self):
        """Tap the first 'Talking Avatar' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Talking Avatar'), "Cannot open the 'Talking Avatar' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_081'])
    def test_082(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_082'])
    def test_083(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_083'])
    def test_084(self):
        """Check the gallery → A new video is saved"""
        type(self).avatar_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).avatar_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_083'])
    def test_085(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).avatar_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_083'])
    def test_086(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).avatar_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_083'])
    def test_087(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).avatar_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_083'])
    def test_088(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_088'])
    def test_089(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_089'])
    def test_090(self):
        """Scroll to 'Text to Video' → Show the 'Text to Video' row"""
        assert self.aigc_watermark.show_category('Text to Video'), "No 'Text to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_090'])
    def test_091(self):
        """Tap the first 'Text to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Text to Video'), "Cannot open the 'Text to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_091'])
    def test_092(self):
        """Tap 'View' on the second newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(1), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_092'])
    def test_093(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_094(self):
        """Check the gallery → A new video is saved"""
        type(self).t2v_portrait = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).t2v_portrait, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_095(self):
        """Check the saved video's shape → Portrait 9:16"""
        v = type(self).t2v_portrait
        assert v['height'] > v['width'], f"Saved video is {v['width']} x {v['height']}: the second newest Text to Video task is not 9:16"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_096(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).t2v_portrait, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_097(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).t2v_portrait, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_098(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).t2v_portrait, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_099(self):
        """Check the middle and last frames → No AI label"""
        w = self.aigc_watermark
        for t in w.middle_and_last(type(self).t2v_portrait):
            found, outer, short = w.video_label(type(self).t2v_portrait, t)
            assert not found, f'AI label at {t:.2f} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_093'])
    def test_100(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_100'])
    def test_101(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_101'])
    def test_102(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_103(self):
        """Check the gallery → A new video is saved"""
        type(self).t2v_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).t2v_off, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_104(self):
        """Check the saved video's shape → Landscape 16:9"""
        v = type(self).t2v_off
        assert v['width'] > v['height'], f"Saved video is {v['width']} x {v['height']}: the newest Text to Video task is not 16:9"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_105(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).t2v_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_106(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).t2v_off, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_107(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).t2v_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_108(self):
        """Check the middle and last frames → No AI label"""
        w = self.aigc_watermark
        for t in w.middle_and_last(type(self).t2v_off):
            found, outer, short = w.video_label(type(self).t2v_off, t)
            assert not found, f'AI label at {t:.2f} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_102'])
    def test_109(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_109'])
    def test_110(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_110'])
    def test_111(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_111'])
    def test_112(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_112'])
    def test_113(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_113'])
    def test_114(self):
        """Set 'Remove AIGC Watermark' as On → Switch is On"""
        w = self.aigc_watermark
        assert w.set_switch(True), 'Cannot change the switch'
        assert w.switch_is_on() is True, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_114'])
    def test_115(self):
        """Tap 'My Artwork' in Menu → Enter My Artwork"""
        w = self.aigc_watermark
        assert self.base.click(w.MENU_MY_ARTWORK), "'My Artwork' not found in Menu"
        assert self.base.is_exist(w.CATEGORY, timeout=10), 'My Artwork not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_115'])
    def test_116(self):
        """Scroll to 'Text to Image' → Show the 'Text to Image' row"""
        assert self.aigc_watermark.show_category('Text to Image'), "No 'Text to Image' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_116'])
    def test_117(self):
        """Tap the first 'Text to Image' tile → Show its images"""
        assert self.aigc_watermark.open_first_tile('Text to Image'), "Cannot open the 'Text to Image' tile"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_117'])
    def test_118(self):
        """Tap the newest image → Enter the image viewer"""
        assert self.aigc_watermark.open_newest_image(), 'Image viewer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_118'])
    def test_119(self):
        """Tap download button → A new image is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('image')
        assert w.tap_download(), 'Download button not found'
        type(self).t2i_on = w.wait_new_saved('image', before)
        assert type(self).t2i_on, 'No new image in the gallery after download'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_119'])
    def test_120(self):
        """Check the saved image → No AI label"""
        found, outer, short = self.aigc_watermark.image_label(type(self).t2i_on)
        assert not found, 'AI label at the top-left of the saved image'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_119'])
    def test_121(self):
        """Read its Content Credentials → One valid C2PA manifest"""
        info = self.aigc_watermark.content_credentials(type(self).t2i_on)
        type(self).c2pa = info
        assert info is not None, 'c2patool not found on the test computer, or the file could not be read'
        assert info['manifests'] == 1 and info['valid'], f"{info['manifests']} manifest(s), validation {info['status']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_121'])
    def test_122(self):
        """Check the signer → Signer is 'CyberLink'"""
        signer = type(self).c2pa['signer']
        assert signer == 'CyberLink', f"Signer is '{signer}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_121'])
    def test_123(self):
        """Check the ingredients → No provider manifest and no ingredient"""
        info = type(self).c2pa
        assert not info['ingredients'], f"Ingredients: {info['ingredients']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_121'])
    def test_124(self):
        """Check the source type → Marked as AI-generated"""
        kind = type(self).c2pa['source_type']
        assert kind.endswith(('trainedAlgorithmicMedia', 'compositeWithTrainedAlgorithmicMedia')), f"digitalSourceType is '{kind}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_121'])
    def test_125(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.viewer_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_125'])
    def test_126(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_126'])
    def test_127(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_127'])
    def test_128(self):
        """Scroll to 'AI Art' → Show the 'AI Art' row"""
        assert self.aigc_watermark.show_category('AI Art'), "No 'AI Art' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_128'])
    def test_129(self):
        """Tap the first 'AI Art' tile → Show its images"""
        assert self.aigc_watermark.open_first_tile('AI Art'), "Cannot open the 'AI Art' tile"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_129'])
    def test_130(self):
        """Tap the newest image → Enter the image viewer"""
        assert self.aigc_watermark.open_newest_image(), 'Image viewer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_130'])
    def test_131(self):
        """Tap download button → A new image is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('image')
        assert w.tap_download(), 'Download button not found'
        type(self).aiart_on = w.wait_new_saved('image', before)
        assert type(self).aiart_on, 'No new image in the gallery after download'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_131'])
    def test_132(self):
        """Check the saved image → No AI label"""
        found, outer, short = self.aigc_watermark.image_label(type(self).aiart_on)
        assert not found, 'AI label at the top-left of the saved image'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_131'])
    def test_133(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.viewer_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_133'])
    def test_134(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_134'])
    def test_135(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_135'])
    def test_136(self):
        """Scroll to 'Image to Video' → Show the 'Image to Video' row"""
        assert self.aigc_watermark.show_category('Image to Video'), "No 'Image to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_136'])
    def test_137(self):
        """Tap the first 'Image to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Image to Video'), "Cannot open the 'Image to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_137'])
    def test_138(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_138'])
    def test_139(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_139'])
    def test_140(self):
        """Check the gallery → A new video is saved"""
        type(self).itv_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).itv_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_139'])
    def test_141(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).itv_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_139'])
    def test_142(self):
        """Read its Content Credentials → One valid C2PA manifest"""
        info = self.aigc_watermark.content_credentials(type(self).itv_on)
        type(self).c2pa = info
        assert info is not None, 'c2patool not found on the test computer, or the file could not be read'
        assert info['manifests'] == 1 and info['valid'], f"{info['manifests']} manifest(s), validation {info['status']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_142'])
    def test_143(self):
        """Check the signer → Signer is 'CyberLink'"""
        signer = type(self).c2pa['signer']
        assert signer == 'CyberLink', f"Signer is '{signer}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_142'])
    def test_144(self):
        """Check the ingredients → No provider manifest and no ingredient"""
        info = type(self).c2pa
        assert not info['ingredients'], f"Ingredients: {info['ingredients']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_142'])
    def test_145(self):
        """Check the source type → Marked as AI-generated"""
        kind = type(self).c2pa['source_type']
        assert kind.endswith(('trainedAlgorithmicMedia', 'compositeWithTrainedAlgorithmicMedia')), f"digitalSourceType is '{kind}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_142'])
    def test_146(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).itv_off, type(self).itv_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_146'])
    def test_147(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_147'])
    def test_148(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_148'])
    def test_149(self):
        """Scroll to 'Video Edit by Chat' → Show the 'Video Edit by Chat' row"""
        assert self.aigc_watermark.show_category('Video Edit by Chat'), "No 'Video Edit by Chat' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_149'])
    def test_150(self):
        """Tap the first 'Video Edit by Chat' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Video Edit by Chat'), "Cannot open the 'Video Edit by Chat' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_150'])
    def test_151(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_151'])
    def test_152(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_152'])
    def test_153(self):
        """Check the gallery → A new video is saved"""
        type(self).vec_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vec_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_152'])
    def test_154(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).vec_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_152'])
    def test_155(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).vec_off, type(self).vec_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_155'])
    def test_156(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_156'])
    def test_157(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_157'])
    def test_158(self):
        """Scroll to 'Cinematic Reel Creator' → Show the 'Cinematic Reel Creator' row"""
        assert self.aigc_watermark.show_category('Cinematic Reel Creator'), "No 'Cinematic Reel Creator' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_158'])
    def test_159(self):
        """Tap the first 'Cinematic Reel Creator' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Cinematic Reel Creator'), "Cannot open the 'Cinematic Reel Creator' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_159'])
    def test_160(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_160'])
    def test_161(self):
        """Tap 'Save' in Quick actions → A new video is saved"""
        w = self.aigc_watermark
        before = w.newest_saved('video')
        assert w.tap_quick_save(), "'Save' not found in Quick actions"
        type(self).cine_on = w.wait_new_saved('video', before, timeout=120)
        assert type(self).cine_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_161'])
    def test_162(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).cine_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_161'])
    def test_163(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).cine_off, type(self).cine_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_163'])
    def test_164(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_164'])
    def test_165(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_165'])
    def test_166(self):
        """Scroll to 'Character Motion Swap' → Show the 'Character Motion Swap' row"""
        assert self.aigc_watermark.show_category('Character Motion Swap'), "No 'Character Motion Swap' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_166'])
    def test_167(self):
        """Tap the first 'Character Motion Swap' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Character Motion Swap'), "Cannot open the 'Character Motion Swap' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_167'])
    def test_168(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_168'])
    def test_169(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_169'])
    def test_170(self):
        """Check the gallery → A new video is saved"""
        type(self).swap_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).swap_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_169'])
    def test_171(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).swap_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_169'])
    def test_172(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).swap_off, type(self).swap_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_172'])
    def test_173(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_173'])
    def test_174(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_174'])
    def test_175(self):
        """Scroll to 'AI Anime Video' → Show the 'AI Anime Video' row"""
        assert self.aigc_watermark.show_category('AI Anime Video'), "No 'AI Anime Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_175'])
    def test_176(self):
        """Tap the first 'AI Anime Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('AI Anime Video'), "Cannot open the 'AI Anime Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_176'])
    def test_177(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_177'])
    def test_178(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_178'])
    def test_179(self):
        """Check the gallery → A new video is saved"""
        type(self).anime_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).anime_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_178'])
    def test_180(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).anime_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_178'])
    def test_181(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).anime_off, type(self).anime_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_181'])
    def test_182(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_182'])
    def test_183(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_183'])
    def test_184(self):
        """Scroll to 'Talking Avatar' → Show the 'Talking Avatar' row"""
        assert self.aigc_watermark.show_category('Talking Avatar'), "No 'Talking Avatar' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_184'])
    def test_185(self):
        """Tap the first 'Talking Avatar' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Talking Avatar'), "Cannot open the 'Talking Avatar' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_185'])
    def test_186(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_186'])
    def test_187(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_187'])
    def test_188(self):
        """Check the gallery → A new video is saved"""
        type(self).avatar_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).avatar_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_187'])
    def test_189(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).avatar_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_187'])
    def test_190(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).avatar_off, type(self).avatar_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_190'])
    def test_191(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_191'])
    def test_192(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_192'])
    def test_193(self):
        """Scroll to 'Text to Video' → Show the 'Text to Video' row"""
        assert self.aigc_watermark.show_category('Text to Video'), "No 'Text to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_193'])
    def test_194(self):
        """Tap the first 'Text to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Text to Video'), "Cannot open the 'Text to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_194'])
    def test_195(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_195'])
    def test_196(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_196'])
    def test_197(self):
        """Check the gallery → A new video is saved"""
        type(self).t2v_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).t2v_on, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_196'])
    def test_198(self):
        """Check the saved video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).t2v_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_196'])
    def test_199(self):
        """Compare it with the switch-Off save → Same picture outside the label"""
        w = self.aigc_watermark
        for t in (0.0, 2.1):
            changed = w.changed_outside_label(type(self).t2v_off, type(self).t2v_on, t)
            assert changed <= 0.02, f'{changed:.1%} of the picture outside the label differs at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_199'])
    def test_200(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_200'])
    def test_201(self):
        """Press back → Back to My Artwork"""
        w = self.aigc_watermark
        self.base.press_back()
        w.close_banner_if_shown()
        assert w.tap_my_artwork_title(), 'Not back on My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_201'])
    def test_202(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_202'])
    def test_203(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_203'])
    def test_204(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_204'])
    def test_205(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_my_artwork_results_from_launcher_ai_magic::test_205'])
    def test_206(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'


class Test_aigc_watermark_on_ai_music_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_005'])
    def test_006(self):
        """Tap 'New Project' button → Enter media picker"""
        assert self.home.new_project(), "Cannot tap 'New Project'"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_006'])
    def test_007(self):
        """Select a video → Video selected"""
        self.media.switch_to_video_mode()
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_007'])
    def test_008(self):
        """Tap 'Next' button → Enter timeline"""
        assert self.media.confirm_selection(), "Cannot tap 'Next'"
        self.aigc_watermark.dismiss_hd_conversion()   # 4K album video: the conversion notice comes first
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_008'])
    def test_009(self):
        """Tap 'Add Music' button → Enter the music library"""
        w = self.aigc_watermark
        assert self.base.click(w.ADD_MUSIC, timeout=5), "'Add Music' not found"
        assert self.base.is_exist(w.AI_MUSIC_TAB, timeout=10), 'Music library not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_009'])
    def test_010(self):
        """Tap 'AI Music Generator' tab → Show 'AI Music Generator'"""
        w = self.aigc_watermark
        assert self.base.click(w.AI_MUSIC_TAB), "'AI Music Generator' tab not found"
        assert self.base.is_exist(w.HISTORY, timeout=10), 'AI Music Generator not shown'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_010'])
    def test_011(self):
        """Tap recent task button → Enter 'My AI Music'"""
        w = self.aigc_watermark
        assert self.base.click(w.HISTORY), 'Recent task button not found'
        assert self.base.is_exist(w.LIB_ADD, timeout=10), 'No song in My AI Music'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_011'])
    def test_012(self):
        """Tap '+' on the newest song → Enter 'Select Range'"""
        w = self.aigc_watermark
        assert w.click_nth(w.LIB_ADD, 0), "No '+' on the newest song"
        assert self.base.is_exist(w.RANGE_OK, timeout=10), "'Select Range' not opened"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_012'])
    def test_013(self):
        """Tap confirm button → Song is on the timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.RANGE_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_013'])
    def test_014(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_014'])
    def test_015(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_015'])
    def test_016(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=240), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_016'])
    def test_017(self):
        """Check the gallery → A new video is saved"""
        type(self).music_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).music_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_016'])
    def test_018(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).music_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_016'])
    def test_019(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).music_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_016'])
    def test_020(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_020'])
    def test_021(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_021'])
    def test_022(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_022'])
    def test_023(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_023'])
    def test_024(self):
        """Set 'Remove AIGC Watermark' as On → Switch is On"""
        w = self.aigc_watermark
        assert w.set_switch(True), 'Cannot change the switch'
        assert w.switch_is_on() is True, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_024'])
    def test_025(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_025'])
    def test_026(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_026'])
    def test_027(self):
        """Tap 'AI Music Generator' → Enter 'AI Music Generator'"""
        w = self.aigc_watermark
        assert w.open_ai_magic_tool('AI Music Generator'), "'AI Music Generator' not found on AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.GENRE, timeout=30), 'AI Music Generator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_027'])
    def test_028(self):
        """Select 'Christmas' → 'Christmas' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Christmas'), "'Christmas' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_028'])
    def test_029(self):
        """Select 'Euphoric' → 'Euphoric' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Euphoric'), "'Euphoric' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_029'])
    def test_030(self):
        """Select 'Comedy' → 'Comedy' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Comedy'), "'Comedy' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_030'])
    def test_031(self):
        """Check 'Generate for' button → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.MUSIC_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_030'])
    def test_032(self):
        """Press back → Back to AI Magic"""
        # The walk stops before the tap with the switch On: a tap would start a generation (TC-063 is partial).
        w = self.aigc_watermark
        self.base.press_back()
        assert w.back_to_launcher(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_032'])
    def test_033(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_033'])
    def test_034(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_034'])
    def test_035(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_035'])
    def test_036(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_036'])
    def test_037(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_037'])
    def test_038(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_038'])
    def test_039(self):
        """Tap 'AI Music Generator' → Enter 'AI Music Generator'"""
        w = self.aigc_watermark
        assert w.open_ai_magic_tool('AI Music Generator'), "'AI Music Generator' not found on AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.GENRE, timeout=30), 'AI Music Generator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_039'])
    def test_040(self):
        """Select 'Christmas' → 'Christmas' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Christmas'), "'Christmas' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_040'])
    def test_041(self):
        """Select 'Euphoric' → 'Euphoric' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Euphoric'), "'Euphoric' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_041'])
    def test_042(self):
        """Select 'Comedy' → 'Comedy' is selected"""
        w = self.aigc_watermark
        assert w.select_genre('Comedy'), "'Comedy' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_042'])
    def test_043(self):
        """Check 'Generate for' button → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.MUSIC_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_042'])
    def test_044(self):
        """Tap 'Generate for' → Pop up 'AIGC Watermark' dialog"""
        # Per the spec this tap only opens the dialog (nothing is generated before its 'Generate').
        # Fails on 16.9.0 (2611301): DRA262611P0229, no dialog, the generation starts at once (5 credits).
        w = self.aigc_watermark
        assert self.base.click(w.MUSIC_GENERATE), "'Generate for' not found"
        # TODO: locator not recorded (the music 'AIGC Watermark' dialog: no run has seen it)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_044'])
    def test_045(self):
        """Check 'Don’t show again' → Check box is not ticked"""
        # TODO: locator not recorded (the dialog's 'Don’t show again' check box)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_ai_music_from_launcher::test_044'])
    def test_046(self):
        """Tap 'Cancel' in the dialog → Dialog closes, nothing is generated"""
        # TODO: locator not recorded (the dialog's 'Cancel')
        pytest.fail('locator not recorded')


class Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_005'])
    def test_006(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_006'])
    def test_007(self):
        """Tap the AI Text to Speech project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_TTS), f"Project '{PROJECT_TTS}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_007'])
    def test_008(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_008'])
    def test_009(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_009'])
    def test_010(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_010'])
    def test_011(self):
        """Check the gallery → A new video is saved"""
        type(self).tts_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).tts_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_010'])
    def test_012(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).tts_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_010'])
    def test_013(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).tts_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_010'])
    def test_014(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_014'])
    def test_015(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_015'])
    def test_016(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_016'])
    def test_017(self):
        """Tap the AI Voice Changer project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_VC), f"Project '{PROJECT_VC}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_017'])
    def test_018(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_018'])
    def test_019(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_019'])
    def test_020(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_020'])
    def test_021(self):
        """Check the gallery → A new video is saved"""
        type(self).vc_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vc_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_020'])
    def test_022(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).vc_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_020'])
    def test_023(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vc_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_020'])
    def test_024(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_024'])
    def test_025(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_025'])
    def test_026(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_026'])
    def test_027(self):
        """Tap the AI Anime project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_ANIME), f"Project '{PROJECT_ANIME}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_027'])
    def test_028(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_028'])
    def test_029(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_029'])
    def test_030(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_030'])
    def test_031(self):
        """Check the gallery → A new video is saved"""
        type(self).anime_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).anime_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_030'])
    def test_032(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).anime_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_030'])
    def test_033(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).anime_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_030'])
    def test_034(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_034'])
    def test_035(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_035'])
    def test_036(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_036'])
    def test_037(self):
        """Tap the AI Cartoon project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_CARTOON), f"Project '{PROJECT_CARTOON}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_037'])
    def test_038(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_038'])
    def test_039(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_039'])
    def test_040(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_040'])
    def test_041(self):
        """Check the gallery → A new video is saved"""
        type(self).cartoon_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).cartoon_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_040'])
    def test_042(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).cartoon_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_040'])
    def test_043(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).cartoon_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_040'])
    def test_044(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_044'])
    def test_045(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_045'])
    def test_046(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_046'])
    def test_047(self):
        """Tap the AI Sketch project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_SKETCH), f"Project '{PROJECT_SKETCH}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_047'])
    def test_048(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_048'])
    def test_049(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_049'])
    def test_050(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_050'])
    def test_051(self):
        """Check the gallery → A new video is saved"""
        type(self).sketch_off = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).sketch_off, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_050'])
    def test_052(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).sketch_off, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_050'])
    def test_053(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).sketch_off, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_050'])
    def test_054(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_054'])
    def test_055(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_055'])
    def test_056(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_056'])
    def test_057(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_057'])
    def test_058(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_058'])
    def test_059(self):
        """Set 'Remove AIGC Watermark' as On → Switch is On"""
        w = self.aigc_watermark
        assert w.set_switch(True), 'Cannot change the switch'
        assert w.switch_is_on() is True, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_059'])
    def test_060(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_060'])
    def test_061(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_061'])
    def test_062(self):
        """Tap the AI Text to Speech project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_TTS), f"Project '{PROJECT_TTS}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_062'])
    def test_063(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_tts_on = w.play_from_start_and_capture()
        assert type(self).preview_tts_on, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_063'])
    def test_064(self):
        """Tap 'Export' → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_064'])
    def test_065(self):
        """Check the AIGC dialog → No 'AIGC Watermark' dialog"""
        assert not self.aigc_watermark.is_export_dialog(timeout=1), "'AIGC Watermark' dialog shown with the switch On"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_064'])
    def test_066(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_066'])
    def test_067(self):
        """Check the gallery → A new video is saved"""
        type(self).tts_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).tts_on, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_066'])
    def test_068(self):
        """Check the exported video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).tts_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_066'])
    def test_069(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_069'])
    def test_070(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_070'])
    def test_071(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_071'])
    def test_072(self):
        """Tap the AI Voice Changer project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_VC), f"Project '{PROJECT_VC}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_072'])
    def test_073(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_vc_on = w.play_from_start_and_capture()
        assert type(self).preview_vc_on, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_073'])
    def test_074(self):
        """Tap 'Export' → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_074'])
    def test_075(self):
        """Check the AIGC dialog → No 'AIGC Watermark' dialog"""
        assert not self.aigc_watermark.is_export_dialog(timeout=1), "'AIGC Watermark' dialog shown with the switch On"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_074'])
    def test_076(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_076'])
    def test_077(self):
        """Check the gallery → A new video is saved"""
        type(self).vc_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vc_on, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_076'])
    def test_078(self):
        """Check the exported video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).vc_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_076'])
    def test_079(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_079'])
    def test_080(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_080'])
    def test_081(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_081'])
    def test_082(self):
        """Tap the AI Anime project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_ANIME), f"Project '{PROJECT_ANIME}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_082'])
    def test_083(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_anime_on = w.play_from_start_and_capture()
        assert type(self).preview_anime_on, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_083'])
    def test_084(self):
        """Tap 'Export' → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_084'])
    def test_085(self):
        """Check the AIGC dialog → No 'AIGC Watermark' dialog"""
        assert not self.aigc_watermark.is_export_dialog(timeout=1), "'AIGC Watermark' dialog shown with the switch On"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_084'])
    def test_086(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_086'])
    def test_087(self):
        """Check the gallery → A new video is saved"""
        type(self).anime_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).anime_on, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_086'])
    def test_088(self):
        """Check the exported video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).anime_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_086'])
    def test_089(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_089'])
    def test_090(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_090'])
    def test_091(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_091'])
    def test_092(self):
        """Tap the AI Cartoon project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_CARTOON), f"Project '{PROJECT_CARTOON}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_092'])
    def test_093(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_cartoon_on = w.play_from_start_and_capture()
        assert type(self).preview_cartoon_on, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_093'])
    def test_094(self):
        """Tap 'Export' → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_094'])
    def test_095(self):
        """Check the AIGC dialog → No 'AIGC Watermark' dialog"""
        assert not self.aigc_watermark.is_export_dialog(timeout=1), "'AIGC Watermark' dialog shown with the switch On"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_094'])
    def test_096(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_096'])
    def test_097(self):
        """Check the gallery → A new video is saved"""
        type(self).cartoon_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).cartoon_on, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_096'])
    def test_098(self):
        """Check the exported video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).cartoon_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_096'])
    def test_099(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_099'])
    def test_100(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_100'])
    def test_101(self):
        """Tap 'Project' tab → Show the projects"""
        assert self.aigc_watermark.tap_project_tab(), "'Project' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_101'])
    def test_102(self):
        """Tap the AI Sketch project → Enter timeline"""
        assert self.aigc_watermark.open_project(PROJECT_SKETCH), f"Project '{PROJECT_SKETCH}' not found"
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_102'])
    def test_103(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_sketch_on = w.play_from_start_and_capture()
        assert type(self).preview_sketch_on, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_103'])
    def test_104(self):
        """Tap 'Export' → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_104'])
    def test_105(self):
        """Check the AIGC dialog → No 'AIGC Watermark' dialog"""
        assert not self.aigc_watermark.is_export_dialog(timeout=1), "'AIGC Watermark' dialog shown with the switch On"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_104'])
    def test_106(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_106'])
    def test_107(self):
        """Check the gallery → A new video is saved"""
        type(self).sketch_on = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).sketch_on, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_106'])
    def test_108(self):
        """Check the exported video at 0.0, 1.9 and 2.1 s → No AI label"""
        w = self.aigc_watermark
        for t in (0.0, 1.9, 2.1):
            found, outer, short = w.video_label(type(self).sketch_on, t)
            assert not found, f'AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_106'])
    def test_109(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_109'])
    def test_110(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_110'])
    def test_111(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_111'])
    def test_112(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_112'])
    def test_113(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_113'])
    def test_114(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_114'])
    def test_115(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_on_export_of_saved_ai_projects_from_launcher::test_115'])
    def test_116(self):
        """Check the preview with the switch On → No AI label in the preview"""
        shots = [type(self).preview_tts_on, type(self).preview_vc_on, type(self).preview_anime_on,
                 type(self).preview_cartoon_on, type(self).preview_sketch_on]
        # TODO: locator not recorded (the editor's preview area, to crop its top-left corner from the screenshots)
        pytest.fail('locator not recorded')


class Test_aigc_watermark_entries_from_launcher:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_005'])
    def test_006(self):
        """Tap shortcut 'Video Edit by Chat' → Enter 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert w.open_launcher_shortcut('Video Edit by Chat'), "Shortcut 'Video Edit by Chat' not found"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.VEC_INPUT, timeout=15), 'Video Edit by Chat page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_006'])
    def test_007(self):
        """Tap the model picker → Show the models"""
        w = self.aigc_watermark
        assert self.base.click(w.MODEL_ARROW), 'Model picker not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_007'])
    def test_008(self):
        """Select 'PixVerse V6' → 'PixVerse V6' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.MODEL_NAME, 'PixVerse V6'), "'PixVerse V6' not found"
        assert w.text_of(w.MODEL_NAME) == 'PixVerse V6', f"Model reads '{w.text_of(w.MODEL_NAME)}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_008'])
    def test_009(self):
        """Tap 'Import a Video' → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.ADD_VIDEO), "'Import a Video' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_009'])
    def test_010(self):
        """Select a video → Enter the trim page"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'
        assert self.base.is_exist(w.TRIM_NEXT, timeout=15), 'Trim page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_010'])
    def test_011(self):
        """Tap 'Next' → Back to 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert self.base.click(w.TRIM_NEXT), "'Next' not found"
        assert self.base.is_exist(w.VEC_INPUT, timeout=30), 'Not back on Video Edit by Chat'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_011'])
    def test_012(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.VEC_INPUT, PROMPT_VEC), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_012'])
    def test_013(self):
        """Check 'Generate Video' → Button is enabled with a price"""
        w = self.aigc_watermark
        text = w.text_of(w.VEC_GENERATE)
        assert self.base.is_enable(w.VEC_GENERATE) and w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_012'])
    def test_014(self):
        """Press back → Back to launcher"""
        w = self.aigc_watermark
        self.base.press_back()
        w.leave_if_asked()
        assert w.back_to_launcher(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_014'])
    def test_015(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_015'])
    def test_016(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_016'])
    def test_017(self):
        """Scroll to 'AI Art' → Show the 'AI Art' row"""
        assert self.aigc_watermark.show_category('AI Art'), "No 'AI Art' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_017'])
    def test_018(self):
        """Tap the first 'AI Art' tile → Show its images"""
        assert self.aigc_watermark.open_first_tile('AI Art'), "Cannot open the 'AI Art' tile"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_018'])
    def test_019(self):
        """Tap the newest image → Enter the image viewer"""
        assert self.aigc_watermark.open_newest_image(), 'Image viewer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_019'])
    def test_020(self):
        """Tap image to video button → Enter 'Image to Video' with the image"""
        w = self.aigc_watermark
        assert self.base.click(w.TO_I2V), 'Image to video button not found'
        assert self.base.is_exist(w.I2V_PROMPT, timeout=20), 'Image to Video page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_020'])
    def test_021(self):
        """Select 'Vidu Q2' → 'Vidu Q2' is selected"""
        w = self.aigc_watermark
        assert w.pick_i2v_model('Vidu Q2'), "'Vidu Q2' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_021'])
    def test_022(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        self.base.click(w.I2V_CLEAR, timeout=2)
        assert w.input_text(w.I2V_PROMPT, PROMPT_I2V), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_022'])
    def test_023(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.I2V_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_022'])
    def test_024(self):
        """Tap back button → Back to the image viewer"""
        w = self.aigc_watermark
        assert self.base.click(w.I2V_BACK), 'Back button not found'
        w.leave_if_asked()
        assert self.base.is_exist(w.TO_I2V, timeout=10), 'Not back on the image viewer'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_024'])
    def test_025(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.viewer_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_025'])
    def test_026(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_026'])
    def test_027(self):
        """Tap 'My Artwork' in Menu → Enter My Artwork"""
        w = self.aigc_watermark
        assert self.base.click(w.MENU_MY_ARTWORK), "'My Artwork' not found in Menu"
        assert self.base.is_exist(w.CATEGORY, timeout=10), 'My Artwork not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_027'])
    def test_028(self):
        """Scroll to 'Image to Video' → Show the 'Image to Video' row"""
        assert self.aigc_watermark.show_category('Image to Video'), "No 'Image to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_028'])
    def test_029(self):
        """Tap the first 'Image to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Image to Video'), "Cannot open the 'Image to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_029'])
    def test_030(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_030'])
    def test_031(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_031'])
    def test_032(self):
        """Check the gallery → A new video is saved"""
        type(self).menu_itv = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).menu_itv, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_031'])
    def test_033(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).menu_itv, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_031'])
    def test_034(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).menu_itv, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_031'])
    def test_035(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).menu_itv, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_031'])
    def test_036(self):
        """Read its Content Credentials → One valid C2PA manifest"""
        info = self.aigc_watermark.content_credentials(type(self).menu_itv)
        type(self).c2pa = info
        assert info is not None, 'c2patool not found on the test computer, or the file could not be read'
        assert info['manifests'] == 1 and info['valid'], f"{info['manifests']} manifest(s), validation {info['status']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_036'])
    def test_037(self):
        """Check the signer → Signer is 'CyberLink'"""
        signer = type(self).c2pa['signer']
        assert signer == 'CyberLink', f"Signer is '{signer}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_036'])
    def test_038(self):
        """Check the ingredients → No provider manifest and no ingredient"""
        info = type(self).c2pa
        assert not info['ingredients'], f"Ingredients: {info['ingredients']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_036'])
    def test_039(self):
        """Check the source type → Marked as AI-generated"""
        kind = type(self).c2pa['source_type']
        assert kind.endswith(('trainedAlgorithmicMedia', 'compositeWithTrainedAlgorithmicMedia')), f"digitalSourceType is '{kind}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_036'])
    def test_040(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_040'])
    def test_041(self):
        """Press back → Back to launcher"""
        w = self.aigc_watermark
        self.base.press_back()
        assert w.back_to_launcher(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_041'])
    def test_042(self):
        """Tap 'Mine' tab → Show the Mine tab"""
        assert self.aigc_watermark.tap_mine_tab(), "'Mine' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_042'])
    def test_043(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        w = self.aigc_watermark
        assert self.base.click(w.MINE_MY_ARTWORK, timeout=5), "'My Artwork' not found on Mine"
        assert self.base.is_exist(w.CATEGORY, timeout=10), 'My Artwork not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_043'])
    def test_044(self):
        """Scroll to 'Image to Video' → Show the 'Image to Video' row"""
        assert self.aigc_watermark.show_category('Image to Video'), "No 'Image to Video' row in My Artwork"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_044'])
    def test_045(self):
        """Tap the first 'Image to Video' tile → Enter its task list"""
        w = self.aigc_watermark
        assert w.open_first_tile('Image to Video'), "Cannot open the 'Image to Video' tile"
        assert w.is_on_task_list(), 'Task list not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_045'])
    def test_046(self):
        """Tap 'View' on the newest task → Enter the result page"""
        w = self.aigc_watermark
        assert w.view_task(0), 'No completed task to view'
        assert w.is_on_result(), 'Result page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_046'])
    def test_047(self):
        """Tap 'Save' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert w.tap_save(), "'Save' not found"
        assert w.wait_saved_toast(), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_047'])
    def test_048(self):
        """Check the gallery → A new video is saved"""
        type(self).mine_itv = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).mine_itv, 'No new video in the gallery after Save'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_047'])
    def test_049(self):
        """Check the saved video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).mine_itv, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_047'])
    def test_050(self):
        """Check the label size → Outer box is 12% of the short side"""
        found, outer, short = self.aigc_watermark.video_label(type(self).mine_itv, 1.9)
        assert found and abs(outer - 0.12 * short) <= 2, f'Label box {outer} px for a short side of {short} px'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_047'])
    def test_051(self):
        """Check the saved video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).mine_itv, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_047'])
    def test_052(self):
        """Read its Content Credentials → One valid C2PA manifest"""
        info = self.aigc_watermark.content_credentials(type(self).mine_itv)
        type(self).c2pa = info
        assert info is not None, 'c2patool not found on the test computer, or the file could not be read'
        assert info['manifests'] == 1 and info['valid'], f"{info['manifests']} manifest(s), validation {info['status']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_052'])
    def test_053(self):
        """Check the signer → Signer is 'CyberLink'"""
        signer = type(self).c2pa['signer']
        assert signer == 'CyberLink', f"Signer is '{signer}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_052'])
    def test_054(self):
        """Check the ingredients → No provider manifest and no ingredient"""
        info = type(self).c2pa
        assert not info['ingredients'], f"Ingredients: {info['ingredients']}"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_052'])
    def test_055(self):
        """Check the source type → Marked as AI-generated"""
        kind = type(self).c2pa['source_type']
        assert kind.endswith(('trainedAlgorithmicMedia', 'compositeWithTrainedAlgorithmicMedia')), f"digitalSourceType is '{kind}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_052'])
    def test_056(self):
        """Press back → Back to the task list"""
        self.base.press_back()
        assert self.aigc_watermark.is_on_task_list(), 'Not back on the task list'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_056'])
    def test_057(self):
        """Press back → Back to launcher"""
        w = self.aigc_watermark
        self.base.press_back()
        assert w.back_to_launcher(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_057'])
    def test_058(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_058'])
    def test_059(self):
        """Tap 'AI Cartoon' → Enter 'AI Cartoon'"""
        w = self.aigc_watermark
        assert w.open_ai_magic_tool('AI Cartoon'), "'AI Cartoon' not found on AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_059'])
    def test_060(self):
        """Select a photo → Enter the style panel"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.STYLE_ITEM, timeout=30), 'Style panel not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_060'])
    def test_061(self):
        """Select 'Police' → Style is applied to the photo"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_ITEM, 'Police'), "'Police' not found"
        assert w.wait_style_applied(), 'The style did not finish'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_061'])
    def test_062(self):
        """Tap confirm button → Enter timeline with the styled photo"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_062'])
    def test_063(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_063'])
    def test_064(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_064'])
    def test_065(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_065'])
    def test_066(self):
        """Read the categories → Show the My Artwork rows"""
        # Kept for the class's last steps: AI Cartoon / AI Sketch rows are missing on 16.9.0 (open question for PM).
        type(self).categories_cartoon = self.aigc_watermark.category_names()
        assert type(self).categories_cartoon, 'No row in My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_066'])
    def test_067(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_067'])
    def test_068(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_068'])
    def test_069(self):
        """Tap 'AI Sketch' → Enter 'AI Sketch'"""
        w = self.aigc_watermark
        assert w.open_ai_magic_tool('AI Sketch'), "'AI Sketch' not found on AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_069'])
    def test_070(self):
        """Select a photo → Enter the style panel"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.STYLE_ITEM, timeout=30), 'Style panel not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_070'])
    def test_071(self):
        """Select 'Oil Painting' → Style is applied to the photo"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_ITEM, 'Oil Painting'), "'Oil Painting' not found"
        assert w.wait_style_applied(), 'The style did not finish'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_071'])
    def test_072(self):
        """Tap confirm button → Enter timeline with the styled photo"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_072'])
    def test_073(self):
        """Tap home button → Back to launcher"""
        assert self.aigc_watermark.editor_home(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_073'])
    def test_074(self):
        """Tap 'AI Magic' tab → Enter AI Magic"""
        assert self.aigc_watermark.tap_ai_magic_tab(), "'AI Magic' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_074'])
    def test_075(self):
        """Tap 'My Artwork' → Enter My Artwork"""
        assert self.aigc_watermark.tap_my_artwork_title(), "'My Artwork' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_075'])
    def test_076(self):
        """Read the categories → Show the My Artwork rows"""
        # Kept for the class's last steps: AI Cartoon / AI Sketch rows are missing on 16.9.0 (open question for PM).
        type(self).categories_sketch = self.aigc_watermark.category_names()
        assert type(self).categories_sketch, 'No row in My Artwork'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_076'])
    def test_077(self):
        """Tap 'Home' tab → Show the Home tab"""
        assert self.aigc_watermark.tap_home_tab(), "'Home' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_077'])
    def test_078(self):
        """Check My Artwork for AI Cartoon → Show the 'AI Cartoon' row"""
        # Fails on 16.9.0 (2611301): My Artwork has no AI Cartoon row, so there is no result page to save (E1 question for PM)
        names = type(self).categories_cartoon
        assert 'AI Cartoon' in names, f'My Artwork rows: {names}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_launcher::test_077'])
    def test_079(self):
        """Check My Artwork for AI Sketch → Show the 'AI Sketch' row"""
        # Fails on 16.9.0 (2611301): My Artwork has no AI Sketch row (E1 question for PM)
        names = type(self).categories_sketch
        assert 'AI Sketch' in names, f'My Artwork rows: {names}'


class Test_aigc_watermark_entries_from_timeline:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_005'])
    def test_006(self):
        """Tap 'New Project' button → Enter media picker"""
        assert self.home.new_project(), "Cannot tap 'New Project'"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_006'])
    def test_007(self):
        """Select a video → Video selected"""
        self.media.switch_to_video_mode()
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_007'])
    def test_008(self):
        """Tap 'Next' button → Enter timeline"""
        assert self.media.confirm_selection(), "Cannot tap 'Next'"
        self.aigc_watermark.dismiss_hd_conversion()   # 4K album video: the conversion notice comes first
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_008'])
    def test_009(self):
        """Tap import button → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.IMPORT_PINNED, timeout=5), 'Import button not found'
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_009'])
    def test_010(self):
        """Switch to 'Photo' tab → Show photos"""
        self.media.switch_to_photo_tab()
        assert self.media.select_album(test_folder) is not False, 'Test album not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_010'])
    def test_011(self):
        """Select a photo → Photo selected"""
        assert self.media.select_media(0), 'No photo selected'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_011'])
    def test_012(self):
        """Tap 'Next' button → Photo added to the main track"""
        assert self.media.confirm_selection(), "Cannot tap 'Next'"
        self.aigc_watermark.dismiss_hd_conversion()   # 4K album video: the conversion notice comes first
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_012'])
    def test_013(self):
        """Tap 'Overlay' → Show the overlay menu"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Overlay'), "'Overlay' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_013'])
    def test_014(self):
        """Tap 'Photo' → Enter media picker"""
        w = self.aigc_watermark
        assert w.tap_tool('Photo'), "'Photo' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_014'])
    def test_015(self):
        """Select a photo → Overlay photo added"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'Nothing selected'
        w.confirm_if_asked()
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_015'])
    def test_016(self):
        """Tap 'Overlay' → Show the overlay menu"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Overlay'), "'Overlay' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_016'])
    def test_017(self):
        """Tap 'Video' → Enter media picker"""
        w = self.aigc_watermark
        assert w.tap_tool('Video'), "'Video' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_017'])
    def test_018(self):
        """Select a video → Overlay video added"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'
        w.confirm_if_asked()
        assert self.timeline.is_on_timeline_page(timeout=30), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_018'])
    def test_019(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_019'])
    def test_020(self):
        """Tap 'Video Edit by Chat' → Enter 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert w.tap_tool('Video Edit by Chat'), "'Video Edit by Chat' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.VEC_INPUT, timeout=20), 'Video Edit by Chat not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_020'])
    def test_021(self):
        """Tap the model picker → Show the models"""
        w = self.aigc_watermark
        assert self.base.click(w.MODEL_ARROW), 'Model picker not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_021'])
    def test_022(self):
        """Select 'PixVerse V6' → 'PixVerse V6' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.MODEL_NAME, 'PixVerse V6'), "'PixVerse V6' not found"
        assert w.text_of(w.MODEL_NAME) == 'PixVerse V6', f"Model reads '{w.text_of(w.MODEL_NAME)}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_022'])
    def test_023(self):
        """Tap 'Import a Video' → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.ADD_VIDEO), "'Import a Video' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_023'])
    def test_024(self):
        """Select a video → Enter the trim page"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'
        assert self.base.is_exist(w.TRIM_NEXT, timeout=15), 'Trim page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_024'])
    def test_025(self):
        """Tap 'Next' → Back to 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert self.base.click(w.TRIM_NEXT), "'Next' not found"
        assert self.base.is_exist(w.VEC_INPUT, timeout=30), 'Not back on Video Edit by Chat'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_025'])
    def test_026(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.VEC_INPUT, PROMPT_VEC), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_026'])
    def test_027(self):
        """Check 'Generate Video' → Button is enabled with a price"""
        w = self.aigc_watermark
        text = w.text_of(w.VEC_GENERATE)
        assert self.base.is_enable(w.VEC_GENERATE) and w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_026'])
    def test_028(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_028'])
    def test_029(self):
        """Tap the main video → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('main video'), 'Cannot select the main video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_029'])
    def test_030(self):
        """Tap 'Video Edit by Chat' → Enter 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert w.tap_tool('Video Edit by Chat'), "'Video Edit by Chat' not found in the toolbar"

        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.VEC_INPUT, timeout=20), 'Video Edit by Chat not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_030'])
    def test_031(self):
        """Tap the model picker → Show the models"""
        w = self.aigc_watermark
        assert self.base.click(w.MODEL_ARROW), 'Model picker not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_031'])
    def test_032(self):
        """Select 'PixVerse V6' → 'PixVerse V6' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.MODEL_NAME, 'PixVerse V6'), "'PixVerse V6' not found"
        assert w.text_of(w.MODEL_NAME) == 'PixVerse V6', f"Model reads '{w.text_of(w.MODEL_NAME)}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_032'])
    def test_033(self):
        """Tap 'Import a Video' → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.ADD_VIDEO), "'Import a Video' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_033'])
    def test_034(self):
        """Select a video → Enter the trim page"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'
        assert self.base.is_exist(w.TRIM_NEXT, timeout=15), 'Trim page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_034'])
    def test_035(self):
        """Tap 'Next' → Back to 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert self.base.click(w.TRIM_NEXT), "'Next' not found"
        assert self.base.is_exist(w.VEC_INPUT, timeout=30), 'Not back on Video Edit by Chat'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_035'])
    def test_036(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.VEC_INPUT, PROMPT_VEC), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_036'])
    def test_037(self):
        """Check 'Generate Video' → Button is enabled with a price"""
        w = self.aigc_watermark
        text = w.text_of(w.VEC_GENERATE)
        assert self.base.is_enable(w.VEC_GENERATE) and w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_036'])
    def test_038(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_038'])
    def test_039(self):
        """Tap the overlay video → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay video'), 'Cannot select the overlay video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_039'])
    def test_040(self):
        """Tap 'Video Edit by Chat' → Enter 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert w.tap_tool('Video Edit by Chat'), "'Video Edit by Chat' not found in the toolbar"

        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.VEC_INPUT, timeout=20), 'Video Edit by Chat not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_040'])
    def test_041(self):
        """Tap the model picker → Show the models"""
        w = self.aigc_watermark
        assert self.base.click(w.MODEL_ARROW), 'Model picker not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_041'])
    def test_042(self):
        """Select 'PixVerse V6' → 'PixVerse V6' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.MODEL_NAME, 'PixVerse V6'), "'PixVerse V6' not found"
        assert w.text_of(w.MODEL_NAME) == 'PixVerse V6', f"Model reads '{w.text_of(w.MODEL_NAME)}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_042'])
    def test_043(self):
        """Tap 'Import a Video' → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.ADD_VIDEO), "'Import a Video' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_043'])
    def test_044(self):
        """Select a video → Enter the trim page"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'
        assert self.base.is_exist(w.TRIM_NEXT, timeout=15), 'Trim page not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_044'])
    def test_045(self):
        """Tap 'Next' → Back to 'Video Edit by Chat'"""
        w = self.aigc_watermark
        assert self.base.click(w.TRIM_NEXT), "'Next' not found"
        assert self.base.is_exist(w.VEC_INPUT, timeout=30), 'Not back on Video Edit by Chat'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_045'])
    def test_046(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.VEC_INPUT, PROMPT_VEC), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_046'])
    def test_047(self):
        """Check 'Generate Video' → Button is enabled with a price"""
        w = self.aigc_watermark
        text = w.text_of(w.VEC_GENERATE)
        assert self.base.is_enable(w.VEC_GENERATE) and w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_046'])
    def test_048(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_048'])
    def test_049(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_049'])
    def test_050(self):
        """Tap 'Image to Video' → Enter 'Image to Video'"""
        w = self.aigc_watermark
        assert w.tap_tool('Image to Video'), "'Image to Video' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.I2V_PROMPT, timeout=20), 'Image to Video not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_050'])
    def test_051(self):
        """Tap the image box → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.IMPORT_TILE, timeout=5), 'Image box not found'
        w.continue_if_asked()
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_051'])
    def test_052(self):
        """Select a photo → Photo is in the image box"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.I2V_PROMPT, timeout=20), 'Not back on Image to Video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_052'])
    def test_053(self):
        """Select 'Vidu Q2' → 'Vidu Q2' is selected"""
        assert self.aigc_watermark.pick_i2v_model('Vidu Q2'), "'Vidu Q2' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_053'])
    def test_054(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        self.base.click(w.I2V_CLEAR, timeout=2)
        assert w.input_text(w.I2V_PROMPT, PROMPT_I2V), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_054'])
    def test_055(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.I2V_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_054'])
    def test_056(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(w.I2V_BACK)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_056'])
    def test_057(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_057'])
    def test_058(self):
        """Tap 'Cinematic Reel Creator' → Enter 'Cinematic Reel Creator'"""
        w = self.aigc_watermark
        assert w.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.CINE_IMPORT, timeout=20), 'Cinematic Reel Creator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_058'])
    def test_059(self):
        """Tap 'Import a photo' → Enter media picker"""
        w = self.aigc_watermark
        w.got_it_if_asked()
        assert self.base.click(w.CINE_IMPORT, timeout=10), "'Import' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_059'])
    def test_060(self):
        """Select a photo → Photo is imported"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.CINE_GENERATE, timeout=20), 'Not back on Cinematic Reel Creator'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_060'])
    def test_061(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.CINE_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_060'])
    def test_062(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_062'])
    def test_063(self):
        """Tap the main photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('main photo'), 'Cannot select the main photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_063'])
    def test_064(self):
        """Tap 'Cinematic Reel Creator' → Enter 'Cinematic Reel Creator'"""
        w = self.aigc_watermark
        assert w.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not found in the toolbar"

        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.CINE_IMPORT, timeout=20), 'Cinematic Reel Creator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_064'])
    def test_065(self):
        """Tap 'Import a photo' → Enter media picker"""
        w = self.aigc_watermark
        w.got_it_if_asked()
        assert self.base.click(w.CINE_IMPORT, timeout=10), "'Import' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_065'])
    def test_066(self):
        """Select a photo → Photo is imported"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.CINE_GENERATE, timeout=20), 'Not back on Cinematic Reel Creator'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_066'])
    def test_067(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.CINE_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_066'])
    def test_068(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_068'])
    def test_069(self):
        """Tap the overlay photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay photo'), 'Cannot select the overlay photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_069'])
    def test_070(self):
        """Tap 'Cinematic Reel Creator' → Enter 'Cinematic Reel Creator'"""
        w = self.aigc_watermark
        assert w.tap_tool('Cinematic Reel Creator'), "'Cinematic Reel Creator' not found in the toolbar"

        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.CINE_IMPORT, timeout=20), 'Cinematic Reel Creator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_070'])
    def test_071(self):
        """Tap 'Import a photo' → Enter media picker"""
        w = self.aigc_watermark
        w.got_it_if_asked()
        assert self.base.click(w.CINE_IMPORT, timeout=10), "'Import' not found"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_071'])
    def test_072(self):
        """Select a photo → Photo is imported"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.CINE_GENERATE, timeout=20), 'Not back on Cinematic Reel Creator'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_072'])
    def test_073(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.CINE_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_072'])
    def test_074(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_074'])
    def test_075(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_075'])
    def test_076(self):
        """Tap 'Text to Video' → Enter 'Text to Video'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Video'), "'Text to Video' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.T2V_INPUT, timeout=20), 'Text to Video not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_076'])
    def test_077(self):
        """Tap the model picker → Show the models"""
        w = self.aigc_watermark
        assert self.base.click(w.MODEL_NAME), 'Model picker not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_077'])
    def test_078(self):
        """Select 'Veo 3.1' → 'Veo 3.1' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.MODEL_ROW_NAME, 'Veo 3.1'), "'Veo 3.1' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_078'])
    def test_079(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.T2V_INPUT, PROMPT_T2V), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_079'])
    def test_080(self):
        """Check 'Generate' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.T2V_GENERATE, timeout=5), "'Generate' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_079'])
    def test_081(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_081'])
    def test_082(self):
        """Tap the main video → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('main video'), 'Cannot select the main video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_082'])
    def test_083(self):
        """Tap 'Effects' → Show the effects"""
        w = self.aigc_watermark
        assert w.tap_tool('Effects'), "'Effects' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_083'])
    def test_084(self):
        """Tap 'AI Anime Video' → Enter 'AI Anime Video'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Anime Video'), "'AI Anime Video' not found"
        w.continue_if_asked()
        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Anime Video not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_084'])
    def test_085(self):
        """Select 'Vivid' → 'Vivid' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.GENRE, 'Vivid'), "'Vivid' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_085'])
    def test_086(self):
        """Tap 'Try It Now' → Show the length options"""
        w = self.aigc_watermark
        assert self.base.click(w.ANIME_TRY, timeout=5), "'Try It Now' not found"
        assert self.base.is_exist(w.ANIME_PURCHASE, timeout=10), 'Length options not shown'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_086'])
    def test_087(self):
        """Check 'Generate for' → Button shows a price"""
        w = self.aigc_watermark
        text = w.text_of(w.ANIME_PURCHASE)
        assert w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_086'])
    def test_088(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_088'])
    def test_089(self):
        """Tap the overlay video → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay video'), 'Cannot select the overlay video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_089'])
    def test_090(self):
        """Tap 'Effects' → Show the effects"""
        w = self.aigc_watermark
        assert w.tap_tool('Effects'), "'Effects' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_090'])
    def test_091(self):
        """Tap 'AI Anime Video' → Enter 'AI Anime Video'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Anime Video'), "'AI Anime Video' not found"
        w.continue_if_asked()
        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Anime Video not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_091'])
    def test_092(self):
        """Select 'Vivid' → 'Vivid' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.GENRE, 'Vivid'), "'Vivid' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_092'])
    def test_093(self):
        """Tap 'Try It Now' → Show the length options"""
        w = self.aigc_watermark
        assert self.base.click(w.ANIME_TRY, timeout=5), "'Try It Now' not found"
        assert self.base.is_exist(w.ANIME_PURCHASE, timeout=10), 'Length options not shown'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_093'])
    def test_094(self):
        """Check 'Generate for' → Button shows a price"""
        w = self.aigc_watermark
        text = w.text_of(w.ANIME_PURCHASE)
        assert w.price_in(text), f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_093'])
    def test_095(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_095'])
    def test_096(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_096'])
    def test_097(self):
        """Tap 'Talking Avatar' → Enter 'Talking Avatar'"""
        w = self.aigc_watermark
        assert w.tap_tool('Talking Avatar'), "'Talking Avatar' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.AVATAR_CONTINUE, timeout=20), 'Talking Avatar not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_097'])
    def test_098(self):
        """Tap 'Continue' → Show the script box"""
        w = self.aigc_watermark
        assert self.base.click(w.AVATAR_CONTINUE), "'Continue' not found"
        assert self.base.is_exist(w.VEC_INPUT, timeout=10), 'Script box not shown'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_098'])
    def test_099(self):
        """Input the script → Script is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.VEC_INPUT, SCRIPT_AVATAR), 'Cannot type the script'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_099'])
    def test_100(self):
        """Tap 'Next' on the keyboard bar → Script is kept"""
        w = self.aigc_watermark
        assert self.base.click(w.AVATAR_NEXT, timeout=5), "'Next' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_100'])
    def test_101(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.BTN_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_100'])
    def test_102(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_102'])
    def test_103(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_103'])
    def test_104(self):
        """Tap 'AI Art' → Enter 'AI Art'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Art'), "'AI Art' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Art not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_104'])
    def test_105(self):
        """Select 'Baby Face' → 'Baby Face' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.GENRE, 'Baby Face'), "'Baby Face' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_105'])
    def test_106(self):
        """Tap 'Import a photo' → Enter media picker"""
        w = self.aigc_watermark
        assert self.base.click(w.AIART_IMPORT, timeout=5), "'Import a photo' not found"
        w.continue_if_asked()
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_106'])
    def test_107(self):
        """Select a photo → Photo is imported"""
        w = self.aigc_watermark
        self.media.select_album(test_folder)
        assert self.media.select_media(0), 'No photo selected'
        assert self.base.is_exist(w.BTN_GENERATE, timeout=20), 'Not back on AI Art'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_107'])
    def test_108(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.BTN_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_107'])
    def test_109(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_109'])
    def test_110(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_110'])
    def test_111(self):
        """Tap 'Text to Image' → Enter 'Text to Image'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Image'), "'Text to Image' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.T2I_PROMPT, timeout=20), 'Text to Image not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_111'])
    def test_112(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.T2I_PROMPT, PROMPT_T2I), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_112'])
    def test_113(self):
        """Check the price → Show 'Generate image ~ 3'"""
        w = self.aigc_watermark
        text = w.text_of(w.BTN_GENERATE) or w.button_text_around(w.BTN_GENERATE)
        assert w.price_in(text) == 3, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_112'])
    def test_114(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_114'])
    def test_115(self):
        """Tap the main photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('main photo'), 'Cannot select the main photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_115'])
    def test_116(self):
        """Tap 'Tools' → Show the 'Tools' tools"""
        w = self.aigc_watermark
        assert w.tap_tool('Tools'), "'Tools' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_116'])
    def test_117(self):
        """Tap 'Text to Image' → Enter 'Text to Image'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Image'), "'Text to Image' not found"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.T2I_PROMPT, timeout=20), 'Text to Image not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_117'])
    def test_118(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.T2I_PROMPT, PROMPT_T2I), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_118'])
    def test_119(self):
        """Check the price → Show 'Generate image ~ 3'"""
        w = self.aigc_watermark
        text = w.text_of(w.T2I_GENERATE) or w.button_text_around(w.T2I_GENERATE)
        assert w.price_in(text) == 3, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_118'])
    def test_120(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(w.T2I_CLOSE)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_120'])
    def test_121(self):
        """Tap the overlay photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay photo'), 'Cannot select the overlay photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_121'])
    def test_122(self):
        """Tap 'Tools' → Show the 'Tools' tools"""
        w = self.aigc_watermark
        assert w.tap_tool('Tools'), "'Tools' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_122'])
    def test_123(self):
        """Tap 'Text to Image' → Enter 'Text to Image'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Image'), "'Text to Image' not found"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.T2I_PROMPT, timeout=20), 'Text to Image not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_123'])
    def test_124(self):
        """Input the prompt → Prompt is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.T2I_PROMPT, PROMPT_T2I), 'Cannot type the prompt'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_124'])
    def test_125(self):
        """Check the price → Show 'Generate image ~ 3'"""
        w = self.aigc_watermark
        text = w.text_of(w.T2I_GENERATE) or w.button_text_around(w.T2I_GENERATE)
        assert w.price_in(text) == 3, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_124'])
    def test_126(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(w.T2I_CLOSE)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_126'])
    def test_127(self):
        """Tap 'Text' → Show the text tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Text'), "'Text' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_127'])
    def test_128(self):
        """Tap 'Text to Speech' → Enter 'Text to Speech'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Speech'), "'Text to Speech' not found"
        assert self.base.is_exist(w.TTS_TEXT, timeout=10), 'Text to Speech not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_128'])
    def test_129(self):
        """Input the text → Text is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.TTS_TEXT, TEXT_TTS), 'Cannot type the text'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_129'])
    def test_130(self):
        """Tap confirm button → Enter 'Select Voice'"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.base.is_exist(w.TTS_CONFIRM, timeout=10), "'Select Voice' not opened"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_130'])
    def test_131(self):
        """Select 'Sophie' → 'Sophie' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.TTS_NAME, 'Sophie'), "'Sophie' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_131'])
    def test_132(self):
        """Check 'Generate voice' → Show 'Generate voice for ~ 2'"""
        w = self.aigc_watermark
        text = w.text_of(w.TTS_CONFIRM)
        assert text.startswith('Generate voice for') and w.price_in(text) == 2, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_131'])
    def test_133(self):
        """Press back → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_133'])
    def test_134(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_134'])
    def test_135(self):
        """Tap 'Text to Speech' → Enter 'Text to Speech'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Speech'), "'Text to Speech' not found under AI Magic"
        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.TTS_TEXT, timeout=20), 'Text to Speech not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_135'])
    def test_136(self):
        """Input the text → Text is shown"""
        w = self.aigc_watermark
        assert w.input_text(w.TTS_TEXT, TEXT_TTS), 'Cannot type the text'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_136'])
    def test_137(self):
        """Tap confirm button → Enter 'Select Voice'"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.base.is_exist(w.TTS_CONFIRM, timeout=10), "'Select Voice' not opened"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_137'])
    def test_138(self):
        """Select 'Sophie' → 'Sophie' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.TTS_NAME, 'Sophie'), "'Sophie' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_138'])
    def test_139(self):
        """Check 'Generate voice' → Show 'Generate voice for ~ 2'"""
        w = self.aigc_watermark
        text = w.text_of(w.TTS_CONFIRM)
        assert text.startswith('Generate voice for') and w.price_in(text) == 2, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_138'])
    def test_140(self):
        """Press back → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_140'])
    def test_141(self):
        """Tap 'Text' → Show the text tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Text'), "'Text' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_141'])
    def test_142(self):
        """Tap 'Add Text' → Show the title editor"""
        w = self.aigc_watermark
        assert w.tap_tool('Add Text'), "'Add Text' not found"
        assert self.base.is_exist(w.TTS_TEXT, timeout=10), 'Title editor not shown'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_142'])
    def test_143(self):
        """Input the title → Title is on the timeline"""
        w = self.aigc_watermark
        assert w.input_text(w.TTS_TEXT, TEXT_TTS), 'Cannot type the title'
        w.hide_keyboard()

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_143'])
    def test_144(self):
        """Tap 'Text to Speech' in the text toolbar → Enter 'Select Voice'"""
        w = self.aigc_watermark
        assert w.tap_tool('Text to Speech'), "'Text to Speech' not found in the text toolbar"
        assert self.base.is_exist(w.TTS_CONFIRM, timeout=10), "'Select Voice' not opened"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_144'])
    def test_145(self):
        """Check 'Generate voice' → Show 'Generate voice for ~ 2'"""
        w = self.aigc_watermark
        text = w.text_of(w.TTS_CONFIRM)
        assert text.startswith('Generate voice for') and w.price_in(text) == 2, f"Button reads '{text}'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_144'])
    def test_146(self):
        """Press back → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_146'])
    def test_147(self):
        """Tap undo button → The title is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_147'])
    def test_148(self):
        """Tap 'Audio' → Show the audio tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Audio'), "'Audio' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_148'])
    def test_149(self):
        """Tap 'AI Voice Changer' → Enter 'AI Voice Changer'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Voice Changer'), "'AI Voice Changer' not found"
        assert self.base.is_exist(w.APPLY, timeout=10), 'AI Voice Changer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_149'])
    def test_150(self):
        """Tap 'Professional' → Show the professional voices"""
        w = self.aigc_watermark
        assert w.click_text(w.ANY_TEXT_VIEW, 'Professional'), "'Professional' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_150'])
    def test_151(self):
        """Select 'Jill' → 'Jill' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.VOICE_NAME, 'Jill'), "'Jill' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_151'])
    def test_152(self):
        """Tap 'Apply' → Show 'Applied'"""
        w = self.aigc_watermark
        assert self.base.click(w.APPLY), "'Apply' not found"
        assert w.wait_text(w.APPLYING, 'Applied', timeout=120), "'Applied' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_152'])
    def test_153(self):
        """Tap confirm button → Back to timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_153'])
    def test_154(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_vc_global = w.play_from_start_and_capture()
        assert type(self).preview_vc_global, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_154'])
    def test_155(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_155'])
    def test_156(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_156'])
    def test_157(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_157'])
    def test_158(self):
        """Check the gallery → A new video is saved"""
        type(self).vc_global = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vc_global, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_157'])
    def test_159(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).vc_global, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_157'])
    def test_160(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vc_global, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_157'])
    def test_161(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_161'])
    def test_162(self):
        """Tap undo button → The AI effect is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_162'])
    def test_163(self):
        """Tap the overlay video → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay video'), 'Cannot select the overlay video'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_163'])
    def test_164(self):
        """Tap 'Audio Tools' → Show the audio tools"""
        assert self.aigc_watermark.tap_tool('Audio Tools'), "'Audio Tools' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_164'])
    def test_165(self):
        """Tap 'AI Voice Changer' → Enter 'AI Voice Changer'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Voice Changer'), "'AI Voice Changer' not found"
        assert self.base.is_exist(w.APPLY, timeout=10), 'AI Voice Changer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_165'])
    def test_166(self):
        """Tap 'Professional' → Show the professional voices"""
        w = self.aigc_watermark
        assert w.click_text(w.ANY_TEXT_VIEW, 'Professional'), "'Professional' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_166'])
    def test_167(self):
        """Select 'Kathleen' → 'Kathleen' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.VOICE_NAME, 'Kathleen'), "'Kathleen' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_167'])
    def test_168(self):
        """Tap 'Apply' → Show 'Applied'"""
        w = self.aigc_watermark
        assert self.base.click(w.APPLY), "'Apply' not found"
        assert w.wait_text(w.APPLYING, 'Applied', timeout=120), "'Applied' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_168'])
    def test_169(self):
        """Tap confirm button → Back to timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_169'])
    def test_170(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_vc_pip = w.play_from_start_and_capture()
        assert type(self).preview_vc_pip, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_170'])
    def test_171(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_171'])
    def test_172(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_172'])
    def test_173(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_173'])
    def test_174(self):
        """Check the gallery → A new video is saved"""
        type(self).vc_pip = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vc_pip, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_173'])
    def test_175(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).vc_pip, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_173'])
    def test_176(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vc_pip, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_173'])
    def test_177(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_177'])
    def test_178(self):
        """Tap undo button → The AI effect is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_178'])
    def test_179(self):
        """Tap the overlay photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay photo'), 'Cannot select the overlay photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_179'])
    def test_180(self):
        """Tap 'Portrait' → Show the portrait tools"""
        assert self.aigc_watermark.tap_tool('Portrait'), "'Portrait' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_180'])
    def test_181(self):
        """Tap 'AI Style Transfer' → Enter 'AI Style Transfer'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Style Transfer'), "'AI Style Transfer' not found"
        w.continue_if_asked()
        assert self.base.is_exist(w.STYLE_TAB, timeout=10), 'AI Style Transfer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_181'])
    def test_182(self):
        """Tap 'AI Cartoon' tab → Show the AI Cartoon styles"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_TAB, 'AI Cartoon'), "'AI Cartoon' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_182'])
    def test_183(self):
        """Select 'Elf' → Style is applied to the photo"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_ITEM, 'Elf'), "'Elf' not found"
        assert w.wait_style_applied(), 'The style did not finish'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_183'])
    def test_184(self):
        """Tap confirm button → Back to timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_184'])
    def test_185(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_cartoon_pip = w.play_from_start_and_capture()
        assert type(self).preview_cartoon_pip, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_185'])
    def test_186(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_186'])
    def test_187(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_187'])
    def test_188(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_188'])
    def test_189(self):
        """Check the gallery → A new video is saved"""
        type(self).cartoon_pip = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).cartoon_pip, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_188'])
    def test_190(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).cartoon_pip, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_188'])
    def test_191(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).cartoon_pip, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_188'])
    def test_192(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_192'])
    def test_193(self):
        """Tap undo button → The AI effect is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_193'])
    def test_194(self):
        """Tap the overlay photo → Show its toolbar"""
        w = self.aigc_watermark
        assert w.select_clip('overlay photo'), 'Cannot select the overlay photo'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_194'])
    def test_195(self):
        """Tap 'Portrait' → Show the portrait tools"""
        assert self.aigc_watermark.tap_tool('Portrait'), "'Portrait' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_195'])
    def test_196(self):
        """Tap 'AI Style Transfer' → Enter 'AI Style Transfer'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Style Transfer'), "'AI Style Transfer' not found"
        w.continue_if_asked()
        assert self.base.is_exist(w.STYLE_TAB, timeout=10), 'AI Style Transfer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_196'])
    def test_197(self):
        """Tap 'AI Sketch' tab → Show the AI Sketch styles"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_TAB, 'AI Sketch'), "'AI Sketch' tab not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_197'])
    def test_198(self):
        """Select 'Oil Painting' → Style is applied to the photo"""
        w = self.aigc_watermark
        assert w.click_text(w.STYLE_ITEM, 'Oil Painting'), "'Oil Painting' not found"
        assert w.wait_style_applied(), 'The style did not finish'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_198'])
    def test_199(self):
        """Tap confirm button → Back to timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_199'])
    def test_200(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_sketch_pip = w.play_from_start_and_capture()
        assert type(self).preview_sketch_pip, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_200'])
    def test_201(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_201'])
    def test_202(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_202'])
    def test_203(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_203'])
    def test_204(self):
        """Check the gallery → A new video is saved"""
        type(self).sketch_pip = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).sketch_pip, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_203'])
    def test_205(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).sketch_pip, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_203'])
    def test_206(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).sketch_pip, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_203'])
    def test_207(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_207'])
    def test_208(self):
        """Tap undo button → The AI effect is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_208'])
    def test_209(self):
        """Tap 'Audio' → Show the audio menu"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Audio'), "'Audio' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_209'])
    def test_210(self):
        """Tap 'Music' → Enter the music library"""
        assert self.aigc_watermark.tap_tool('Music'), "'Music' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_210'])
    def test_211(self):
        """Tap 'My Audio Sources' → Show the audio folders"""
        w = self.aigc_watermark
        assert self.base.click(w.MY_AUDIO, timeout=5), "'My Audio Sources' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_211'])
    def test_212(self):
        """Tap 'Voice Recorder' → Show the recordings"""
        w = self.aigc_watermark
        assert w.click_text(w.LIB_CAPTION, 'Voice Recorder'), "'Voice Recorder' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_212'])
    def test_213(self):
        """Tap '+' on the first recording → Recording added to the audio track"""
        w = self.aigc_watermark
        assert w.click_nth(w.LIB_ADD, 0), "No '+' on a recording"
        w.confirm_range_if_asked()
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_213'])
    def test_214(self):
        """Tap the recording → Show its toolbar"""
        # TODO: locator not recorded (the recording's clip on the audio track; the run tapped it by position)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_214'])
    def test_215(self):
        """Tap 'Talking Avatar' → Enter 'Talking Avatar'"""
        w = self.aigc_watermark
        assert w.tap_tool('Talking Avatar'), "'Talking Avatar' not found in the toolbar"

        w.tap_try_it_now_if_shown()
        assert self.base.is_exist(w.AVATAR_CONTINUE, timeout=20), 'Talking Avatar not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_215'])
    def test_216(self):
        """Tap 'Continue' → Show the voice step"""
        w = self.aigc_watermark
        assert self.base.click(w.AVATAR_CONTINUE), "'Continue' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_216'])
    def test_217(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.BTN_GENERATE, timeout=10), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_216'])
    def test_218(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_218'])
    def test_219(self):
        """Tap the recording → Show its toolbar"""
        # TODO: locator not recorded (the recording's clip on the audio track; the run tapped it by position)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_219'])
    def test_220(self):
        """Tap 'Audio Tools' → Show the audio tools"""
        assert self.aigc_watermark.tap_tool('Audio Tools'), "'Audio Tools' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_220'])
    def test_221(self):
        """Tap 'AI Voice Changer' → Enter 'AI Voice Changer'"""
        w = self.aigc_watermark
        assert self.base.click(w.AVC_BUTTON, timeout=5), "'AI Voice Changer' not found"
        assert self.base.is_exist(w.APPLY, timeout=10), 'AI Voice Changer not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_221'])
    def test_222(self):
        """Tap 'Professional' → Show the professional voices"""
        w = self.aigc_watermark
        assert w.click_text(w.ANY_TEXT_VIEW, 'Professional'), "'Professional' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_222'])
    def test_223(self):
        """Select 'Margaret' → 'Margaret' is selected"""
        w = self.aigc_watermark
        assert w.click_text(w.VOICE_NAME, 'Margaret'), "'Margaret' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_223'])
    def test_224(self):
        """Tap 'Apply' → Show 'Applied'"""
        w = self.aigc_watermark
        assert self.base.click(w.APPLY), "'Apply' not found"
        assert w.wait_text(w.APPLYING, 'Applied', timeout=120), "'Applied' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_224'])
    def test_225(self):
        """Tap confirm button → Back to timeline"""
        w = self.aigc_watermark
        assert self.base.click(w.PANEL_OK), 'Confirm button not found'
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_225'])
    def test_226(self):
        """Tap play button → Preview plays from 0:00"""
        # The preview is kept as screenshots; whether they show the label is judged in the class's last steps.
        w = self.aigc_watermark
        type(self).preview_vc_audio = w.play_from_start_and_capture()
        assert type(self).preview_vc_audio, 'Preview did not play'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_226'])
    def test_227(self):
        """Tap 'Export' → Pop up 'AIGC Watermark' dialog"""
        w = self.aigc_watermark
        assert self.base.click(w.EXPORT, timeout=5), "'Export' not found"
        assert w.is_export_dialog(), "No 'AIGC Watermark' dialog after 'Export'"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_227'])
    def test_228(self):
        """Tap 'Export' in the dialog → Enter the Produce sheet"""
        w = self.aigc_watermark
        assert self.base.click(w.DIALOG_OK), "'Export' not found in the dialog"
        assert self.base.is_exist(w.PRODUCE, timeout=10), 'Produce sheet not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_228'])
    def test_229(self):
        """Tap 'Produce' → Show 'Saved to Gallery'"""
        w = self.aigc_watermark
        type(self).before = w.newest_saved('video')
        assert self.base.click(w.PRODUCE), "'Produce' not found"
        assert w.wait_saved_toast(timeout=360), "'Saved to Gallery' not shown"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_229'])
    def test_230(self):
        """Check the gallery → A new video is saved"""
        type(self).vc_audio = self.aigc_watermark.wait_new_saved('video', type(self).before)
        assert type(self).vc_audio, 'No new video in the gallery after Produce'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_229'])
    def test_231(self):
        """Check the exported video at 0.0 s and 1.9 s → AI label at the top-left"""
        w = self.aigc_watermark
        for t in (0.0, 1.9):
            found, outer, short = w.video_label(type(self).vc_audio, t)
            assert found, f'No AI label at the top-left at {t} s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_229'])
    def test_232(self):
        """Check the exported video at 2.1 s → No AI label"""
        found, outer, short = self.aigc_watermark.video_label(type(self).vc_audio, 2.1)
        assert not found, 'AI label still shown at 2.1 s'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_229'])
    def test_233(self):
        """Tap 'Done' → Back to timeline"""
        assert self.base.click(self.aigc_watermark.PRODUCE_DONE), "'Done' not found"
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_233'])
    def test_234(self):
        """Tap undo button → The AI effect is removed"""
        assert self.base.click(self.aigc_watermark.UNDO), 'Undo button not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_entries_from_timeline::test_234'])
    def test_235(self):
        """Check the preview with the switch Off → AI label at the top-left for 2 s"""
        # Fails on 16.9.0 (2611301): DRA262611P0322, the editor preview shows no AI label (Q-10)
        shots = [type(self).preview_vc_global, type(self).preview_vc_pip, type(self).preview_vc_audio,
                 type(self).preview_cartoon_pip, type(self).preview_sketch_pip]
        # TODO: locator not recorded (the editor's preview area, to crop its top-left corner from the screenshots)
        pytest.fail('locator not recorded')


class Test_aigc_watermark_music_entries_from_timeline:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_002'])
    def test_003(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_003'])
    def test_004(self):
        """Set 'Remove AIGC Watermark' as Off → Switch is Off"""
        w = self.aigc_watermark
        assert w.set_switch(False), 'Cannot change the switch'
        assert w.switch_is_on() is False, f'Switch reads {w.switch_is_on()}'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_004'])
    def test_005(self):
        """Tap back button → Back to launcher"""
        assert self.aigc_watermark.menu_back(), 'Not back on the launcher'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_005'])
    def test_006(self):
        """Tap 'New Project' button → Enter media picker"""
        assert self.home.new_project(), "Cannot tap 'New Project'"
        assert self.media.is_on_media_picker(), 'Media picker not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_006'])
    def test_007(self):
        """Select a video → Video selected"""
        self.media.switch_to_video_mode()
        self.media.select_album(test_folder)
        assert self.media.select_file_name(AIGC_VIDEO), f'{AIGC_VIDEO} not found'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_007'])
    def test_008(self):
        """Tap 'Next' button → Enter timeline"""
        assert self.media.confirm_selection(), "Cannot tap 'Next'"
        self.aigc_watermark.dismiss_hd_conversion()   # 4K album video: the conversion notice comes first
        assert self.timeline.is_on_timeline_page(timeout=30), 'Timeline not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_008'])
    def test_009(self):
        """Tap 'Audio' → Show the Audio tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Audio'), "'Audio' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_009'])
    def test_010(self):
        """Tap 'AI Music Generator' → Enter 'AI Music Generator'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Music Generator'), "'AI Music Generator' not found"

        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Music Generator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_010'])
    def test_011(self):
        """Select 'Ambient' → 'Ambient' is selected"""
        assert self.aigc_watermark.select_genre('Ambient'), "'Ambient' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_011'])
    def test_012(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.MUSIC_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_011'])
    def test_013(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_013'])
    def test_014(self):
        """Tap 'AI Magic' → Show the AI Magic tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('AI Magic'), "'AI Magic' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_014'])
    def test_015(self):
        """Tap 'AI Music Generator' → Enter 'AI Music Generator'"""
        w = self.aigc_watermark
        assert w.tap_tool('AI Music Generator'), "'AI Music Generator' not found"

        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Music Generator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_015'])
    def test_016(self):
        """Select 'Ambient' → 'Ambient' is selected"""
        assert self.aigc_watermark.select_genre('Ambient'), "'Ambient' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_016'])
    def test_017(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.MUSIC_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_016'])
    def test_018(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_018'])
    def test_019(self):
        """Tap 'Audio' → Show the Audio tools"""
        w = self.aigc_watermark
        w.deselect_all()
        assert w.tap_tool('Audio'), "'Audio' not found in the toolbar"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_019'])
    def test_020(self):
        """Tap 'Music' → Enter the music library"""
        w = self.aigc_watermark
        assert w.tap_tool('Music'), "'Music' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_020'])
    def test_021(self):
        """Tap 'AI Music Generator' tab → Enter 'AI Music Generator'"""
        w = self.aigc_watermark
        assert self.base.click(w.AI_MUSIC_TAB, timeout=5), "'AI Music Generator' tab not found"
        assert self.base.is_exist(w.GENRE, timeout=20), 'AI Music Generator not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_021'])
    def test_022(self):
        """Select 'Ambient' → 'Ambient' is selected"""
        assert self.aigc_watermark.select_genre('Ambient'), "'Ambient' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_022'])
    def test_023(self):
        """Check 'Generate for' → Button is enabled"""
        w = self.aigc_watermark
        assert self.base.is_enable(w.MUSIC_GENERATE, timeout=5), "'Generate for' is not enabled"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_music_entries_from_timeline::test_022'])
    def test_024(self):
        """Tap back button → Back to timeline"""
        w = self.aigc_watermark
        w.leave_tool(None)
        assert self.timeline.is_on_timeline_page(timeout=20), 'Not back on the timeline'


@pytest.mark.reset_app
class Test_aigc_watermark_default_after_clearing_app_data:
    @pytest.fixture(autouse=True)
    def _setup(self, driver):
        self.driver = driver
        self.base = BasePage(driver)
        self.home = HomePage(driver)
        self.timeline = TimelinePage(driver)
        self.media = MediaPickerPage(driver)
        self.aigc_watermark = AigcWatermarkPage(driver)

    @pytest.mark.dependency()
    def test_001(self):
        """Launch AP → Enter launcher"""
        # The class starts from cleared app data (@pytest.mark.reset_app): get past the first-launch screens.
        w = self.aigc_watermark
        w.pass_first_launch()
        assert self.home.is_on_home_page(close_inapp_noti=True), 'Not on home page after launch'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_001'])
    def test_002(self):
        """Tap menu button → Enter Menu"""
        assert self.aigc_watermark.open_menu(), 'Menu not opened'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_002'])
    def test_003(self):
        """Tap 'Sign in to CyberLink' → Show the sign-in choices"""
        w = self.aigc_watermark
        assert self.base.click(w.SIGN_IN, timeout=5), "'Sign in to CyberLink' not found"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_003'])
    def test_004(self):
        """Sign in with the phone's Google account → Show 'Continue'"""
        # TODO: locator not recorded (the Google button of the sign-in page; the run's press was not recorded)
        pytest.fail('locator not recorded')

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_004'])
    def test_005(self):
        """Tap 'Continue' → Back to Menu signed in"""
        w = self.aigc_watermark
        assert self.base.click(w.SIGNED_IN_CONTINUE, timeout=30), "'Continue' not found"
        assert w.is_on_menu(), 'Not back on Menu'

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_005'])
    def test_006(self):
        """Scroll to 'Remove AIGC Watermark' → Show 'Remove AIGC Watermark' switch"""
        assert self.aigc_watermark.show_switch(), "'Remove AIGC Watermark' not found in Menu"

    @pytest.mark.dependency(depends=['Test_aigc_watermark_default_after_clearing_app_data::test_006'])
    def test_007(self):
        """Check 'Remove AIGC Watermark' → Switch is Off"""
        # Fails on 16.9.0 (2611301): DRA262611P0227, the switch reads On after app data is cleared (R-009, Q-1)
        state = self.aigc_watermark.switch_is_on()
        assert state is False, f'Switch reads {state} after clearing app data'
