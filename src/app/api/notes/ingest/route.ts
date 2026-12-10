import { NextRequest, NextResponse } from "next/server";
import { hasValidIngestSecret } from "@/lib/auth";
import { ingestSchema } from "@/lib/feynman-schema";
import { saveLectureNote } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Called by the Trigger.dev task once a lecture note has been generated. */
export async function POST(req: NextRequest) {
  if (!hasValidIngestSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = ingestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid note payload", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  saveLectureNote(parsed.data);
  return NextResponse.json({ ok: true, paperId: parsed.data.paperId });
}
