import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hasValidIngestSecret } from "@/lib/auth";
import { complete } from "@/lib/llm";

export const dynamic = "force-dynamic";

const bodySchema = z.object({
  system: z.string().max(8_000).optional(),
  prompt: z.string().min(1).max(60_000),
  maxTokens: z.number().int().min(1).max(8_192).optional(),
});

/**
 * The exe.dev LLM gateway is only reachable from inside the VM, while the
 * Trigger.dev task runs in Trigger.dev's cloud. The task calls this route and
 * the app relays the request to the gateway.
 */
export async function POST(req: NextRequest) {
  if (!hasValidIngestSecret(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    const text = await complete(parsed.data);
    return NextResponse.json({ text });
  } catch (err) {
    const message = err instanceof Error ? err.message : "LLM call failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
