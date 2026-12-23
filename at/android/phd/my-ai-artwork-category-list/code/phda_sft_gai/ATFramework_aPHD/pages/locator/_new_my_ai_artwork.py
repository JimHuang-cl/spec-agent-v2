# New locators of this conversion, for the suite's owner to merge into class My_AI_Artwork (inside Main_UI) in
# pages/locator/main.py: the tests use them as L.main.main_ui.my_ai_artwork.<name>. Not imported by the suite as it is.
# id(...): used by the run of 2026-11-11. The tabs follow the suite's own pattern (a LinearLayout whose content-desc is
# the category's name); the texts are the ones that run read on the screen.
from .locator_type import *


class My_AI_Artwork:
    recent_tab = xpath('//*[@resource-id="com.cyberlink.photodirector:id/artwork_history_tab_layout"]//android.widget.LinearLayout[@content-desc="Recent"]')  # Recent, the first tab
    category_tabs = xpath('//*[@resource-id="com.cyberlink.photodirector:id/artwork_history_tab_layout"]//android.widget.LinearLayout[@content-desc!=""]')  # every tab of the tab bar now on screen
    all_categories = id('all_categories_btn')  # the list button at the far right of the tab bar
    all_categories_title = xpath('//*[@text="All categories"]')  # All categories, the sheet's title
    all_categories_close = id('all_categories_close_btn')  # X of the sheet
    all_categories_rows = id('all_categories_item_name')  # the name in each row of the sheet
    nothing_yet = xpath('//*[starts-with(@text, "Nothing yet")]')  # Nothing yet., a category with no works
