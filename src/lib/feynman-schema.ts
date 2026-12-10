import { z } from "zod";

/**
 * Shared by the Trigger.dev task (validates the LLM output) and the ingest
 * route (validates the payload before it touches SQLite). Keep it free of
 * Node/Next-only imports so both bundles can use it.
 */

export const storySlideSchema = z.object({
  step_label: z.string().min(1),
  headline: z.string().min(1),
  body: z.string().min(1),
  feynman_callout: z.string().min(1),
  accent_color: z.enum(["yellow", "mint", "sky", "coral"]).catch("yellow"),
});

export const jargonTermSchema = z.object({
  term: z.string().min(1),
  plain_definition: z.string().min(1),
  analogy: z.string().min(1),
});

export const teachBackSchema = z.object({
  question: z.string().min(1),
  ideal_answer: z.string().min(1),
});

export const feynmanNoteSchema = z.object({
  category: z.string().min(1).catch("Research"),
  read_minutes: z.coerce.number().int().min(1).max(30).catch(3),
  tldr: z.string().min(1),
  mental_model: z.string().min(1),
  story_slides: z.array(storySlideSchema).min(3).max(6),
  lecture_markdown: z.string().min(1),
  jargon_glossary: z.array(jargonTermSchema).max(12),
  teach_back_checks: z.array(teachBackSchema).min(1).max(6),
});

export const paperMetaSchema = z.object({
  paperId: z.string().min(1).max(200),
  title: z.string().min(1),
  authors: z.array(z.string()),
  year: z.number().int().nullable(),
  citationCount: z.number().int().nonnegative(),
  abstract: z.string().min(1),
  pdfUrl: z.string().min(1),
});

export const ingestSchema = paperMetaSchema.merge(feynmanNoteSchema);

export type FeynmanNote = z.infer<typeof feynmanNoteSchema>;
export type PaperMeta = z.infer<typeof paperMetaSchema>;
