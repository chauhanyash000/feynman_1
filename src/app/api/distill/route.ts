import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { feynmanDistill } from "@/trigger/feynman-distill";
import { getLectureNote } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const existing = getLectureNote(body.paperId);
  if (existing) {
    return NextResponse.json({ alreadyExists: true, paperId: body.paperId });
  }

  const handle = await tasks.trigger<typeof feynmanDistill>("feynman-distill", {
    paperId: body.paperId,
    title: body.title,
    authors: body.authors ?? [],
    year: body.year ?? null,
    citationCount: body.citationCount ?? 0,
    abstract: body.abstract,
    pdfUrl: body.pdfUrl,
  });

  return NextResponse.json({
    runId: handle.id,
    publicAccessToken: handle.publicAccessToken,
    paperId: body.paperId,
  });
}