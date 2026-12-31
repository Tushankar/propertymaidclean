import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewView } from "@/components/views/PreviewView";

/** Shows items that exist only in this browser's demo store. Delete once the backend serves content. */
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ kind: string; slug: string }> }) {
  const { kind, slug } = await params;
  if (kind !== "services" && kind !== "blog" && kind !== "area") notFound();
  return <PreviewView kind={kind} slug={slug} />;
}
