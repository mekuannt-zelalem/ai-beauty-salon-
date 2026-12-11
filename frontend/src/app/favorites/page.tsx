"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { CATEGORY_LABELS, type Product } from "@/lib/types";
import { Alert, CardSkeleton, EmptyState, PageHero, Swatch, formatPrice } from "@/components/ui";

const CATEGORY_GRADIENTS: Record<string, string> = {
  lipstick: "from-red-500 to-red-700",
  blush: "from-pink-400 to-pink-600",
  eyeshadow: "from-violet-500 to-purple-600",
  eyebrow: "from-amber-600 to-stone-700",
  glasses: "from-sky-500 to-indigo-600",
  earrings: "from-yellow-400 to-amber-500",
  foundation: "from-orange-300 to-amber-400",
  mascara: "from-stone-600 to-stone-800",
  highlighter: "from-yellow-300 to-amber-400",
  lipgloss: "from-fuchsia-400 to-pink-600",
};

export default function FavoritesPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("beautyar_fav_products");
      const list: number[] = saved ? JSON.parse(saved) as number[] : [];
      if (!list.length) { setProducts([]); return; }
      api<{ products: Product[] }>("/products")
        .then((r) => setProducts(r.products.filter((p) => list.includes(p.id))))
        .catch((e) => setError(errorMessage(e)));
    } catch {
      setProducts([]);
    }
  }, []);

  const remove = (id: number) => {
    try {
      const saved = window.localStorage.getItem("beautyar_fav_products");
      const list: number[] = saved ? JSON.parse(saved) as number[] : [];
      window.localStorage.setItem("beautyar_fav_products", JSON.stringify(list.filter((x) => x !== id)));
    } catch { /* ignore */ }
    setProducts((prev) => prev?.filter((p) => p.id !== id) ?? prev);
  };

  return (
    <div className="page">
      <PageHero
        title="Your Favorites"
        subtitle="Products you've saved for later — stored privately in your browser."
        image="/landing-assets/beauty-products.png"
        imageAlt="Favorite beauty products"
        variant="rose"
        badge="Wishlist"
        compact
      />

      <Alert>{error}</Alert>
      {!products ? <CardSkeleton count={4} /> : products.length === 0 ? (
        <EmptyState title="No favorites yet">
          <p className="mb-4">Tap the heart on any product in the catalog to save it here.</p>
          <Link href="/catalog" className="btn-primary">Browse catalog</Link>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <div
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg fade-up"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <Link href={`/products/${p.id}`} className="relative block h-44 overflow-hidden bg-gradient-to-br from-cream-light to-gold-50">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <div className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${CATEGORY_GRADIENTS[p.category]} shadow-lg`}>
                      <Swatch hex={p.shade_hex} size={40} />
                    </div>
                  </div>
                )}
              </Link>
              <button
                type="button"
                onClick={() => remove(p.id)}
                aria-label={`Remove ${p.name} from favorites`}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-rose-600 shadow-md backdrop-blur-sm transition-all hover:scale-110 hover:bg-white"
              >
                <Heart className="h-4 w-4 fill-current" />
              </button>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">{p.brand || "Beauty AR"}</p>
                <Link href={`/products/${p.id}`} className="mt-0.5 font-semibold text-charcoal transition-colors hover:text-gold-800">
                  {p.name}
                </Link>
                <p className="text-xs text-stone-500">{CATEGORY_LABELS[p.category]}{p.shade_name ? ` · ${p.shade_name}` : ""}</p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="font-display text-lg font-semibold text-charcoal">{formatPrice(p.price)}</span>
                  <Link href={`/try-on?products=${p.id}`} className="flex items-center gap-1 text-xs font-semibold text-gold-700 hover:text-gold-800">
                    <Sparkles className="h-3.5 w-3.5" /> Try on
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {products && products.length > 0 && (
        <p className="mt-6 text-xs text-stone-500">
          Favorites are saved in this browser only — they don&apos;t sync across devices.
        </p>
      )}
    </div>
  );
}
