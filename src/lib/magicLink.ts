// Admin-made one-time sign-in links. The secret in the link is random (256 bits) and only its SHA-256 is
// stored, so a database leak does not leak working links. A link works once, until it expires.
import crypto from "node:crypto";
import { db } from "./db";

export const MAGIC_DAYS = [1, 3, 7, 30] as const;
/** What opening the link makes the person: an ordinary member, or a muxbir (reporter). */
export const MAGIC_ROLES = ["user", "reporter"] as const;
export type MagicRole = (typeof MAGIC_ROLES)[number];
const DAY = 24 * 60 * 60 * 1000;

const hashOf = (token: string) => crypto.createHash("sha256").update(token).digest("hex");
/** A real link secret is 43 base64url characters; anything else is rejected before touching the database. */
export const looksLikeToken = (t: string) => /^[A-Za-z0-9_-]{43}$/.test(t);

export async function createMagicLink(input: { email: string; name: string | null; days: number; role: MagicRole; trusted: boolean }): Promise<{ id: number; token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + input.days * DAY);
  const row = await db.magicLink.create({
    data: { tokenHash: hashOf(token), email: input.email, name: input.name, role: input.role, trusted: input.role === "reporter" && input.trusted, expiresAt },
    select: { id: true },
  });
  return { id: row.id, token, expiresAt };
}

/** Is this link still usable? Read-only: link scanners and chat previews open links too, and must not use them up. */
export async function peekMagicLink(token: string): Promise<{ email: string } | null> {
  if (!looksLikeToken(token)) return null;
  const row = await db.magicLink.findUnique({ where: { tokenHash: hashOf(token) }, select: { email: true, usedAt: true, expiresAt: true } });
  if (!row || row.usedAt || row.expiresAt <= new Date()) return null;
  return { email: row.email };
}

/** Use the link up, atomically: of two simultaneous requests only one gets the person's details back. */
export async function consumeMagicLink(token: string): Promise<{ id: number; email: string; name: string | null; role: string; trusted: boolean } | null> {
  if (!looksLikeToken(token)) return null;
  const hash = hashOf(token);
  const won = await db.magicLink.updateMany({
    where: { tokenHash: hash, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  if (won.count !== 1) return null;
  return db.magicLink.findUnique({ where: { tokenHash: hash }, select: { id: true, email: true, name: true, role: true, trusted: true } });
}

export function magicUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/$/, "")}/magic/${token}`;
}
