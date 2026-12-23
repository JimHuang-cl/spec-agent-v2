# New locators of this conversion, for the suite's owner to merge into the feature's class in pages/locator/edit.py
# (or main.py): the tests use them as L.<file>.<class>.<name>. Not imported by the suite as it is. Keep only the
# ones a method uses; add none a run or the repo did not show; say after each what it is (the text it shows).
# Interface of pages/locator/edit.py then needs: swipe_collage = SwipeCollage()
from .locator_type import *


class SwipeCollage:
    # Collage room, Template Page, Template Preview
    entry_banner = id('swipeCollageEntryButton')  # banner of the Collage room
    entry_title = id('swipeCollageEntryTitle')  # Try Swipe Collage!
    entry_description = xpath('//*[@resource-id="com.cyberlink.photodirector:id/swipeCollageEntryButton"]//*[@text="Create the perfect year-end recap post."]')  # Create the perfect year-end recap post.
    title_swipe_collage = xpath('//*[@resource-id="com.cyberlink.photodirector:id/title_text" and @text="Swipe Collage"]')  # Swipe Collage (Template Page; the preview reads Template)
    tab_year_end_recap = xpath('//*[@text="Year-end Recap"]')  # Year-end Recap
    tab_minimalist = xpath('//*[@text="Minimalist Aesthetic"]')  # Minimalist Aesthetic
    template_3_photos = xpath('//*[@resource-id="com.cyberlink.photodirector:id/template_info_text" and @text="3 photos · 1 page"]')  # 3 photos · 1 page (free)
    template_10_photos = xpath('//*[@resource-id="com.cyberlink.photodirector:id/template_info_text" and @text="10 photos · 1 page"]')  # 10 photos · 1 page (PRO)
    template_20_photos = xpath('//*[@resource-id="com.cyberlink.photodirector:id/template_info_text" and @text="20 photos · 6 pages"]')  # 20 photos · 6 pages (PRO)
    info_3_photos = xpath('//*[@text="3 photos · 1 page"]')  # 3 photos · 1 page (on the Template Preview)
    use_template = id('use_template_btn')  # Use Template
    premium_mark = xpath('//*[contains(@resource-id,"premium") or @text="PRO"]')  # the cards carry is_premium_imageview; the preview has none on 20.19.5

    # Canvas
    canvas = id('swipe_collage_canvas_view')  # the TextureView everything is drawn in
    top_back = id('top_back_btn')  # <
    close = id('closeBtn')  # x
    undo = id('undoBtn')  # undo
    redo = id('redoBtn')  # redo
    apply = id('applyBtn')  # v
    add_layer = id('add_layer_btn')  # round +
    main_tool_label = id('main_toolbar_item_label')  # labels of the tool bar
    tool_background = xpath('//*[@resource-id="com.cyberlink.photodirector:id/main_toolbar_item_label" and @text="Background"]')  # Background
    tool_layers = xpath('//*[@resource-id="com.cyberlink.photodirector:id/main_toolbar_item_label" and @text="Layers"]')  # Layers
    tool_ratio = xpath('//*[@resource-id="com.cyberlink.photodirector:id/main_toolbar_item_label" and @text="Ratio"]')  # Ratio
    tool_pages = xpath('//*[@resource-id="com.cyberlink.photodirector:id/main_toolbar_item_label" and @text="Pages"]')  # Pages
    dialog_discard_title = xpath('//*[@resource-id="com.cyberlink.photodirector:id/title" and @text="Discard changes?"]')  # Discard changes?
    dialog_continue_title = xpath('//*[@resource-id="com.cyberlink.photodirector:id/title" and @text="Do you want to continue editing?"]')  # Do you want to continue editing?
    dialog_left = id('left_button')  # Keep / Cancel
    dialog_right = id('right_button')  # Discard / Continue

    # Photo picker
    picker_next = id('pickedApplyBtn')  # Next
    picker_tab_photo = xpath('//*[@text="Photo"]')  # Photo
    picker_tab_stock = xpath('//*[@text="Stock"]')  # Stock
    album_names = id('albumDisplayName')  # names in the album list
    album_material = xpath('//*[@resource-id="com.cyberlink.photodirector:id/albumDisplayName" and @text="00PHDa_Testing_Material"]')  # 00PHDa_Testing_Material
    picker_title_material = xpath('//*[@resource-id="com.cyberlink.photodirector:id/textTitle" and @text="00PHDa_Testing_Material"]')  # the album now open
    photo_1 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[1]')  # photo 1 of the grid
    photo_2 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[2]')  # photo 2 of the grid
    photo_3 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[3]')  # photo 3 of the grid
    photo_4 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[4]')  # photo 4 of the grid
    photo_5 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[5]')  # photo 5 of the grid
    tray_remove = id('cancel_btn')  # x of the tray thumbnails
    tray_remove_third = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/cancel_btn"])[3]')  # x of the 3rd tray thumbnail

    # Frame focus and image focus
    toast_frame_selected = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toast_message" and @text="Frame Selected"]')  # Frame Selected
    toast_image_selected = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toast_message" and @text="Image Selected"]')  # Image Selected
    floating_icons = id('selection_menu_item_icon')  # icons over the selected element
    floating_first = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/selection_menu_item_icon"])[1]')  # Delete
    floating_second = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/selection_menu_item_icon"])[2]')  # Duplicate (frame), Replace (photo)
    floating_third = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/selection_menu_item_icon"])[3]')  # Lock / Unlock
    floating_lock = xpath('//*[@resource-id="com.cyberlink.photodirector:id/selection_menu_item_icon" and @content-desc="Lock"]')  # Lock
    floating_unlock = xpath('//*[@resource-id="com.cyberlink.photodirector:id/selection_menu_item_icon" and @content-desc="Unlock"]')  # Unlock
    focus_tool_bar = id('control_toolbar_row')  # the bar that scrolls sideways
    focus_tool_label = id('toolbar_item_label')  # its labels
    tool_replace = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Replace"]')  # Replace
    tool_opacity = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Opacity"]')  # Opacity
    tool_horizontal_flip = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Horizontal Flip"]')  # Horizontal Flip
    tool_vertical_flip = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Vertical Flip"]')  # Vertical Flip
    tool_adjustments = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Adjustments"]')  # Adjustments
    tool_removal = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Removal"]')  # Removal
    tool_ai_enhance = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="AI Enhance"]')  # AI Enhance
    tool_lock = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Lock"]')  # Lock
    tool_unlock = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Unlock"]')  # Unlock
    tool_delete = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Delete"]')  # Delete
    tool_text = xpath('//*[@resource-id="com.cyberlink.photodirector:id/toolbar_item_label" and @text="Text"]')  # Text
    tool_pro_tag = xpath('//*[@resource-id="com.cyberlink.photodirector:id/control_toolbar_row"]//*[@text="PRO"]')  # PRO (not shown on 20.19.5)

    # Sheets: Background, Add Layer, Text, Sticker, Text Bubble, Frame
    sheet_collapse = id('bottom_sheet_close_btn')  # collapse button
    sheet_apply = id('saveResultBtn')  # v of a sheet
    tab_solid = xpath('//*[@text="SOLID"]')  # SOLID
    tab_texture = xpath('//*[@text="TEXTURE"]')  # TEXTURE
    swatches = id('background_color_swatch')  # 32 colors
    swatch_1 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_color_swatch"])[1]')  # color 1
    swatch_9 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_color_swatch"])[9]')  # color 9
    swatch_16 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_color_swatch"])[16]')  # color 16
    swatch_24 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_color_swatch"])[24]')  # color 24
    swatch_27 = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_color_swatch"])[27]')  # color 27
    custom_color = id('background_custom_color_btn')  # Custom color
    color_square = id('text_style_custom_color_fill')  # color square of the picker
    color_done = id('text_style_custom_color_done_btn')  # Done
    textures = id('background_texture_card')  # textures
    texture_third = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/background_texture_card"])[3]')  # 3rd texture
    add_layer_labels = id('add_layer_label')  # Image, Text, Sticker, Frame, Text Bubble
    add_image = xpath('//*[@resource-id="com.cyberlink.photodirector:id/add_layer_label" and @text="Image"]')  # Image
    add_text = xpath('//*[@resource-id="com.cyberlink.photodirector:id/add_layer_label" and @text="Text"]')  # Text
    add_sticker = xpath('//*[@resource-id="com.cyberlink.photodirector:id/add_layer_label" and @text="Sticker"]')  # Sticker
    add_frame = xpath('//*[@resource-id="com.cyberlink.photodirector:id/add_layer_label" and @text="Frame"]')  # Frame
    add_text_bubble = xpath('//*[@resource-id="com.cyberlink.photodirector:id/add_layer_label" and @text="Text Bubble"]')  # Text Bubble
    text_tab_preset = xpath('//*[@text="PRESET"]')  # PRESET
    text_tab_font = xpath('//*[@text="FONT"]')  # FONT
    text_tab_style = xpath('//*[@text="STYLE"]')  # STYLE
    text_close = id('swipe_collage_text_input_close_btn')  # x
    text_bold = id('swipe_collage_text_input_bold_btn')  # B
    text_italic = id('swipe_collage_text_input_italic_btn')  # I
    text_align_left = id('swipe_collage_text_input_align_left_btn')  # align left
    text_align_center = id('swipe_collage_text_input_align_center_btn')  # align center
    text_align_right = id('swipe_collage_text_input_align_right_btn')  # align right
    text_confirm = id('swipe_collage_text_input_confirm_btn')  # v
    text_clear = id('swipe_collage_text_input_clear_btn')  # x of the field
    text_color_sixth = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/text_style_swatch_color_circle"])[6]')  # 6th text color
    text_more = xpath('//*[@text="More"]')  # More
    sticker_favorites = xpath('//*[@text="Favorites"]')  # Favorites
    sticker_trending = xpath('//*[@text="Trending"]')  # Trending
    sticker_christmas = xpath('//*[@text="Christmas"]')  # Christmas (from the server: may change with the season)
    sticker_first = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/static_sticker_image_view"])[1]')  # 1st sticker
    sticker_second = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/static_sticker_image_view"])[2]')  # 2nd sticker
    bubbles = id('text_bubble_item_card_view')  # bubble styles
    bubble_fifth = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/text_bubble_item_card_view"])[5]')  # 5th bubble style
    frame_list = id('photo_frame_recycler_view')  # list of the Frame sheet
    frame_thumbnails = id('photo_frame_thumbnail_image_view')  # frame styles
    frame_thumbnail_first = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/photo_frame_thumbnail_image_view"])[1]')  # 1st frame style (a camera, 1 photo)
    frame_label_1_photo = xpath('//*[@resource-id="com.cyberlink.photodirector:id/photo_frame_recycler_view"]//*[@text="1 photo"]')  # 1 photo (the spec's label, not shown on 20.19.5)
    frame_label_3_photos = xpath('//*[@resource-id="com.cyberlink.photodirector:id/photo_frame_recycler_view"]//*[@text="3 photos"]')  # 3 photos (the spec's label, not shown on 20.19.5)

    # Ratio and Pages
    ratio_bar = id('aspect_ratio_recycler_view')  # ratio list
    ratio_labels = id('ratio_description')  # names of the ratios
    ratio_1_1 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="1:1"]')  # 1:1
    ratio_4_5 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="4:5"]')  # 4:5
    ratio_5_4 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="5:4"]')  # 5:4
    ratio_3_4 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="3:4"]')  # 3:4
    ratio_4_3 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="4:3"]')  # 4:3
    ratio_16_9 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="16:9"]')  # 16:9
    ratio_9_16 = xpath('//*[@resource-id="com.cyberlink.photodirector:id/ratio_description" and @text="9:16"]')  # 9:16
    pages_remove = id('pages_stepper_remove_btn')  # -
    pages_add = id('pages_stepper_add_btn')  # +
    menu_duplicate = xpath('//*[@resource-id="com.cyberlink.photodirector:id/menu_item_label" and @text="Duplicate page"]')  # Duplicate page
    menu_delete = xpath('//*[@resource-id="com.cyberlink.photodirector:id/menu_item_label" and @text="Delete page"]')  # Delete page

    # Save & Share
    title_save_share = xpath('//*[@resource-id="com.cyberlink.photodirector:id/title_text" and @text="Save & Share"]')  # Save & Share
    page_number = id('page_number_text')  # 1/5
    page_indicator = id('preview_page_indicator')  # page indicator
    save = id('save_btn')  # Save
    save_current = id('save_current_btn')  # Save this image only

    # Removal, AI Enhance, IAP
    intro_close = id('button_close')  # x of the intro dialog
    upsell_continue = xpath('//*[@resource-id="com.cyberlink.photodirector:id/bottom_button" and @text="Continue"]')  # Continue
    removal_generate = xpath('//*[@resource-id="com.cyberlink.photodirector:id/content" and @text="Generate"]')  # Generate (subscriber)
    removal_remove = id('removeButton')  # Remove (free user)
    enhance_button = id('standard_generate_btn')  # Enhance
    enhance_processing = xpath('//*[@text="Creating Your AI Image"]')  # Creating Your AI Image
    enhance_standard = xpath('//*[@text="Standard"]')  # Standard
    enhance_advanced = xpath('//*[@text="Advanced"]')  # Advanced
    enhance_scenarios = id('scenarioLabel')  # General, Portrait, ...
    iap_title = xpath('//*[@resource-id="com.cyberlink.photodirector:id/titleTextView" and @text="PhotoDirector Premium"]')  # PhotoDirector Premium
