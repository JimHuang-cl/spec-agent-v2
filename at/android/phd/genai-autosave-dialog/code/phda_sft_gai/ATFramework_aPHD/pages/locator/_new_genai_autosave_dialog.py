# New locators of this conversion, for the suite's owner to merge into pages/locator/edit.py as
# `class GenAI_Autosave_Dialog` with `genai_autosave_dialog = GenAI_Autosave_Dialog()` in its Interface: the tests use
# them as L.edit.genai_autosave_dialog.<name>. Not imported by the suite as it is. Every id and text is from the run
# of 2026-12-03 (20.19.5 / 90201950, Galaxy S23).
from .locator_type import *


class GenAI_Autosave_Dialog:
    import_btn = id('import_text_view')  # Import, the empty photo area of AI Headshot
    home = id('go_launcher_btn')  # Home on a result page (pressed on AI Art's; AI Headshot's page has none on 20.19.5)
    title = xpath('//*[@text="Results Are Saved Automatically"]')
    message = xpath('//*[@text="Your generated results are saved in My AI Artwork for 1 year. Download them to keep them permanently."]')
    ok = id('top_button')  # OK
    dont_show_again = find_string('show again')  # the check box other dialogs of the app carry (Don't show again)
