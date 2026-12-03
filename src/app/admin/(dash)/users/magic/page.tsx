import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { MAGIC_DAYS } from "@/lib/magicLink";
import { mailEnabled } from "@/lib/mailer";
import { revokeMagicLinkAction } from "@/app/admin/magicActions";
import MagicLinkForm from "@/components/admin/MagicLinkForm";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata = { title: "Admin — Kirish havolalari" };
export const dynamic = "force-dynamic";

export default async function MagicLinksAdmin() {
  const links = await db.magicLink.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  const now = new Date();
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Kirish havolalari</h1>
          <p className="adm-sub">Havolani bosgan odam saytga oʻzi kiradi; hisobi boʻlmasa, avtomatik yaratiladi. Har havola bir marta ishlaydi.</p>
        </div>
        <Link href="/admin/users" className="btn btn-sm">← Foydalanuvchilar</Link>
      </div>

      <section className="adm-card adm-pad">
        <h2 className="adm-h2">Yangi havola</h2>
        <MagicLinkForm days={MAGIC_DAYS} mailOn={mailEnabled} />
        <p className="adm-meta" style={{ marginTop: 12 }}>
          Agar bu email bilan hisob allaqachon bor boʻlsa, havola oʻsha hisobga kiritadi. Parolni odam keyinroq “Parolni unutdingizmi?” orqali oʻzi qoʻya oladi.
        </p>
      </section>

      <div className="adm-card" style={{ marginTop: 18 }}>
        <table className="adm-table">
          <thead><tr><th>Email</th><th className="hide-sm">Yaratilgan</th><th>Holati</th><th><span className="sr-only">Amallar</span></th></tr></thead>
          <tbody>
            {links.map((l) => {
              const used = !!l.usedAt;
              const expired = !used && l.expiresAt <= now;
              return (
                <tr key={l.id}>
                  <td><strong>{l.email}</strong>{l.role === "reporter" && <> <span className="tag">{l.trusted ? "Ishonchli muxbir" : "Muxbir"}</span></>}{l.name && <span className="adm-meta">{l.name}</span>}</td>
                  <td className="nowrap hide-sm">{formatDateTime(l.createdAt)}</td>
                  <td>
                    {used ? <><span className="tag">Ishlatilgan</span><span className="adm-meta">{formatDateTime(l.usedAt!)}</span></>
                      : expired ? <span className="muted">Muddati tugagan</span>
                      : <><span className="tag">Kutilmoqda</span><span className="adm-meta">{formatDateTime(l.expiresAt)} gacha</span></>}
                  </td>
                  <td className="adm-act">
                    {!used && !expired && (
                      <form action={revokeMagicLinkAction}>
                        <input type="hidden" name="id" value={l.id} />
                        <ConfirmButton message="Havolani bekor qilasizmi? U endi ishlamaydi." className="chip">Bekor qilish</ConfirmButton>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
            {links.length === 0 && <tr><td colSpan={4} className="adm-empty">Hali havola yaratilmagan.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
