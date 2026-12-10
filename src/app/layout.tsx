import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Newsreader } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["500", "600", "700", "800"],
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Feynman Lens — Visual Research Case Studies",
  description: "Turn dense Semantic Scholar papers into growth.design-style Feynman lecture notes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${newsreader.variable}`}>
      <body className="min-h-screen font-sans antialiased selection:bg-yellow-300">
        <header className="sticky top-0 z-40 border-b-2 border-zinc-900 bg-[#fffdf7]/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-zinc-900 bg-yellow-300 text-lg font-extrabold shadow-[2px_2px_0px_#18181b]">
                F
              </span>
              <span className="text-lg font-extrabold tracking-tight text-zinc-900">
                feynman<span className="text-amber-600">.lens</span>
              </span>
            </Link>

            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="hidden rounded-full border-2 border-zinc-900 bg-emerald-200 px-3 py-1 sm:inline-block">
                CrewAI + Feynman Method
              </span>
              <Link
                href="/#feed"
                className="rounded-lg border-2 border-zinc-900 bg-white px-3.5 py-1.5 hover:bg-yellow-200"
              >
                Lecture Feed
              </Link>
            </div>
          </div>
        </header>

        <main>{children}</main>
      </body>
    </html>
  );
}