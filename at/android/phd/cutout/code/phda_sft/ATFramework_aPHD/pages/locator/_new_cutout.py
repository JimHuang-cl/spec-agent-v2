# New locators of this conversion, for the suite's owner to merge into the feature's class in pages/locator/edit.py
# (or main.py): the tests use them as L.<file>.<class>.<name>. Not imported by the suite as it is. Keep only the
# ones a method uses; add none a run or the repo did not show; say after each what it is (the text it shows).
from .locator_type import *


class Cutout:
    reset = id('resetBtn')  # Reset in the bottom bar of the Cutout room, between close and Undo
