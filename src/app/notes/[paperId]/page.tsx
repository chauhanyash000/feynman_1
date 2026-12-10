import { notFound } from "next/navigation";
import { getLectureNote } from "@/lib/db";
import { FeynmanReader } from "@/components/FeynmanReader";

export const dynamic = "force-dynamic";

export default async function NotePage({
  params,
}: {
  params: Promise<{ paperId: string }>;
}) {
  const { paperId } = await params;
  const note = getLectureNote(paperId);

  if (!note) {
    notFound();
  }

  return <FeynmanReader note={note} />;
}