# New locators of this conversion, for the suite's owner to merge into the feature's class in pages/locator/edit.py
# (or main.py): the tests use them as L.<file>.<class>.<name>. Not imported by the suite as it is. Keep only the
# ones a method uses; add none a run or the repo did not show; say after each what it is (the text it shows).
from .locator_type import *


class AI_Replace:
    replace_area_title = id('reference_image_mode_replace_area_title')  # Replace Area
    credit_cost = id('credit_cost')  # 6, the price on [Replace] (named in the run's TC-003 result)
    picker_stock_tab = xpath('//android.widget.TextView[@resource-id="com.cyberlink.photodirector:id/textTitle" and @text="Stock"]')  # Stock, the photo picker's second tab
    credit_remain = id('txtCreditRemain')  # the balance in the top bar; id from the sibling features' classes, confirm it on this page
