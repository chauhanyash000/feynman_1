import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export interface StorySlide {
  step_label: string;
  headline: string;
  body: string;
  feynman_callout: string;
  accent_color: "yellow" | "mint" | "sky" | "coral";
}

export interface JargonTerm {
  term: string;
  plain_definition: string;
  analogy: string;
}

export interface TeachBackQuestion {
  question: string;
  ideal_answer: string;
}

export interface LectureNoteRecord {
  paperId: string;
  title: string;
  authors: string[];
  year: number | null;
  citationCount: number;
  abstract: string;
  pdfUrl: string;
  category: string;
  read_minutes: number;
  tldr: string;
  mental_model: string;
  story_slides: StorySlide[];
  lecture_markdown: string;
  jargon_glossary: JargonTerm[];
  teach_back_checks: TeachBackQuestion[];
  createdAt?: string;
}

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, "feynman.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS lecture_notes (
    paper_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    authors_json TEXT NOT NULL,
    year INTEGER,
    citation_count INTEGER DEFAULT 0,
    abstract TEXT NOT NULL,
    pdf_url TEXT NOT NULL,
    category TEXT DEFAULT 'Research',
    read_minutes INTEGER DEFAULT 3,
    tldr TEXT NOT NULL,
    mental_model TEXT NOT NULL,
    slides_json TEXT NOT NULL,
    lecture_markdown TEXT NOT NULL,
    jargon_json TEXT NOT NULL,
    teach_back_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export function saveLectureNote(note: LectureNoteRecord) {
  const stmt = db.prepare(`
    INSERT INTO lecture_notes (
      paper_id, title, authors_json, year, citation_count, abstract, pdf_url,
      category, read_minutes, tldr, mental_model, slides_json, lecture_markdown,
      jargon_json, teach_back_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(paper_id) DO UPDATE SET
      category = excluded.category,
      read_minutes = excluded.read_minutes,
      tldr = excluded.tldr,
      mental_model = excluded.mental_model,
      slides_json = excluded.slides_json,
      lecture_markdown = excluded.lecture_markdown,
      jargon_json = excluded.jargon_json,
      teach_back_json = excluded.teach_back_json
  `);

  stmt.run(
    note.paperId,
    note.title,
    JSON.stringify(note.authors),
    note.year ?? null,
    note.citationCount ?? 0,
    note.abstract,
    note.pdfUrl,
    note.category ?? "Research",
    note.read_minutes ?? 3,
    note.tldr,
    note.mental_model,
    JSON.stringify(note.story_slides),
    note.lecture_markdown,
    JSON.stringify(note.jargon_glossary),
    JSON.stringify(note.teach_back_checks)
  );
}

