// The muxbir (reporter) role: a signed-in member whose role is "reporter" may write articles; an admin
// reads and publishes them. This is not the admin panel: that has its own sign-in, cookie and checks.
import { redirect } from "next/navigation";
import { getCurrentUser, type SessionUser } from "./userAuth";

export const isReporter = (u: { role: string } | null | undefined): boolean => u?.role === "reporter";

/** The signed-in muxbir, or a redirect: to the sign-in page when nobody is signed in, to the account when the member is not a muxbir. */
export async function requireReporter(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isReporter(user)) redirect("/account");
  return user;
}

/** Name shown as the author: what the muxbir is called, else the part of the email before "@". */
export const reporterName = (u: { name: string | null; email: string | null }): string =>
  (u.name || u.email?.split("@")[0] || "Muxbir").slice(0, 80);

export type ArticleState = "draft" | "review" | "published";
export const articleState = (a: { isPublished: boolean; submittedAt: Date | null }): ArticleState =>
  a.isPublished ? "published" : a.submittedAt ? "review" : "draft";
