import type { Metadata } from "next";
import { requireReporter } from "@/lib/reporter";
import ReporterForm from "@/components/ReporterForm";

export const metadata: Metadata = { title: "Yangi maqola — Muxbir", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function NewReporterArticle({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireReporter();
  const { error } = await searchParams;
  return (
    <div className="container" style={{ maxWidth: 820 }}>
      <header className="page-head narrow" style={{ maxWidth: "none" }}>
        <div className="eyebrow">Muxbir paneli</div>
        <h1>Yangi maqola</h1>
      </header>
      <ReporterForm error={error} trusted={user.trusted} />
    </div>
  );
}
