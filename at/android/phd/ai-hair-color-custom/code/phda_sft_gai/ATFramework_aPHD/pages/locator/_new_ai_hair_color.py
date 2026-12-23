# New locators of this conversion, for the suite's owner to merge into pages/locator/edit.py as `class AI_Hair_Color`
# with `ai_hair_color = AI_Hair_Color()` in its Interface: the tests use them as L.edit.ai_hair_color.<name>. Not
# imported by the suite as it is. The run (2026-11-20-r3, 20.19.0 / 90201901, Pixel 8a) kept no page source and no
# element record. Each comment says where the locator comes from:
#   [press]   the run pressed or waited for it       [result]  a run's result text names it from the page source
#   [query]   the run only listed elements by this id (`els <id>`): confirm it on the phone first
from .locator_type import *


class AI_Hair_Color:
    entry = find_string('AI Hair Color')  # [press] tile on the AI Photos tab
    try_now = id('try_continue_btn')  # [press] Try now, on the intro page
    hint_continue = id('top_button')  # Continue, on the photo guide (id of the same guide in AI_Hair_Volume)

    # color page
    color_name = id('color_name_textview')  # [query] name under a template and under a Custom style; carries "selected"
    custom_cell = xpath('//*[@resource-id="com.cyberlink.photodirector:id/color_name_textview" and @text="Custom"]')  # [query] Custom
    multicolor_tab = find_string('Multicolor')  # [press]
    generate_btn = id('generate_btn')  # [press] Generate / Retry
    retry_text = find_string('Retry')  # [press]
    applying_text = find_string('Applying your new hair color')  # spec text, never seen on 90201901 (PHA262026P0116)
    price = xpath('//*[@text="6"]')  # [result] the price on Generate / Retry
    intensity_slider = id('intensity_slider')  # [result] its text is the value, e.g. 100.0
    artwork_btn = id('go_artwork_btn')  # [press]
    # sub-tab beside Hairstyle and Hair Volume, in the shape of my_ai_artwork.ai_feature.ai_hair_hairstyle
    artwork_color_tab = xpath('//*[@resource-id="com.cyberlink.photodirector:id/artwork_ai_hair_tab_layout"]//android.widget.LinearLayout[@content-desc="Color"]')  # [result] Color
    close = id('closeBtn')  # [press]
    undo = id('undoBtn')  # [press]
    redo = id('redoBtn')  # [press]
    apply = id('saveResultBtn')  # [press]
    discard_title = find_string('Discard changes?')  # [result]

    # Custom panel
    custom_panel = id('ai_hair_color_custom_overlay')  # [result] the whole bottom sheet
    style_solid = xpath('//*[@resource-id="com.cyberlink.photodirector:id/color_name_textview" and @text="Solid"]')  # [query] Solid
    style_ombre = xpath('//*[@resource-id="com.cyberlink.photodirector:id/color_name_textview" and @text="Ombre"]')  # [query] Ombre
    style_balayage = xpath('//*[@resource-id="com.cyberlink.photodirector:id/color_name_textview" and @text="Balayage"]')  # [query] Balayage
    premium_badge = id('premium_icon')  # [result] crown on a premium style
    base_title = find_string('Base Color')  # [result] Base Color
    highlight_title = id('custom_highlight_title')  # [result] Highlight Color
    color_cell = id('swatch_root')  # [result] every color of both rows
    color_wheel = id('swatch_picker_icon')  # [press] the color wheel key, one per row
    panel_generate = id('credit_btn_normal_layout')  # [result] Generate inside the panel; carries "enabled"

    # color palette
    palette_cancel = id('custom_color_cancel_btn')  # [result] Cancel
    palette_done = id('custom_color_done_btn')  # [press] Done
    palette_hue = id('hueSeekBar')  # [result] its text is the value, 0 to 100
    palette_cursor = id('fill_color_location_view')  # [query] cursor in the color square
    palette_eyedropper = id('hslColorDropper')  # [press]

    paywall_title = find_string('PhotoDirector Premium')  # [result]
