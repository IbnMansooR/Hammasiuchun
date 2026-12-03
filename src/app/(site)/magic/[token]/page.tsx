import Link from "@/components/LLink";
import type { Metadata } from "next";
import { peekMagicLink } from "@/lib/magicLink";
import MagicEnter from "@/components/MagicEnter";
import { getLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

const T = {
  uz: {
    title: "Feekr’ga kirish",
    hello: "Kirilmoqda…",
    forA: "Hisob: ",
    enter: "Kirish",
    pending: "Kirilmoqda…",
    bad: "Havola eskirgan yoki allaqachon ishlatilgan. ",
    badLink: "Kirish sahifasi",
  },
  ru: {
    title: "Вход в Feekr",
    hello: "Входим…",
    forA: "Аккаунт: ",
    enter: "Войти",
    pending: "Входим…",
    bad: "Ссылка устарела или уже использована. ",
    badLink: "Страница входа",
  },
};

// The secret is in the address: keep it out of search results and out of the Referer of anything this page opens.
export async function generateMetadata(): Promise<Metadata> {
  return { title: T[await getLocale()].title, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function MagicPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = T[await getLocale()];
  const link = await peekMagicLink(token);
  return (
    <div className="container auth">
      <div className="auth-card">
        <h1>{t.title}</h1>
        {link ? (
          <>
            <p className="sub">{t.hello}</p>
            <p className="muted" style={{ marginTop: 6 }}>{t.forA}{link.email}</p>
            <MagicEnter token={token} pending={t.pending} enter={t.enter} />
          </>
        ) : (
          <p className="sub">{t.bad}<Link href="/login">{t.badLink}</Link>.</p>
        )}
      </div>
    </div>
  );
}
