import { NextRequest, NextResponse } from "next/server";

const S2_FIELDS = [
  "paperId",
  "title",
  "abstract",
  "year",
  "citationCount",
  "authors",
  "openAccessPdf",
  "url",
  "tldr",
].join(",");

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get("q")?.trim();
  if (!query) {
    return NextResponse.json({ papers: [] });
  }

  const endpoint = new URL("https://api.semanticscholar.org/graph/v1/paper/search");
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("limit", "10");
  endpoint.searchParams.set("fields", S2_FIELDS);

  const res = await fetch(endpoint.toString(), {
    headers: process.env.SEMANTIC_SCHOLAR_API_KEY
      ? { "x-api-key": process.env.SEMANTIC_SCHOLAR_API_KEY }
      : {},
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "Semantic Scholar request failed" },
      { status: res.status }
    );
  }

  const json = await res.json();
  const papers = (json.data ?? [])
    .filter((p: any) => Boolean(p.abstract))
    .map((p: any) => ({
      paperId: p.paperId,
      title: p.title,
      abstract: p.abstract,
      year: p.year ?? null,
      citationCount: p.citationCount ?? 0,
      authors: (p.authors ?? []).map((a: any) => a.name),
      pdfUrl: p.openAccessPdf?.url ?? p.url ?? "https://www.semanticscholar.org",
      s2Tldr: p.tldr?.text ?? null,
    }));

  return NextResponse.json({ papers });
}