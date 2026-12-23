# New locators of this conversion, for the suite's owner to merge into the feature's class in pages/locator/edit.py
# (or main.py): the tests use them as L.<file>.<class>.<name>. Not imported by the suite as it is. Keep only the
# ones a method uses; add none a run or the repo did not show; say after each what it is (the text it shows).
from .locator_type import *


class CreativeReel:
    # ---- intro page ----
    intro_page = id('reel_creator_tutorial_page')
    try_now = xpath('//*[@text="Try Now"]')  # Try Now
    dont_show_again_checkbox = id('do_not_show_again_checkbox_agree')  # Don't show again

    # ---- room ----
    top_back_btn = id('top_back_btn')  # back button of the intro page and of the room
    credit_btn = id('btnCredit')  # credit button, also on the confirm page
    credit_remain = id('txtCreditRemain')  # the balance on the credit button
    go_artwork_btn = id('go_artwork_btn')  # history button, on the room only

    # ---- template Preview ----
    preview_back_btn = id('reel_creator_preview_back_btn')
    preview_video = id('reel_creator_preview_video')
    preview_tips_chip = id('reel_creator_preview_tips_chip')  # View photo tips (seen on the Cinematic templates only)
    use_template_btn = id('reel_creator_preview_use_template_btn')  # Use Template

    # ---- photo picker ----
    picker_back_btn = id('collageToolBarBackBtn')
    picker_next = id('reelCreatorTrayNext')  # Next
    picker_thumb_remove = id('reelCreatorTrayThumbRemove')  # remove button of a tray thumbnail: the recheck of 2026-11-19 read "Remove" elements there, the whole id is the Cinematic Reel Creator class's, to be confirmed on a phone
    photo_item = '(//android.widget.ImageView[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[%d]'  # the Nth photo of the grid, from 1
    photo_badge = 'itemReelSelectBadge'  # resource-id of the number on a picked photo, matched in the page source: 01, 02...
    import_banner = id('reelCreatorImportBanner')  # Use the 7 photos you picked last time?
    import_btn = id('reelCreatorImportButton')  # Import
    import_close = id('reelCreatorImportClose')

    # ---- confirm page ----
    confirm_back_btn = id('reel_creator_confirm_back_btn')
    confirm_add = id('reel_creator_confirm_add')  # the "+" tile
    confirm_upload_hint = id('reel_creator_confirm_upload_hint')  # Please upload at least 15 photos
    generate = xpath('//*[starts-with(@text,"Generate")]')  # Generate

    # ---- Edit Room: entry and jump dialog ----
    effects_vignette = xpath('//android.widget.TextView[@resource-id="com.cyberlink.photodirector:id/toolbar_tool_name" and @text="Vignette"]')
    effects_entry = xpath('//android.widget.TextView[@resource-id="com.cyberlink.photodirector:id/toolbar_tool_name" and @text="Reel Creator"]')
    effects_apply = id('applyBtn')
    jump_continue = id('top_button')  # Continue

    # ---- My AI Artwork, Save & Share, Buy Credit ----
    artwork_tab = xpath('//android.widget.LinearLayout[@content-desc="Reel Creator"]')  # the tab, as the other features' tabs in my_ai_artwork.ai_feature
    processing = find_string('Processing')  # Processing...
    save = xpath('//*[@text="Save"]')  # Save
    credit_detail = xpath('//*[@text="Detail"]')  # Detail
    later = xpath('//*[@text="Later"]')  # Later (Check Backup Protection)
