# How Spacebar is built

The long version, for people who work on the code. What Spacebar is, is in the [README](../README.md).

Self-hosted. The landing page is at https://spacebar.chanraksa.com and the app at https://app.spacebar.chanraksa.com: one server for both, `src/proxy.ts` tells them apart by `SITE_URL` and `APP_URL`.

People can start as a guest (5 notes, 5 files, `src/frontend/shared/core/guest.ts`), and sign in with Google or an email and password (`/login`, `src/backend/auth/accounts.ts`, `src/backend/auth/mail.ts`).

It used to be called Study Hub at studyhub.chanraksa.com. That address still answers: `next.config.ts` sends its links on, and `src/frontend/shared/core/carry.ts` moves what a browser had saved there to the new one. Names that only code sees (`hub-…` keys, the `study-hub` container and audio folder) stayed the same, so nothing saved is lost.

Titles, descriptions, share tags and the sitemap all come from `scripts/seo.mts`: edit it, then run `node scripts/seo.mts`.

Everything is TypeScript. The pages are plain HTML and CSS with small scripts and no framework; `scripts/frontend.mts` turns `src/frontend` into the files they load, one file for one file. A [Next.js](https://nextjs.org) server around them (`src/app`, `src/backend`) keeps the accounts and notes and holds the AI key, so it never reaches the browser.

## How the code is laid out

```
src/
  app/                   one route per address: checks who is asking and what, then hands over to src/backend
  backend/<area>/        the work itself: core, auth, notes, lessons, files, sheets, tasks, battle, phone, ai, admin, agents
  models/                what a note, a lesson, a file, a task … is. Used by both sides
  frontend/              what runs in the browser
    features/<name>/     everything one feature needs: its scripts and its styles
      notes/app/         the notes page, in parts (app.ts says how they fit together)
      notes/editor/      the tools inside the editor: lists, tables, pictures, formulas, code
      lessons/frame/     what runs inside a lesson's own sandboxed frame
    shared/              used by more than one feature
      core/              accounts, sync, files, offline, search
      ui/                things to see and use everywhere: states, themes, logo, player
      styles/            colours, buttons, states
    models/              shapes only the browser needs
    types/               what the scripts offer each other on window (globals.d.ts), and libraries without types of their own
    bundles/             sources of the 3D and the file viewers (npm run viewers, lab3d, battle3d, hero3d)
    sw.ts                the service worker
  proxy.ts               the landing page and the app are one server
public/                  what the browser gets
  *.html                 one file per page. These stay at the top: their place is their address
  features/ shared/ sw.js     made from src/frontend, not in git, don't edit
  viewers/ lab3d/ battle3d/ hero3d/   made from src/frontend/bundles, don't edit
  assets/                pictures
desktop/src/             the desktop app: main (the window, menus, sign-in, updates, and local.ts: Spacebar on this computer without an account, from the pages scripts/site.mts packs), pages (what runs beside a page), models.ts
scripts/                 run by hand or before a build
tests/                   checks of the search, without packages of their own
```

Which may use which:

- `models` use nothing. `backend` and `frontend` both use `models`, never each other. (The server does run a few built browser files, like `sheet-core.js` and `lesson-format.js`, so that a formula or a lesson means the same on both sides. It reads them from `public/`.)
- `src/app` uses `src/backend`, never the other way round. In `src/backend`, `core` is what the other areas stand on; only `guard.ts` there looks further, at who is signed in and their credits.
- `features` use `shared`, not the other way round. What two features need goes to `shared`. (The account menu in `sync.ts` opens Settings and Wrapped, and loads them only then.)
- A page's scripts are classic scripts: they find each other on `window`, and import only types (`import type`). What a script offers is described in `src/frontend/types/globals.d.ts`.
- Addresses in code are whole: `/features/notes/find.js` in the browser, `@/backend/notes/notes` on the server.

Loading, empty and error: use `HubStates` (`shared/ui/states.ts`), don't make new ones. `HubStates.load(box, { wait, get, show, none })` does all three, with "Try again".

The search has tests. `npm test` runs those that need no browser, and so does every pull request. The others drive the Chrome of this computer, and need a server of their own with a folder that can be thrown away, because they sign up made-up people:

```
npm run frontend && DATA_DIR=/tmp/spacebar-test npx next dev -p 3199
node tests/browser-read.mts http://localhost:3199
OUTBOX=/tmp/spacebar-test/outbox node tests/browser-search.mts http://localhost:3199
```

For the spreadsheet regressions, run `tests/browser-search.mts` with `independent-v14`, `v15` or `v16` after the server URL. The `accounts` group also tests a reconnect after two offline edits, recovery from a missing local workbook, a row hidden in a second session followed by a reload, and reuse of a workbook ID by another account. Use the disposable development server and its local outbox for that group.

`features/sheet/sheet-store.ts` reads the stored workbook and merges the pending fields in one IndexedDB transaction, even when a tab closes with full localStorage. An upload confirmation removes only the changes it covers. If the saved workbook disappears or becomes unreadable, the next successful local write can preserve queued edits separately as an incomplete record. Reopening online downloads a complete workbook and reapplies pending changes. Without a valid copy to recover from, cells stay out of search and Ask AI. A workbook can still match by title.

When Studio receives a revision notice or downloads newer records, it tells open tabs to discard cached matches. Home, Studio, the sidebar and Ask AI all wait for the saved revision to catch up before using the cells again. Searching never triggers a workbook download. Changes on another device can only be detected once this browser has heard about them.

In the `hub-sheets` database, the `books` store uses string keys for workbooks and single-element array keys `[id]` for the highest revision seen for each workbook. Read the two together in one transaction. A temporary `sync:sheet-rev:` entry covers navigation before the write commits and stays local. Deleting a workbook clears both keys. Signing out clears the database and temporary entries. Tabs exchange IDs and revision numbers through BroadcastChannel, with storage events as a fallback. If neither channel works, open lists refresh on focus.

Without internet, and how fast it is, need a build: `npm run build && DATA_DIR=/tmp/spacebar-test npx next start -p 3198`, then `node tests/browser-offline.mts http://localhost:3198`, `node tests/browser-offline-first.mts http://localhost:3198` (Studio opened for the first time without internet) and, alone, `node tests/bench-search.mts http://localhost:3198` (with `stress` behind it: the longest cells, 200 slides, and everything read again while someone types; with `ai`: how long a question to the AI takes until it is sent, which the test answers itself; with `rest`: the filter above Studio's list, long conversations with the AI, and files that another tab keeps changing). `PART=1/3` in front of `browser-search.mts` runs one of three parts, to have them side by side. `CHROME` says where Chrome is when it isn't in the usual place.

The search in PDFs has tests of its own: `tests/browser-pdf-index.mts` (what is read from a page), `tests/browser-pdf-search.mts`, `tests/browser-pdf-offline.mts`, `tests/browser-workspace-pdf.mts` (PDFs in the search bars of Home and Studio), `tests/bench-pdf-search.mts` and `tests/bench-workspace-pdf.mts`. They need a build as well. Run the benchmarks alone, and give each browser suite a server of its own when they run side by side: they sign up people, and a server only takes so many of those in a while. How to run them, and how all of it works, is in [PDF-SEARCH.md](PDF-SEARCH.md).

A new page: `public/<name>.html`, a folder in `src/frontend/features`, and a line in `PAGES` in `next.config.ts`.

| Path | What it is |
|---|---|
| `src/app/api/ask/route.ts` | Ask first. It streams Gemini's short answer back. Only text and WAV audio are passed on. |
| `src/app/api/health/route.ts` | Tells `features/lessons/frame/tts.ts` whether the server can answer Ask first. When it can, the page uses the server and not a browser key. |
| `src/backend/core/guard.ts` | Only the site's own pages can call the API (`ALLOWED_ORIGINS`, or the same host). Each visitor may Ask 12 times a minute. |
| `.env.local` | The Gemini key. Git ignores this file. Copy `.env.example` to start one. |
| `tools/tts/` | Recorded voices with Kokoro for the old lesson pages. Not used now: Listen has one voice, the device's. |
| `src/backend/lessons/lesson.ts`, `src/backend/lessons/lesson-guide.ts`, `src/app/api/lessons`, `src/app/api/lesson-make` | Lessons on the server: saving, versions and pictures; what agents and the AI are told about making one. |
| `src/backend/ai/credits.ts` | AI credits: what each person has used and has left. |
| `src/backend/core/settings.ts` | The limits an admin changes in the admin panel (Limits): AI credits, what AI costs, file sizes. |
| `src/backend/ai/models.ts` | Which AI models are used. |

The browser side. Pages and pictures are in `public/`; `features/` and `shared/` are in `src/frontend/`:

Pages open without `.html`: `/notes` is `notes.html`, and `index.html` is `/lessons`. Old links go on to the new address. A new page needs a line in `PAGES` in `next.config.ts`.

| File | What it is |
|---|---|
| `landing.html`, `features/landing/landing.ts`, `features/landing/landing.css` | The landing page. |
| `features/landing/battle-demo.html`, `src/frontend/bundles/battle3d/demo.ts` | The real battle against made-up players, without the server. The film on the landing page (`assets/landing/battle.mp4`) was recorded from it. |
| `features/projects/welcome.ts`, `welcome.css` | The welcome a new user sees once. |
| `src/backend/notes/first-project.ts`, `src/backend/notes/first/` | The project every new account starts with: notes, canvases, slides and a lesson. |
| `projects.html`, `features/projects/projects.ts`, `projects.css`, `orbit.ts`, `orbit.css`, `planets.ts` | Home, the first page of the app, on one page that scrolls. On top: the mascot in 3D with the projects around it as planets (nearer is edited later, bigger holds more), a search bar (type anywhere: it finds by words, project, kind or time, like "slides thesis" or "yesterday"), a round button for AI mode (Enter asks), a key for each kind of note, and Class battle and Lessons. A planet that is clicked opens: what is inside it goes round instead, with the way back, its planet and its name above the mascot (`way`); left and right arrows turn to the next one, Esc goes back out. The sky is one screen; scrolling snaps to the next, with the mascot small under the search bar: there is what was edited last, and every project as a folder to sort and move (`#all`, or `#f=<id>` for one folder). A project is a top-level folder marked `p`; what is in none belongs to the first one. Projects can sit in folders of their own (`hub-project-folders`). |
| `notes.html`, `features/notes/app/` | The app: notes, canvases and slides. |
| `shared/ui/states.ts`, `shared/styles/states.css` | What every page shows while it loads, when there is nothing, and when it failed. |
| `shared/ui/tips.ts` | Tooltips on every page. A button that is only an icon needs a `title`, `data-tip` or `aria-label`, and gets one by itself. |
| `shared/styles/keys.css` | Makes every button a key: the cap, the edge under it and the press. |
| `shared/ui/helmet.ts` | The mascot: the logo's helmet in 3D (WebGL), for the landing page and the home page. |
| `shared/styles/brand.css`, `shared/ui/brand.ts` | The logo, and what it does when you point at it. |
| `index.html`, `features/lessons/lessons.ts` | The lessons page: a card for each of your lessons, by folder. |
| `features/lessons/lesson-format.ts` | What a lesson is: the kinds of block, how each is drawn, and the check every save goes through (the server uses the same file). |
| `lesson-frame.html`, `features/lessons/frame/lesson-boot.ts`, `features/lessons/frame/lesson-page.ts`, `features/lessons/frame/lesson-kit.ts`, `features/lessons/frame/lesson.css`, `features/lessons/frame/lesson-frame.css` | A lesson runs here, in a sandboxed frame without an origin, because it can hold anyone's code. `features/lessons/frame/lesson-kit.ts` has the helpers for demos. |
| `features/lessons/lesson-host.ts` | The page's side of that frame: the only things a lesson can ask for. |
| `shared/core/file-store.ts` | Files (PDFs, pictures, recordings): kept in the account (`src/app/api/my-files`, on the disk in `DATA_DIR/files`), with a copy in this browser. How big they can be is set in the admin panel, under Limits. A lesson links to one with `href="file:<id>"`, and whoever may read the lesson can download it. Other open tabs are told which file changed, not what. A page that shows files gets its list from `HubFiles.watch`, at first and after each change. A list that was read before a change is never shown, however long the next one takes; until then `HubFiles.old(id)` says that what the page knows of that file isn't so any more, and the search leaves its name out. The promise of `watch` only says that the page can go on, after a second at most: whether there is a list is what its callback says. While another tab changes files without a pause, the list is looked up at most twice a second or so and comes when it can be read between two changes. `HubFiles.peek(id)` and `shelf()` say what is in this browser and never ask the network; what is in a file and its version always come from the same record there. `heard(fn)` tells of every change. |
| `features/lessons/lesson-store.ts` | Lessons on this device (IndexedDB), synced with `src/app/api/lessons`; files to export and import. |
| `features/lessons/lesson-studio.ts`, `features/lessons/lesson-edit.ts`, `features/lessons/lesson-import.ts`, `features/lessons/lesson-make.ts` | Lessons in Studio: open, the block editor, from a web page, from a PDF with AI. |
| `shared/styles/themes.css`, `shared/ui/themes.ts` | The 16 themes, each with light and dark. Frosted Glass is what everyone starts with; Monochrome is the pages' own styles. They are chosen in Settings. |
| `features/settings/settings.ts`, `features/settings/settings.css` | Settings, a dialog opened from the account menu (or the gear beside Sign in): account, appearance, AI usage, activity, notes, shortcuts, agents, data. It changes the same saved values the tools use. |
| `shared/core/backup.ts` | All notes and lessons in one file, and back again. Used by Settings, from any page. |
| `features/lessons/frame/export.ts` | Makes a lesson's A4 PDF, or a zip with one PNG per page, in the current theme, and copies its text. In Studio it's under Download in the ... menu; on a shared lesson it has its own button. The file is made in a second, hidden copy of the lesson that `features/lessons/lesson-host.ts` opens (`print`). |
| `features/lessons/frame/tts.ts` | Listen in a lesson: reads it aloud with the device's voice, from where you are, and highlights the word being spoken. |
| `features/lessons/lesson-bar.ts` | The tools on top of an open lesson in Studio. What doesn't fit goes to the ... menu. |
| `features/lessons/frame/lesson-ask.ts`, `features/lessons/frame/lesson-ai.ts` | The one-click questions about a lesson, and the assistant on a shared lesson. In Studio the app's own assistant answers (`lessonRun` in `features/notes/app/`). |
| `features/lessons/frame/annotate.ts` | Annotate in a lesson. In Studio the tools are in the top bar (`features/lessons/lesson-bar.ts`), on a shared lesson in the contents panel; `features/lessons/frame/ann-tools.ts` lists the tools, colours and icons for both. Selecting text shows a small bar to highlight it in 6 colours, underline or strike it through, add a note, or copy it. Click a highlight to change its colour or style, write its note, or remove it. The toolbar on the right adds a highlighter, pen, marker, line, arrow, rectangle, ellipse, text labels, sticky notes, an eraser, colours and sizes, undo/redo and hide/show. A selection that cuts a word in half takes the whole word, and inline formulas inside a highlight are coloured too. **My notes** lists every highlight and note on the page, with search, colour filters, Go to, Copy as Markdown, Export/Import (JSON) and Clear page. Everything is saved in the browser only (`localStorage`, `hub-ann-<page>`). Highlights are found again by their words and the text around them; drawings, labels and sticky notes are pinned to the paragraph they were made on. Keys while the toolbar is open: V, H, P, M, L, A, R, O, T, N, E, Ctrl/Cmd+Z, Shift+Ctrl/Cmd+Z, Esc. |
| `features/lessons/frame/search.ts` | Search in a lesson: a button beside "All subjects" (or Space, or /) opens a Spotlight-style overlay that searches every heading, paragraph, list item, table cell and caption on the page, jumps to the match and highlights it. Recent searches are kept per page (`hub-search:<page>`). It also adds the tools' keyboard shortcuts (B all subjects, C contents, T theme, D light/dark, S download, F full screen, L listen, V voice, A annotate, N my notes), shown only in each tool's tooltip, and records which chapters you read (`hub-seen`) for the flashcards. |
| `features/quiz/random-quiz.ts` | The round random-quiz button on the lessons page: questions drawn from the quizzes in your own lessons, more from the chapters you read lately. |
| `features/quiz/quiz-mcq.ts` | Turns any quiz bank question into multiple choice. The random quiz uses it in the browser; Class battle uses it on the server, for the questions that are short and need no calculation. |
| `battle.html`, `features/battle/battle.ts`, `features/battle/battle-sound.ts`, `features/battle/battle-guitar.bin`, `features/battle/battle.css`, `features/battle/battle-cards.css`, `battle3d/` | Class battle, a space cowboy shootout with a look of its own: pick lessons and chapters from any project, share the code or QR code, and answer the same questions live, one against one (duel) or up to 40 people (`SEATS` in `src/backend/battle/battle.ts`), who play either Last Hand, a card game and the one recommended for three or more, or a standoff in a circle (`multi`). It opens from the projects page, from a lesson's "…" menu (`/battle?lesson=<id>`) and from the Lessons page. In a duel and a standoff, health works like in GeoGuessr: everyone starts with 6,000, a right answer is worth 1,000 to 2,000 by how fast it was, and each question costs you what you scored less than the best, times a number that grows after the third question. When nobody is right, nobody is hurt. Without health you are out and only watch; the last one standing wins. A duel goes on until then, however many questions it takes (only if nobody answers three in a row does it stop), and shows both scores, the difference and the damage before the health drops; a standoff can also end with its last question, and then the most health wins. How each game is played is told in pictures (`GUIDE` in `battle.ts`), and Last Hand says at the table what a right and a wrong answer do. The server says what each question came to (`round`: shot, even or miss) and how each player stands (`state`: in, out or watch); the page only shows it. Last Hand (`src/backend/battle/cards.ts`) is blackjack without a dealer, at tables of up to 6 that merge as people go out. A round is two cards and three questions: right, you see your next card and take or leave it (two to choose from if you were fast); wrong, you get a card you cannot refuse; right while over 21, you throw one back. Then all hands are shown, and whoever is closest to 21 shoots everyone over 21, or the lowest hand. Exactly 21 also picks one more person. A target who answers a question they missed dodges; a hit costs the hat, then the helmet, then the game. Every round leaves less time, and the last two draw on one question. Nobody is sent another player's cards before they are shown. The server runs the game in memory (`src/backend/battle/battle.ts`, `src/backend/battle/cards.ts`, `src/app/api/battle`), so a restart ends any game being played. The 3D is built from `battle3d/` in the main folder with `npm run battle3d`: `film.ts` (the duel and the drawing), `ring.ts` (three or more in a circle), `cards.ts` (Last Hand, built on its own) and its room `saloon.ts`, `poses.ts`, `man.ts` and `set.ts` (the town and its two skies, `LOOKS`: an eclipse for a duel, a big moon for three or more; `features/battle/battle.css` has the matching colours); never edit the built files. The figure, `man.bin`, comes from `python battle3d/sculpt.py`; its head and hands are from Blender Studio's [Human Base Meshes](https://www.blender.org/download/demo-files/) (CC0), taken out by `human.py`. The guitar notes are from the University of Iowa Musical Instrument Samples, by way of [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), trimmed, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). |
| `features/ask/ask-all.ts` | The AI answer under a search bar, from your notes and lessons. It finds the passages that fit in the browser, sends only those to `src/app/api/ask-all`, and links the answer to its sources. Spreadsheets and slides are read from what this browser has of them (`workspace-read.ts`), never from the preview in their note. The spreadsheets that fit are then read once more, all at one moment (`SheetStore.still`), and the request is made in that same moment, while no tab can save anything in them: a change that was saved before it counts, one that comes after it is too late for this question. What can't be told by then is left out: a spreadsheet that isn't here, is damaged, isn't read within six seconds, has something in another tab that isn't saved yet, or has a newer version in the account that Studio was told of. An earlier answer can have its words from what was sent for it and from the answers that went along then, so it keeps all of those places (`MState.from`: cells, or lines elsewhere), each with a sum of what was there and never the words. It goes along with the next question only while every one of them can still be seen and is the same, and the last three answers at most. Over 400 places in one thing, or 5,000 in all, the whole of a thing counts as one place, and over 200 things, or 40 spreadsheets and slides, the oldest answers don't go along. Not covered: what was changed on another device and hasn't come here, what was already sent, and a note that another tab puts in the trash or deletes in that very moment: that is in localStorage, which the browser only hands to this tab once it has finished what it is doing. `close()` ends an answer, `destroy()` the box: whoever makes a box for a while (`notes/find.ts`) has to call it. |
| `features/notes/find.ts`, `features/notes/app/find-here.ts`, `features/notes/app/spots.ts`, `features/notes/app/passages.ts` | Search in Studio's list menu: the bar, what is looked through in the open project, and how a result opens at its place (`#at=` in the address). `passages.ts` opens a PDF at the words that were found in it, from here or from Home (`#pdf=`, which is taken out of the address at once). Enter without a row chosen asks the AI, once everything was read and not when the chosen row has gone; the Ask button always asks. `find-here.ts` also reads the words of spreadsheets and slides for the filter above the list, the list of the split view and Tidy (`App.seenWords`): only while someone looks for something, one after the other, the open project first, and let go of after that. Up to 100,000 letters of one and 4 million of all; what is over that, or can't be read, is found by its name. What a note keeps of a spreadsheet or of slides is only for drawing it: never take words from it. |
| `shared/core/workspace-search.ts`, `shared/core/workspace-read.ts`, `features/projects/find-all.ts` | The search behind Home and Studio. `workspace-read.ts` takes the words out of what this browser has: notes, lessons, tasks, spreadsheets, slides, canvases, quotes and file names, never what is inside a file. `workspace-search.ts` compares them, decides what comes first and cuts the excerpt; it also puts what `features/pdf-search/pdf-find.ts` finds inside PDFs in the same order (`merge`), without reading it itself. `find-all.ts` is the list for Home. Nothing that is typed leaves the page, and nothing read is stored. What is hidden in a spreadsheet or on slides is never found: when the book or the slides themselves aren't in this browser only their title, tags and place are, because the preview in their note can be older than what was hidden since. A spreadsheet that is open on this page is no proof either: what is saved in this browser is read each time, with what is newer on the page, and when that is gone, damaged or can't be read, nothing of it is found (`told` in `sheet-store.ts`). Only one that was made on this page and isn't saved yet counts as it is. What was read of a note also says which files it names (`uses`), so that only those notes are read again when a file gets another name, goes or comes back. What was read stays in memory until the page closes or someone signs out, up to `keep`, 24 million as `size()` counts: two bytes for each UTF-16 unit of the text as it is compared. That is an estimate to stop at, not the memory the browser uses, which `bench-search.mts` measures. On Home, Enter opens what was chosen or fits best, and the AI is only asked in its own mode or when Ask AI was chosen. |
| `features/pdf-search/` | The words inside PDFs: read in a worker, kept in this browser only (IndexedDB `hub-pdf-search`), off until someone turns it on in Settings. Only what can be seen on a page is read. `HubPdfSearch` is what other scripts use. The search bars of Home and Studio use it through `PdfFind` (`pdf-find.ts`), which asks, checks each file again, orders and throws away in one place for both; the pages only say which project and where a file is. Passages are never put into `workspace-read.ts`, a note or a preview, and the AI never gets anything of them. See [PDF-SEARCH.md](PDF-SEARCH.md) before changing it: when pages are read differently, `MADE` has to go up. |
| `features/quiz/quiz.ts`, `features/quiz/quiz.css` | The quiz and exam engine: question types, the drag-and-drop circuit builder, marking and saved progress. |
| `logo.svg`, `favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-*.png`, `site.webmanifest` | Site icons and the install manifest. |
| `robots.txt`, `sitemap.xml`, `assets/og/` | For search engines and link previews. Each page's description, canonical link and share image are in its `<head>`. |
| `assets/` | Pictures of the site itself. |

## Running it

Needs Node 22 or newer.

```bash
cp .env.example .env.local   # then fill in GEMINI_API_KEY (for Ask first)
npm install
npm run dev                  # http://localhost:3100, reloads on change
```

For the real server:

```bash
npm run build
PORT=3100 npm start
```

Keep it running with `pm2 start npm --name study-hub -- start` or a systemd service. Port 3000 is already used by the PhumiYerng API.

In `.env.local`, set `ALLOWED_ORIGINS` to the addresses people use, comma-separated, for example `https://spacebar.chanraksa.com,http://localhost:3100`.

Put HTTPS in front with Caddy (`spacebar.chanraksa.com { reverse_proxy localhost:3100 }`), nginx, or a Cloudflare Tunnel, and point the domain's DNS at that server. Ask first needs the microphone, and browsers only allow the microphone on `https://` or `localhost`.
