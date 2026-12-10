"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import * as Tabs from "@radix-ui/react-tabs";
import * as HoverCard from "@radix-ui/react-hover-card";
import * as Accordion from "@radix-ui/react-accordion";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Lightbulb,
  BookOpen,
  Layers,
  FileText,
  Clock,
} from "lucide-react";
import type { LectureNoteRecord } from "@/lib/db";

const ACCENT_STYLES = {
  yellow: "bg-yellow-200 border-zinc-900",
  mint: "bg-emerald-200 border-zinc-900",
  sky: "bg-sky-200 border-zinc-900",
  coral: "bg-rose-200 border-zinc-900",
};

export function FeynmanReader({ note }: { note: LectureNoteRecord }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slides = note.story_slides;
  const currentSlide = slides[slideIdx];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        setSlideIdx((i) => Math.min(i + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft") {
        setSlideIdx((i) => Math.max(i - 1, 0));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* Back Nav */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-zinc-600 hover:text-zinc-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lecture Notes Feed
      </Link>

      {/* Case Study Header */}
      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <span className="rounded-full border-2 border-zinc-900 bg-yellow-300 px-3 py-1 uppercase">
            {note.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-zinc-900 bg-white px-3 py-1">
            <Clock className="h-3.5 w-3.5" />
            {note.read_minutes} min read
          </span>
          {note.year && (
            <span className="rounded-full border-2 border-zinc-900 bg-sky-100 px-3 py-1">
              {note.year}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
          {note.title}
        </h1>
        <p className="mt-2 text-sm font-semibold text-zinc-500">
          {note.authors.slice(0, 4).join(", ")}
          {note.authors.length > 4 ? " et al." : ""} ·{" "}
          <a
            href={note.pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="text-zinc-900 underline decoration-amber-500 decoration-2 underline-offset-4"
          >
            Read Original PDF ↗
          </a>
        </p>
      </header>

      {/* Core Mental Model Callout */}
      <section className="gd-card mt-6 bg-amber-100 p-5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-zinc-900">
          <Lightbulb className="h-4 w-4 text-amber-700" />
          The Core Feynman Mental Model
        </div>
        <p className="mt-2 font-serif text-lg font-medium leading-relaxed text-zinc-900">
          {note.mental_model}
        </p>
      </section>

      {/* Jargon Decoder Chips (Radix HoverCard) */}
      <section className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
          Hover to decode jargon:
        </span>
        {note.jargon_glossary.map((item) => (
          <HoverCard.Root key={item.term} openDelay={120}>
            <HoverCard.Trigger asChild>
              <button className="rounded-full border-2 border-zinc-900 bg-white px-3 py-1 text-xs font-bold text-zinc-900 shadow-[2px_2px_0px_#18181b] hover:bg-yellow-200">
                {item.term}
              </button>
            </HoverCard.Trigger>
            <HoverCard.Portal>
              <HoverCard.Content
                sideOffset={8}
                className="gd-card z-50 w-72 bg-white p-4"
              >
                <span className="rounded bg-yellow-300 px-2 py-0.5 text-xs font-extrabold uppercase">
                  {item.term}
                </span>
                <p className="mt-2 text-sm font-medium leading-relaxed text-zinc-900">
                  {item.plain_definition}
                </p>
                <p className="mt-2 border-t border-zinc-200 pt-2 text-xs font-semibold text-zinc-600">
                  Analogy: {item.analogy}
                </p>
              </HoverCard.Content>
            </HoverCard.Portal>
          </HoverCard.Root>
        ))}
      </section>

      {/* View Mode Tabs (Radix Tabs) */}
      <Tabs.Root defaultValue="storyboard" className="mt-8">
        <Tabs.List className="inline-flex rounded-xl border-2 border-zinc-900 bg-white p-1 shadow-[3px_3px_0px_#18181b]">
          <Tabs.Trigger
            value="storyboard"
            className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold text-zinc-600 data-[state=active]:bg-zinc-950 data-[state=active]:text-white"
          >
            <Layers className="h-3.5 w-3.5" />
            Interactive Storyboard
          </Tabs.Trigger>
          <Tabs.Trigger
            value="full"
            className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold text-zinc-600 data-[state=active]:bg-zinc-950 data-[state=active]:text-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Full Lecture Note
          </Tabs.Trigger>
          <Tabs.Trigger
            value="abstract"
            className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-extrabold text-zinc-600 data-[state=active]:bg-zinc-950 data-[state=active]:text-white"
          >
            <FileText className="h-3.5 w-3.5" />
            Original Abstract
          </Tabs.Trigger>
        </Tabs.List>

        {/* TAB 1: growth.design Interactive Storyboard Deck */}
        <Tabs.Content value="storyboard" className="mt-6">
          {/* Step Progress Bar */}
          <div className="mb-4 flex gap-2">
            {slides.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 flex-1 rounded-full border border-zinc-900 transition-colors ${
                  idx <= slideIdx ? "bg-zinc-950" : "bg-white"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Active Comic-Style Story Card */}
          {currentSlide && (
            <div className="gd-card overflow-hidden">
              <div
                className={`flex items-center justify-between border-b-2 px-6 py-3 ${
                  ACCENT_STYLES[currentSlide.accent_color] ?? ACCENT_STYLES.yellow
                }`}
              >
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  {currentSlide.step_label}
                </span>
                <span className="text-xs font-extrabold">
                  {slideIdx + 1} / {slides.length}
                </span>
              </div>

              <div className="p-6 sm:p-10">
                <h2 className="text-2xl font-extrabold leading-tight text-zinc-950 sm:text-3xl">
                  {currentSlide.headline}
                </h2>

                <p className="mt-4 font-serif text-xl leading-[1.75] text-zinc-800">
                  {currentSlide.body}
                </p>

                {/* Speech-Bubble Analogy Callout */}
                <div className="relative mt-7 rounded-2xl border-2 border-zinc-900 bg-zinc-50 p-4 shadow-[3px_3px_0px_#18181b]">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    Feynman Takeaway
                  </span>
                  <p className="mt-1 text-sm font-bold text-zinc-900">
                    “{currentSlide.feynman_callout}”
                  </p>
                </div>

                {/* Prev / Next Navigation */}
                <div className="mt-8 flex items-center justify-between border-t-2 border-zinc-100 pt-5">
                  <button
                    onClick={() => setSlideIdx((i) => Math.max(i - 1, 0))}
                    disabled={slideIdx === 0}
                    className="gd-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 text-sm disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Prev
                  </button>

                  <span className="hidden text-xs font-bold text-zinc-400 sm:inline">
                    Tip: Use ← → arrow keys
                  </span>

                  <button
                    onClick={() => setSlideIdx((i) => Math.min(i + 1, slides.length - 1))}
                    disabled={slideIdx === slides.length - 1}
                    className="gd-btn inline-flex items-center gap-1.5 bg-yellow-300 px-5 py-2 text-sm text-zinc-950 disabled:opacity-40"
                  >
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </Tabs.Content>

        {/* TAB 2: Full Editorial Lecture Note */}
        <Tabs.Content value="full" className="mt-6">
          <div className="gd-card p-6 sm:p-10">
            <div className="mx-auto max-w-[65ch] space-y-5 font-serif text-[19px] leading-[1.85] text-zinc-800 whitespace-pre-line">
              {note.lecture_markdown}
            </div>
          </div>
        </Tabs.Content>

        {/* TAB 3: Original Abstract */}
        <Tabs.Content value="abstract" className="mt-6">
          <div className="gd-card p-6 sm:p-8">
            <p className="font-serif text-base leading-relaxed text-zinc-700">
              {note.abstract}
            </p>
          </div>
        </Tabs.Content>
      </Tabs.Root>

      {/* Teach-Back Self-Check (Radix Accordion) */}
      <section className="mt-12">
        <div className="mb-4">
          <span className="rounded-md border-2 border-zinc-900 bg-emerald-200 px-2.5 py-1 text-xs font-extrabold uppercase">
            Feynman Step 4: Teach It Back
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-zinc-950">
            Check if you really understand it
          </h2>
        </div>

        <Accordion.Root type="multiple" className="space-y-3">
          {note.teach_back_checks.map((item, idx) => (
            <Accordion.Item key={idx} value={`q-${idx}`} className="gd-card overflow-hidden">
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between px-5 py-4 text-left text-base font-extrabold text-zinc-950 hover:bg-yellow-50">
                  <span>
                    {idx + 1}. {item.question}
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="border-t-2 border-zinc-900 bg-emerald-50/70 px-5 py-4 font-serif text-base leading-relaxed text-zinc-800">
                {item.ideal_answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </section>
    </div>
  );
}