function seedIfEmpty() {
  const count = db.prepare("SELECT COUNT(*) as c FROM lecture_notes").get() as { c: number };
  if (count.c > 0) return;

  saveLectureNote({
    paperId: "204e3073870fae3d05bcbc2f6a8e263d9b72e776",
    title: "Attention Is All You Need",
    authors: ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar", "Jakob Uszkoreit"],
    year: 2017,
    citationCount: 140000,
    abstract:
      "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.",
    pdfUrl: "https://arxiv.org/pdf/1706.03762.pdf",
    category: "AI & LLMs",
    read_minutes: 3,
    tldr: "Instead of reading a sentence slowly one word at a time, Transformers look at every word at once and spotlight which words matter most to each other.",
    mental_model:
      "Imagine a room full of detectives pinned around a corkboard of clues. Instead of passing a single flashlight one person at a time, everyone turns on the overhead lights and draws red strings between related clues simultaneously.",
    story_slides: [
      {
        step_label: "1. THE BOTTLENECK",
        headline: "Old AI had to read like a conveyor belt",
        body: "Before 2017, language models read text one word at a time from left to right. By the time they reached the end of a long paragraph, they often forgot what happened at the beginning—and you couldn't easily speed them up across GPUs.",
        feynman_callout: "Reading word-by-word is like trying to understand a mural through a drinking straw.",
        accent_color: "coral",
      },
      {
        step_label: "2. THE MENTAL MODEL",
        headline: "Every word talks directly to every other word",
        body: "The Transformer throws away the conveyor belt. Every word in a sentence looks at every other word at the exact same time and assigns a relevance score called Attention.",
        feynman_callout: "In 'The animal didn't cross the street because it was tired', Attention instantly links 'it' back to 'animal'.",
        accent_color: "yellow",
      },
      {
        step_label: "3. MULTI-HEAD FOCUS",
        headline: "Run several spotlights in parallel",
        body: "One spotlight isn't enough for rich language. Multi-Head Attention runs multiple spotlights simultaneously: one tracks grammar, another tracks who is doing what, and another tracks tone.",
        feynman_callout: "Think of a film crew where separate cameras track the actor's face, hands, and background at once.",
        accent_color: "sky",
      },
      {
        step_label: "4. WHY IT WON",
        headline: "Massive speed unlocked modern LLMs",
        body: "Because all words are processed in parallel instead of in a line, researchers could suddenly train models on internet-scale text in days instead of years—sparking GPT, Claude, and Gemini.",
        feynman_callout: "Parallelism turned language AI from a slow bicycle into a multi-lane highway.",
        accent_color: "mint",
      },
    ],
    lecture_markdown:
      "Before Transformers, AI read sentences sequentially—word by word. That created two huge problems: long-term memory faded quickly, and training was painfully slow because step 10 had to wait for step 9.\n\nThe Transformer replaced sequential reading with Self-Attention. Every word computes how strongly it relates to every other word in the sentence in one parallel sweep. By running multiple attention heads in parallel, the model captures grammar, meaning, and context simultaneously.\n\nBecause this design maps cleanly onto modern GPUs, it unlocked the scale behind every major large language model today.",
    jargon_glossary: [
      {
        term: "Self-Attention",
        plain_definition: "A scoring mechanism where each word decides how much focus to place on every other word in the sentence.",
        analogy: "Highlighting only the keywords on a page that answer your current question.",
      },
      {
        term: "Multi-Head Attention",
        plain_definition: "Running several independent attention mechanisms at once to capture different relationships.",
        analogy: "Having a grammar editor, a fact-checker, and a story editor read the same page simultaneously.",
      },
      {
        term: "Recurrence",
        plain_definition: "Processing inputs strictly one step after another, passing a compressed summary forward.",
        analogy: "A game of telephone where each person only hears what the previous person whispered.",
      },
    ],
    teach_back_checks: [
      {
        question: "Why did sequential models struggle with long paragraphs?",
        ideal_answer:
          "Because they processed one word at a time and squeezed earlier context into a fixed memory state, causing early details to fade and blocking parallel GPU training.",
      },
      {
        question: "What problem does Multi-Head Attention solve compared to a single attention score?",
        ideal_answer:
          "A single spotlight can only focus on one kind of relationship at a time. Multiple heads let the model simultaneously track pronouns, grammar, and meaning.",
      },
    ],
  });
}

seedIfEmpty();

export function listLectureNotes(): LectureNoteRecord[] {
  return db
    .prepare("SELECT * FROM lecture_notes ORDER BY created_at DESC LIMIT 30")
    .all()
    .map(hydrateRow);
}

export function getLectureNote(paperId: string): LectureNoteRecord | null {
  const row = db.prepare("SELECT * FROM lecture_notes WHERE paper_id = ?").get(paperId);
  return row ? hydrateRow(row) : null;
}

function hydrateRow(row: any): LectureNoteRecord {
  return {
    paperId: row.paper_id,
    title: row.title,
    authors: JSON.parse(row.authors_json),
    year: row.year,
    citationCount: row.citation_count,
    abstract: row.abstract,
    pdfUrl: row.pdf_url,
    category: row.category,
    read_minutes: row.read_minutes,
    tldr: row.tldr,
    mental_model: row.mental_model,
    story_slides: JSON.parse(row.slides_json),
    lecture_markdown: row.lecture_markdown,
    jargon_glossary: JSON.parse(row.jargon_json),
    teach_back_checks: JSON.parse(row.teach_back_json),
    createdAt: row.created_at,
  };
}
