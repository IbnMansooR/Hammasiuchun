import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { requireReporter, reporterName, articleState } from "@/lib/reporter";
import { deleteReporterArticleAction } from "./actions";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata: Metadata = { title: "Muxbir paneli", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const OK: Record<string, string> = {
  saved: "Qoralama saqlandi.",
  submitted: "Maqola ko‘rib chiqishga yuborildi. Admin tasdiqlaganda sizga xabar keladi.",
  deleted: "Maqola oʻchirildi.",
  published: "Maqola saytda chop etildi.",
};
const STATE = {
  draft: { label: "Qoralama", cls: "badge" },
  review: { label: "Ko‘rib chiqilmoqda", cls: "badge" },
  published: { label: "Chop etilgan", cls: "badge badge-free" },
} as const;

export default async function ReporterHome({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const user = await requireReporter();
  const { ok } = await searchParams;
  const posts = await db.article.findMany({
    where: { authorUserId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, slug: true, title: true, type: true, isPublished: true, submittedAt: true, updatedAt: true, publishedAt: true },
  });
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <header className="page-head narrow" style={{ maxWidth: "none" }}>
        <div className="eyebrow">Muxbir paneli</div>
        <h1>Salom, {reporterName(user)}</h1>
        <p className="lead">{user.trusted ? "Siz ishonchli muxbirsiz: maqolangizni o‘zingiz chop eta olasiz." : "Maqola yozing, saqlang va ko‘rib chiqishga yuboring: admin tasdiqlasa, u saytda chiqadi."}</p>
      </header>
      {ok && OK[ok] && <div className="alert alert-info" role="status" style={{ marginBottom: 16 }}>{OK[ok]}</div>}
      <p style={{ margin: "0 0 20px" }}><Link href="/muxbir/yangi" className="btn btn-primary">+ Yangi maqola</Link></p>

      {posts.length === 0 ? (
        <p className="muted">Hali maqolangiz yoʻq. “Yangi maqola” tugmasini bosing.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
          {posts.map((p) => {
            const st = STATE[articleState(p)];
            return (
              <li key={p.id} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "14px 16px", display: "flex", gap: 12, justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ overflowWrap: "anywhere" }}>{p.title}</strong>
                  <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                    <span className={st.cls}>{st.label}</span> · {formatDate(p.publishedAt ?? p.updatedAt)}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {p.isPublished ? (
                    <>
                      <Link href={`/blog/${p.slug}`} className="chip">Saytda ochish</Link>
                      {user.trusted && <Link href={`/muxbir/${p.id}`} className="chip">Tahrirlash</Link>}
                    </>
                  ) : (
                    <>
                      <Link href={`/muxbir/${p.id}`} className="chip">Tahrirlash</Link>
                      <form action={deleteReporterArticleAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton className="chip chip-danger" message="Maqola oʻchirilsinmi? Bu amalni qaytarib boʻlmaydi.">Oʻchirish</ConfirmButton>
                      </form>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
