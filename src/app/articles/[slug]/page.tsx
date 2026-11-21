import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import SiteFooter from "../../components/SiteFooter";
import { formatDate, getArticle, getArticles } from "@/lib/medium";

// Re-read the Medium feed at most once an hour; new posts get a page on first visit.
export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  if (!article) return {};
  return {
    title: article.title, // the layout's title template adds " — Imam Bahy"
    description: article.excerpt,
    // The article lives on Medium; point search engines there so this copy isn't duplicate content.
    alternates: { canonical: article.url },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      url: article.url,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="article">
        {/* scroll={false}: the home page's smooth scroller does the jump once its pinned scenes exist */}
        <Link href="/#festival" scroll={false} className="article__back">
          ← Back to the festival
        </Link>

        <header className="article__header">
          <p className="article__meta">
            <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> · {article.readingMinutes} min read
          </p>
          <h1 className="article__title font-display">{article.title}</h1>
          {article.tags.length > 0 && (
            <ul className="article__tags" aria-label="Tags">
              {article.tags.map((t) => (
                <li key={t}>#{t}</li>
              ))}
            </ul>
          )}
        </header>

        {/* Sanitized in src/lib/medium.ts (allow-listed tags, https-only images/links). */}
        <div className="article__body" dangerouslySetInnerHTML={{ __html: article.html }} />

        <footer className="article__footer">
          <p>Originally published on Medium.</p>
          <a className="btn-outline text-xs" href={article.url} target="_blank" rel="noopener noreferrer">
            Read it on Medium ↗
          </a>
        </footer>
      </main>
      <SiteFooter />
    </div>
  );
}
