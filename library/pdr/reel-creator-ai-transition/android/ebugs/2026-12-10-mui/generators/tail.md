---

## Not raised (cited or ruled)

| Item | What | Why |
|---|---|---|
| TC-099, TC-103 – TC-107, TC-109, TC-111, TC-114, TC-115, TC-121 | Template description over two lines cut with 「…」, no 「… More」 (ESP, ITA, RUS, PTB, NLD, IND, MAY, ESM, PLK, TRK, UKR) | TC-019's defect, open same-OS ticket DRA262612P0082 (dedupe.txt): the missing 「More」 is the bug, the language only makes the text long enough to need it. |
| TC-114, TC-115, TC-117 – TC-121 | Add Media 「Premium」 source badge runs past the right edge (PLK, TRK, HEB, SVE, DAN, NOR, UKR) | The gettyimages \| iStock \| Premium source row scrolls sideways; the row itself was ruled NAB on Android (DRA262612P0085, closed: 「Android: Local + 3rd party」). |
| TC-102 – TC-104, TC-118 – TC-121 | Result page Quick actions: the 4th / 5th tile half past the right edge | Sideways-scrolling row (as in English), not a truncation. |
| TC-096 – TC-121 | Launcher tile / AI Magic card names from the CMS (e.g. SVE 「Cinematic Reel-skapare」, DAN 「Cinematic Reel-skaber」) | CMS text (KP-184); the English card is DRA262612P0081 (dedupe.txt). The app's own name forms are filed per language. |
| TC-114, TC-118 (TD-6, TD-34) | PLK Launcher 「Filmowe rolki」, SVE 「Filmiska reels」: shorter than the name on the feature's pages | Ruled: RD keeps shorter Launcher names to avoid truncation (DRA262611P0402, NAB 2026-12-01, citing DRA262607-0122; dedupe.txt). ITA, UKR are filed only for their 「?」 sheet vs page names. |
| TC-112, TC-116 | ARA / FAR show Arabic-Indic / Persian digits inside the English strings (「Select ٦ photos」, 「۶/۶」) | Part of the untranslated strings (ISS-RCAT-14); localised digits are right once the strings are translated. |
| TC-112, TC-116, TC-117 | Layout keeps the English order in ARA / FAR / HEB | Expected (KP-151): not a fail, doubt or eBug. |
| Credits | Balance moved 22 → 18 → 6 → 2 → 48 → 44 during the walks with no task or credit call from this phone | Another session on the PDRA account; nothing was generated or charged by the walks (every Generate opened the credit page). Not a finding. |

## Translation doubts

9 doubts wait for your call (File or Fine as is). The other 25 were filed above because a walk showed the string and the better wording is plain (`mui.md` §4): TD-1 → ISS-RCAT-14 ([MUI], all 26), TD-3 → ISS-RCAT-19 (KOR), TD-4 → ISS-RCAT-22 (ITA), TD-5 → ISS-RCAT-35 (UKR), TD-7 → ISS-RCAT-20 (DEU), TD-15 → ISS-RCAT-18 (ESP), ISS-RCAT-28 (ESM), TD-17 → ISS-RCAT-17 (CHS), TD-18 → ISS-RCAT-18 (ESP), TD-19 → ISS-RCAT-21 (FRA), TD-20 → ISS-RCAT-21 (FRA), TD-21 → ISS-RCAT-21 (FRA), TD-22 → ISS-RCAT-23 (RUS), TD-23 → ISS-RCAT-24 (NLD), TD-24 → ISS-RCAT-25 (IND), TD-25 → ISS-RCAT-25 (IND), TD-26 → ISS-RCAT-26 (THA), TD-27 → ISS-RCAT-27 (MAY), TD-28 → ISS-RCAT-29 (ARA), TD-29 → ISS-RCAT-29 (ARA), TD-30 → ISS-RCAT-30 (VIT), TD-31 → ISS-RCAT-30 (VIT), TD-32 → ISS-RCAT-31 (PLK), TD-33 → ISS-RCAT-32 (TRK), TD-35 → ISS-RCAT-33 (DAN), TD-36 → ISS-RCAT-34 (NOR). Why each of these is left: TD-2 possible intended name (whether the local names keep 「Cinematic」): your call; TD-8 not shown on any walk (processing notice and first-time hint not reached on Stage); TD-9 not shown (first-time hint not reached); TD-10 not shown (first-time hint not reached); TD-11 not shown (「Create another one」 not on the walked screens); TD-12 not shown (same); TD-13 not shown (same); TD-14 not shown (same); TD-16 not shown (「Attach Screenshots」 below the walked part of Send Feedback).

