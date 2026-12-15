# Spec Agent v2

Turn a CyberLink product feature spec (PM, Design and MX files: Figma links, Figma-export PDFs, sheets) into a plain,
reviewed **test-case table**, then run it on a real phone, file the failures as eBugs and convert it to automated
tests.

- **One table per feature and platform** (iOS, Android, PC, Mac). Each row is one check: an **Action** and an
  **Expected Result**, like an SFT/BFT checklist.
- **A person approves every table** on a review page. The saved table is that feature's **correct answer**.
- **Runs happen on the real QA phones** (iPhone and Android, through Appium). Every case is recorded with
  screenshots, app logs and credit reads.
- **Nothing reaches ECL without sign-off.** Failures become eBug drafts on a review page; filing waits for you.
- **Any product with specs fits.** PowerDirector (`pdr`) and PhotoDirector (`phd`) are in the repo today.

You drive it in plain language through an AI coding agent (**Claude Code** or **Codex**). The agent follows the skills
in this repo; the TypeScript scripts in `scripts/` do the mechanical parts (reading specs, checking tables, serving
pages, driving phones, logging results).

Two goals shape everything: a **complete analysis** of the spec that finds every rule on its own, and an **on-device
run that doesn't drain tokens**. When a run, a reviewer or RD shows a missed rule, the analysis step that skipped it
is fixed for every future spec; tables are never padded by copying another tool's cases.

The repo is self-contained: a table, a run or a filing needs no other QA repository.

> **New here?** Clone, install (below), open the folder in your agent and type **`/capabilities`**. It lists what
> the repo can do, what each capability needs from you and whether this computer is ready.

---

## Contents

