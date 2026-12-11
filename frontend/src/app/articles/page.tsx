import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { ARTICLES } from "@/lib/articles";
import { PageHero } from "@/components/ui";

export const metadata = { title: "The Journal · Beauty AR" };

const CATEGORY_STYLE: Record<string, string> = {
  Tips: "bg-gold-100 text-gold-800 border-gold-200",
  Skincare: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Makeup: "bg-pink-100 text-pink-800 border-pink-200",
  Technology: "bg-sky-100 text-sky-800 border-sky-200",
};

export default function ArticlesPage() {
  const [featured, ...rest] = ARTICLES;

  return (
    <div className="page">
      <PageHero
        title="Beauty Tips"
        subtitle="Skincare education, makeup tutorials and the technology behind virtual try-on — written for people who actually use it."
        image="/landing-assets/beauty-portrait.png"
        imageAlt="Beauty editorial"
        variant="gold"
        badge="Tips & Journal"
      />

      {/* Featured */}
      <Link
        href={`/articles/${featured.slug}`}
        className="group mb-10 grid overflow-hidden rounded-3xl border border-sand bg-white shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-charcoal/10 lg:grid-cols-2"
      >
        <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={featured.image} alt={featured.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent lg:bg-gradient-to-r" />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-10">
          <span className={`chip w-fit border ${CATEGORY_STYLE[featured.category]}`}>{featured.category}</span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-charcoal transition-colors group-hover:text-gold-800 sm:text-4xl">
            {featured.title}
          </h2>
          <p className="mt-3 leading-relaxed text-charcoal-light">{featured.excerpt}</p>
          <div className="mt-5 flex items-center gap-4 text-xs text-stone-500">
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {featured.readMinutes} min read</span>
            <span>{featured.publishedLabel}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-700">
            Read article <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a, i) => (
          <Link
            key={a.slug}
            href={`/articles/${a.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-charcoal/10 fade-up"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.image} alt={a.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
              <span className={`absolute left-3 top-3 chip border backdrop-blur-sm ${CATEGORY_STYLE[a.category]}`}>
                {a.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-xl font-semibold leading-snug text-charcoal transition-colors group-hover:text-gold-800">
                {a.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-light line-clamp-3">{a.excerpt}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {a.readMinutes} min</span>
                <span className="flex items-center gap-1 font-medium text-gold-700">
                  <BookOpen className="h-3.5 w-3.5" /> Read
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
