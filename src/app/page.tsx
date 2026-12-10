import Link from "next/link";
import { Clock, ArrowUpRight, Layers } from "lucide-react";
import { listLectureNotes } from "@/lib/db";
import { SearchAndDistill } from "@/components/SearchAndDistill";

export const dynamic = "force-dynamic";

const CARD_BADGES = [
  "bg-yellow-200",
  "bg-emerald-200",
  "bg-sky-200",
  "bg-rose-200",
];

export default function HomePage() {
  const notes = listLectureNotes();

  return (
    <div className="pb-20">
      <SearchAndDistill />

      {/* Lecture Notes Feed */}
      <section id="feed" className="mx-auto max-w-6xl px-6 pt-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-700">
              Visual Library
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-zinc-950 sm:text-3xl">
              Lecture Notes Feed
            </h2>
          </div>
          <span className="rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-extrabold">
            {notes.length} {notes.length === 1 ? "study" : "studies"}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note, idx) => (
            <Link
              key={note.paperId}
              href={`/notes/${note.paperId}`}
              className="gd-card gd-card-hover group flex flex-col justify-between overflow-hidden"
            >
              <div>
                {/* Top visual header strip */}
                <div
                  className={`flex items-center justify-between border-b-2 border-zinc-900 px-5 py-3 ${
                    CARD_BADGES[idx % CARD_BADGES.length]
                  }`}
                >
                  <span className="text-xs font-extrabold uppercase tracking-wide">
                    {note.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                    <Clock className="h-3.5 w-3.5" />
                    {note.read_minutes} min
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-extrabold leading-snug text-zinc-950 group-hover:text-amber-700">
                    {note.title}
                  </h3>
                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-zinc-600">
                    {note.tldr}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t-2 border-zinc-100 px-5 py-3.5 text-xs font-extrabold text-zinc-900">
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <Layers className="h-3.5 w-3.5" />
                  {note.story_slides.length} Feynman slides
                </span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Open Story
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}