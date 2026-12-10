import { schemaTask, metadata } from "@trigger.dev/sdk";
import { python } from "@trigger.dev/python";
import { z } from "zod";

export const feynmanDistill = schemaTask({
  id: "feynman-distill",
  schema: z.object({
    paperId: z.string(),
    title: z.string(),
    authors: z.array(z.string()),
    year: z.number().nullable(),
    citationCount: z.number(),
    abstract: z.string(),
    pdfUrl: z.string(),
  }),
  run: async (payload) => {
    metadata.set("stage", "CrewAI Deconstructor & Feynman Educator are analyzing the paper...");
    metadata.set("progress", 25);

    const result = await python.runScript(
      "./python/feynman_crew.py",
      [JSON.stringify({ title: payload.title, abstract: payload.abstract })],
      {
        env: {
          OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
          OPENAI_MODEL_NAME: process.env.OPENAI_MODEL_NAME ?? "gpt-4o-mini",
        },
      }
    );

    metadata.set("stage", "Jargon Critic finished audit. Packaging visual storyboard...");
    metadata.set("progress", 80);

    const match = result.stdout.match(
      /__FEYNMAN_JSON_START__\s*([\s\S]*?)\s*__FEYNMAN_JSON_END__/
    );
    if (!match) {
      throw new Error(`CrewAI JSON parse failed. stderr: ${result.stderr}`);
    }

    const note = JSON.parse(match[1]);

    const ingestRes = await fetch(`${process.env.APP_PUBLIC_URL}/api/notes/ingest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-ingest-secret": process.env.INGEST_SECRET ?? "",
      },
      body: JSON.stringify({
        paperId: payload.paperId,
        title: payload.title,
        authors: payload.authors,
        year: payload.year,
        citationCount: payload.citationCount,
        abstract: payload.abstract,
        pdfUrl: payload.pdfUrl,
        ...note,
      }),
    });

    if (!ingestRes.ok) {
      throw new Error(`Ingest webhook failed with ${ingestRes.status}`);
    }

    metadata.set("stage", "Published to Lecture Notes Feed!");
    metadata.set("progress", 100);

    return { paperId: payload.paperId };
  },
});
