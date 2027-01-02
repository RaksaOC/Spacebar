# The search in PDFs

Spacebar can find words inside the PDFs that are in this browser. The engine for it reads PDFs, keeps what it read, looks things up, and has a switch in Settings. Since version 2.1 the search bars of Home and Studio use it: what is in a PDF stands in the same list as notes, tasks and slides, with its page, and opens there. [In the search bars](#in-the-search-bars) says how.

What it promises, in this order:

1. Nothing of a PDF leaves the browser: not its words, not what someone looks for, not what was found.
2. Words that a reader can't see in a PDF are never found, shown or kept.
3. What one person's PDFs say is never there for the next person on the same computer.
4. The PDFs themselves are never changed, and never downloaded for the search.

It is off until someone turns it on. Until then a page loads only the small `pdf-search.js`, which reads one entry of localStorage and does nothing else, and Home and Studio `pdf-find.js`, which then only passes the words on to the search of the workspace.

## How it is put together

```
 page (Home, Studio, Settings)                          workers (one file, pdf-worker.ts)
┌──────────────────────────────────┐
│ pdf-search.ts   window.HubPdfSearch                  ┌────────────────────────────────────┐
│   │ loads, when it is on         │  a PDF, one job   │ the reader: one PDF at a time      │
│   ▼                              │ ────────────────► │  pdf-extract.ts    page by page    │
│ pdf-lifecycle.ts                 │                   │  pdf-visibility.ts what can be seen│
│   which PDFs, when, whose        │ ◄──────────────── │  pdf-normalize.ts  how it compares │
│   │            │                 │  "page 12 of 80"  │  pdf-index.ts      letters, packing│
│   │ HubFiles   │ a question      │                   └──────────────┬─────────────────────┘
│   │ (the files)└──────────────── │ ───────┐                         │ writes
│   │                              │        ▼                         ▼
│ pdf-passage.ts                   │  ┌───────────────────┐   ┌──────────────────────────┐
│   a result, marked in the viewer │  │ the finder:       │ ◄─│ pdf-storage.ts           │
└──────────────────────────────────┘  │ pdf-query.ts      │   │ IndexedDB hub-pdf-search │
             ▲        results         └─────────┬─────────┘   └──────────────────────────┘
             └──────────────────────────────────┘
```

| File in `src/frontend/features/pdf-search` | What it does |
| --- | --- |
| `pdf-search.ts` | The only part every page loads. `window.HubPdfSearch`, the switch, and loading the rest. |
| `pdf-lifecycle.ts` | Which PDFs are read and when; what happens when one changes, goes or comes back, or someone else signs in; the public functions. Everything from outside comes in through one object (`World`), so the tests can play several tabs and people. |
| `pdf-worker.ts` | The worker. One reads, another one of the same file searches, so that a search never waits for a page that is being read. |
| `pdf-extract.ts` | Opens a PDF with the viewer's own pdf.js and turns a page into words, in blocks. |
| `pdf-visibility.ts` | Which letters of a page can be seen. |
| `pdf-normalize.ts` | How words are compared, the excerpt, and where in a page something was. |
| `pdf-index.ts` | The index of three letters, and how a page is packed. No database in it. |
| `pdf-storage.ts` | The database: every write checks who it is for and whether it is still wanted. |
| `pdf-query.ts` | Finds things: candidates from the index, checked against the words of each page. |
| `pdf-passage.ts` | Opens a result at its words in the viewer. |
| `pdf-find.ts` | `window.PdfFind`: the search in PDFs next to the one of the workspace, for both search bars. The only part that Home and Studio talk to. |

What belongs to one page only is with that page: Home's list in `features/projects/projects.ts` and `find-all.ts`, Studio's in `features/notes/app/find-here.ts`, and opening a passage in `features/notes/app/passages.ts`. How both kinds of results become one list is in `shared/core/workspace-search.ts` (`merge`, `some`, `say`).

The types are in `src/frontend/models/pdf-search.ts` and `workspace-search.ts`. The switch and the numbers in Settings are `pdfs()` in `features/settings/settings.ts`.

## Reading a page

`pdf-extract.ts` reads one page, hands it over and lets it go; the whole text of a PDF is never in memory at once.

- **The same letters as the viewer.** Places are counted in the viewer's own text (`item.str`, one after the other). That is what makes it possible to open a result at its words.
- **Blocks.** Pieces that go on from each other become lines, and lines become blocks. A wide gap, another size or direction, or something in between that can't be seen begins a new block. Nothing is ever found across two blocks, so two columns, or the two sides of a black bar, never make a phrase.
- **What isn't certain is left out, and it is said.** A PDF with something left out is `partial`, and `getDocumentStatus` says why and on how many pages: `hidden`, `unsure`, `khmer`, `image`, `slow`, `big` or `broken`. An image-only page in a document with readable text counts as incomplete coverage. A blank page does not. A document made entirely of images remains `no-text`.

### Khmer

PDFs often name Khmer letters wrongly: what is drawn is right, but the text in the file isn't. The viewer already puts that right from the shapes of the letters (`features/files/pdf-khmer.ts`); the search uses the same code, so both agree on every letter.

When too many signs of a page stand where no Khmer sign can, the Khmer of that page isn't kept, and the PDF is `partial` with `khmer`. Khmer that reads wrongly is never kept as if it were right. If the list of letter shapes isn't in this browser (no internet yet), the PDF waits.

Spaces between Khmer letters don't count, in the page or in the question, because PDFs put some in that nobody typed.

Tested, 25 words each (mixed with English and numbers, over line ends):

| How the PDF was made | Fonts | Found |
| --- | --- | --- |
| Printed from Chrome | Khmer MN, Khmer Sangam MN, Battambang, Bokor, Content, Hanuman, Kantumruy Pro, Moul, Noto Sans Khmer, Noto Serif Khmer, Siemreap | all |
| With wrong names, as Word writes them | the same without the two of the Mac | all, but for the word សង្គ្រាម in Content and Siemreap, which the viewer misreads too |
| The Mac's own PDFs (Quartz) | Khmer MN, Khmer Sangam MN | all |

Other fonts and other programs may do worse. That isn't known, and nothing here says that all Khmer PDFs work.

## Words that can't be seen

A PDF can hold words that no reader sees: under a black bar, white on white, outside the page, on a layer that is off. A search that finds them gives away what someone meant to hide. So a letter only counts when its ink can be pointed at. The page is drawn three times:

- **A**: as it is shown
- **B**: without the letters in question
- **C**: only those letters, with nothing over them

A letter is seen where C has ink and A differs from B there, for at least 70% of its ink. Whatever hides a letter makes A and B the same, so the code doesn't have to know how it was hidden. Letters drawn over other letters are looked at in layers. What can't be told apart isn't seen.

This happens before anything is saved. What is hidden is in no record of the database: not in the words, the index, the excerpt or a message of an error. `browser-pdf-search.mts` makes a PDF with words hidden in many ways and looks for them in every record of every database, in localStorage and in the caches.

**Tested and left out**: under a bar (whole, in part, half the height), under a picture, a pattern or a note; no ink; no opacity or next to none; white on white and nearly so; black on black; a layer that is off; outside the page, its crop, a clip or a form; a mask; words that are only the shape of a clip or a mask; words under other words; solid blocks from a font; smaller than 2 points in either direction; the invisible words of a scan.

**What it can't promise**

- It looks at ink, not at meaning. A PDF can draw an "a" and call it "b". Letters that stand for others can only be noticed for Khmer, where they are read from their shapes.
- A very light grey counts as seen from a difference of 36 in 255 on. Someone with poor eyes or a poor screen may not see it.
- It decides with the same pdf.js as Spacebar's viewer. Another viewer might show a page differently.
- A bar that is only a little see-through hides nothing for it, as it hides nothing for a reader.

**So these PDFs aren't searchable, or only in part**: scans, also those with words behind them; PDFs whose pages are pictures, which Spacebar's own export can make; PDFs with a password; pages with a picture that can't be drawn (it could hide anything); vertical writing; more than 200,000 letters on one page; pages that take longer than 12 seconds.

The three visibility passes reuse one drawing surface. Each pixel snapshot is independent. For untagged ASCII using only fallback fonts the worker can skip the additional whole-file Khmer pass. Other documents still use the repair reader, which now checks for text markers directly in the bytes to avoid building a second full-document string.

## What is kept

A database of its own, `hub-pdf-search`. It can always be made again from the PDFs, so whatever is wrong in it is thrown away. The files are in another database (`hub-workspace`), which the search only reads.

| Store | Key | What is in it |
| --- | --- | --- |
| `meta` | name | whose it is, the limit, and the update counter (`epoch`) and the number of explicit clears (`clears`) |
| `docs` | file id | a PDF that was read, or why it wasn't: version, `gen`, pages, state. No name of a file |
| `jobs` | file id | PDFs that wait, and the next page of each |
| `pages` | `[gen, page]` | the words of one page, where they are in the viewer, packed (deflate), with a checksum |
| `parts` | number | which pages a part of the index has, and the first letters of its blocks |
| `grams` | `[part, n]` | a block of the index |

`gen` is one reading of one version of one PDF. Pages are written under it while it goes on, and count only when the row in `docs` names it. That is one write, so a PDF is found completely or not at all. What no row names is swept up.

Every write looks in the same transaction whether the database is still this person's and whether the job is still the one that was begun, and at the page it has to go on with. A job that is late, or a second tab, can't write into something newer.

**Packing.** Each page is packed by itself. To check a page, only that page is unpacked. A damaged one hurts no other.

**The index.** All sets of three letters next to each other (`trigrams`), in parts of up to 256 pages. So a page is one byte; three letters that are on 32 pages or more have one bit for each page instead. They are in order, in blocks of 256, and a search reads only the blocks it needs. Small PDFs share a part: they are put together after reading (`tidy`), so that a search has few parts to look in.

**Phrase lookup.** Each page also records a Bloom filter for sequences with two characters on either side of a space. The three positions per sequence share a range of 4,096 keys above the 48-bit trigram keys. The worker checks these keys first to skip pages where common words occur in a different order. It still verifies every match against page text. Blocks stay separate. The second pass for individual words uses their ordinary trigrams.

**Room.** 25 MiB at first (`BUDGET`); `setStorageBudget` changes it. It is looked at in the same transaction as every write. What counts is what the browser really uses: for each record a part is added for the database itself (`ROW`, `PAGE`, `BLOCK`), as measured in Chrome 159. The sum was within 3% of what the browser said for 1,000 to 10,000 pages of ordinary words, and 8% too high for made-up ones; other browsers may differ. Pages of a PDF that was taken away count until they are gone.

When there is no more room: what nobody has any more goes first, then what was read of PDFs in the trash. If that isn't enough, the PDF isn't read and says `storage-full`. **What was read of other PDFs is never thrown out for a new one.** With more room, or less to keep, it goes on by itself.

## When PDFs are read

- **New PDFs** are read by themselves while it is on, up to 20 MB and 300 pages.
- **PDFs that were there already** wait. `indexAvailable()` reads all that are in this browser, up to 50 MB and 2,000 pages. One that someone opens is read too.
- **Only in the account**: says `cloud-only`, with its size, and is never fetched for the search.

One tab does it, the one that has the lock `hub-pdf-index`; when it goes, another goes on at the same page. One PDF at a time, the one that someone opened first. After each page there is a rest of a quarter of the time it took, and while someone types, clicks, scrolls or searches it waits, 2 seconds for each page at most. Pages are saved 32 at a time, or every 4 seconds.

Three worker failures since the last saved batch mark a PDF as `failed`. Pausing, going offline and handing a job to another tab leave this count unchanged. An explicit rebuild starts with a fresh allowance of three failures. A worker that says nothing for a minute is ended. When nothing is left, the worker ends after 20 seconds and its memory is free again.

| What happens | What the search does |
| --- | --- |
| Another name or folder | nothing is read again |
| New content | the old words are gone at once, the new version is read |
| In the trash | not found; restored, it is found again without reading |
| Deleted for good | not found, and all of it is swept up |
| Deleted or changed while it is read | the job stops and what it wrote goes |
| A newer version in the account | not found until that version is here |
| Turned off | the database is deleted, in every tab |
| Signed out, or someone else signs in | the database and the switch are deleted |
| Two tabs | one reads, both search; they tell each other what changed, never what is in a PDF |

Whether a PDF may be found is decided at each search, from the list of files and not from the index. That list is kept for up to 5 seconds between searches, until something changes; the final check reads the file record again and resolves its current parent project from the folder tree.

Clearing a document or the entire index increments a counter in the same database transaction. During the final file check the page compares that counter with the worker’s snapshot. A clear can cancel an outstanding search with `AbortError` even before a cross-tab message arrives. Rebuilding the same version leaves valid answers available.

## Searching

1. What was typed goes through the same changes as the pages (`normal`): small letters, quotation marks and spaces as in the search of the workspace (an accent counts: "cafe" doesn't find "café"), line ends, hyphens at a line end, Khmer spaces. Fewer than three characters can't be looked up, and it says `too-short`.
2. The index eliminates unlikely pages using phrase boundaries and trigrams in small batches.
3. Those pages are opened in the order they are shown in (the PDF that was edited last goes first), and a page only counts when its words really say it.
4. First the phrase as typed (`tier` 4), then pages with every word somewhere (`tier` 5).

A call takes about 90 ms at most, or 30 ms once there is something to show, and opens 1,000 pages at most. When that is over it gives what it has, with `partial: true` and a `nextCursor` to go on. Common phrases may need several calls. **An empty answer with `partial: true` doesn't mean that there is nothing**. A newer search ends the one before it; so does the `signal`.

Up to 4 MB of pages and 1 MB of the index stay in the finder's memory, and are thrown away with any change. After a minute without a search the finder ends.

## In the search bars

`PdfFind.make({ words, project, scope, place })` stands between a search bar and the two searches. `words` is the search of the workspace (`WorkspaceSearch.make`), `project` says which project is looked through, and `place` where a file is, or that this page doesn't show it. It gives back the same `find`, `stop` and `clear` as the search of the workspace, and `more` and `check`.

**The workspace never waits for PDFs.** What is found in notes, tasks and the rest is shown in the same moment as without them. PDFs are asked 40 ms after the last letter, and come into the list when they are there. If the engine fails, can't be loaded or doesn't answer (5 seconds, 12 for the first answer of a page), the rest stays and it says that PDFs couldn't be searched.

**One question at a time.** New words, another project or person, closing the bar, signing out and turning it off end the one before, and whatever that still brings is thrown away, also when the same words are typed again. The steps of one question come one after the other.

### What is looked through

| | Home | Studio |
| --- | --- | --- |
| PDFs | of all projects | of the open project and its folders. The first project has the id `""`, which is not the same as none |
| Shared by someone else, in the trash, only in the account, attached to a note, a lesson's own files | no | no |
| Word, PowerPoint and Excel files, scans | only their names | only their names |
| PDFs that aren't in the index | only their names | only their names |

Studio says nothing of other projects: no name, no excerpt, no number. When some PDFs of what is looked through aren't in the index, it says so ("Some PDFs aren't indexed"), and why, if indexing is paused or the index is full. Those two are about this browser and not about a project.

### One list

- **Order**: everything is ordered by the same rules (`order` in `workspace-search.ts`): first what has the words in its name or title, then a whole phrase in the text (tier 4), then all the words somewhere (tier 5), then only some of them. Within a tier, what was edited last comes first. A PDF is no better and no worse than a note. Who answers first makes no difference.
- **Rows**: three passages of one PDF, then "Show n more matches". The name of a PDF is a result of its own, as before.
- **More**: it goes on by itself until there is enough for a screen (12 rows, or 12 steps, or 1.5 seconds), and then rests. "Search more PDFs" under the rows, next to "12 more", goes on from there, as often as someone wants, until every page was looked at. The first new passage is chosen then, wherever it comes in the list. After a failure the same place says "Try PDFs again".
- **Never a final nothing too early**: "No matches" is only said once all pages were searched. Before that it is "Nothing found so far", and the number of results has "so far" too.
- **The chosen row stays the chosen one** while more comes in. When it goes, because its file went, nothing else is chosen in its place, and Enter neither opens something else nor asks the AI.

### When something changes

In V2.1.1, file changes hide the affected passages while the browser verifies the file again. A general file change hides all PDF rows until verification finishes. Each change invalidates earlier metadata reads, including reads started by a previous notification. Only results from the current user, query and project can return.

Clearing one or all indexes signals the search bars immediately. Every batch, including the first and subsequent cursor pages, compares its clear counter with the current index revision after the file lookup. This also covers a delayed notification from another tab. Ordinary indexing progress can refresh results without clearing the list on every page.

The response field `partialDocuments` counts indexed PDFs in scope with skipped text or pages. The bar warns about those omissions even when all eligible files have an index and there are zero matches. The separate `partial` flag describes how far the current query got through the index.

### Opening a passage

A click or Enter checks ownership, scope, local availability, index status and file version. The viewer checks the target again when it is ready and after reading the words, before scrolling or marking them. If the target becomes invalid while the viewer loads, the file may already be open, but the pending jump and highlight are cancelled. Temporary marks disappear on the next click or Escape. Saved highlights stay intact. A passage uses the local file only. Clicking a filename keeps the usual file-opening behavior.

From Home the place goes along in the part of the address after `#`: `notes?file=<id>#pdf=<version>.<page>.<sum>.<from>-<length>…`, only numbers and a checksum. Studio takes it out of the address before anything else, checks every number (`WorkspaceSearch.passage`), and compares the words there with the checksum before it marks them. What was typed, the excerpt and the name of the file are in no address, history, log or message between tabs.

### What the AI gets

Nothing of it. Ask AI, its conversations and Tidy get what they got before: notes, lessons, tasks and the like, and quotes that someone saved in a note. Passages are only in the list, and are thrown away with it. `browser-workspace-pdf.mts` has a word that is only in PDFs and looks for it in everything that would be sent.

## The functions

`window.HubPdfSearch`. Those in the first four rows answer at once, all others give a promise. Where the browser can't do it (`supported` is false), they fail with `NotSupportedError`.

| | |
| --- | --- |
| `supported`, `enabled()` | whether this browser can, and whether it is on for who is here |
| `paused()` | whether reading is paused |
| `subscribe(fn)` | Calls `fn("clear")` for a document or index clear and `fn()` for ordinary updates. Returns an unsubscribe function. |
| `opened(fileId)` | someone opened this PDF: it is read before the others |
| `search(text, { projectId, fileId, limit, signal, cursor })` | `{ state, hits, hasMore, nextCursor, partial, indexedDocuments, partialDocuments, eligibleDocuments, elapsedMs, revision }`. Without `projectId` it is all projects, with `""` the first one |
| `getRevision()` | changes when a search may find something else now, and not with every page that is read. To be compared with the `revision` of an answer |
| `enable()`, `disable()` | on; off, which deletes all that was read |
| `getIndexCoverage()` | how many PDFs there are, were read, wait, are only in the account, or can't be read and why |
| `getDocumentStatus(fileId)` | one PDF: its state, the page it is at, what was left out |
| `indexAvailable()` | reads the PDFs that were there before |
| `rebuildDocumentIndex(fileId)`, `cancelIndexing(fileId?)` | reads one again; stops one, or all |
| `clearDocumentIndex(fileId)`, `clearAllPdfIndexes()` | deletes what was read; the PDFs stay, and aren't read again by themselves |
| `pauseIndexing()`, `resumeIndexing()` | |
| `getStorageUsage()`, `getStorageBudget()`, `setStorageBudget(bytes)` | |

A hit has `fileId`, `fileVersion`, `page`, `excerpt`, where the words are in it (`start`, `length`, `marks`), `tier`, `score`, and `location`. `location` is a page, places in the viewer's text, and a checksum of the words. The words themselves aren't in it.

The states of a PDF: `disabled`, `not-indexed`, `queued`, `indexing`, `indexed`, `partial`, `cloud-only`, `password-protected`, `no-text`, `unsupported`, `too-large`, `storage-full`, `paused`, `cancelled`, `failed`.

## Without internet

What was read is found without internet, in both search bars, and opens at its page; PDFs that are here are read, once the viewer and the worker were loaded in this browser one time. When a part of them is missing, the PDF stays `queued` with `offline: true`, and goes on when there is internet. It isn't marked as failed: it isn't the fault of the PDF.

## When something is wrong

| What | What happens |
| --- | --- |
| A page that can't be read | its PDF is read again, the others are found meanwhile |
| A part of the index that can't be read | the same for the PDFs in it |
| The database can't be opened | the page works, the state says `failed`, and it is tried again |
| The database is deleted by the browser | it begins again: PDFs that came since it was turned on are read by themselves, older ones when someone asks |
| The browser was closed in the middle | it goes on at the next page |
| A newer version in another tab | this tab leaves the database alone |

`SCHEMA` in `pdf-storage.ts` is the version of the database: another one starts it empty. `MADE` is the version of the code that reads: **raise it whenever a change makes a page read differently**. Version 2 of the extractor adds phrase keys and image-only page reporting. Previously indexed documents are rebuilt locally. Incomplete jobs from version 1 restart at the first page so one file cannot mix the two formats. Version 3 reads more Khmer fonts, letters stored out of order, and PDFs that only limit copying or printing.

## Tests

`npm test` runs what needs no browser. For the others, a server with a production build and a data folder that can be thrown away:

```
npm run build && DATA_DIR=/tmp/spacebar-test npx next start -p 3199
node tests/browser-pdf-index.mts http://localhost:3199                                       what is read from a page
OUTBOX=/tmp/spacebar-test/outbox node tests/browser-pdf-search.mts http://localhost:3199     all of it, with accounts and tabs
node tests/browser-pdf-offline.mts http://localhost:3199                                     without internet
OUTBOX=/tmp/spacebar-test/outbox node tests/browser-workspace-pdf.mts http://localhost:3199  the search bars of Home and Studio
```

The last one plays both pages with real PDFs: the list, its order and its pages, opening, Khmer, changes in another tab, an engine that fails, no internet, two accounts, and what the AI and the network get. `PART=1/3` in front of it runs one of three parts, to have them side by side; words behind the address run only the tests with those words in their name; `SHOTS=<folder>` keeps pictures. Without `OUTBOX` the tests with accounts are left out.

`PART=seen`, `text` or `khmer` runs one part of the first. `KHMER_FONTS=<a folder with .ttf files>` adds fonts to those of the system. `ONLY=<words of a name>` runs some of the second. All PDFs are made by the tests (`pdf-make.mts`, `khmer-pdf.mts`).

How fast it is: `node tests/bench-pdf-search.mts http://localhost:3199` with `find A`, `B`, `C` or `D` (100, 1,000, 2,000 and 10,000 pages; `hard` behind it for words that the index can rule out less), `read 200`, `big`, `full` or `home`. One at a time, with nothing else going on. `find` and `full` write the index directly, in the form the worker writes it. Its English has the words of the `README` files in `node_modules`, each as often as there.

`node tests/bench-workspace-pdf.mts http://localhost:3199` measures the search bars, from the letter to the screen: 1,000 things and 2,000 pages, with the search in PDFs off, on, and while it reads. `home` or `studio`, `computer` or `phone`, and `off`, `on` or `reading` behind it do only that; `stress` takes 10,000 pages. Both benchmarks and `bench-search.mts` are made of the same things (`bench-data.mts`).

Chrome's slower processor doesn't slow workers, only pages. So for the numbers of a phone the same search runs in the page itself. They are an emulation on a fast computer, not a measurement of a phone.

The following figures describe the original V2.0 implementation on an Apple M5 with Chrome 159 in January 2027. "First" is the time until there is a first result, or until it is certain that there is none; "each call" is what one `search()` takes:

| Pages | Room | Each call, median / p95 | First, median / p95 | Phone 4×, each call | Phone 4×, first |
| --- | --- | --- | --- | --- | --- |
| 100 in 10 PDFs | 0.4 MB | 1.3 / 5.1 ms | 1.1 / 13 ms | 3.9 / 19 ms | 3.9 / 19 ms |
| 1,000 in 50 | 3.7 MB | 5.7 / 23 ms | 7.2 / 34 ms | 18 / 47 ms | 18 / 47 ms |
| 2,000 in 100 | 7.4 MB | 7.8 / 35 ms | 13 / 91 ms | 23 / 99 ms | 23 / 115 ms |
| 10,000 in 500 | 36.5 MB | 12 / 53 ms | 31 / 94 ms | 32 / 99 ms | 32 / 305 ms |

To find every place of the most common words takes longer: at 2,000 pages a median of 41 ms and a p95 of 1.1 s, in steps, and the page is free all the time. 25 MB is room for about 6,800 such pages. Reading took 16 ms a page with its rests, for simple pages of text; pages with many pictures take longer.

### V2.0.1 measurements

The production build on the same model of computer and Chrome version met the first-result p95 targets of 50 ms on desktop and 100 ms with 4× CPU throttling. These tests write a synthetic index directly. They include queries that have no results. The desktop test runs in the finder worker and the throttled test runs in the page.

| Pages | Desktop first, median / p95 | Throttled first, median / p95 | Desktop all results, p95 | Browser storage |
| --- | --- | --- | --- | --- |
| 2,000 | 12.3 / 34.5 ms | 21.6 / 40.6 ms | 811 ms | 8.7 MiB |
| 10,000 | 30.1 / 42.3 ms | 27.8 / 71.8 ms | 2,146 ms | 42.9 MiB |

The 10,000-page stress test raises the budget to 400 MiB for that run only. The extra phrase keys cost about 16% more space on these data. With the default 25 MiB budget, the full-index test stored 291 documents (5,820 pages) and left 409 documents waiting. The estimate was 24.9 MiB and Chrome counted 25.2 MiB. Actual capacity depends on the text.

For a generated 48.4 MiB PDF with 60 illustrated pages, the increase in peak renderer memory fell from 456 MiB to 273 MiB in a minimal test page using the same workers. On the production page it rose by 237 MiB during indexing and fell below the starting level after the worker stopped. These are sampled process measurements. This file still requires a manual request to index.

### V2.1 measurements

The same Apple M5 and Chrome 159 (headless), a production build, 2 January 2027, one run at a time with nothing else going on. `bench-workspace-pdf.mts` types into the real search bars and measures from the letter to the frame that shows the result. "Phone" is a small window with the page's processor made 4 times slower: an emulation, and Chrome doesn't slow the worker that searches the PDFs.

**Everything but PDFs**, 65 searches each, median / p95 in ms. 1,000 things (700 notes, 150 task boards, 100 spreadsheets, 50 presentations) and 100 PDFs with 2,000 pages:

| | V2.0.1, off | V2.1, off | V2.1, on | V2.0.1, while a PDF is read | V2.1, while a PDF is read |
| --- | --- | --- | --- | --- | --- |
| Home, computer | 14.6 / 19.3 | 14.6 / 18.7 | 17.5 / 19.9 | 12.9 / 19.2 | 16.4 / 19.4 |
| Home, phone | 40.9 / 49.5 | 42.2 / 52.1 | 43.1 / 50.2 | 42.8 / 55.0 | 47.3 / 59.9 |
| Studio, computer | 17.5 / 19.2 | 17.5 / 18.5 | 16.2 / 18.1 | 13.9 / 19.0 | 17.0 / 18.2 |
| Studio, phone | 39.8 / 50.4 | 39.5 / 50.4 | 38.6 / 49.7 | 47.1 / 59.1 | 45.8 / 58.3 |

The target is a p95 under 100 ms.

**PDFs**, until the first passage is on the screen or it is certain that there is none, 48 searches each, median / p95 in ms. 40 ms of it are the pause after the last letter, and up to 17 ms the wait for the next frame:

| | 2,000 pages | 2,000 pages, while another PDF is read | 10,000 pages |
| --- | --- | --- | --- |
| Home, computer | 52.7 / 85.7 | 52.8 / 134 | 101 / 169 |
| Home, phone | 72.1 / 101 | 87.7 / 166 | 117 / 204 |
| Studio, computer | 66.8 / 83.9 | 52.9 / 118 | 85.4 / 154 |
| Studio, phone | 67.4 / 90.2 | 71.6 / 169 | 104 / 202 |

**With 10,000 pages** everything but PDFs had a p95 of 19.6 ms on Home and 18.2 ms in Studio (20.2 and 19.8 with PDF search off). On the phone it was 70.2 and 64.4 ms (52.6 and 57.0 off), the only clear difference that having it on makes.

**The engine by itself** (`bench-pdf-search.mts`), first result or certain that there is none, against its targets of 50 ms and 100 ms:

| Pages | Worker, median / p95 | Phone, in the page, median / p95 | All results, p95 |
| --- | --- | --- | --- |
| 2,000 | 11.1 / 32.5 ms | 19.7 / 38.3 ms | 814 ms |
| 10,000 | 30.0 / 40.9 ms | 29.1 / 69.2 ms | 2,092 ms |

**Going on and stopping**, 2,000 pages. All 707 places of "motion" took 0.43 s on Home and 0.81 s in Studio, 33 and 64 ms for each "Search more PDFs" (median), and 234 and 204 ms on the phone. All 13,897 places of "and" took 1.8 s on Home and 4.8 s in Studio, there with 33 tasks over 50 ms, because every row is drawn again with each step. Other words typed in the middle of a search had their PDFs after a p95 of 82 ms on both. An emptied bar was empty within 24 ms, and no passage came afterwards. Ordinary searches had no task over 50 ms on a computer; on the phone three at most in a run, in Studio, up to 57 ms (V2.0.1: three, up to 65 ms).

**Memory and room.** The index takes 8.5 MB for 2,000 pages and 42.2 MB for 10,000, as before: nothing else is stored. The page's own memory is the same with PDF search on (Home: 24.8 MB, V2.0.1 24.4 MB). The worker that searches is new on these pages: after 65 searches Home's process with its workers had 444 MB, and 366 MB in V2.0.1, where nothing searched PDFs there. Opening, searching and closing 30 times left no listener, element or closed bar behind.

### V2.1.1 Studio continuation benchmark

On an Apple M5 with headless Chrome 159, the same 1,000-item workspace and 2,000 generated PDF pages were measured in isolated production builds with `node tests/bench-workspace-pdf.mts <server> studio computer on`. These are single runs on desktop.

| Measurement | V2.1 | V2.1.1 |
| --- | ---: | ---: |
| All 13,897 matches for “and” | 5.62 s | 1.71 s |
| “Search more PDFs” for “and”, p95 | 368.4 ms | 83.2 ms |
| Main-thread tasks over 50 ms during “and” | 40 | 0 |
| All 707 matches for “motion” | 0.84 s | 0.42 s |
| First PDF result or confirmed absence, warm p95 | 85.7 ms | 85.2 ms |

Studio continues the PDF cursor without rerunning ordinary search, reuses unchanged rows and uses stable passage keys for deduplication. Closing the bar releases the result lists. The `v211` cases in `tests/browser-workspace-pdf.mts` exercise delayed reads, viewer startup, partial documents and collection of old results in Chrome.

### V2.1.2 reliability and compatibility

Studio keeps the requested PDF selected while it checks the file and index, even if account startup finishes during the check. The existing checks for identity, project, version and deletion still apply. Browsers without the CSS Custom Highlight API open the right page and explain why the words could not be marked.

Each visit owns its PDF workers, input listeners and pending Web Lock. Leaving the page cancels the pending lock and releases those resources. Returning through browser history starts a fresh visit. If the browser refuses the lock, Settings reports that indexing is unavailable. A failed preference write rejects the action so Settings can show the failure.

The device storage estimate is optional. Without it, the index budget and actual browser quota still apply, but Spacebar cannot check free device space in advance. If raw deflate is missing from either stream API, pages use the existing uncompressed format and may fill the budget sooner.

Some temporary WebKit sessions reject every Blob write to IndexedDB. Only for that specific error, the file store retries with an ArrayBuffer in the same file record, up to the account's single-file limit (50 MiB by default). The viewer, indexer and sync still receive Blobs. This fallback can use more memory when listing large files. It does not retry quota failures, create a second stored copy or make private sessions persistent.

Run the focused browser checks against an isolated production server with `node tests/browser-workspace-pdf.mts http://localhost:3199 compatibility`. The two stream compatibility cases run with `npm test`. For a browser check, open a Home result while account startup is still pending, return through history several times, replace the PDF in another tab and verify that only the new words match. Also test a temporary WebKit profile and a persistent one.

## What it doesn't do

Reading scans (OCR), search by meaning, Word, PowerPoint and Excel files, recordings, PDFs that someone else shared, the filter above Studio's list, and keeping the index in the account. The AI is given nothing of it, on purpose: what a PDF says must not go to the AI because of a search.

Known limits of the search bars:

- All passages that someone went on to stay in memory until the words change or the bar is closed. With "Search more PDFs" pressed to the end, a very common word in thousands of pages is thousands of short excerpts.
- While a PDF is replaced or the index cleared in the very moment of a search, that search begins again, three times at most; then it says that not everything was searched and offers to try again.
- A passage with more than 400 places opens at its page, without marks.
- When the letters on a page can't be matched any more, the page opens and it says that the exact words couldn't be marked.
