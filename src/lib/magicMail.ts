// The email that carries a sign-in link: Feekr's green and serif type, one clear button, and a plain-text copy.
// Built the way mail clients need it: tables, inline styles, no scripts, no web fonts (Georgia stands in for the
// site's display face), and a hidden preheader line that shows next to the subject in the inbox.
import { SITE_URL } from "./site";

// HTML escaping for text and for attribute values (quotes too: this goes inside href="…").
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const GREEN = "#009a76";
const INK = "#0e0e0d";
const SERIF = "Georgia,'Times New Roman',Times,serif";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

export type MagicMailInput = { name: string | null; url: string; role: "user" | "reporter"; trusted?: boolean; days: number };

/** The numbered steps shown to a muxbir: what the link does and how their article reaches the site. */
function steps(trusted: boolean): { title: string; text: string }[] {
  return [
    { title: "Tugmani bosing", text: "Parol kerak emas: sayt sizni o‘zi kiritadi." },
    { title: "Maqolangizni yozing", text: "Sarlavha, matn va teglar. Yozganlaringiz qoralama sifatida saqlanib turadi." },
    trusted
      ? { title: "“Chop etish” ni bosing", text: "Siz ishonchli muxbirsiz: maqolangiz tasdiqsiz, darhol saytda chiqadi." }
      : { title: "Ko‘rib chiqishga yuboring", text: "Administrator o‘qib chiqadi va maqolangizni chop etadi." },
  ];
}

