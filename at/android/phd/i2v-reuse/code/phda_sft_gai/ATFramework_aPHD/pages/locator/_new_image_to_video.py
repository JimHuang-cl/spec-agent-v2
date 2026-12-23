# New locators of this conversion, for the suite's owner to merge into class Image_to_Video in pages/locator/edit.py:
# the tests use them as L.edit.image_to_video.<name>. Not imported by the suite as it is.
# id(...): pressed by the run of 2026-11-19 (20.19.0). xpath on @text: the exact text that run read on the screen;
# the ones marked "spec" were never seen on that build (the case failed) and carry the text the spec asks for.
from .locator_type import *


class Image_to_Video:
    # ---- "Save & Share" page ----
    settings_title = xpath('//*[@text="Prompts & Settings"]')  # Prompts & Settings
    reuse_settings = id('reuse_btn')  # Reuse, at the right of the model
    reuse_text = xpath('//*[@text="Reuse"]')  # every "Reuse" on the page
    card_kling_2_6 = xpath('//*[@text="Kling 2.6"]')  # Kling 2.6, the model of video A
    card_kling_2_5_turbo = xpath('//*[@text="Kling 2.5 Turbo"]')  # Kling 2.5 Turbo, the model of video B
    chip_10s = xpath('//*[@text="10s"]')  # 10s
    chip_5s = xpath('//*[@text="5s"]')  # 5s
    chip_pro = xpath('//*[@text="Pro"]')  # Pro: spec; the app shows "pro"
    chip_standard = xpath('//*[@text="std" or @text="Std" or @text="Standard"]')  # std
    chip_sound_on = xpath('//*[@text="Sound on"]')  # Sound on
    chip_sound_off = xpath('//*[@text="Sound off"]')  # Sound off
    share_to_title = xpath('//*[starts-with(@text, "Share to")]')  # Share to
    might_also_like = find_string('You might also like')  # You might also like
    player_length_10s = find_string('00:10')  # 00:10 / 00:10 in the player

    # ---- "Custom" tab after "Reuse" ----
    settings_applied_toast = find_string('Settings applied')  # Settings applied: spec
    start_end_switch = id('image_to_video_start_end_frame_switch')  # Specify Video Start / End
    last_frame_box = id('image_to_video_custom_last_frame_box')  # only there when Start / End is On
    first_frame_empty = find_string('Add a first frame image')  # Add a first frame image
    last_frame_empty = find_string('Add a last frame image')  # Add a last frame image
    counter_empty = xpath('//*[@text="0/2,500"]')  # 0/2,500: spec; the app shows "0/2500"
    any_text = class_name('android.widget.TextView')  # every text on the screen

    # ---- credits ----
    credit = id('credit_icon')  # the room's credit button, opens "My Credits"
    credit_detail = xpath('//*[@text="Detail"]')  # Detail
    credit_detail_title = xpath('//*[@text="Credits Details"]')  # Credits Details

    # ---- My AI Artwork ----
    recent_video_filter = xpath('//*[@text="Video" or @content-desc="Video"]')  # Video, the filter of "Recent"
    newest_pack_processing = xpath('(//*[@resource-id="com.cyberlink.photodirector:id/pack_content"])[1]//*[@resource-id="com.cyberlink.photodirector:id/processing_text_view"]')  # Processing…
