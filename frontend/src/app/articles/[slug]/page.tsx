import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { ARTICLES, getArticle, relatedArticles } from "@/lib/articles";

const CATEGORY_STYLE: Record<string, string> = {
  Tips: "bg-gold-100 text-gold-800 border-gold-200",
  Skincare: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Makeup: "bg-pink-100 text-pink-800 border-pink-200",
  Technology: "bg-sky-100 text-sky-800 border-sky-200",
};

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const article = getArticle(params.slug);
  return { title: article ? `${article.title} · Beauty AR Journal` : "Article · Beauty AR" };
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const article = getArticle(params.slug);
  if (!article) notFound();

  const related = relatedArticles(article.slug);

  return (
    <div className="page max-w-4xl">
      <Link href="/articles" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-charcoal-light transition-colors hover:text-gold-700">
        <ArrowLeft className="h-4 w-4" /> All articles
      </Link>

      <article className="fade-up">
        <span className={`chip border ${CATEGORY_STYLE[article.category]}`}>{article.category}</span>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-charcoal sm:text-5xl">
          {article.title}
        </h1>
        <div className="mt-4 flex items-center gap-4 text-sm text-stone-500">
          <span>{article.publishedLabel}</span>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {article.readMinutes} min read</span>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.image}
          alt={article.title}
          className="mt-8 aspect-[21/9] w-full rounded-3xl border border-sand object-cover shadow-medium"
        />

        <div className="mt-10 space-y-10">
          {article.body.map((section, i) => (
            <div key={i}>
              {section.heading && (
                <h2 className="mb-4 font-display text-2xl font-semibold text-charcoal sm:text-3xl">
                  {section.heading}
                </h2>
              )}
              {section.paragraphs.map((p, j) => (
                <p key={j} className="mb-4 leading-relaxed text-charcoal-light last:mb-0">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-3xl border border-sand bg-gradient-to-br from-cream-light to-gold-50 p-8 text-center">
          <p className="font-display text-2xl font-semibold text-charcoal">Put this into practice</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-light">
            Try the products and techniques mentioned — live on your own face in the virtual studio.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/try-on" className="btn-primary">Open try-on studio</Link>
            <Link href="/analysis" className="btn-secondary">Get face analysis</Link>
          </div>
        </div>
      </article>

      {/* Related */}
      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-semibold text-charcoal">Keep reading</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {related.map((a) => (
            <Link
              key={a.slug}
              href={`/articles/${a.slug}`}
              className="group overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.image} alt={a.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              </div>
              <div className="p-4">
                <span className={`chip border text-[10px] ${CATEGORY_STYLE[a.category]}`}>{a.category}</span>
                <h3 className="mt-2 font-display text-base font-semibold leading-snug text-charcoal group-hover:text-gold-800">
                  {a.title}
                </h3>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-gold-700">
                  Read <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
