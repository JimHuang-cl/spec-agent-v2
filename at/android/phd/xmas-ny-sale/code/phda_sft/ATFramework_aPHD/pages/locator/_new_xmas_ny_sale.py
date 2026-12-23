# New locators of this conversion, for the suite's owner to merge into pages/locator/main.py, each into the class named
# below. Not imported by the suite as it is. The run of 2026-11-20 (20.19.0) showed them: id(...) are the ids it pressed
# or read, xpath on @text the texts it read on the screen.
from .locator_type import *


class Main_UI:  # L.main.main_ui.<name>
    sale_purchase = id('btnLauncherCampaignPurchase')  # the sale's IAP icon (Santa hat), in place of btnLauncherPurchase
    countdown_bubble = id('campaign_bubble_root')  # the countdown bubble under the IAP icon
    countdown_text = id('bubble_timer_text')  # 71:59:21
    hello_vip = find_string('Hello VIP!')  # Hello VIP!, Mine of a paid user


class IAP:  # L.main.iap.<name>
    monthly_price = xpath('//*[contains(@text, "/month") and not(contains(@text, "(")) and string-length(@text) < 20]')  # NT$199/month, NT$169/month
    yearly_price = xpath('//*[contains(@text, "/year") and not(contains(@text, "(")) and string-length(@text) < 20]')  # NT$650/year
    save_tag = xpath('//*[(starts-with(@text, "Save ") or starts-with(@text, "SAVE ")) and contains(@text, "%")]')  # Save 67%
    continue_btn = xpath('//*[starts-with(@text, "Continue (")]')  # Continue (NT$169/month)
    google_monthly = find_string('Monthly Subscription')  # Monthly Subscription, on the Google Play sheet
    google_no_thanks = find_string('No thanks')  # No thanks, what Google Play offers after the sheet is closed
    any_text = xpath('//*[@text != ""]')  # every text on the screen


class Credit_System:  # inside Main_UI: L.main.main_ui.credit_system.<name>
    buy_now_text = xpath('//*[@text="Buy Now"]')  # Buy Now, on the "My Credits" card of Mine
    get_credits = xpath('//*[starts-with(@text, "Get ") and contains(@text, " Credits for ")]')  # Get 500 Credits for NT$2090, the purchase button
    santa_pack = xpath('//*[contains(translate(@text, "SANTBOU", "santbou"), "santa") and contains(translate(@text, "SANTBOU", "santbou"), "bonus")]')  # Santa's bonus pack
    year_end_pack = xpath('//*[contains(translate(@text, "YEARNDSL-", "yearndsl "), "year end sale")]')  # Year End Sale
    last_500_credits = xpath('(//*[@text="500"])[last()]')  # 500, the regular pack: it is listed below the offer card
    google_500_credits = xpath('//*[starts-with(@text, "500 Credits")]')  # 500 Credits (Special Offer), on the Google Play sheet
