# New locators of this conversion, for the suite's owner to merge into pages/locator/edit.py as a class BatchEditing
# with `batch_editing = BatchEditing()` in its Interface: the tests use them as L.edit.batch_editing.<name>. Not imported
# by the suite as it is. Sources: the agentic runs of 20.19.0 (90201901) on an S23 (pressed, or read from the page source).
from .locator_type import *


class BatchEditing:
    # Photo Picker
    single_tab = id('batchToggleSingle')  # Single
    batch_tab = id('batchToggleBatch')  # Batch
    picker_hint = xpath('//*[@text="Select 1 to 20 photos to continue."]')
    tile_number = id('itemSelectNumber')  # the order number on a selected tile: 1, 2, 3
    tray_remove = id('cancel_btn')  # the x on each photo of the tray under the bar
    limit_toast = find_string('You can only select 20 photos.')

    # Batch Edit Room, main screen
    tool_bar = id('batchEditToolBar')
    tool_names = xpath('//*[@resource-id="com.cyberlink.photodirector:id/batchEditToolBar"]//android.widget.TextView')
    crop_rotate = xpath('//*[@resource-id="com.cyberlink.photodirector:id/batchEditToolBar"]//*[@text="Crop & Rotate"]')
    adjustments = xpath('//*[@resource-id="com.cyberlink.photodirector:id/batchEditToolBar"]//*[@text="Adjustments"]')
    ai_enhance = xpath('//*[@resource-id="com.cyberlink.photodirector:id/batchEditToolBar"]//*[@text="AI Enhance"]')

    # the thumbnail strip of each screen; its photos are named "Photo 3 of 12" (content-desc)
    main_strip = id('batchThumbnailStrip')
    crop_strip = id('batchCropStrip')
    adjust_strip = id('batchAdjustStrip')
    enhance_strip = id('batchEnhanceStrip')

    # shared by the Crop & Rotate and the Adjustment room
    apply_to_all = id('batchApplyToAllBtn')  # All

    # Crop & Rotate room
    crop_size = id('txtCropCustomResolution')  # 910 x 607
    crop_size_edit = id('btnCropCustomResolution')  # the pencil
    crop_link = id('btnLockAspectRatio')  # links width and height
    crop_width = id('editWidth')
    crop_height = id('editHeight')
    crop_size_ok = id('confirmButton')  # OK
    custom_selected = xpath('//*[@selected="true"]/descendant-or-self::*[@text="Custom"]')

    # AI Enhance page
    enhance = id('enhanceBtn')  # Enhance / Enhanced / Retry Failed (7)
    enhance_texts = xpath('//*[@resource-id="com.cyberlink.photodirector:id/enhancePanel"]//android.widget.TextView')
    enhance_hint = xpath('//*[@text="Maximize detail and clarity with advanced AI."]')
    dialog_cancel = id('left_button')  # Cancel, Keep
    dialog_ok = id('right_button')  # Start, Discard
    enhancing_overlay = id('enhancingOverlay')
    enhancing_title = xpath('//*[@text="Creating Your AI Image"]')
    enhancing_count = find_string('Enhancing ')  # Enhancing 2 / 12

    # Batch Save page
    save_back = id('batchSaveBackBtn')
    save_home = id('batchSaveHomeBtn')
    save_photo = id('batchSaveImage')
    edit_next_batch = id('batchSaveEditNextBatchBtn')  # Edit Next Batch
    not_now = xpath('//*[@text="Not Now"]')  # the "Rate Us" dialog that comes up after some saves

    # built for a photo number, a count or a text
    # the Nth photo of the open album in the Photo Picker
    tile = staticmethod(lambda number: xpath(
        f'(//*[@resource-id="com.cyberlink.photodirector:id/PhotoRecyclerView"]//*[@resource-id="com.cyberlink.photodirector:id/photoItemImage"])[{number}]'))
    # every photo a strip shows now, and the Nth photo of the batch in it
    photos = staticmethod(lambda strip: xpath(f'//*[@resource-id="{strip[1]}"]//*[starts-with(@content-desc,"Photo ")]'))
    photo = staticmethod(lambda strip, number: xpath(f'//*[@resource-id="{strip[1]}"]//*[starts-with(@content-desc,"Photo {number} of ")]'))
    picked_count = staticmethod(lambda count: find_string(f'({count}/20)'))  # (3/20)
    applied_toast = staticmethod(lambda count: find_string(f'Applied to {count} photos'))  # Applied to 11 photos
    # what the Enhance button reads
    enhance_text = staticmethod(lambda text: xpath(
        f'//*[@resource-id="com.cyberlink.photodirector:id/enhanceBtn"]/descendant-or-self::*[@text="{text}"]'))
    # a whole text of a dialog or a page: "Enhance 12 photos?", "Discard changes?", "Saved 12 photos"
    label = staticmethod(lambda text: xpath(f'//*[@text="{text}"]'))