export function magicEmail(o: MagicMailInput): { subject: string; html: string; text: string } {
  const reporter = o.role === "reporter";
  const first = (o.name ?? "").trim().split(/\s+/)[0] ?? "";
  const hello = first ? `Salom, ${first}!` : "Salom!";
  const logo = `${SITE_URL}/email/feekr-logo.png`;
  const url = esc(o.url);

  const subject = reporter ? "Feekr: muxbir sifatida kirish havolangiz" : "Feekr: kirish havolangiz";
  const label = reporter ? (o.trusted ? "ISHONCHLI MUXBIR" : "MUXBIR") : "KIRISH";
  const lead = reporter
    ? "Sizga Feekr saytida muxbir sifatida maqola yozish imkoni berildi. Kirish uchun bitta tugma yetarli."
    : "Sizga Feekr saytiga kirish uchun havola tayyorlandi. Kirish uchun bitta tugma yetarli.";
  const preheader = reporter
    ? "Parolsiz kirish havolangiz tayyor. Havola bir marta ishlaydi."
    : "Parolsiz kirish havolangiz tayyor.";

  const stepRows = reporter
    ? steps(!!o.trusted).map((s, i) => `
        <tr>
          <td width="44" valign="top" style="padding:0 0 18px 0">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" width="32" height="32" bgcolor="#e6f6f1" style="width:32px;height:32px;border-radius:16px;background:#e6f6f1;color:#007a5d;font:700 15px ${SANS};text-align:center">${i + 1}</td></tr></table>
          </td>
          <td valign="top" style="padding:0 0 18px 0">
            <div style="font:600 16px/1.35 ${SANS};color:${INK}">${esc(s.title)}</div>
            <div style="font:400 14.5px/1.5 ${SANS};color:#5b5a55;margin-top:2px">${esc(s.text)}</div>
          </td>
        </tr>`).join("")
    : "";
  const stepsBlock = stepRows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px">${stepRows}</table>` : "";

  const html = `<!doctype html>
<html lang="uz" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(subject)}</title>
<style>
  @media only screen and (max-width:620px){
    .px{padding-left:24px!important;padding-right:24px!important}
    .h1{font-size:32px!important;line-height:1.1!important}
    .aa{display:none!important}
    .btn a{display:block!important;text-align:center!important}
  }
</style>
</head>
<body style="margin:0;padding:0;background:#efede7;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#efede7;font-size:1px;line-height:1px">${esc(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#efede7" style="background:#efede7">
<tr><td align="center" style="padding:30px 14px 36px">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px">

    <tr><td style="padding:0 6px 20px">
      <a href="${esc(SITE_URL)}" style="text-decoration:none"><img src="${esc(logo)}" width="124" alt="Feekr" style="display:block;border:0;outline:none;height:auto;width:124px;font:700 22px ${SERIF};color:${INK}"></a>
    </td></tr>

    <tr><td class="px" bgcolor="${GREEN}" style="background:${GREEN};border-radius:26px 26px 0 0;padding:42px 40px 38px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="top">
          <div style="display:inline-block;background:rgba(255,255,255,.18);border-radius:999px;padding:6px 14px;font:700 11.5px ${SANS};letter-spacing:1.4px;color:#ffffff">${label}</div>
          <h1 class="h1" style="margin:20px 0 14px;font:400 40px/1.08 ${SERIF};letter-spacing:-.5px;color:#ffffff">${esc(hello)}</h1>
          <p style="margin:0;font:400 17px/1.55 ${SANS};color:#e3f7f1">${esc(lead)}</p>
        </td>
        <td class="aa" width="120" valign="top" align="right" style="font:400 104px/1 ${SERIF};color:#33c3a1;letter-spacing:-4px">Aa</td>
      </tr></table>
    </td></tr>

    <tr><td class="px" bgcolor="#ffffff" style="background:#ffffff;border-radius:0 0 26px 26px;padding:34px 40px 32px">
      ${stepsBlock}
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:${stepsBlock ? "8px" : "0"} 0 18px"><tr>
        <td class="btn" bgcolor="${INK}" style="background:${INK};border-radius:999px"><a href="${url}" style="display:inline-block;padding:17px 36px;font:600 16px ${SANS};color:#ffffff;text-decoration:none;border-radius:999px">Feekr’ga kirish &nbsp;→</a></td>
      </tr></table>
      <p style="margin:0 0 22px;font:400 14px/1.5 ${SANS};color:#5b5a55"><b style="color:${INK}">Bir martalik havola</b> · ${o.days} kun amal qiladi</p>
      <div style="border-top:1px solid #ecebe6;padding-top:18px">
        <p style="margin:0 0 6px;font:400 13px/1.5 ${SANS};color:#77766f">Tugma ishlamasa, havolani brauzerga nusxalang:</p>
        <p style="margin:0;font:400 12.5px/1.5 ${SANS};color:#5b5a55;word-break:break-all"><a href="${url}" style="color:#007a5d;text-decoration:underline">${url}</a></p>
      </div>
    </td></tr>

    <tr><td class="px" style="padding:24px 14px 0;text-align:center">
      <p style="margin:0 0 8px;font:400 13px/1.55 ${SANS};color:#77766f">Bu xatni Feekr administratori sizning iltimosingiz yoki kelishuvingiz bilan yubordi. Agar u sizga tegishli bo‘lmasa, e’tibor bermang va havolani hech kimga bermang.</p>
      <p style="margin:0;font:400 13px/1.55 ${SANS};color:#77766f"><a href="${esc(SITE_URL)}" style="color:#77766f;text-decoration:underline">feekrfont.uz</a> · o‘zbek lotin va kirill yozuvi uchun bepul shriftlar</p>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    hello,
    "",
    lead,
    "",
    ...(reporter ? steps(!!o.trusted).map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).concat([""]) : []),
    "Kirish havolasi (bir marta ishlaydi, " + o.days + " kun amal qiladi):",
    o.url,
    "",
    "Bu xatni Feekr administratori sizning iltimosingiz yoki kelishuvingiz bilan yubordi. Agar u sizga tegishli bo‘lmasa, e’tibor bermang va havolani hech kimga bermang.",
    "",
    "feekrfont.uz",
  ].join("\n");

  return { subject, html, text };
}
