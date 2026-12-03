"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { db } from "@/lib/db";
import { requireReporter, reporterName } from "@/lib/reporter";
import { slugify } from "@/lib/fontmeta";
import { hit, isLocked } from "@/lib/rateLimit";
import { notifyAdminsReporterArticle, notifyAdminsReporterPublished } from "@/lib/tgAdmin";
import { translateSoon } from "@/lib/articleRu";
import { CATALOG_TAG } from "@/lib/stats";

const TYPES = ["news", "article", "blog"];
const MAX_BODY = 60_000;
const MIN_BODY_TO_SEND = 200;

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** A muxbir saves their own article, or sends it for review (the "submit" button). Nothing here publishes:
 * only an admin can, so a muxbir's text never reaches the site unread. */
export async function saveReporterArticleAction(intent: "save" | "submit" | "publish", fd: FormData) {
  const user = await requireReporter();
  const id = Number(fd.get("id")) || 0;
  const back = id ? `/muxbir/${id}` : "/muxbir/yangi";
  // "publish" is only for a trusted muxbir; anyone else asking for it is simply sending the article for review.
  const wantsPublish = intent === "publish" && user.trusted;
  const wantsSubmit = intent === "submit" || intent === "publish";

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
  let publish = wantsPublish && !tooShort;

  const author = reporterName(user);
  let articleId = id;
  let firstSubmit = false;
  let slug = "";
  let wasPublished = false;
  let textChanged = false;
  if (id) {
    const existing = await db.article.findUnique({ where: { id } });
    if (!existing || existing.authorUserId !== user.id) redirect("/muxbir"); // someone else's article, or gone
    // Once live, only an admin edits it, or the muxbir themselves when they are trusted.
    if (existing.isPublished && !user.trusted) redirect(`/muxbir/${id}?error=published`);
    wasPublished = existing.isPublished;
    if (existing.isPublished) {
      // Saving a live article IS publishing the change: it must meet the same minimum, and is saved only then.
      if (body.length < MIN_BODY_TO_SEND) redirect(`/muxbir/${id}?error=shortlive`);
      publish = true;
    }
    slug = existing.slug;
    textChanged = existing.title !== title || existing.excerpt !== excerpt || existing.body !== body;
    firstSubmit = submit && !existing.submittedAt && !publish;
    await db.article.update({
      where: { id },
      data: {
        title, excerpt, body, tags, type, author,
        submittedAt: submit ? (existing.submittedAt ?? new Date()) : existing.submittedAt,
        ...(publish ? { isPublished: true, publishedAt: existing.publishedAt ?? new Date() } : {}),
        // An edited Uzbek text invalidates its Russian copy; it is translated again below.
        ...(textChanged ? { titleRu: null, excerptRu: null, bodyRu: null } : {}),
      },
    });
  } else {
    slug = slugify(title) || "maqola";
    if (await db.article.findUnique({ where: { slug }, select: { id: true } })) slug = `${slug}-${Date.now().toString(36)}`;
    const made = await db.article.create({
      data: {
        slug, title, excerpt, body, tags, type, author, authorUserId: user.id,
        isPublished: publish, publishedAt: publish ? new Date() : null, submittedAt: submit ? new Date() : null,
      },
      select: { id: true },
    });
    articleId = made.id;
    firstSubmit = submit && !publish;
  }

  if (publish || wasPublished) {
    // Live now (or already live and edited): refresh the site, translate, and let the admins know.
    if (publish) translateSoon(articleId);
    revalidateTag(CATALOG_TAG);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/");
    if (publish) after(() => notifyAdminsReporterPublished(articleId, wasPublished));
  }
  if (firstSubmit) after(() => notifyAdminsReporterArticle(articleId));
  revalidatePath("/muxbir");
  revalidatePath("/admin/articles");
  if (tooShort) redirect(`/muxbir/${articleId}?error=short`);
  redirect(`/muxbir?ok=${publish ? "published" : submit ? "submitted" : "saved"}`);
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
