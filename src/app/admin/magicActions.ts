"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/adminGuard";
import { isValidEmail } from "@/lib/userAuth";
import { MAGIC_DAYS, MAGIC_ROLES, createMagicLink, magicUrl, type MagicRole } from "@/lib/magicLink";
import { SITE_URL } from "@/lib/site";
import { mailEnabled, sendMail } from "@/lib/mailer";
import { magicEmail } from "@/lib/magicMail";

export type MailResult = "sent" | "failed" | "off";
export type MagicState = { ok?: boolean; url?: string; email?: string; days?: number; role?: MagicRole; trusted?: boolean; mail?: MailResult; error?: string } | null;

/** Makes one sign-in link. The link itself is returned once (only its hash is stored). */
export async function createMagicLinkAction(_prev: MagicState, fd: FormData): Promise<MagicState> {
  await requireAdmin();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const name = String(fd.get("name") ?? "").trim().slice(0, 80) || null;
  const days = Number(fd.get("days"));
  const role = String(fd.get("role") ?? "user") as MagicRole;
  if (!(MAGIC_ROLES as readonly string[]).includes(role)) return { error: "Rol notoʻgʻri." };
  if (!isValidEmail(email) || email.length > 254) return { error: "Email notoʻgʻri." };
  if (!(MAGIC_DAYS as readonly number[]).includes(days)) return { error: "Muddat notoʻgʻri." };

  const trusted = role === "reporter" && fd.get("trusted") === "on";
  const { token } = await createMagicLink({ email, name, days, role, trusted });
  const url = magicUrl(SITE_URL, token);

  // Optionally send it by email too. The link is shown here either way, so a failed send loses nothing.
  let mail: MailResult | undefined;
  if (fd.get("sendMail") === "on") {
    if (!mailEnabled) mail = "off";
    else {
      const m = magicEmail({ name, url, role, trusted, days });
      mail = (await sendMail(email, m.subject, m.html, m.text)) ? "sent" : "failed";
    }
  }
  revalidatePath("/admin/users/magic");
  return { ok: true, url, email, days, role, trusted, mail };
}

/** Cancel a link that has not been used yet. */
export async function revokeMagicLinkAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (Number.isInteger(id) && id > 0) await db.magicLink.deleteMany({ where: { id, usedAt: null } });
  revalidatePath("/admin/users/magic");
}
