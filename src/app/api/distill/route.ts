import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { feynmanDistill } from "@/trigger/feynman-distill";
import { getLectureNote } from "@/lib/db";
import { paperMetaSchema } from "@/lib/feynman-schema";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const parsed = paperMetaSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid paper payload" }, { status: 400 });
  }
  const paper = parsed.data;

  if (getLectureNote(paper.paperId)) {
    return NextResponse.json({ alreadyExists: true, paperId: paper.paperId });
  }

  if (!process.env.TRIGGER_SECRET_KEY) {
    return NextResponse.json(
      { error: "TRIGGER_SECRET_KEY is not configured on the server" },
      { status: 500 }
    );
  }

  try {
    const handle = await tasks.trigger<typeof feynmanDistill>("feynman-distill", paper);
    return NextResponse.json({
      runId: handle.id,
      publicAccessToken: handle.publicAccessToken,
      paperId: paper.paperId,
    });
  } catch (err) {
    console.error("Failed to trigger feynman-distill", err);
    return NextResponse.json({ error: "Could not start the Trigger.dev run" }, { status: 502 });
  }
}
