/**
 * Client for the exe.dev LLM integration. No API key is needed: the gateway
 * authenticates by the VM the request comes from, so this only works while the
 * app runs on an exe.dev VM that has the `llm` integration attached.
 * https://exe.dev/docs/integrations-llm
 */
const LLM_BASE_URL = process.env.LLM_BASE_URL ?? "https://llm.int.exe.xyz";
const LLM_MODEL = process.env.LLM_MODEL ?? "claude-sonnet-5-5";

export async function complete(opts: {
  system?: string;
  prompt: string;
  maxTokens?: number;
}): Promise<string> {
  const res = await fetch(`${LLM_BASE_URL}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: LLM_MODEL,
      max_tokens: opts.maxTokens ?? 4096,
      ...(opts.system ? { system: opts.system } : {}),
      messages: [{ role: "user", content: opts.prompt }],
    }),
    signal: AbortSignal.timeout(4 * 60_000),
  });

  if (!res.ok) {
    const detail = (await res.text()).slice(0, 500);
    throw new Error(`exe.dev LLM gateway returned ${res.status}: ${detail}`);
  }

  const json = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = (json.content ?? [])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  if (!text) throw new Error("LLM gateway returned no text content");
  return text;
}
