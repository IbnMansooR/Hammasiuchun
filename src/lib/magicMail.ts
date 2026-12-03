// The email that carries a sign-in link. Plain, personal wording and one clear button: no tracking, no images.
// HTML escaping for text and for attribute values (quotes too: this goes inside href="…").
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function magicEmail(o: { name: string | null; url: string; role: "user" | "reporter"; days: number }): { subject: string; html: string } {
  const who = o.name ? esc(o.name) : "";
  const reporter = o.role === "reporter";
  const subject = reporter ? "Feekr: muxbir sifatida kirish havolangiz" : "Feekr: kirish havolangiz";
  const lead = reporter
    ? "Sizga Feekr (feekrfont.uz) saytida <b>muxbir</b> sifatida maqola yozish uchun kirish havolasi tayyorlandi."
    : "Sizga Feekr (feekrfont.uz) saytiga kirish uchun havola tayyorlandi.";
  const html = `<!doctype html><html lang="uz"><body style="margin:0;padding:24px;background:#f6f6f4;font-family:Arial,Helvetica,sans-serif;color:#111">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:12px;padding:28px">
<p style="margin:0 0 14px;font-size:16px">Salom${who ? `, ${who}` : ""}!</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.5">${lead}</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.5">Quyidagi tugmani bossangiz, parolsiz o‘zi kirasiz. Havola <b>bir marta</b> ishlaydi va ${o.days} kun amal qiladi.</p>
<p style="margin:0 0 22px"><a href="${esc(o.url)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:13px 24px;border-radius:999px;font-size:15px">Feekr’ga kirish</a></p>
<p style="margin:0 0 6px;font-size:13px;color:#555;line-height:1.5">Tugma ishlamasa, havolani brauzerga nusxalang:<br><span style="word-break:break-all">${esc(o.url)}</span></p>
<p style="margin:18px 0 0;font-size:13px;color:#555;line-height:1.5">Bu xatni Feekr administratori sizning iltimosingiz yoki kelishuvingiz bilan yubordi. Agar u sizga tegishli bo‘lmasa, e’tibor bermang va havolani hech kimga bermang.</p>
</div></body></html>`;
  return { subject, html };
}
