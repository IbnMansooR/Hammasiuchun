import Link from "next/link";
import { saveReporterArticleAction } from "@/app/(site)/muxbir/actions";

type Draft = { id: number; title: string; excerpt: string | null; body: string; type: string; tags: string; submittedAt: Date | null; isPublished: boolean };

const ERR: Record<string, string> = {
  title: "Sarlavha kamida 3 belgidan iborat boʻlsin.",
  short: "Matn qoralama sifatida saqlandi, lekin ko‘rib chiqishga yuborilmadi: yuborish uchun matn kamida 200 belgi boʻlsin.",
  shortlive: "Chop etilgan maqolaning matni kamida 200 belgi boʻlishi kerak: oʻzgarish saqlanmadi.",
  limit: "Juda koʻp urinish. Birozdan soʻng qayta urinib koʻring.",
  published: "Maqola chop etilgan: uni endi faqat admin tahrirlay oladi.",
};

/** The muxbir's article form: title, short text, body in Markdown. Saving keeps a draft; the second button sends it to the admin. */
export default function ReporterForm({ draft, error, trusted = false }: { draft?: Draft; error?: string; trusted?: boolean }) {
  const live = !!draft?.isPublished;
  return (
    <form style={{ marginTop: 20 }}>
      {draft && <input type="hidden" name="id" value={draft.id} />}
      {error && ERR[error] && <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>{ERR[error]}</div>}
      <div className="field">
        <label htmlFor="rf-title">Sarlavha</label>
        <input id="rf-title" type="text" name="title" defaultValue={draft?.title ?? ""} minLength={3} maxLength={140} required />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="rf-type">Turi</label>
          <select id="rf-type" name="type" defaultValue={draft?.type ?? "article"}>
            <option value="article">Maqola</option>
            <option value="news">Yangilik</option>
            <option value="blog">Blog</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="rf-tags">Teglar (vergul bilan, ixtiyoriy)</label>
          <input id="rf-tags" type="text" name="tags" defaultValue={draft?.tags ?? ""} maxLength={200} placeholder="dizayn, tipografiya" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="rf-excerpt">Qisqacha (1–2 gap, ixtiyoriy)</label>
        <input id="rf-excerpt" type="text" name="excerpt" defaultValue={draft?.excerpt ?? ""} maxLength={300} />
      </div>
      <div className="field">
        <label htmlFor="rf-body">Matn (## sarlavha, **qalin**, *kursiv*, - roʻyxat, [matn](https://havola))</label>
        <textarea id="rf-body" name="body" rows={18} defaultValue={draft?.body ?? ""} style={{ minHeight: 360 }} />
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
        {live ? (
          <button className="btn btn-primary" formAction={saveReporterArticleAction.bind(null, "publish")}>Saqlash (saytda yangilanadi)</button>
        ) : trusted ? (
          <>
            <button className="btn" formAction={saveReporterArticleAction.bind(null, "save")}>Qoralama sifatida saqlash</button>
            <button className="btn btn-primary" formAction={saveReporterArticleAction.bind(null, "publish")}>Chop etish</button>
          </>
        ) : (
          <>
            <button className="btn" formAction={saveReporterArticleAction.bind(null, "save")}>Qoralama sifatida saqlash</button>
            <button className="btn btn-primary" formAction={saveReporterArticleAction.bind(null, "submit")}>
              {draft?.submittedAt ? "Saqlash (ko‘rib chiqishda qoladi)" : "Ko‘rib chiqishga yuborish"}
            </button>
          </>
        )}
        <Link href="/muxbir" className="btn">Bekor qilish</Link>
      </div>
      <p className="muted" style={{ marginTop: 14, maxWidth: "60ch" }}>
        {trusted
          ? "Siz ishonchli muxbirsiz: “Chop etish” maqolani saytga darhol chiqaradi. Muqova rasmini admin qoʻshadi."
          : "Maqola saytga darhol chiqmaydi: admin uni oʻqib chiqib, tasdiqlaydi. Muqova rasmini admin qoʻshadi."}
      </p>
    </form>
  );
}
