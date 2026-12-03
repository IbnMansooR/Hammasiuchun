"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/adminGuard";
import { isValidEmail } from "@/lib/userAuth";
import { MAGIC_DAYS, MAGIC_ROLES, createMagicLink, magicUrl, type MagicRole } from "@/lib/magicLink";
import { SITE_URL } from "@/lib/site";

export type MagicState = { ok?: boolean; url?: string; email?: string; days?: number; role?: MagicRole; error?: string } | null;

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

  const { token } = await createMagicLink({ email, name, days, role });
  revalidatePath("/admin/users/magic");
  return { ok: true, url: magicUrl(SITE_URL, token), email, days, role };
}

/** Cancel a link that has not been used yet. */
export async function revokeMagicLinkAction(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  if (Number.isInteger(id) && id > 0) await db.magicLink.deleteMany({ where: { id, usedAt: null } });
  revalidatePath("/admin/users/magic");
}
