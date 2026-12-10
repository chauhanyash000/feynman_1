<div align="center">

<img src="docs/banner.svg" alt="feynman.lens" width="100%"/>

<br/>

![Next.js](https://img.shields.io/badge/Next.js-16-0A0A0A?style=for-the-badge&logo=nextdotjs&logoColor=FFFFFF&labelColor=0A0A0A&color=D4AF37)
![React](https://img.shields.io/badge/React-19-0A0A0A?style=for-the-badge&logo=react&logoColor=D4AF37&labelColor=0A0A0A&color=FFFFFF)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-0A0A0A?style=for-the-badge&logo=typescript&logoColor=FFFFFF&labelColor=0A0A0A&color=C8102E)
![CrewAI](https://img.shields.io/badge/CrewAI-Agents-0A0A0A?style=for-the-badge&logoColor=FFFFFF&labelColor=0A0A0A&color=D4AF37)
![Trigger.dev](https://img.shields.io/badge/Trigger.dev-v3-0A0A0A?style=for-the-badge&logoColor=FFFFFF&labelColor=0A0A0A&color=C8102E)
![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-0A0A0A?style=for-the-badge&logo=sqlite&logoColor=D4AF37&labelColor=0A0A0A&color=FFFFFF)

### Turn dense research papers into plain-English visual stories.

**Search a paper. Three AI agents break it down. Read it like a comic-strip lecture.**

</div>

---

## <img src="https://img.shields.io/badge/-01-C8102E?style=flat-square" height="20"/> What is feynman.lens?

**feynman.lens** takes any paper from [Semantic Scholar](https://www.semanticscholar.org/) and rewrites it using the **Feynman Technique**: explain it so simply that a curious 14-year-old gets it, with no unexplained jargon.

A team of three [CrewAI](https://www.crewai.com/) agents runs in the background on [Trigger.dev](https://trigger.dev/). Each paper becomes a **Lecture Note** with:

| | Output | What you get |
|---|---|---|
| 🟡 | **TL;DR** | A 2-sentence hook for the feed card |
| 🔴 | **Mental model** | One real-world analogy that explains the whole paper |
| ⚪ | **Story slides** | 4 to 5 step-through cards: problem, model, mechanism, impact |
| ⚫ | **Lecture note** | Full-scroll editorial reading in plain paragraphs |
| 🟡 | **Jargon glossary** | Each technical term with a plain definition and an analogy |
| 🔴 | **Teach-back checks** | Questions that make you explain the idea in your own words, with model answers |

---

## <img src="https://img.shields.io/badge/-02-D4AF37?style=flat-square" height="20"/> Features

- 🔎 **Paper search** using the Semantic Scholar Graph API (top 10 results with abstracts, citations, authors, open-access PDF links).
- 🤖 **Three-agent pipeline** (Deconstructor, Feynman Storyteller, Jargon Critic) with validated, typed output via Pydantic.
- ⚡ **Live progress** shown in a modal while the job runs, streamed with Trigger.dev realtime hooks.
- 🗂️ **Lecture Notes Feed** that lists every distilled paper with category, read time and slide count.
- 🎴 **Slide reader** with keyboard navigation (← and →), hover cards for jargon, tabs and accordions (Radix UI).
- 💾 **Local persistence** in SQLite with WAL mode. The app seeds itself with *Attention Is All You Need* on first run.
- 🧱 **Comic-card UI** with bold borders and hard offset shadows.

---

## <img src="https://img.shields.io/badge/-03-FFFFFF?style=flat-square&labelColor=0A0A0A&color=FFFFFF" height="20"/> How it works

```mermaid
flowchart LR
    A[🔎 Search<br/>Semantic Scholar] --> B[POST /api/distill]
    B --> C{Already<br/>in DB?}
    C -- yes --> H[📚 Open note]
    C -- no --> D[⚡ Trigger.dev task<br/>feynman-distill]
    D --> E[🐍 CrewAI crew<br/>python/feynman_crew.py]
    E --> F[Validated FeynmanNote JSON]
    F --> G[(SQLite<br/>lecture_notes)]
    G --> H
```

### The agent crew

| # | Agent | Job |
|---|-------|-----|
| 1 | **Research Paper Deconstructor** | Pulls out the core problem, mechanism, impact and 4 to 6 hard terms |
| 2 | **Feynman Visual Storyteller** | Builds the 4 to 5 card storyboard and the lecture note around one mental model |
| 3 | **Jargon & Gap Critic** | Audits for leftover jargon and logic gaps, then emits the final `FeynmanNote` JSON with 3 teach-back checks |

The agents run **sequentially**. The Python script prints the result between `__FEYNMAN_JSON_START__` and `__FEYNMAN_JSON_END__` markers, and the Trigger.dev task parses it from stdout.

---

## <img src="https://img.shields.io/badge/-04-0A0A0A?style=flat-square&labelColor=0A0A0A&color=0A0A0A" height="20"/> Tech stack

| Layer | Tools |
|-------|-------|
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4, Radix UI, lucide-react |
| **Background jobs** | Trigger.dev v3 (`@trigger.dev/sdk`, `react-hooks`, `python` extension) |
| **AI agents** | CrewAI, Pydantic 2, OpenAI (default model `gpt-4o-mini`) |
| **Data** | SQLite via `better-sqlite3`, Semantic Scholar Graph API |
| **Validation** | Zod |
| **Fonts** | Plus Jakarta Sans, Newsreader |

---

## <img src="https://img.shields.io/badge/-05-C8102E?style=flat-square" height="20"/> Project structure

```text
feynman_1/
├── python/
│   └── feynman_crew.py            # CrewAI agents, tasks and Pydantic schemas
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── distill/route.ts           # Starts a Trigger.dev run
│   │   │   └── papers/search/route.ts     # Semantic Scholar search proxy
│   │   ├── notes/[paperId]/page.tsx       # Note reader page
│   │   ├── page.tsx                       # Search + Lecture Notes Feed
│   │   ├── layout.tsx                     # Header, fonts, metadata
│   │   └── globals.css                    # Comic-card styles
│   ├── components/
│   │   ├── SearchAndDistill.tsx           # Search box, results, live progress modal
│   │   └── FeynmanReader.tsx              # Slides, glossary, teach-back UI
│   ├── lib/db.ts                          # SQLite schema, seed data, queries
│   └── trigger/feynman-distill.ts         # Trigger.dev task (runs the Python crew)
├── trigger.config.ts                      # Trigger.dev + Python extension config
├── requirements.txt                       # Python dependencies
├── package.json
└── .env.example
```

---

## <img src="https://img.shields.io/badge/-06-D4AF37?style=flat-square" height="20"/> Getting started

### Prerequisites

- Node.js 20 or newer
- Python 3.10 or newer
- A [Trigger.dev](https://trigger.dev/) account and project
- An OpenAI API key
- *(Optional)* a Semantic Scholar API key for higher rate limits

### 1. Install

```bash
git clone https://github.com/chauhanyash000/feynman_1.git
cd feynman_1

# JavaScript dependencies
npm install

# Python dependencies (the Trigger.dev dev runner uses .venv/bin/python)
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
|----------|:--------:|---------|
| `SEMANTIC_SCHOLAR_API_KEY` | optional | Raises Semantic Scholar rate limits |
| `OPENAI_API_KEY` | yes | Used by the CrewAI agents |
| `OPENAI_MODEL_NAME` | optional | Defaults to `gpt-4o-mini` |
| `TRIGGER_SECRET_KEY` | yes | Lets the Next.js app trigger runs |
| `APP_PUBLIC_URL` | yes | Base URL the task calls back to, for example `http://localhost:3000` |
| `INGEST_SECRET` | yes | Shared secret sent in the `x-ingest-secret` header |

Then set your project ref in `trigger.config.ts`:

```ts
project: "YOUR_TRIGGER_PROJECT_REF",
```

### 3. Run

Use two terminals.

```bash
# Terminal 1: web app
npm run dev

# Terminal 2: Trigger.dev worker
npx trigger.dev@latest dev
```

Open **http://localhost:3000**, search for a paper, and press **Distill with Feynman**.

---

## <img src="https://img.shields.io/badge/-07-FFFFFF?style=flat-square&labelColor=0A0A0A&color=FFFFFF" height="20"/> API reference

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/papers/search?q=<query>` | Returns up to 10 papers that have an abstract. Cached for 1 hour. |
| `POST` | `/api/distill` | Body: `paperId, title, abstract, pdfUrl, authors?, year?, citationCount?`. Returns `{ alreadyExists: true }` if the note exists, otherwise `{ runId, publicAccessToken, paperId }`. |

---

## <img src="https://img.shields.io/badge/-08-C8102E?style=flat-square" height="20"/> Data model

Notes live in the `lecture_notes` table of `data/feynman.db` (created on first run, git-ignored).

| Column | Type | Notes |
|--------|------|-------|
| `paper_id` | TEXT, PK | Semantic Scholar ID |
| `title`, `abstract`, `pdf_url` | TEXT | Paper metadata |
| `authors_json` | TEXT | JSON array of names |
| `year`, `citation_count` | INTEGER | |
| `category`, `read_minutes` | TEXT, INTEGER | Feed card tags |
| `tldr`, `mental_model` | TEXT | Short summaries |
| `slides_json` | TEXT | Array of `{ step_label, headline, body, feynman_callout, accent_color }` |
| `lecture_markdown` | TEXT | Full note |
| `jargon_json` | TEXT | Array of `{ term, plain_definition, analogy }` |
| `teach_back_json` | TEXT | Array of `{ question, ideal_answer }` |
| `created_at` | DATETIME | Defaults to now |

---

## <img src="https://img.shields.io/badge/-09-D4AF37?style=flat-square" height="20"/> Design system

| Swatch | Name | Hex | Used for |
|:------:|------|-----|----------|
| ![#D4AF37](https://img.shields.io/badge/%20%20%20%20%20%20-D4AF37?style=flat-square) | **Golden** | `#D4AF37` | Highlights, accents, badges |
| ![#C8102E](https://img.shields.io/badge/%20%20%20%20%20%20-C8102E?style=flat-square) | **Red** | `#C8102E` | Callouts, emphasis |
| ![#FFFFFF](https://img.shields.io/badge/%20%20%20%20%20%20-FFFFFF?style=flat-square) | **White** | `#FFFFFF` | Cards, text on dark |
| ![#0A0A0A](https://img.shields.io/badge/%20%20%20%20%20%20-0A0A0A?style=flat-square) | **Black** | `#0A0A0A` | Borders, hard shadows, text |

This palette is used for this README and banner. The app UI itself currently uses a cream background with yellow, mint, sky and coral slide accents (see `src/app/globals.css`).

---

## <img src="https://img.shields.io/badge/-10-0A0A0A?style=flat-square&labelColor=0A0A0A&color=0A0A0A" height="20"/> Known gaps

- **Missing ingest route.** `src/trigger/feynman-distill.ts` posts the finished note to `POST {APP_PUBLIC_URL}/api/notes/ingest`, but that route is not in the repo yet. It must check the `x-ingest-secret` header and call `saveLectureNote()` from `src/lib/db.ts`. Until it exists, new notes are generated but not saved.
- **`.env.example` is incomplete.** It lists only `SEMANTIC_SCHOLAR_API_KEY`. Use the table above for the full set.
- **No license file yet.**

---

## <img src="https://img.shields.io/badge/-11-D4AF37?style=flat-square" height="20"/> Roadmap

- [ ] Add the `/api/notes/ingest` route
- [ ] Search history and bookmarks
- [ ] Export notes to PDF and Markdown
- [ ] Quiz mode that grades teach-back answers
- [ ] Deploy to Vercel with a hosted database

---

<div align="center">

**Built for a hackathon with ☕ and curiosity.**

![Gold](https://img.shields.io/badge/-%20-D4AF37?style=flat-square) ![Red](https://img.shields.io/badge/-%20-C8102E?style=flat-square) ![White](https://img.shields.io/badge/-%20-FFFFFF?style=flat-square) ![Black](https://img.shields.io/badge/-%20-0A0A0A?style=flat-square)

*"If you can't explain it simply, you don't understand it well enough."* — attributed to Richard Feynman

</div>
