"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { db } from "@/lib/db";
import { requireReporter, reporterName } from "@/lib/reporter";
import { slugify } from "@/lib/fontmeta";
import { hit, isLocked } from "@/lib/rateLimit";
import { notifyAdminsReporterArticle } from "@/lib/tgAdmin";

const TYPES = ["news", "article", "blog"];
const MAX_BODY = 60_000;
const MIN_BODY_TO_SEND = 200;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** A muxbir saves their own article, or sends it for review (the "submit" button). Nothing here publishes:
 * only an admin can, so a muxbir's text never reaches the site unread. */
export async function saveReporterArticleAction(intent: "save" | "submit", fd: FormData) {
  const user = await requireReporter();
  const id = Number(fd.get("id")) || 0;
  const back = id ? `/muxbir/${id}` : "/muxbir/yangi";
  const wantsSubmit = intent === "submit";

  const key = `reporter:${user.id}`;
  if (await isLocked(key)) redirect(`${back}?error=limit`);
  await hit(key, 120, 60 * 60 * 1000);

  const title = str(fd, "title").slice(0, 140);
  const excerpt = str(fd, "excerpt").slice(0, 300) || null;
  const body = str(fd, "body").slice(0, MAX_BODY);
  const tags = str(fd, "tags").slice(0, 200);
  const rawType = str(fd, "type");
  const type = TYPES.includes(rawType) ? rawType : "article";
  if (title.length < 3) redirect(`${back}?error=title`);
  // Too short to send: keep what was typed as a draft (never lose the text), and say why it was not sent.
  const tooShort = wantsSubmit && body.length < MIN_BODY_TO_SEND;
  const submit = wantsSubmit && !tooShort;

  const author = reporterName(user);
  let articleId = id;
  let firstSubmit = false;
  if (id) {
    const existing = await db.article.findUnique({ where: { id } });
    if (!existing || existing.authorUserId !== user.id) redirect("/muxbir"); // someone else's article, or gone
    if (existing.isPublished) redirect(`/muxbir/${id}?error=published`); // once live, only an admin edits it
    firstSubmit = submit && !existing.submittedAt;
    await db.article.update({
      where: { id },
      data: { title, excerpt, body, tags, type, author, submittedAt: submit ? (existing.submittedAt ?? new Date()) : existing.submittedAt },
    });
  } else {
    let slug = slugify(title) || "maqola";
    if (await db.article.findUnique({ where: { slug }, select: { id: true } })) slug = `${slug}-${Date.now().toString(36)}`;
    const made = await db.article.create({
      data: { slug, title, excerpt, body, tags, type, author, authorUserId: user.id, isPublished: false, submittedAt: submit ? new Date() : null },
      select: { id: true },
    });
    articleId = made.id;
    firstSubmit = submit;
  }

  if (firstSubmit) after(() => notifyAdminsReporterArticle(articleId));
  revalidatePath("/muxbir");
  revalidatePath("/admin/articles");
  if (tooShort) redirect(`/muxbir/${articleId}?error=short`);
  redirect(`/muxbir?ok=${submit ? "submitted" : "saved"}`);
}

/** A muxbir removes their own article while it is not live. */
export async function deleteReporterArticleAction(fd: FormData) {
  const user = await requireReporter();
  const id = Number(fd.get("id")) || 0;
  if (id) await db.article.deleteMany({ where: { id, authorUserId: user.id, isPublished: false } });
  revalidatePath("/muxbir");
  revalidatePath("/admin/articles");
  redirect("/muxbir?ok=deleted");
}