- [Quick start](#quick-start)
- [How it fits together](#how-it-fits-together)
- [Key concepts](#key-concepts)
- [Rules every table and run follows](#rules-every-table-and-run-follows)
- [Setup](#setup)
- [Using the spec agent v2](#using-the-spec-agent-v2)
  - [What to ask for](#what-to-ask-for)
  - [Building or updating a table](#building-or-updating-a-table)
  - [Running a table on a phone](#running-a-table-on-a-phone)
  - [Filing eBugs](#filing-ebugs)
  - [Verifying bugs and QA Reports](#verifying-bugs-and-qa-reports)
  - [Converting a table to AT](#converting-a-table-to-at)
  - [MUI (translation) test](#mui-translation-test)
  - [Design check and full Figma data](#design-check-and-full-figma-data)
  - [Live pages and the Dashboard](#live-pages-and-the-dashboard)
- [Repository layout](#repository-layout)
- [Features in this repository](#features-in-this-repository)
- [Skills](#skills)
- [Scripts](#scripts)
- [What is not committed](#what-is-not-committed)
- [Contributing](#contributing)
- [Further reading](#further-reading)

---

## Quick start

```bash
git clone git@github.com:ethan-hsu-cl/spec-agent-v2.git
```

```bash
cd spec-agent-v2 && npm install
```

```bash
node scripts/status.ts
```

`status.ts` lists every approved table and open draft. Then open the folder in Claude Code or Codex and say what you
want, or type `/capabilities`. Phones, Figma, Jira and ECL each need a one-time setup, described in [Setup](#setup).

## How it fits together

```mermaid
flowchart LR
    A[Spec<br/>PM / Design / MX] --> B[Fingerprint<br/>new · same · changed]
    B --> C[Read the spec<br/>Figma + PDF boards]
    C --> D[Coverage passes<br/>+ standing inputs]
    D --> E[Value check]
    E --> F[Draft table<br/>+ requirements + update plan]
    F --> G[Review page<br/>edit · keep · delete]
    G -->|Save| H[Approved table<br/>cases.csv vN]
    H --> I[On-device run<br/>phases · segments · logs]
    I --> J[eBug drafts<br/>+ review page]
    I --> P[Coverage page<br/>controls · arrows · tap proof]
    J -. after sign-off .-> K[Filed in ECL<br/>read back]
    H --> L[AT checklist<br/>+ pytest code]
    I -. gaps and findings .-> D
```

| Stage | What happens | Main output |
| --- | --- | --- |
| **Fingerprint** | The spec files are hashed and compared with the approved table: `NEW`, `SAME` (offer to reuse it) or `CHANGED` (update plan). | JSON on screen |
| **Read the spec** | Each spec set is copied into the feature's library. Figma boards are read directly (screens, dialogs, every tappable control, every flow arrow); PDF boards are rendered and OCR'd (English, Traditional Chinese, Japanese). | `specs/<date>/extracted/`, `inventory.json` |
| **Coverage passes** | A series of passes finds what a board-by-board reading skips: flow arrows, generation-job states, field rules, numbers, persistence, MX flows, PM-only features, exits, hidden clauses, variants, combinations, every control and every entry point. | `requirements.md`, `control-trace.json` |
| **Standing inputs** | Re-applied on every draft: the request ledger, open and resolved eBugs, RD build notes, domain knowledge and earlier run findings. | `requests.md`, regression rows |
| **Value check** | Merges duplicates, drops checks with nothing visible to verify, parks rows that need an unavailable fixture. | `update-plan.md` › "Not added" |
| **Review** | A local page shows every row with its change against the approved table. You edit, keep or delete rows and save. | `cases.csv`, `history/vN.csv` |
| **Run** | The table runs in phases and segments on the QA phone; every case is recorded with evidence, app logs and credit reads. | `runs/<date>-<phase>/` |
| **eBugs** | Failed cases become eBug drafts, deduplicated against ECL, shown on a review page, filed only after your sign-off. | `ebugs/<date>/` |
| **Coverage** | Figma boards with every control and arrow marked pressed, blocked, planned or excluded, with tap screenshots as proof. | Coverage page |
| **AT** | A finished Android table becomes a checklist in the team's sheet format and pytest code. | `at/android/<feature>/` |

## Key concepts

| Term | Meaning |
| --- | --- |
| **Feature ID** | `<product>/<feature>`, both kebab-case (`pdr/ai-mini-drama` = PowerDirector's AI Mini Drama). Every script takes the full ID. |
| **Platform** | `ios`, `android`, `pc` or `mac`. Each feature × platform has its own table, reviewed separately, and is its own feature (2026-12-08): a spec, Jira ticket, comment, ruling or answer for one platform changes only that platform's table. A new feature with no platform named gets both tables of its pair (iOS + Android, or PC + Mac); the second may start from the first's rows, and after that they go their own ways. |
| **Spec set** | The files received together, kept in `specs/<date>/` with names, sizes and SHA-256 in `spec-set.json`. |
| **Board** | One titled frame group in the spec (Main flow, Error Handling, a dated update board), listed in `boards.json`. |
| **Requirement** | One testable statement from the spec, `R-001`, with its source tag (`[PM:<board>]`, `[DS:<board>]`, `[MX:<board>]`, an arrow, a ledger entry, a build note). |
| **Case (row)** | `TC-001`: Section, Precondition, Action, Expected Result, Priority, Spec Ref, Notes. IDs are never reused or renumbered. |
| **Approved table** | `cases.csv`, the feature's correct answer. Changed only through the review page's Save or an explicit request; each Save is a new version. |
| **Draft** | A proposed change: `draft.csv` with a `Change` column (`new`, `modified`, `removed`, `unchanged`), `requirements.md`, `update-plan.md`. |
| **Request ledger** | `requests.md` in the feature folder: every request from you, a colleague, a reviewer or RD, numbered `REQ-001`… and re-applied on every draft. |
| **Open question** | Something the spec leaves undecided (`Q-12`). Each has a row that observes it, and is settled, filed to PM or marked not reached at every phase wrap-up. |
| **Control group** | A tappable Design element counted once (the same button on many screens, or a whole choice list). `control-trace.json` names the rows that press it, or why it is excluded. |
| **Phase / segment** | A run is split into phases (P1 core, P23 regression and flows, …) and each phase into segments of 10–40 cases, one clean agent context per segment. |
| **Result / disposition** | Pass, Fail, Blocked, Inconclusive or Not run. Every Fail and Blocked carries a disposition: `defect`, `spec-addition`, `question`, `observability` or `test-data`. |
| **Profile** | A product's own rules (`library/<product>/profile/`). Skills are product-neutral; where a profile differs, the profile wins. |

## Rules every table and run follows

The full list is in [`AGENTS.md`](AGENTS.md) › Team preferences (the rules for every session) and in
[`preferences/`](preferences/) (one file per kind of work, read when that work starts); the pages server shows them
all, with the domain knowledge, under Settings › Rules and knowledge. The ones you meet most often:

**Tables**

- **Design first.** When Design and PM disagree, the Design wins unless the PM item is newer or came from a bug.
  When dates can't decide, the row is checked on the device and decided with you.
- **PM-only features are rows now**, marked 「PM-only: no Design frame yet」, and updated when the Design draws them.
- **Credit numbers in the spec are binding.** A different price is a Fail.
- **Every control is pressed, every arrow walked, every entry point visited**, and settings chosen together get a row
  per combination.
- **Every request goes in the ledger** the same session it is made; `check.ts` fails a draft that leaves one uncited.
- **Rows are in English**, UI strings quoted exactly; each table also has a Traditional Chinese reading copy.
- **One step per line**, one item per line in Precondition and Expected Result.

**Runs**

- **Real phones only** (Appium + XCUITest on iPhone, UiAutomator2 on Android). No simulator.
- **Credits are spent as a row needs them.** Purchases only where the product's profile allows a test purchase;
  the agent never types a password.
- **Phone settings a row needs** (Wi-Fi, notifications, permissions, gallery contents) are changed by the run and
  restored after.
- **Nothing is filed in ECL without your sign-off**, and existing tickets are never commented on, reopened or
  rejected.
- **Product rules that forbid an action** are in the product's profile (for PowerDirector: never uninstall the app
  on the QA iPhone).

## Setup

### 1. Clone

```bash
git clone git@github.com:ethan-hsu-cl/spec-agent-v2.git
```

On **Windows**, turn line-ending conversion off, or every `cases.csv` you save shows up as a whole-file change:

```bash
git clone -c core.autocrlf=false git@github.com:ethan-hsu-cl/spec-agent-v2.git
```

### 2. Install

You need **Node 22.18 or newer** (it runs the TypeScript directly), **Git** and **Python 3**.

```bash
npm install
```

Python scripts (eBug evidence sheets, Figma and design-check scripts, `npm test`) need Pillow. Install it in a local
venv (git-ignored); the Node scripts use `.venv` when it exists, else `python` on Windows or `python3` elsewhere (`SPEC_AGENT_V2_PYTHON`
overrides):

```bash
python3 -m venv .venv
```

```bash
.venv/bin/pip install -r requirements.txt
```

On Windows: `py -3 -m venv .venv`, then `.venv\Scripts\pip install -r requirements.txt`.

If the npm cache errors, add `--cache /tmp/npm-cache` (Windows: `--cache %TEMP%\npm-cache`). PDF rendering uses
MuPDF's WebAssembly build (`mupdf` on npm, AGPL), because macOS's own renderer draws these large pages blank.

**macOS or Windows?** The full workflow needs macOS. Windows does everything except OCR of new spec PDFs and iPhone
runs:

| Work | macOS | Windows |
| --- | --- | --- |
| Tables: status, fingerprint, drafts, check, review, export | ✓ | ✓ |
| Rendering spec frames (`render-region.ts`, `render-tiles.ts`) | ✓ | ✓ |
| OCR of a new spec PDF (`spec-boards.ts`, Apple Vision) | ✓ | ✗ (run on a Mac, pull the committed text) |
| Run log, pages, coverage, design check | ✓ | ✓ |
| iPhone runs (`device.ts`, `app-setup.ts`) | ✓ | ✗ |
| Android runs (`device-android.ts`) | ✓ | ✓ |
| eBug drafts, format check, filing, QA Reports | ✓ | ✓ |

<details>
<summary><b>Windows notes</b></summary>

- Install Node from <https://nodejs.org> (LTS, 22.18 or newer), Git for Windows (Claude Code uses its Git Bash) and
  Python 3 from <https://python.org> or `winget install Python.Python.3.12`.
- Run commands from the repo root in PowerShell or Git Bash; `node scripts\status.ts` and `node scripts/status.ts`
  both work.
- Python is usually `python` or `py -3`; use that wherever the skills write `python3`.
- The scripts and readiness check use the same Python interpreter. `SPEC_AGENT_V2_PYTHON` can point to an executable
  (including a path with spaces); do not include command arguments such as `-3` in its value.
- Source files and templates use LF via `.gitattributes`; parsers also accept existing CRLF checkouts. Approved CSV
  tables retain their existing format. No whole-checkout line-ending conversion is needed.
- Basic tables, exports, pages and `npm test` need no ADB or Appium. Those tools are only for mobile runs. PC tables
  are supported, but a Windows app driver/run workflow is not implemented yet.
- Log ZIP listing and extraction use Python's standard library, without `zip`, `unzip` or macOS `ditto`. APFS
  deduplication remains macOS-only; on Windows it leaves files unchanged and reports that limitation.
- `~` in these docs is your user folder (`%USERPROFILE%`).
- Set a variable for the session with `$env:NAME = "value"` (PowerShell) or `export NAME=value` (Git Bash).

</details>

### 3. Check it works

```bash
node scripts/status.ts
```

```bash
node scripts/capabilities.ts
```

The second shows, per capability, **Ready** or what is missing and how to fix it.

### 4. iPhone (for iOS runs)

macOS only. The scripts drive the QA iPhone through Appium's XCUITest driver, which builds WebDriverAgent (WDA) on
the phone with Xcode. The scripts reuse a live session and never stop Appium or WDA.

1. Install **Xcode**, open it once, and sign in under Xcode › Settings › Accounts with an Apple ID in the team that
   signs WDA (the QA team, `LR55RBG94F`, by default).
2. Install Appium and its iOS driver:

   ```bash
   npm install -g appium
   ```

   ```bash
   appium driver install xcuitest
   ```

3. On the iPhone: install the QA build from TestFlight, connect by USB and tap **Trust**, turn on Settings › Privacy &
   Security › **Developer Mode** (it restarts), then Settings › Developer › **Enable UI Automation**, and set
   Auto-Lock to **Never**.
4. Start Appium in its own terminal and leave it running (port 4723):

   ```bash
   appium --relaxed-security
   ```

5. Set the variables below and run `node scripts/device.ts <run dir> start`. The first start builds WDA (a few
   minutes). On an untrusted-certificate BLOCKER, trust the Developer App certificate on the phone (Settings ›
   General › VPN & Device Management) and start again.

After that, every segment begins with `device.ts <run dir> restart`. **Never uninstall WDA** from the phone: it then
forgets the certificate trust.

| Variable | What it is | Default |
| --- | --- | --- |
| `SPEC_AGENT_V2_UDID` | The phone's UDID (`xcrun xctrace list devices`), or pass it to `device.ts start <udid>` | none, required |
| `SPEC_AGENT_V2_WDA_TEAM` | Apple team ID that signs WebDriverAgent | `LR55RBG94F` |
| `SPEC_AGENT_V2_WDA_BUNDLE` | Bundle ID of your WebDriverAgentRunner | `com.cyberlinkqa1-4.WebDriverAgentRunner` |
| `SPEC_AGENT_V2_APP_BUNDLE` | Bundle ID of the app under test | from the product's `product.json` |
| `SPEC_AGENT_V2_APP_NAME` | The app name TestFlight lists (`app-setup.ts reinstall`) | from `product.json` |

```bash
export SPEC_AGENT_V2_UDID=<your phone UDID> SPEC_AGENT_V2_WDA_TEAM=<team ID> SPEC_AGENT_V2_WDA_BUNDLE=<bundle ID>
```

Set the WDA values only if you signed WebDriverAgent under another account. The run folder remembers the UDID in
`.udid`; the older `PDR_*` spellings still work.

### 4b. Android phone (for Android runs)

`scripts/device-android.ts` (Appium + UiAutomator2) takes the same commands as `device.ts`. One-time setup on a Mac:

```bash
brew install --cask android-platform-tools android-commandlinetools
```

```bash
brew install openjdk@17
```

```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home ANDROID_HOME=$HOME/Library/Android/sdk
```

```bash
yes | sdkmanager --sdk_root=$ANDROID_HOME --licenses && sdkmanager --sdk_root=$ANDROID_HOME "platform-tools" "build-tools;35.0.0"
```

```bash
appium driver install uiautomator2
```

On Windows, get `adb` from Android Studio's SDK Manager or `winget install Google.PlatformTools`, plus Java 17
(`JAVA_HOME`), `ANDROID_HOME` and the same Appium driver.

On the phone (your part; these are system settings): Developer options › **USB debugging** on, accept 「Allow USB
debugging?」 with *Always allow from this computer*, a screen lock of None or Swipe (a PIN stops the script), and
**Stay awake** on. `adb devices -l` must show the phone as `device`.

**Don't start Appium by hand for Android.** `device-android.ts start|restart` starts the shared server on port 4724
only when none answers (log `~/Library/Logs/appium-android-4724.log`), so iOS servers are never restarted.

| Variable | What it is | Default |
| --- | --- | --- |
| `SPEC_AGENT_V2_SERIAL` | adb serial, or pass it to `device-android.ts start <serial>` | the only adb device |
| `SPEC_AGENT_V2_ANDROID_PACKAGE` | Package of the app under test | from `product.json` |
| `APPIUM_ANDROID_URL` | Android Appium server | `http://127.0.0.1:4724` |
| `ANDROID_HOME`, `JAVA_HOME` | SDK and JDK | `~/Library/Android/sdk`, Homebrew `openjdk@17` |

**For either phone**, what a feature's run needs (build, account, photos, settings) is in
`library/<product>/<feature>/<platform>/fixtures.md`.

### 5. Figma (for spec analyses)

Figma is not a gate: without it an analysis runs **PDF-only** and a computer with Figma catches up later. With it,
each analysis reads the Figma files' dated frames (PDF exports lag behind) and the Design file's screens, controls
and flow arrows.

The files need two accounts, so the spec agent v2 uses **two Figma MCP servers**, each signed in once:

| Server | Figma file | Sign in as | Why |
| --- | --- | --- | --- |
| `figma-design` | Design spec | `qa-dm@cyberlink.com` | Dev seat: enough calls for the inventory |
| `figma-pm` | PM and MX specs | `qa1@cyberlink.com` | `qa-dm` has only a View seat in the PM workspace |

**Claude Code.** Both servers are defined in the repo's `.mcp.json`; you only approve them and sign in, once per
computer, in the terminal version of Claude Code. In the desktop app, ask the agent to "sign in the Figma servers":
it opens a Terminal tab running `claude` here and you do steps 2–5 there.

1. Keep the claude.ai **Figma connector** out of this folder. Terminal and IDE sessions: `.claude/settings.json`
   already blocks it. Desktop app: disconnect Figma at claude.ai › Settings › Connectors.
2. Start `claude` in a terminal in this folder. With only the desktop app installed, the CLI is inside it:

   ```bash
   "$(ls -d "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude | tail -1)"
   ```

3. Approve `figma-design` and `figma-pm` when asked.
4. `/mcp` › `figma-design` › **Authenticate**, and sign in as `qa-dm@cyberlink.com`.
5. `/mcp` › `figma-pm` › **Authenticate**. Switch accounts on Figma's sign-in page first (or use a private window)
   and sign in as `qa1@cyberlink.com`. Exit with `/exit`.
6. Check both (same CLI path as step 2):

   ```bash
   claude -p "Call whoami on the figma-design and figma-pm MCP servers. Reply 'figma-design: <email>' and 'figma-pm: <email>'." --allowedTools "mcp__figma-design__whoami,mcp__figma-pm__whoami" < /dev/null
   ```

   It must print `figma-design: qa-dm@cyberlink.com` and `figma-pm: qa1@cyberlink.com`.

A desktop session already open when the servers were approved doesn't see them; start a new one. An expired sign-in
is renewed the same way (steps 2, 4–6).

**Codex.** Add the same two servers and sign each in (qa-dm for `figma-design`, qa1 for `figma-pm`), and turn off the
ChatGPT Figma app for this project:

```bash
codex mcp add figma-design --url https://mcp.figma.com/mcp && codex mcp add figma-pm --url https://mcp.figma.com/mcp
```

```bash
codex mcp login figma-design
```

```bash
codex mcp login figma-pm
```

**REST token (for the Design source read).** The figma skill reads Design boards through the Figma REST API plus one
`use_figma` call, using qa-dm's personal access token. On figma.com as `qa-dm@cyberlink.com` › Settings › Security ›
Personal access tokens, create one with **File content: Read-only**, then store it in the keychain (it asks for the
token without showing it):

```bash
security add-generic-password -U -a "$USER" -s com.cyberlink.figma-retrieval -w
```

`FIGMA_TOKEN` or `~/.spec-agent-v2/figma-token` (`chmod 600`) work too. Never put it in the repo.

The agent checks the account (`whoami`) before every read. Figma calls are rationed per seat, so reads go a whole
board group per call and changes are found by fingerprint.

### 5b. Atlassian Jira (for Kanban tickets)

Optional. With it the agent reads a Kanban ticket (`https://cyberlinkcorp.atlassian.net/browse/PDRA-…`) itself: its
summary, scope, status, the Figma links in its description and its attached spec. Without it, paste the ticket's text
and links into chat.

The server is `atlassian` (Atlassian's **v2** endpoint, `https://mcp.atlassian.com/v2/mcp`), defined in the repo's
`.mcp.json`; sign in with your own Atlassian account, once per computer. It is used read-only: the agent never
creates, edits, comments on or moves a ticket unless you ask in chat.

**Claude Code.** Same as the Figma servers: in the desktop app, ask the agent to "sign in the Atlassian server" and
it opens a Terminal tab running `claude` here.

1. Remove the old claude.ai **Atlassian connector** (it uses the deprecated `/v1/mcp` endpoint, removed 2027-03-01):
   claude.ai › Settings › Connectors › Atlassian › Disconnect. If your organization manages it, ask the admin.
2. Start `claude` in a terminal in this folder (CLI path: Setup 5, step 2) and approve `atlassian` when asked.
3. `/mcp` › `atlassian` › **Authenticate**, sign in, and allow access to the `cyberlinkcorp` site. Exit with `/exit`.
4. Check it (same CLI path):

   ```bash
   claude -p "Call getAccessibleAtlassianResources on the atlassian MCP server and reply with the site URLs only." --allowedTools "mcp__atlassian__getAccessibleAtlassianResources" < /dev/null
   ```

   It must list `https://cyberlinkcorp.atlassian.net`.

A desktop session already open when the server was approved doesn't see it; start a new one. An error saying the
site 「isn't explicitly granted」 means step 3's site consent was skipped: sign in again and allow `cyberlinkcorp`.

**Codex.**

```bash
codex mcp add atlassian --url https://mcp.atlassian.com/v2/mcp
```

```bash
codex mcp login atlassian
```

### 6. ECL (for eBugs and QA Reports)

Store your personal ECL API token in `~/.ecl_token` (from <https://ecl.cyberlink.com/sso/mgm/tokenPage>; on Windows
`%USERPROFILE%\.ecl_token`). It is used for dedupe searches, filing, QA Reports and reading tickets back. Keep it out
of the repo.

### 7. Open the folder in your agent

**Claude Code** loads skills from `.claude/skills/`, **Codex** from `.codex/skills/`. No global copies are needed.

## Using the spec agent v2

### What to ask for

| You want to… | Say something like… |
| --- | --- |
| See what the repo can do, where things are kept, how to start the pages | `/capabilities` (covers every part of the repo) |
| Make a new table | "Make the test cases for AI Mini Drama from these spec files" (attach files, a Figma link or a Jira ticket link) |
| Make a table from a Jira ticket | "Run spec agent v2 on <ticket link>" (the ticket's PM and Design links, text, attachments and comments are the spec, for its project's platform only) |
| Read a Kanban ticket | "Look at PDRA-700" or paste its link (summary, scope, status, Figma links; read-only) |
| Update for a new spec | "Here's the newest PM spec" (attach it) |
| Reuse an approved table | Give the same spec files; the agent names the approved version and asks |
| Add a check or a rule | "Add a check for …", "From now on …" (it goes in the request ledger) |
| Answer open questions | "Q-12: use the newer one" (answers become ledger entries and row changes) |
| Run a table | "Run the AI Mini Drama Android table on the phone, phase by phase" |
| Continue a run | "Continue the run" (resumes from the last checkpoint) |
| Recheck the open questions | "Do a run to check the open questions for …" (only the rows of the questions a run left not reached) |
| Draft and file eBugs | "Draft the eBugs for P23", then sign off on the review page and "file them" |
| Verify bugs and write a QR | `/qa-report <TR>` |
| Convert a table to AT | "Convert Video Enhance Android to AT, P1" |
| Run the MUI test | "Run the MUI phase for …" (only on request, never part of a full run) |
| Check the app against the Design | "Does the app match the Design for …?" |
| Teach it a fact | "Remember that …" or hand over notes (domain knowledge) |
| See what it knows and is told | "Show me the knowledge page" (Settings › Rules and knowledge), or "What do you know about … on PowerDirector?" |
| Add a standing rule | "From now on …" (every product) or "For PhotoDirector only …" (its profile) |
| Start or share the pages | "Open the Dashboard", "Start the pages so my colleague can open them" |
| See tables and results | "Open the Dashboard" |
| Compare with the spec agent v1 | "Compare the spec agent v2 with the spec agent v1" (report only, adds no rows) |

### Building or updating a table

Before any work on a feature, the agent reads its product's profile (`node scripts/profile.ts <product>`).

1. **Fingerprint** the files against the approved table.
2. **Read the spec.**
   - **Jira ticket** (a ticket link is enough): read on the `atlassian` server; `jira-ticket.ts` takes the PM and
     Design links from its fields (「Figma PM Spec」, 「Figma Design Final」) or its `SPEC:` / `Guideline:` lines, and its
     text, attachments and comments become spec files beside the Figma reads. Comments hold PM and RD rulings and are
     read again on every update (2026-12-07). A ticket is for its project's platform (the product's profile maps each
     key, e.g. `PDRIOS-…` = iOS) and changes only that table (2026-12-08).
   - **Figma** (a link is the spec; no PDF export needed): the Design file's screens, dialogs, controls and arrows are
     read one board group per call (`scripts/figma/inventory.js` → `inventory.ts`), cut into review sheets
     (`inventory-sheets.ts`), and fixed in `inventory-overrides.json`. `figma-check.ts` finds changed boards by
     fingerprint; `figma-text.ts` compares a redrawn board's words with the notes.
   - **PDF**: boards are listed in `boards.json` and `spec-boards.ts` renders and OCRs each one (a 230 MB PM file takes
     45–75 minutes, so it runs in the background).
3. **Write the requirements**: `board-notes.md`, then the coverage passes and standing inputs. An update also compares
   the new set with the previous one board by board. `controls.ts` lists every control group to trace to rows, and
   `annotations.ts` lists every annotation block to trace to requirements.
4. **Value check**, then the draft (`draft.csv`), built by a `build-draft.ts` kept in the draft folder.
5. **`check.ts` must pass**: every row traces to a requirement, every arrow is walked, every control pressed (inputs
   also dismissed), every ledger entry cited, every grid filled, every open question observed by a row.
6. **Review** on the Cases tab of the pages server (or `review.ts`). Edit, Keep or Delete rows, add cases in free
   text, then **Save as approved table**. The previous version moves to `history/`.
7. **Chinese copy**: `zh-copy.ts … export`, translate the batches, `merge`. Only rows the Save changed are translated
   again.

### Running a table on a phone

- The draft's `phases.json` splits the table into phases and segments and tags what cases need (`video`, `purchase`,
  `new-account`, …). Needs the run can't meet are recorded Blocked up front.
- **Each segment runs in a clean agent context.** The chat you talk to only orchestrates and doesn't ask between
  segments. A background `run-watchdog.ts` wakes it when a segment finishes or stalls, so it never polls.
- A run starts the pages server; the **Progress** tab shows every case, checkpoint, time and token use as it goes.
- Rows that leave a state the UI can't undo (「Don't show again」) run after every row that needs the old state.
- After every segment, app logs are pulled and cut per case (`log-slice.ts`), and every failure's credit charge and
  refund is checked.
- Every press is logged with the element it hit and a small screenshot (`taps.jsonl`; Android also
  `actions.jsonl`, the source of AT locators). `device.ts <run dir> case TC-…` names the case running and arms the
  design captures.
- Everything stays in the run's folder: `results.csv`, `run-state.md`, `observations.md`, `report.md`, screenshots,
  logs and ledger reads. Only the newest run keeps its media on disk; older runs' media goes to the Trash.
- **Rechecking open questions.** A question a run left *not reached* (`question-status.json`) can be rechecked on
  its own: a small run folder with only the rows that observe it, the blocking step tried first (its gate), then each
  question marked determined, to be filed or still not reached with what was narrowed. A question about a Figma page
  that was never read is settled by reading that page, not on the phone.

### Filing eBugs

Failed cases that share a defect become one draft entry: numbered one-action Repro steps, a Spec Link, an image, and
the log excerpt when a log shows the cause. The batch is deduplicated against ECL per OS, checked by
`check_ebug_format.py`, and its review page is built by `ebug-review.ts`. Filing waits for your decisions there
(severity, owner, TR, account) and uses the TR's own eBug template. Every filed ticket is read back into
`filed_bugcodes.json`. Owner rules (RD, PM, PC-Doc) are in `AGENTS.md`.

### Verifying bugs and QA Reports

`/qa-report <TR>` (the `qa-report` skill) verifies the tester's bugs on the TR's build in **one ordered journey**,
reading RD's notes first and judging each bug against today's spec. The QR lists only OK and Fail rows, names the
phone's signed-in account, and uploads each bug's screenshots and logs to that eBug. You approve `qr-review.html`
before the IF3 form is filled and saved once.

### Converting a table to AT

The `at-conversion` skill (`scripts/at.ts`, `--platform android|ios`) turns a finished table into automated tests in
the shape of that product's AT repo on that platform: Android (Page Object + chained test classes) and iOS (the
recorder suite: one flat test per checklist section) each have their own references, and each feature is written
against its own slice of the product's AT reference (`scripts/at-reference.ts`, read from the team's AT repo into
`library/<product>/profile/at/<platform>/`). You pick P1, P2, P3 or a mix; failed cases are always included. The
output is a checklist in the team's sheet format (one sheet per feature, Step / Expected Result / Note) wired along
the last run's segments, and pytest code in the AT repo's shape whose locators come from what the run recorded and
from the existing AT tests of the feature. Files go in `at/<platform>/<feature>/` at the repo root; nothing is
copied into the AT repo until you say so. 「Mark as AT」 on the Dashboard (or `regression.ts`) then moves the table
into the Regression (AT) list.

### MUI (translation) test

A table can end with an `MUI` section (translation and truncation, screen × language). MUI is **its own phase, run
only on request**. Android translations are read straight from the build's APK (`mui-strings.ts`, no phone); the
phone walks each language for truncation. Translation bugs go to PC-Doc; truncation and layout to RD.

### Design check and full Figma data

The `figma` skill ([`SKILL.md`](.claude/skills/figma/SKILL.md)) answers "does the app match the Design?" screen by
screen, and reads the Design file's full data when someone needs it. It works beside the spec agent v2 or on its own.

- **Source read** ([`source.md`](.claude/skills/figma/references/source.md)): every node's geometry, styling, text,
  components, variables and arrows, by one Figma REST call plus one `use_figma` call (`figma-rest.ts`), or the
  `use_figma`-only route (`figma-source.ts`) when asked. A later read touches only changed boards.
- **Design check** ([`conformance.md`](.claude/skills/figma/references/conformance.md), `scripts/design.ts`). One
  command always names the next step:

  ```bash
  node scripts/design.ts pdr/ai-mini-drama ios status
  ```

  1. **Plan**: each Design screen with the spec agent v2 row that reaches it (else a path along the Design's arrows). A
     screen only the Design reaches is a gap for the analysis.
  2. **Capture**: during a spec agent v2 run, captures happen automatically; a design pass alone walks only what the runs
     left (`screens --left <run>`).
  3. **Check**: `check <run>` measures each capture against Figma: text and its words, place, truncation, wrapping,
     padding, borders, gaps, font size, colours, icons.
  4. **Review**: two independent passes, then `settle`.
  5. **Decide and file** on the **Design** tab (Bug / OK / N/A with a reason); one problem on several screens is one
     eBug; `ebugs <run>` lists them.
  6. **Recheck** on the next build: `check <new run> --recheck <old run>`.

Both skills keep a feature's Figma files in the same `specs/<set>/extracted/` folder and commit what another computer
needs (responses, board images, plans, 750 px captures, verdicts), so a pull needs no Figma call and no phone files.
For a feature the spec agent v2 hasn't read: `node scripts/figma-source.ts <product>/<feature> init "<Design link with
?node-id=>"`. `npm test` covers the figma scripts with no phone and no Figma call.

### Live pages and the Dashboard

One server serves every table:

```bash
node scripts/pages.ts --lan
```

Open `http://127.0.0.1:4386/`. Pages start on first visit and stop after 10 idle minutes (`--idle <minutes>`); a
second start just prints the running server's address.

**The Dashboard** (the first page):

- Choose the **product**, then the **platform** (PC, Mac, Android, iOS; one with no table yet is dimmed).
- Five tabs: **To do** (an agent's summary, per product and platform, of the tasks to plan or do now for
  the versions under way and for AT, with readers' comments; it opens on the next GM), **Agentic runs** (tested by the
  agent, waiting for AT conversion), **Regression (AT)** (converted, with their Jenkins results), **Crashes &
  known bugs** (crash rates an agent read from iDelphiva, and the eBug report as the team's weekly report counts it,
  snapshotted every Monday at 08:00) and **Released versions** (per version: escaped bugs, customer tickets,
  hotfixes, DRE, crashes after launch and KPI lights). Each product and
  platform is its own: no versions, results or answers are taken from another platform.
- Features are grouped by the **app version** the Kanban roadmap puts them in, newest first, then 「Not tested yet」.
  Only the next GM is open; the Version menu adds the next GMs. The roadmap is re-read every few hours, or now with
  `node scripts/roadmap.ts all fetch` (`--dry-run` to preview).
- One line per feature: cases, last run date, pass / fail / blocked, open eBugs, open questions, MUI, design check and
  AT. Every figure opens what is behind it. MUI rows and [UI] eBugs are counted only in their own columns.
- 「Refresh eBugs」 reads current eBug status from eCL; 「Mark as AT」 (this computer only) moves a table into
  Regression.

**A table's tabs**, under `/<product>/<feature>/<platform>/<tab>/`:

| Tab | What it shows |
| --- | --- |
| **Cases** | The review page: every row, its change, the open and settled questions, **+ Add case** (describe it in your words). Save works only on the computer running the server. |
| **Progress** | The run plan: phases, segments, every case, time and token use, live during a run. |
| **Results** | Each run case by case: what happened, screenshots (arrow keys step through), linked eBugs. Filter by result, segment or disposition. |
| **Coverage** | Figma boards with every control and arrow marked, and tap screenshots as proof. `…/coverage/#case=TC-012` opens one case. |
| **Design** | The design check: one card per screen, Figma and the app side by side. |
| **AT** | The AT checklist and code of a converted table, with a link back to the agentic Results. |

Every case links across tabs (**cases →**, **progress →**, **results →**, **coverage →**). The English / 中文 switch
applies everywhere; in 中文 the case text comes from `cases.zh-Hant.csv` and run results stay as recorded. Every
dropdown opens on hover.

**Sharing on the network.** With `--lan`, other computers enter a passcode once (printed at start, or set it with
`--passcode <code>` to keep people signed in across restarts). It keeps the network out, but pages aren't encrypted.

**Settings and 「Rules and knowledge」.** `/settings/` holds this browser's appearance, language and name (usage is always shown as a
share of a 6.25× Team seat; the seat is fixed). `/settings/rules/` (linked from Settings) shows what the agent is told and what it
knows, read from the repo and never changed there: **Rules** (the rules for every session, the team preferences by
kind of work, each product's own rules, and which files each skill reads on every platform or on one) and
**Knowledge** (every domain-knowledge entry by product, then area or feature, with its status and what is parked in
the inbox). Filter by product, platform and kind, or search.

**Single-page servers.** Each page can also run alone, without a passcode (anyone on the network with the address can
read it), so share through `pages.ts` instead. They take the next free port when busy; stop one with Ctrl+C. Don't
leave a review server running for a draft already saved: saving again overwrites that version.

| Page | Command | Address |
| --- | --- | --- |
| Review | `node scripts/review.ts <feature> <platform> [--draft <id>] [--lan]` | `:4387` |
| Run plan | `node scripts/plan-page.ts <feature> <platform> <draft> <plan.md> --serve [port] [--lan]` | `:4390` |
| Results | `node scripts/results-page.ts <feature> <platform> --serve [port] [--lan]` | `:4492` |
| Coverage | `node scripts/coverage-page.ts <feature> <platform> [--draft <id>] --serve [port] [--lan]` | `:4391` |
| Design | `node scripts/design-page.ts <feature> <platform> --serve [port] [--lan]` | `:4493` |

Without `--serve`, `coverage-page.ts` writes a single-file `coverage.html` (local only). `--render` draws a board that
has no Figma screenshot from its spec PDF; `--runs <folders>` limits the page to one run.

## Repository layout

```text
.
├── AGENTS.md                 # Rules for every agent session, and the index of the team preferences (read first)
├── preferences/              # The team preferences by kind of work (ebugs, analysis, figma, runs, qa-reports,
│                             #   pages, at): read when that work starts, not by every session
├── AGENTS-HISTORY.md         # Full wording and history of the team preferences (read on need)
├── CLAUDE.md                 # Points Claude Code at AGENTS.md
├── INVESTIGATE.md            # Ideas to investigate, not implemented
├── .mcp.json                 # MCP servers: figma-design (qa-dm), figma-pm (qa1), atlassian (your account)
├── .claude/skills/           # Skills for Claude Code (edit here)
├── .codex/skills/            # The same skills for Codex (synced copy)
├── scripts/                  # TypeScript tools; page templates (*.tpl); PAGES.md (how pages look)
│   ├── lib/                  # Shared helpers
│   ├── figma/                # Figma plugin scripts run through use_figma
│   └── test/                 # npm test
├── templates/                # Exported table template
├── at/<platform>/<feature>/  # AT conversion of a table: selection, flow, checklist, pytest code (at-conversion)
└── library/
    ├── knowledge/            # Facts true of every CyberLink product (KC-…)
    └── <product>/            # pdr = PowerDirector, phd = PhotoDirector
        ├── product.json      # App ids per platform, ECL names, ticket prefixes, QR template, languages, roadmap sheet
        ├── profile/          # The product's own rules (preferences.md, <skill>.md, <skill>.<platform>.md;
        │                     #   at/<platform>/ = its AT reference, scripts/at-reference.ts)
        ├── releases.json     # GM dates and roadmap items (from Kanban, never hand-edited)
        ├── skipped.json      # Roadmap items skipped per platform: no table, tested and filed by hand (skip.ts)
        ├── knowledge/        # Facts true of every feature of the product (KP-…)
        └── <feature>/        # One folder per feature (below)
```

### Adding a product

1. Make `library/<product>/product.json` (copy `library/pdr/product.json`; one block per platform it ships on:
   `ios`, `android`, `pc`, `mac`, each with app ids, ECL names, `short_prefix` and, once known, `qr_template_id`).
2. Put everything the team does differently in `library/<product>/profile/`: `preferences.md` for standing rules,
   `<skill>.md` for one skill. `node scripts/profile.ts <product> --list` shows what it has.
3. Never write a product's rule into a skill: `node scripts/skill-lint.ts` fails a skill that gains a product, feature
   or ticket name.
4. Start the first feature with `node scripts/new-draft.ts <product>/<feature> <platform> …`, and give it a
   `feature.json` (log files and tags, debug menu) before its first run. Run folders must sit under
   `library/<product>/…/runs/` so scripts find the app ids.

### Domain knowledge

Facts no spec states (terms, product-wide rules, debug menus, server and tier switches, log lines, quirks) are short
Markdown entries at three scopes: `library/knowledge/` (`KC-…`), `library/<product>/knowledge/` (`KP-…`) and
`library/<product>/<feature>/knowledge/` (`KF-…`). Hand the agent a note or a document and the `domain-knowledge`
skill files each fact at the right scope. Every skill reads them merged before its work (an analysis, a run segment,
an eBug draft, a bug verify, an AT conversion) and parks what it learns:

```bash
node scripts/knowledge.ts pdr/ai-mini-drama ios --for run
```

`--for` takes `analysis`, `run`, `ebug`, `verify` or `at`; `--ids` lists them one per line, `--grep <word>` finds
one, `--check` validates, `inbox` shows what is parked. Something you say or the agent learns during any work is
parked in the inbox and filed at the wrap-up. The pages server shows every entry under Settings › Rules and
knowledge. Originals stay on your computer; only entries and extracted text are
committed.

### Inside a feature folder

Using `library/pdr/ai-mini-drama/` (`<p>` is a platform folder: `ios/`, `android/`, `pc/`, `mac/`):

| Path | Purpose |
| --- | --- |
| `README.md` | Generated index: approved tables, versions, spec sets |
| `requests.md` | Request ledger (`REQ-001`…) |
| `feature.json` | What run scripts need: app log files and tags, debug menu and fresh-install switches |
| `release.json` | The app version the Kanban roadmap puts the feature in (written by `roadmap.ts`) |
| `regression.json`, `at.json` | The AT mark and the Jenkins job its AT runs in |
| `mui.json` | Languages and string prefixes for the MUI test |
| `knowledge/` | Feature facts (`KF-…`); `sources/` keeps what they came from (originals local only) |
| `specs/<date>/` | One spec set: `spec-set.json` (committed), original files (local only), `extracted/` |
| `specs/<date>/extracted/` | Board text and notes, `arrows.json`, the Figma inventory (`figma-inventory-*.json`, `inventory.json`, overrides and reviews) |
| `specs/<date>/extracted/figma/` | Board screenshots (`shots.json`), shared by the coverage page and the figma skill |
| `specs/<date>/extracted/figma-source/design/` | The figma skill's source read (`responses/`, `hashes.json`, `scope.json`; `out/` rebuilt locally) |
| `<p>/cases.csv` | **The approved table** |
| `<p>/cases.zh-Hant.csv` | Traditional Chinese reading copy (with `.prints.json`, the English each row was translated from) |
| `<p>/cases.xlsx`, `<p>/cases.html` | Generated views for sharing |
| `<p>/manifest.json`, `<p>/history/` | Version, approval time, spec set, checksums; earlier versions |
| `<p>/requirements.md` | Requirements, open questions, grids, ledger coverage |
| `<p>/question-status.json` | Each open question's state after the last wrap-up |
| `<p>/control-trace.json` | Every control group and the rows that press it, or why it is excluded |
| `<p>/fixtures.md` | What the phone needs for a run |
| `<p>/drafts/<id>/` | Each draft: `draft.csv`, `requirements.md`, `update-plan.md`, `phases.json`, `build-draft.ts` |
| `<p>/runs/` | Run plans and one folder per run (results, reports, observations, `design/` captures and verdicts) |
| `<p>/ebugs/<date>/` | eBug drafts, review page, dedupe and filing records |
| `<p>/design/plan.json` | Design check plan |
| `<p>/recipes/`, `<p>/comparisons/` | Saved device command sequences; comparisons with other tools |

## Features in this repository

As of 2026-12-07 (case counts of the approved tables). `node scripts/status.ts` and the Dashboard always show the
current list.

**PowerDirector (`pdr`)**

| Feature | iOS | Android |
| --- | --- | --- |
| `ai-mini-drama` | v20 · 462 | v15 · 532 |
| `aigc-watermark` | v8 · 331 | v10 · 360 |
| `christmas-new-year-sale` | v1 · 211 | v3 · 203 |
| `cinematic-reel-recommendation` | v4 · 68 | v6 · 99 |
| `recent-task-model-info` | v6 · 151 | v7 · 155 |
| `reel-creator-ai-transition` | v1 · 120 | v1 · 135 |
| `reel-creator-opus` | v1 · 124 | v1 · 139 |
| `video-enhance` | v13 · 259 | v17 · 273 |

**PhotoDirector (`phd`)**

| Feature | iOS | Android |
| --- | --- | --- |
| `ai-background` | v5 · 49 | v5 · 59 |
| `ai-creative-studio-inspiration` | | v1 · 26 |
| `ai-hair-color-custom` | | v5 · 87 |
| `ai-replace-ref-image-ux` | | v2 · 10 |
| `batch-editing` | v3 · 125 | v15 · 176 |
| `batch-editing-phase2` | | v2 · 100 |
| `creative-reel` | | v4 · 150 |
| `cutout` | | v2 · 51 |
| `feature-room-no-title` | | v1 · 11 |
| `genai-autosave-dialog` | | v1 · 13 |
| `i2v-bgm-info-tooltip` | | v1 · 12 |
| `i2v-reuse` | v2 · 47 | v3 · 50 |
| `my-ai-artwork-category-list` | | v4 · 32 |
| `scrollable-collage` | v3 · 151 | v3 · 164 |
| `swipe-collage` | | v6 · 194 |
| `swipe-collage-custom` | | v3 · 79 |
| `xmas-ny-sale` | | v1 · 61 |

## Skills

| Skill | Use |
| --- | --- |
| `spec-agent-v2` | [Slide / DOCX grill → interactive PM HTML](.claude/skills/spec-agent-v2/references/pm-handoff.md) with filters, reply progress and JSON export. Spec → reviewed table, updates, reuse; coverage passes, standing inputs, value check; on-device runs; MUI; reads Jira tickets |
| `ebug-draft-generator` | eBug drafts from failed cases |
| `ebug-tr-filer` | Dedupe, format check, review page, filing through the IF3 API, read-back (needs `~/.ecl_token`) |
| `qa-report` | Verify a TR's bugs on its build and file the QA Report (needs `~/.ecl_token`) |
| `ebug-creator` | Imported drafting/review/publication workflow; loads the selected product profile before using title, field or diagnostic policies (separate Node/tsx/yaml runtime) |
| `powerdirector-bug-verify` | Imported desktop fix-verification workflow with old/new-build evidence and QR preparation; needs the product's PC profile and agent desktop/browser tools |
| `spec-agent-recording-guard` | Bounded issue-reproduction recording and incident evidence; actual recording additionally needs FFmpeg/ffprobe and a usable Windows desktop |
| `figma` | Full Design Figma data (source) and the design check against the app (conformance) |
| `at-conversion` | A finished table (Android, or iOS where the product has an iOS AT repo) → AT checklist in the team's sheet format and pytest code in that repo's shape |
| `domain-knowledge` | Facts no spec states, filed at CyberLink, product or feature scope |
| `whats-next` | Refreshes the Dashboard's 「To do」 summary after every test on a device (run, recheck, MUI, design check, verification), Save, filing or AT conversion |
| `crash-rate` | The Dashboard's 「Crashes & known bugs」 tab: crash rates per version read from iDelphiva (the connector must be connected in the session) and saved; the product's open eBugs read from eCL |
| `capabilities` | `/capabilities`: everything the repo can do (the workflows, and also knowledge, rules, page servers, settings, roadmap, upkeep, where things are), what each needs, and whether this computer is ready |

Each skill's `SKILL.md` holds its workflow; details sit in `references/` and are read only when a task needs them,
so a run segment doesn't load the analysis rules. **Products and platforms are kept apart the same way:** a skill
names no product (its rules are in `library/<product>/profile/`), and one platform's device detail is in that
platform's file (`run-ios.md` / `run-android.md`, `code-ios.md` / `code-android.md`), so a run reads only its own.
`node scripts/skill-lint.ts` holds both. Each `SKILL.md` opens with the team preferences file for its work
(`preferences/<topic>.md`) and its knowledge step. A skill's `HISTORY.md` records why its rules exist. The eBug skills
share their spec agent v2 rules in `ebug-tr-filer/references/spec-agent-v2-overlay.md`.

The imported workflows use product profiles too. The writing corpus under `library/myedit/profile/` supplies
product-specific examples; its name-only `product.json` does not configure a live app or filing target. Historical
receipts, examples and source snapshots listed in `scripts/skill-provenance.json` retain their original content and
are not current instructions. The index hashes UTF-8 text with CRLF normalized to LF, so it is stable across Git
checkouts. Changed/missing artifacts fail provenance validation; uncatalogued/new Markdown is checked normally,
and entrypoints cannot be exempted. Active product rules must move into profiles, never into that index. The existing
neutrality baselines were not raised. Readiness for the imported workflows is reported separately from agent-only
desktop/browser checks; these workflows do not implement the planned generic PC table driver.

**Edit skills under `.claude/skills/` only**, then copy them to `.codex/skills/`:

```bash
node scripts/sync-skills.ts
```

## Scripts

Run every script from the repo root with `node scripts/<name>.ts`. `<feature>` is the full ID (`pdr/ai-mini-drama`),
`<platform>` is `ios`, `android`, `pc` or `mac`. Most scripts print their full usage at the top of the file.

**Tables and specs**

| Script | What it does |
| --- | --- |
| `status.ts` | Every approved table and open draft |
| `capabilities.ts [<id>] [--json]` | What this computer is ready for, and how to fix what is missing |
| `profile.ts <product> [<skill>] [--platform p] \| --list` | A product's own rules (with `--platform`, only that platform's file) |
| `fingerprint.ts <feature> <platform> <files…>` | Spec files vs the approved table: NEW, SAME or CHANGED |
| `add-spec.ts <feature> <files…>` | Copies a spec set into `specs/<date>/` |
| `new-draft.ts <feature> <platform> --title "<Name>" <files…>` | Starts a draft and records its spec set |
| `render-region.ts`, `render-tiles.ts` | Render part of a huge Figma-export page (as one image or tiles) |
| `spec-boards.ts <feature> <spec-set>` | Renders and OCRs every board in `boards.json` |
| `annotations.ts <feature> <platform> --draft <id>` | Every board's annotation blocks, to trace to requirements |
| `entry-points.ts <product> fetch` | Reference copy of the product's toolbar sheet (entry points) |
| `check.ts <feature> <platform> [--draft <id>]` | Validates a table or draft |
| `questions.ts <feature> <platform>` | Reviewers' answers to open questions, typed on the Cases page |
| `review.ts <feature> <platform> [--draft <id>]` | Review page and Save |
| `export.ts <feature> <platform>` | Rebuilds `cases.xlsx` / `cases.html` |
| `zh-copy.ts <feature> <platform> status \| export \| merge \| adopt` | Keeps the Chinese reading copy current |
| `spec-agent-v1-gaps.ts <feature> <platform> --draft <id>` | Comparison report data, on request only |

**Figma**

| Script | What it does |
| --- | --- |
| `figma/inventory.js` | Plugin script (via `use_figma`): screens, dialogs, controls, arrows, one board group per call |
| `inventory.ts`, `inventory-sheets.ts`, `inventory-overrides.ts` | Merge the inventory, cut review sheets, merge review fixes |
| `controls.ts <feature> <platform>` | `control-trace.json`: every control group and the rows that press it |
| `figma-check.ts <feature>` | Which boards changed since the last read (one small call per file) |
| `jira-ticket.ts <KEY>[,<KEY>…] [--out <dir>]` | A Jira ticket's spec links by role (PM, Design, MX), its text and every comment (oldest first) as a spec file, and its attachments, copied from the `getJiraIssue` reply |
| `figma-text.ts <feature>` | A changed board's words against the spec notes |
| `figma-cut.ts` | Cuts a board out of larger Figma screenshots |
| `board-lint.ts <feature>` | Coverage-page marks checked against each board's screenshot |
| `figma-rest.ts`, `figma-rest-parity.ts` | Design source read through the REST API; parity with the `use_figma` route |
| `figma-source.ts <feature> …`, `figma/source.js` | The `use_figma`-only source read |
| `design.ts <feature> <platform> status \| plan \| check \| settle \| decide \| ebugs` | The design check |
| `android-viewdump.ts` | Android view data from inside a re-signed debuggable build, for the design check |

**Runs and phones**

| Script | What it does |
| --- | --- |
| `device.ts <run dir> <command>` | iPhone: screenshots, taps, `case`, `scrollto`, `waitfor`, `pink`, recipes, logs, design captures |
| `device-android.ts <run dir> <command>` | The same on Android, plus `back`, `wifi`, `build`, `logcat`, `pull-logs` |
| `app-setup.ts <run dir> <command>` | Build check, reinstall, first launch, developer server, log pulls |
| `phone-settings.ts <command> <serial> …` | Android notifications, permissions and gallery contents a row needs |
| `run-log.ts <run dir> <command>` | Results, dispositions, phases, gate, retest queue, checkpoints, time summary |
| `run-watchdog.ts <run dir>` | Background watch that exits on a new checkpoint or a 20-minute stall |
| `log-slice.ts <run dir> <pull dir>` | Cuts a log pull into per-case excerpts |
| `mui-strings.ts <feature> --apk <file>` | A feature's strings in every language, from the Android APK |
| `runs-storage.ts` | Measures run folders; clears restorable copies only with `--apply` |
| `token-usage.ts`, `usage-log.ts`, `settings.ts` | Token and plan usage for run reports (always a 6.25× Team seat); this computer's settings |

**eBugs, QA Reports and AT**

| Script | What it does |
| --- | --- |
| `ebug-defaults.ts <feature> <platform>` | Filing defaults from the newest filed batch |
| `ebug-review.ts <batch dir>` | Builds a batch's eBug review page |
| `qa-report.ts check \| text \| upload …` | A QR's text, review page and per-bug evidence upload |
| `at.ts` | AT conversion: selection, checklist, pytest code (`--platform android\|ios`) |
| `at-reference.ts` | A product's AT reference on a platform: reads the team's AT repo into a digest of steps and locators, and prints a feature's slice |
| `regression.ts [<feature> <platform\|both>]` | Marks a table as AT (Regression) and links its Jenkins job |

**Pages and repo upkeep**

| Script | What it does |
| --- | --- |
| `pages.ts [--lan] [--passcode <code>] [--port <n>] [--idle <min>]` | The Dashboard, every table's tabs, Settings and Rules and knowledge on one address |
| `plan-page.ts`, `results-page.ts`, `coverage-page.ts`, `design-page.ts` | Single pages, built or served alone |
| `roadmap.ts <product\|all> fetch \| show` | Reads the Kanban roadmap into `releases.json` and each `release.json` |
| `skip.ts [<product> <platform> "<item title>" [--note "<why>"] [--off]]` | Marks a roadmap item as skipped (no table, tested and filed by hand): listed apart on the Dashboard, left out of To do |
| `crash.ts [due] \| <product> <platform> show \| template \| save <draft.json> --by <who>` | Crash rates for the Dashboard's last tab: which readings are missing or over a week old, the draft's shape, and saving what an agent read from iDelphiva (this computer only) |
| `known-bugs.ts <product> <platform> [--cached] [--json] \| import <weekly.json>` | The product's eBug report, counted as the team's weekly eBug report is (Current, Others and each one's postponed; bugs new in the current version apart): writes this week's point and its list snapshot, prints the figures; `import <weekly.json>` takes in the team's weekly history (reading only) |
| `quality.ts <product> <platform> [--cached] [--json] \| escapes [<version>] \| tag <BugCode> <case\|agent\|scope\|clear> …` | Quality after release per version of the roadmap (found before GM, escaped, [CS], hotfixes, DRE, shares, crash-free D+7 / D+30, KPI light), the escaped bugs, and why each was missed (kept in `library/<product>/escapes.<platform>.json`) |
| `summary.ts due \| <product> <platform> facts \| save <draft.json> --by <agent> \| show` | The Dashboard's 「To do」 summaries: which need writing, today's facts for the agent, and saving its draft |
| `knowledge.ts <feature> [<platform>] [--for analysis\|run\|ebug\|verify\|at] …` | Merged domain knowledge, validation, inbox |
| `page-lint.ts` | Holds pages to the shared components and HTML rules |
| `skill-lint.ts`, `sync-skills.ts` | Keep skills product-neutral and one platform's detail in that platform's file; copy them to `.codex/skills/` |
| `pr-check.ts` | Checks a branch before a push or PR |

`npm run <name>` shortcuts exist for the common ones (`status`, `check`, `review`, `export`, `fingerprint`,
`add-spec`, `new-draft`, `spec-boards`, `render-tiles`, `render-region`, `ebug-defaults`, `ebug-review`, `coverage`,
`sync-skills`, `pr-check`). `npm run typecheck` checks the TypeScript; `npm test` runs `scripts/test/`.

## What is not committed

`.gitignore` keeps these on the computer that made them:

- **Spec originals** (large PDFs, Figma exports) and rendered tiles. `spec-set.json`, extracted text and notes are
  committed.
- **Run screenshots, videos and eBug attachments.** Results and drafts keep the file names that point at them; pages
  say when a run's images are not on this computer. Exceptions, committed so every checkout can use them: the Figma
  board shots in `extracted/figma/` and the design check's 750 px captures.
- **Pages that embed images**: `coverage.html`, eBug review pages, coverage renders and inventory sheets.
- **Pulled app logs, Appium session files and full eBug logs** (they can hold tokens). Checked excerpts on eBugs are
  committed.
- `zh-work/`, `figma-source/design/out/`, `node_modules/`, `.venv/`, caches.

## Contributing

- Write scripts in TypeScript; after changing one, run `npm run typecheck`, and `npm test` for shared or figma code.
- Change skills under `.claude/skills/` only, then `node scripts/sync-skills.ts`.
- Add standing preferences to [`AGENTS.md`](AGENTS.md) › *Every session* or the topic's file in `preferences/` (dated; one product only → its profile),
  and feature requests to the feature's `requests.md`, never to a personal agent memory.
- Before changing a page, read [`scripts/PAGES.md`](scripts/PAGES.md).
- Never edit an approved `cases.csv` by hand; go through a draft and the review page.
- Keep spec files only under `library/<product>/<feature>/specs/`.

### Before you push or open a PR

Run this on your branch; it must end with `Ready to push`:

```bash
node scripts/pr-check.ts
```

It fetches `origin/main` and blocks the push on any of these. Fix it on your branch (rebase, then
`git push --force-with-lease`), or close the PR and open a new one from a fresh branch.

**Never push:**

- **Anything `.gitignore` keeps local**, even with `git add -f`.
- **Credentials**: passwords, API keys, tokens, private keys, cookies. `fixtures.md` holds instructions, never secrets.
- **Files over 5 MB.** Summarise them or keep them local.
- **Whole exports from other tools** (another repo's index, a knowledge base, a spec agent v1's cases).
- **Folders outside the layout**: under `library/` only features, `knowledge/` and product files.
- **A hand-edited `cases.csv`**: it changes only with its `manifest.json`, through Save.

**Leave nothing undecided.** Go through everything `git status` lists, not only your task's files: commit it, move
throwaway files to the Trash, or keep it local with a `.gitignore` rule. Only files of a task still running stay.
After the push, `git status` should be empty apart from those.

**Bring your branch up to date with main** (two people often touch the same feature):

- **Rebase** on `origin/main` (`git fetch origin && git rebase origin/main`). For generated files (`cases.html`,
  `cases.xlsx`, `control-trace.json`, `inventory.json`), take main's copy and rebuild them with their script; never
  hand-merge them.
- **If main approved a new version of a table you also changed**, take main's `cases.csv` and `manifest.json`, apply
  your rows in a new draft and Save it again: main's v14 → your v15. Two branches never ship the same version.
- **Request IDs**: if main already uses your `REQ-` number, renumber yours after main's last one, everywhere it is cited.
- **Shared code**: after the rebase run `npm run typecheck` and `npm test`, and `sync-skills.ts` if you changed a skill.
- **One topic per PR**: a table update, a script change and a knowledge import are separate PRs.

### Moving a checkout from the old name (before 2026-12-03)

The repo was `spec-casebook` ("the casebook") until 2026-12-03 and is now **Spec Agent v2** (`spec-agent-v2`); the
earlier, separate Spec Agent is called Spec Agent v1 here. A checkout made before the rename keeps working, and is
brought fully across like this:

```bash
git remote set-url origin git@github.com:ethan-hsu-cl/spec-agent-v2.git   # the repository's new address
mv ~/.casebook ~/.spec-agent-v2                                           # this computer's tokens, APK cache and settings
```

- Rename any `CASEBOOK_<NAME>` variable in your shell profile to `SPEC_AGENT_V2_<NAME>`. Until you do, the old
  folder and variables are still read (`scripts/lib/legacy-names.ts`).
- Rename your local folder if it carries the old name (`pdr-spec-casebook` → `pdr-spec-agent-v2`), then restart any
  pages or review server and sign in to the pages again from other computers.
- Test files a run reads from the phone moved with the name (for example `/sdcard/Movies/casebook-ve` →
  `/sdcard/Movies/spec-agent-v2-ve`); each table's `fixtures.md` lists the folders it needs.

### Moving a checkout from the old layout (before 2026-10-29)

The library moved from `library/<feature>/` to `library/<product>/<feature>/`. `git pull` moves committed files, but
untracked local files (spec PDFs, screenshots, logs) stay behind. Move them once, then restart any page server with
the new ID:

```bash
rsync -a library/ai-mini-drama/ library/pdr/ai-mini-drama/ && rm -rf library/ai-mini-drama
```

## Further reading

- [`AGENTS.md`](AGENTS.md): repository rules and team preferences
- [`.claude/skills/spec-agent-v2/SKILL.md`](.claude/skills/spec-agent-v2/SKILL.md): the full workflow, coverage
  passes, run rules and file formats
- [`.claude/skills/figma/SKILL.md`](.claude/skills/figma/SKILL.md): the source read and the design check
- [`scripts/PAGES.md`](scripts/PAGES.md): how the pages and the Dashboard look and behave
- [`FIGMA-SOURCE-VS-FIGMA-AGENT.md`](FIGMA-SOURCE-VS-FIGMA-AGENT.md): how the figma skill compares with the Figma Agent
- [`library/pdr/ai-mini-drama/requests.md`](library/pdr/ai-mini-drama/requests.md): an example request ledger
- [`INVESTIGATE.md`](INVESTIGATE.md): ideas not yet implemented
