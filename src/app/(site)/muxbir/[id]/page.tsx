import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireReporter } from "@/lib/reporter";
import ReporterForm from "@/components/ReporterForm";

export const metadata: Metadata = { title: "Maqolani tahrirlash — Muxbir", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function EditReporterArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireReporter();
  const { id: raw } = await params;
  const { error } = await searchParams;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const a = await db.article.findUnique({ where: { id } });
  // Someone else's article looks exactly like a missing one.
  if (!a || a.authorUserId !== user.id) notFound();
  // A live article is edited by an admin, or by its muxbir when they are trusted.
  if (a.isPublished && !user.trusted) redirect(`/blog/${a.slug}`);
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <header className="page-head narrow" style={{ maxWidth: "none" }}>
        <div className="eyebrow">Muxbir paneli</div>
        <h1>Maqolani tahrirlash</h1>
      </header>
      <ReporterForm draft={{ id: a.id, title: a.title, excerpt: a.excerpt, body: a.body, type: a.type, tags: a.tags, submittedAt: a.submittedAt, isPublished: a.isPublished }} error={error} trusted={user.trusted} />
    </div>
  );
}
