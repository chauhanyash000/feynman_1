import { schemaTask, metadata } from "@trigger.dev/sdk";
import { z } from "zod";
import { feynmanNoteSchema, paperMetaSchema } from "../lib/feynman-schema";

/**
 * Three-step pipeline (Deconstructor -> Feynman Storyteller -> Jargon Critic).
 * Each step is an LLM call routed through the app's /api/internal/llm route,
 * which runs on the exe.dev VM and talks to the exe.dev LLM gateway (no API key).
 */

function appUrl(): string {
  const url = process.env.APP_PUBLIC_URL;
  if (!url || url.includes("YOUR-VM")) {
    throw new Error("APP_PUBLIC_URL is not set in the Trigger.dev environment");
  }
  return url.replace(/\/$/, "");
}

async function callApp(path: string, body: unknown): Promise<Response> {
  return fetch(`${appUrl()}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-ingest-secret": process.env.INGEST_SECRET ?? "",
    },
    body: JSON.stringify(body),
  });
}

async function llm(prompt: string, system: string, maxTokens = 4096): Promise<string> {
  const res = await callApp("/api/internal/llm", { system, prompt, maxTokens });
  if (!res.ok) {
    throw new Error(`LLM relay failed with ${res.status}: ${(await res.text()).slice(0, 500)}`);
  }
  const { text } = (await res.json()) as { text: string };
  return text;
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("No JSON object found in model output");
  return JSON.parse(text.slice(start, end + 1));
}

const SYSTEM = {
  deconstructor:
    "You are a Research Paper Deconstructor: a sharp PhD researcher who strips away academic fluff and extracts the core thesis, mechanism, and hardest jargon.",
  educator:
    "You are a Feynman Visual Storyteller. You combine Richard Feynman's first-principles clarity with punchy, step-by-step visual storytelling that a curious 14-year-old can grasp immediately.",
  critic:
    "You are a ruthless Jargon & Gap Critic. You eliminate hand-wavy logic, decode every technical term, and write teach-back self-checks. You reply with a single valid JSON object and nothing else.",
};

const JSON_SHAPE = `{
  "category": "short 1-2 word topic tag, e.g. 'AI & LLMs'",
  "read_minutes": 3,
  "tldr": "2-sentence plain-English hook",
  "mental_model": "the single core real-world analogy for the whole paper",
  "story_slides": [
    {
      "step_label": "e.g. '1. THE PROBLEM'",
      "headline": "punchy 5-10 word headline",
      "body": "2-3 short sentences, zero unexplained jargon",
      "feynman_callout": "one-sentence 'Think of it like...' analogy",
      "accent_color": "yellow | mint | sky | coral"
    }
  ],
  "lecture_markdown": "clean editorial lecture note, plain paragraphs separated by blank lines",
  "jargon_glossary": [{ "term": "", "plain_definition": "", "analogy": "" }],
  "teach_back_checks": [{ "question": "", "ideal_answer": "2-3 sentence model answer" }]
}`;

export const feynmanDistill = schemaTask({
  id: "feynman-distill",
  maxDuration: 600,
  retry: { maxAttempts: 2 },
  schema: paperMetaSchema,
  run: async (payload) => {
    metadata.set("stage", "Deconstructor is analyzing the paper...");
    metadata.set("progress", 10);

    const breakdown = await llm(
      `Analyze this research paper.\n\nTitle: ${payload.title}\nAbstract: ${payload.abstract}\n\n` +
        "Extract: (1) the core problem, (2) the breakthrough mechanism, (3) real-world impact, " +
        "and (4) 4 to 6 dense technical terms. Be concise and structured.",
      SYSTEM.deconstructor
    );

    metadata.set("stage", "Feynman Storyteller is drafting the storyboard...");
    metadata.set("progress", 40);

    const draft = await llm(
      `Paper: ${payload.title}\n\nDeconstruction:\n${breakdown}\n\n` +
        "Draft a 4-to-5 card Feynman storyboard and a clean full-scroll lecture note. " +
        "Anchor the entire explanation in one memorable real-world mental model. " +
        "Every slide needs a step label, a punchy headline, 2-3 crisp sentences, and a speech-bubble callout.",
      SYSTEM.educator
    );

    metadata.set("stage", "Jargon Critic is auditing the draft...");
    metadata.set("progress", 70);

    const auditPrompt =
      `Paper: ${payload.title}\n\nDeconstruction:\n${breakdown}\n\nDraft:\n${draft}\n\n` +
      "Audit the draft for unexplained jargon or logical leaps and fix them. " +
      "Output the final note as ONE JSON object with 4-5 story_slides, a jargon_glossary, " +
      `and 3 teach_back_checks, exactly in this shape:\n${JSON_SHAPE}`;

    let note: z.infer<typeof feynmanNoteSchema> | undefined;
    let lastError = "";
    for (let attempt = 0; attempt < 2 && !note; attempt++) {
      const raw = await llm(
        attempt === 0
          ? auditPrompt
          : `${auditPrompt}\n\nYour previous answer was invalid (${lastError}). Reply with only the corrected JSON object.`,
        SYSTEM.critic,
        6144
      );
      try {
        note = feynmanNoteSchema.parse(extractJson(raw));
      } catch (err) {
        lastError = err instanceof Error ? err.message.slice(0, 400) : "parse error";
      }
    }
    if (!note) throw new Error(`Could not produce a valid note: ${lastError}`);

    metadata.set("stage", "Packaging visual storyboard...");
    metadata.set("progress", 90);

    const ingestRes = await callApp("/api/notes/ingest", { ...payload, ...note });
    if (!ingestRes.ok) {
      throw new Error(
        `Ingest failed with ${ingestRes.status}: ${(await ingestRes.text()).slice(0, 500)}`
      );
    }

    metadata.set("stage", "Published to Lecture Notes Feed!");
    metadata.set("progress", 100);
    return { paperId: payload.paperId };
  },
});
