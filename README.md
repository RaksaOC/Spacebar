<div align="center">

<img src="public/icon-192.png" width="96" alt="">

# SPACEBAR

**Notes, drawings, slides and lessons. All in one place.**

[**Open Spacebar**](https://app.spacebar.chanraksa.com) · [See what it does](https://spacebar.chanraksa.com) · [Report a bug](../../issues/new/choose)

<img src="docs/images/home.webp" alt="The Spacebar home page: a helmet in space with projects around it as planets">

</div>

Your lecture is in one app, the diagram in another, the slides in a third and the quiz nowhere. Spacebar is the one key for all of it. Start as a guest, without an account.

## Notes that do things

Columns, boxes, tables, equations, diagrams. Code that runs, with the answer right under it. Type `/` to add anything. Paste a mess and let the AI turn it into something you can read, and see every change before you keep it.

<img src="docs/images/lab.webp" alt="A lab report with an equation, a table and Python that runs">

## A canvas with no edges

Shapes, arrows that follow, sticky notes, charts, tables, handwriting. Pick any part and download it as a picture or a PDF, or turn the whole board into slides.

<img src="docs/images/board.webp" alt="A canvas with a flow, sticky notes, a table and a chart">

## Slides that already look good

Pick a look, change your mind, present. Your phone is the remote.

<img src="docs/images/talk.webp" alt="A slide deck being edited">

## PDF in, lesson out

Drop in a PDF and get a whole lesson: chapters to read, things to try, questions that tell you why, and an exam that says what to read again.

<img src="public/assets/landing/lesson-dark.webp" alt="A lesson about throwing things, with a graph you can move">

## Quiz at high noon

Any lesson becomes a game. Duel one friend, or sit down with up to 40 for Last Hand, where whoever is closest to 21 shoots.

<img src="docs/images/battle.webp" alt="Class battle being played: a duel, then a round of cards">

## And also

- **Your phone is the camera.** Scan a code, take a photo, and it lands in the note on your computer.
- **Talk.** A voice note becomes words.
- **Sit anywhere.** A focus timer with a view, a soft sound and a small friend.
- **Tidy.** Dump your loose notes in and watch them get sorted.
- **18 looks**, light and dark.
- **Works offline**, and on every device you sign in on.

---

## For developers

TypeScript all through: plain HTML, CSS and small scripts in the browser, with a [Next.js](https://nextjs.org) server around them. Accounts and notes live in SQLite. The 3D is WebGL and Three.js. No front-end framework.

You need Node 22 or newer.

```bash
git clone https://github.com/RaksaOC/Spacebar.git
cd Spacebar
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3100. Everything but the AI works without a key; `.env.example` says what each setting is for.

| Folder | What is in it |
|---|---|
| `src/frontend/` | What runs in the browser: a folder per feature, and what they share |
| `src/backend/` | The work on the server: notes, lessons, accounts, files, battle |
| `src/models/` | What a note, a lesson, a file or a task is, for both sides |
| `src/app/api/` | The routes |
| `public/` | One HTML file per page, and pictures |
| `desktop/` | The desktop app (Electron). Without an account everything runs and stays on the computer; signed in it shows the live site and syncs. A tag like `v1.0.0` builds its installers |

Merging to `main` builds a Docker image and puts it live.

[How it is built](docs/DEVELOPING.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Credits](https://spacebar.chanraksa.com/credits)

Made by [Chanraksa](https://github.com/RaksaOC) and [Rotana](https://github.com/cheyrotana).
