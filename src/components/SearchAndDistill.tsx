"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { Search, Sparkles, Loader2, ArrowRight, X, Quote } from "lucide-react";

interface SearchPaper {
  paperId: string;
  title: string;
  abstract: string;
  year: number | null;
  citationCount: number;
  authors: string[];
  pdfUrl: string;
  s2Tldr: string | null;
}

function LiveDistillProgress({
  runId,
  accessToken,
  paperId,
  title,
  onClose,
}: {
  runId: string;
  accessToken: string;
  paperId: string;
  title: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { run } = useRealtimeRun(runId, { accessToken });

  const stage =
    (run?.metadata?.stage as string) ?? "Waking up the Feynman agents...";
  const progress = (run?.metadata?.progress as number) ?? 15;
  const isComplete = run?.status === "COMPLETED";
  const isFailed = [
    "FAILED",
    "CRASHED",
    "SYSTEM_FAILURE",
    "TIMED_OUT",
    "CANCELED",
    "EXPIRED",
  ].includes(run?.status ?? "");

  useEffect(() => {
    if (isComplete) {
      const t = setTimeout(() => {
        router.push(`/notes/${paperId}`);
      }, 650);
      return () => clearTimeout(t);
    }
  }, [isComplete, paperId, router]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/50 backdrop-blur-xs" />
        <Dialog.Content className="gd-card fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 p-6">
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full border-2 border-zinc-900 bg-yellow-300 px-3 py-1 text-xs font-extrabold uppercase">
              Agent Working
            </span>
            <button onClick={onClose} className="rounded-lg p-1 hover:bg-zinc-100">
              <X className="h-4 w-4" />
            </button>
          </div>

          <Dialog.Title className="mt-4 text-xl font-extrabold leading-snug text-zinc-900">
            {title}
          </Dialog.Title>

          <div className="mt-5">
            <div className="h-4 w-full overflow-hidden rounded-full border-2 border-zinc-900 bg-zinc-100">
              <div
                className="h-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${isComplete ? 100 : progress}%` }}
              />
            </div>

            <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-zinc-700">
              {!isComplete && !isFailed && (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-900" />
              )}
              <span>{isFailed ? "Agent run failed. Please try again." : stage}</span>
            </div>
          </div>

          <div className="mt-5 rounded-xl border-2 border-dashed border-zinc-300 bg-amber-50/70 p-3.5 text-xs font-medium text-zinc-600">
            Pipeline: <strong>Deconstructor</strong> → <strong>Feynman Storyteller</strong> →{" "}
            <strong>Jargon Critic</strong> (Trigger.dev + exe.dev LLM)
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SearchAndDistill() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<SearchPaper[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<{
    runId: string;
    accessToken: string;
    paperId: string;
    title: string;
  } | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/papers/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(
          res.status === 429
            ? "Semantic Scholar is rate limiting requests. Try again in a moment."
            : data.error ?? "Search failed."
        );
        return;
      }
      setPapers(data.papers ?? []);
    } catch {
      setError("Search failed. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDistill(paper: SearchPaper) {
    const res = await fetch("/api/distill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paper),
    });
    const data = await res.json();

    if (data.alreadyExists) {
      router.push(`/notes/${paper.paperId}`);
      return;
    }

    if (data.runId && data.publicAccessToken) {
      setActiveRun({
        runId: data.runId,
        accessToken: data.publicAccessToken,
        paperId: paper.paperId,
        title: paper.title,
      });
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-6 pt-12 pb-10">
      {/* Hero Banner */}
      <div className="gd-card bg-yellow-300 p-8 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide">
          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
          Research Papers, Explained Like a Visual Story
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl">
          Search any paper. Read it as a 3-minute Feynman storyboard.
        </h1>

        <p className="mt-3 max-w-2xl text-base font-medium text-zinc-800 sm:text-lg">
          Powered by Semantic Scholar and a 3-agent pipeline on Trigger.dev and exe.dev that strips away jargon,
          builds a concrete mental model, and quizzes your understanding.
        </p>

        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try 'Retrieval Augmented Generation', 'CRISPR', or 'Sleep and memory'..."
              className="w-full rounded-xl border-2 border-zinc-900 bg-white py-3.5 pl-11 pr-4 text-base font-semibold text-zinc-900 shadow-[3px_3px_0px_#18181b] placeholder:font-medium placeholder:text-zinc-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="gd-btn flex items-center justify-center gap-2 bg-zinc-950 px-6 py-3.5 text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search Papers"}
          </button>
        </form>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border-2 border-zinc-900 bg-rose-200 px-4 py-3 text-sm font-bold text-zinc-900">
          {error}
        </p>
      )}

      {/* Semantic Scholar Search Results */}
      {papers.length > 0 && (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-zinc-900">
              Semantic Scholar Results ({papers.length})
            </h2>
            <button
              onClick={() => setPapers([])}
              className="text-xs font-bold text-zinc-500 underline hover:text-zinc-900"
            >
              Clear results
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {papers.map((paper) => (
              <div
                key={paper.paperId}
                className="gd-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    {paper.year && (
                      <span className="rounded-md border border-zinc-900 bg-sky-200 px-2 py-0.5">
                        {paper.year}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-md border border-zinc-900 bg-zinc-100 px-2 py-0.5">
                      <Quote className="h-3 w-3" />
                      {paper.citationCount.toLocaleString()} citations
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-zinc-950">
                    {paper.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-zinc-500">
                    {paper.authors.slice(0, 3).join(", ")}
                    {paper.authors.length > 3 ? " et al." : ""}
                  </p>
                  <p className="mt-2.5 line-clamp-3 text-sm text-zinc-700">
                    {paper.s2Tldr ?? paper.abstract}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                  <a
                    href={paper.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-zinc-500 underline hover:text-zinc-900"
                  >
                    Source PDF
                  </a>
                  <button
                    onClick={() => handleDistill(paper)}
                    className="gd-btn inline-flex items-center gap-1.5 bg-emerald-300 px-4 py-2 text-xs text-zinc-950"
                  >
                    Distill with Feynman
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeRun && (
        <LiveDistillProgress
          runId={activeRun.runId}
          accessToken={activeRun.accessToken}
          paperId={activeRun.paperId}
          title={activeRun.title}
          onClose={() => setActiveRun(null)}
        />
      )}
    </section>
  );
}