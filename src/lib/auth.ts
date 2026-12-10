import { createHash, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

/** Checks the shared secret that the Trigger.dev task sends in `x-ingest-secret`. */
export function hasValidIngestSecret(req: NextRequest): boolean {
  const expected = process.env.INGEST_SECRET;
  if (!expected) return false;
  const provided = req.headers.get("x-ingest-secret") ?? "";
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