| ID | Language | Screen | English | App shows | Why it seems off | Better wording |
|---|---|---|---|---|---|---|
| TD-2 | CHT, CHS, JPN, KOR, ITA, NLD, IND, THA, MAY, HIN, VIT, PLK, TRK, FAR, HEB, SVE, DAN, NOR, UKR | Feature name: Launcher / page title (`menu_cine_story`, `main_title_page_4`), What is Reel Creator? title, completion notice | Reel Creator | e.g. CHT 「AI 電影感運鏡」, JPN 「AI シネマ動画」, KOR 「시네마틱 릴 크리에이터」, NLD 「Cinematische reelmaker」, SVE 「Filmisk reel-skapare」, UKR 「Кінематографічні рилси」 | The English name dropped "Cinematic" (17.0.0), but these languages keep the old Cinematic Reel Creator name; ESP, FRA, RUS, PTB, ESM, ARA, DEU already read as "Reel Creator". May be an intended local brand name: the user's call. | Local equivalent of "Reel Creator" without "Cinematic" (e.g. NLD 「Reelmaker」, SVE 「Reel-skapare」, IND 「Pembuat Reel」) — or keep, if PM wants the old name |
| TD-8 | NLD | Processing notice (`ai_storytelling_processing_notify_hint`); Don't show again (`dont_show_message_again`) | We'll let you know when it's ready! / Don't show again | 「We' laten je weten wanneer het' klaar is!」 / 「Niet' meer weergeven」 | Stray apostrophes copied from the English contractions (We'll, it's, Don't): plain spelling errors. | 「We laten je weten wanneer het klaar is!」 / 「Niet meer weergeven」 |
| TD-9 | ARA | Don't show again (`dont_show_message_again`) | Don't show again | 「لا' تظهر مرة أخرى」 | Stray apostrophe from "Don't"; `ai_video_anime_checkbox` has the same text without it. | 「لا تظهر مرة أخرى」 |
| TD-10 | HEB | Don't show again (both keys) | Don't show again | 「אל להציג שוב」 | Ungrammatical: 「אל」 takes a future-tense verb, the infinitive takes 「לא」. | 「אל תציג שוב」 (or 「לא להציג שוב」) |
| TD-11 | ESM | Create another one (`image_to_video_create_another_one` vs `recent_task_edit_another_one`) | Create another one | 「Crea otro」 vs 「Crear otro」 | The same button reads as an imperative on one screen and an infinitive on the other (ESP uses 「Crear otro」 in both). | 「Crear otro」 in both |
| TD-12 | FAR | Create another one (same two keys) | Create another one | 「یکی دیگر بسازید」 vs 「ایجاد مورد دیگر」 | Two wordings for the same button. | 「ایجاد مورد دیگر」 in both |
| TD-13 | UKR | Create another one (same two keys) | Create another one | 「Створити ще одну」 vs 「Створіть ще один」 | Infinitive vs imperative and feminine vs masculine for the same button. | 「Створити ще один」 in both |
| TD-14 | TRK | Create another one (both keys) | Create another one | 「Tekrar oluştur」 | Means "Create again / regenerate", not a new, different one. | 「Bir tane daha oluştur」 |
| TD-16 | NLD, PLK, VIT, ITA, PTB, ESM, IND, MAY | Feedback, attach screenshots (`feedback_attach_screenshots`) | Attach Screenshots (Images) | e.g. NLD 「Schermafbeeldingen Toevoegen (Afbeeldingen)」, PLK 「Załącz Zrzuty Ekranu (Obrazy)」, VIT 「Đính Kèm Ảnh Chụp Màn Hình (Hình Ảnh)」 | English title case copied into languages that write labels in sentence case (DEU, FRA, SVE, DAN, NOR, TRK already do). | Sentence case: NLD 「Schermafbeeldingen toevoegen (afbeeldingen)」, PLK 「Załącz zrzuty ekranu (obrazy)」, VIT 「Đính kèm ảnh chụp màn hình (hình ảnh)」 … |

## Reconciliation against the run

Every row of the MUI phase (27) and every translation doubt (TD-1 – TD-36).

### Row-by-row map

| Row | Lang | Result | Where it went |
|---|---|---|---|
| TC-095 | all | Fail (defect) | ISS-RCAT-14 (18 strings × 26 languages; TD-1 – TD-16 from the APK) |
| TC-096 | CHT | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-097 | CHS | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-17 |
| TC-098 | JPN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-099 | ESP | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-18 |
| TC-100 | KOR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-19 |
| TC-101 | DEU | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-20 |
| TC-102 | FRA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-21 |
| TC-103 | ITA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-22 |
| TC-104 | RUS | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-23 |
| TC-105 | PTB | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt) |
| TC-106 | NLD | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-24 |
| TC-107 | IND | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-25 |
| TC-108 | THA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-26 |
| TC-109 | MAY | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-27 |
| TC-110 | HIN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings) |
| TC-111 | ESM | Fail (defect) | ISS-RCAT-12 (emojis only), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-28 |
| TC-112 | ARA | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-15, ISS-RCAT-29 |
| TC-113 | VIT | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-30 |
| TC-114 | PLK | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-13 (name), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-16, ISS-RCAT-31 |
| TC-115 | TRK | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-15, ISS-RCAT-32 |
| TC-116 | FAR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-117 | HEB | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-118 | SVE | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16 |
| TC-119 | DAN | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16, ISS-RCAT-33 |
| TC-120 | NOR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), ISS-RCAT-16, ISS-RCAT-34 |
| TC-121 | UKR | Fail (defect) | ISS-RCAT-12 (Home titles), ISS-RCAT-14 (English strings), DRA262612P0082 (no More; dedupe.txt), ISS-RCAT-16, ISS-RCAT-35 |

### Owner split

| Owner | Entries |
|---|---|
| RD | ISS-RCAT-12 (Home titles, every language), ISS-RCAT-13 (PLK name) |
| PC-Doc | ISS-RCAT-14 – ISS-RCAT-16, and one per language from ISS-RCAT-17 on |
| PM | — |

### Open questions

The MUI rows assert R-100 / R-101 (REQ-002), which carry no Q-id. Q-1 – Q-23 of `requirements.md` are all settled by R1 (determined or filed, `question-status.json`); this phase touches none of them and opens none. Nothing is left open.

### Filing order

On TR261204-0027 (17.0.0.2612041; the R1 batch was filed there), after your decisions: ISS-RCAT-12, 13 (RD), then 14 – 16 and the per-language entries (PC-Doc). ISS-RCAT-14 is the same strings as the Reel Creator Opus MUI run: file it once.
