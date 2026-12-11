"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Search, Sparkles, Eye, ShoppingCart, ArrowRight, ChevronDown, Grid2X2, Truck, ShieldCheck, Headphones, Gift, SlidersHorizontal, Star } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { CATEGORIES, CATEGORY_LABELS, type Category, type Product } from "@/lib/types";
import { Alert, CardSkeleton, EmptyState, ImageWithLoading, InlineLoader, PageHero, Swatch, formatPrice, titleCase, Modal } from "@/components/ui";
import { addToCart } from "@/lib/cart";

const CATALOG_PREVIEW_PRODUCTS: Product[] = [
  { id: -201, name: "Luxe Matte Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Rose Red", shade_hex: "#c84c55", style: "matte", image_url: "/landing-assets/home-product-lipstick.jpg", price: 19.99, description: "Long-wear velvet color", is_active: true },
  { id: -202, name: "Hydrating Face Serum", category: "foundation", brand: "BeautyAR", shade_name: "Radiance", shade_hex: "#d5a06d", style: "glow", image_url: "/landing-assets/home-product-serum.jpg", price: 29.99, description: "Daily hydration and glow", is_active: true },
  { id: -203, name: "Anti-Aging Cream", category: "foundation", brand: "BeautyAR", shade_name: "Renew", shade_hex: "#e7b47b", style: "dewy", image_url: "/landing-assets/home-product-cream.jpg", price: 37.99, description: "A nourishing cream", is_active: true },
  { id: -204, name: "Eyeshadow Palette", category: "eyeshadow", brand: "BeautyAR", shade_name: "Warm Neutrals", shade_hex: "#9b634c", style: "glam", image_url: "/landing-assets/home-product-cream.jpg", price: 27.99, description: "Everyday warm shades", is_active: true },
  { id: -205, name: "Glow Brush Set", category: "glasses", brand: "BeautyAR", shade_name: "Gold", shade_hex: "#d39a51", style: "soft", image_url: "/landing-assets/home-product-toner.jpg", price: 24.99, description: "Soft blending brushes", is_active: true },
  { id: -206, name: "Blush Brush", category: "glasses", brand: "BeautyAR", shade_name: "Rose Gold", shade_hex: "#d68c70", style: "natural", image_url: "/landing-assets/home-product-toner.jpg", price: 18.99, description: "Precise blush application", is_active: true },
];

const catalogFallbackImage = (product: Product, index = 0) => {
  if (product.category === "lipstick" || product.category === "lipgloss") return "/landing-assets/home-product-lipstick.jpg";
  if (product.category === "eyeshadow") return "/landing-assets/home-product-cream.jpg";
  return ["/landing-assets/home-product-serum.jpg", "/landing-assets/home-product-cream.jpg", "/landing-assets/home-product-toner.jpg"][index % 3];
};

function replaceBrokenImage(event: React.SyntheticEvent<HTMLImageElement>, fallback: string) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = "true";
  image.src = fallback;
}

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searching, setSearching] = useState(false);
  const [favorites, setFavorites] = useState<Set<number>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const saved = window.localStorage.getItem("beautyar_fav_products");
      return saved ? new Set(JSON.parse(saved) as number[]) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQ(params.get("q") || "");
    const requestedCategory = params.get("category") as Category | null;
    if (requestedCategory && CATEGORIES.includes(requestedCategory)) setCategory(requestedCategory);
  }, []);

  useEffect(() => {
    setSearching(true);
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (category) params.set("category", category);
      api<{ products: Product[] }>(`/products?${params}`)
        .then((r) => { setProducts(r.products.length ? r.products : CATALOG_PREVIEW_PRODUCTS); setError(null); })
        .catch((e) => { setProducts(CATALOG_PREVIEW_PRODUCTS); setError(`Using the preview collection while the product service reconnects (${errorMessage(e)}).`); })
        .finally(() => setSearching(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, category]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem("beautyar_fav_products", JSON.stringify(Array.from(next)));
      } catch { /* ignore */ }
      return next;
    });
  };

  const categoryColors: Record<Category, string> = {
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

  const visibleProducts = products || CATALOG_PREVIEW_PRODUCTS;

  return (
    <>
    <div className="catalog-reference-shell">
      <aside className="catalog-reference-sidebar">
        <Link href="/" className="catalog-reference-logo"><span className="catalog-logo-mark">✧</span><strong>BeautyAR</strong><small>AI-Powered Beauty Platform</small></Link>
        <nav><button type="button" className="active"><Grid2X2 /> Shop Categories</button>{[["Makeup", "lipstick"], ["Skincare", "foundation"], ["Fragrances", "lipgloss"], ["Hair Care", "eyebrow"], ["Beauty Tools", "glasses"], ["Sets & Kits", "earrings"], ["Special Offers", "blush"]].map(([label, target]) => <button type="button" key={label} onClick={() => setCategory(target as Category)}>{label}<ArrowRight /></button>)}</nav>
        <div className="catalog-filter"><h3><SlidersHorizontal /> Filter Products</h3><label>Price Range</label><input type="range" min="0" max="100" defaultValue="100" /><div className="catalog-price"><span>$0</span><span>$100+</span></div><label>Brand</label>{["L&apos;Oréal", "Maybelline", "Dior", "Estée Lauder"].map((brand) => <span className="catalog-check" key={brand}><input type="checkbox" /> {brand}</span>)}<small>See more⌄</small><label>Rating</label><strong className="catalog-stars">★★★★★ <small>&amp; Up</small></strong></div>
        <div className="catalog-premium"><Gift /><strong>Premium Member</strong><small>Unlock more features</small><Link href="/services">Upgrade Now <ArrowRight /></Link></div>
      </aside>
      <main className="catalog-reference-main">
        <header className="catalog-reference-header"><form onSubmit={(e) => { e.preventDefault(); }}><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products..." aria-label="Search for products" /></form><nav><Link className="active" href="/catalog">Home</Link><Link href="/catalog">Shop <ChevronDown /></Link><Link href="/about">About</Link><Link href="/services">Services</Link><Link href="/articles">Blog</Link><Link href="/contact">Contact</Link></nav><div className="catalog-header-actions"><Link href="/favorites"><Heart /></Link><Link href="/cart"><ShoppingCart /><b>2</b></Link><span className="catalog-user-avatar"><img src="/landing-assets/beauty-smile.png" alt="" /></span><span className="catalog-user"><strong>Mekuannnt Zelalem</strong><small>♛ Premium Member</small></span><ChevronDown /></div></header>
        <div className="catalog-reference-content">
          <section className="catalog-banner"><div><h1>Premium Beauty<br />Collection <Heart /></h1><p>Enhance your natural beauty<br />with our luxury products</p><Link href="/catalog">Shop Now <ArrowRight /></Link></div><img src="/landing-assets/landing-hero.png" alt="Premium beauty collection" /><span className="catalog-discount">Up to<br /><b>50%</b><br />OFF</span></section>
          <div className="catalog-benefits"><span><Truck /><b>Free Shipping<small>On orders over $50</small></b></span><span><ShieldCheck /><b>Secure Payment<small>100% secure</small></b></span><span><Headphones /><b>24/7 Support<small>Always here to help</small></b></span><span><Gift /><b>Easy Returns<small>30 days return</small></b></span></div>
          <section className="catalog-products-heading"><h2><Sparkles /> Our Beauty Products</h2><Link href="/catalog">View All Products <ArrowRight /></Link></section>
          <div className="catalog-product-layout"><section className="catalog-product-grid">{visibleProducts.slice(0, 4).map((p, index) => <article className="catalog-reference-product" key={p.id} onClick={() => setSelectedProduct(p)}><span className="catalog-sale">-{15 + index * 5}%</span><button type="button" className="catalog-favorite" onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }}><Heart className={favorites.has(p.id) ? "fill-current" : ""} /></button><img src={p.image_url || catalogFallbackImage(p, index)} onError={(e) => replaceBrokenImage(e, catalogFallbackImage(p, index))} alt={p.name} /><div><h3>{p.name}</h3><p><Star /> 4.{8 - index} <small>({12 + index * 3}k reviews)</small></p><b>{formatPrice(p.price)} <del>${(Number(p.price || 0) + 5).toFixed(2)}</del></b><button type="button" onClick={(e) => { e.stopPropagation(); addToCart(p.id); }}><ShoppingCart /> Add to Cart</button></div></article>)}</section><aside className="catalog-try-promo"><h2>Discover<br />your perfect<br />beauty style</h2><p>Try our AI Virtual<br />Makeup Try-On</p><Link href="/try-on">Try Now <ArrowRight /></Link><img src="/landing-assets/beauty-smile.png" alt="Virtual makeup try-on" /></aside></div>
          <section className="catalog-products-heading trending-heading"><h2>🔥 Trending Now</h2><Link href="/catalog">View All <ArrowRight /></Link></section><div className="catalog-trending">{visibleProducts.slice(0, 6).map((p, index) => <Link href={p.id > 0 ? `/products/${p.id}` : "/try-on"} key={`trend-${p.id}`}><img src={p.image_url || catalogFallbackImage(p, index)} onError={(e) => replaceBrokenImage(e, catalogFallbackImage(p, index))} alt="" /><Heart /></Link>)}</div>
        </div>
      </main>
    </div>
    <div className="page catalog-page catalog-legacy-page">
      <PageHero
        title="Shop"
        subtitle="Premium products — every shade and accessory you can try on live before you buy."
        image="/landing-assets/beauty-products.png"
        imageAlt="Beauty AR product board"
        variant="rose"
        badge="Premium Collection"
      />

      {/* Stats bar */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Products", value: products?.length || 0, icon: Sparkles },
          { label: "Categories", value: CATEGORIES.length, icon: Heart },
          { label: "Try-on Ready", value: "100%", icon: Eye },
          { label: "AI Matched", value: "Instant", icon: Sparkles },
        ].map((stat, i) => (
          <div key={i} className="card-gradient p-4 text-center hover-lift">
            <stat.icon className="h-5 w-5 text-rose-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-stone-900">{stat.value}</p>
            <p className="text-xs text-stone-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
          <input
            className="input-lg pl-12 pr-28 shadow-sm"
            placeholder="Search by name, brand or shade..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search products"
          />
          {searching && <InlineLoader text="Searching..." className="absolute right-4 top-1/2 -translate-y-1/2" />}
        </div>
        <Link
          href="/favorites"
          className="flex shrink-0 items-center gap-2 rounded-full border border-sand bg-white px-4 py-2.5 text-sm font-medium text-charcoal transition-all hover:border-gold-300 hover:text-gold-800"
        >
          <Heart className={`h-4 w-4 ${favorites.size ? "fill-rose-500 text-rose-500" : ""}`} />
          Favorites{favorites.size ? ` (${favorites.size})` : ""}
        </Link>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button 
            type="button" 
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${category === "" ? "bg-gradient-to-r from-rose-800 to-rose-700 text-gold-50 shadow-md shadow-rose-900/20" : "bg-white text-stone-700 border border-stone-200 hover:border-rose-300 hover:shadow-sm"}`} 
            onClick={() => setCategory("")}
          >
            All Products
          </button>
          {CATEGORIES.map((c) => (
            <button 
              type="button" 
              key={c} 
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${category === c ? "bg-gradient-to-r from-rose-800 to-rose-700 text-gold-50 shadow-md shadow-rose-900/20" : "bg-white text-stone-700 border border-stone-200 hover:border-rose-300 hover:shadow-sm"}`} 
              onClick={() => setCategory(c)}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      <Alert>{error}</Alert>
      {!products ? <CardSkeleton count={8} /> : products.length === 0 ? (
        <EmptyState title="No products match your search">
          {(q || category) && (
            <button type="button" className="btn-secondary mt-3" onClick={() => { setQ(""); setCategory(""); }}>
              Clear filters
            </button>
          )}
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p, index) => (
            <div 
              key={p.id} 
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-rose-900/10 hover:-translate-y-1.5 cursor-pointer border border-stone-200/70 hover:border-rose-200 fade-up" 
              style={{ animationDelay: `${index * 0.04}s` }}
              onClick={() => setSelectedProduct(p)}
            >
              <div className="relative h-52 overflow-hidden bg-gradient-to-br from-stone-50 to-stone-100">
                {p.image_url ? (
                  <ImageWithLoading 
                    src={p.image_url} 
                    alt={p.name} 
                    className="h-full w-full transition-transform duration-700 group-hover:scale-110" 
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <div className={`flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br ${categoryColors[p.category]} text-white shadow-xl transition-transform duration-500 group-hover:scale-110`}>
                      <Swatch hex={p.shade_hex} size={56} />
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }}
                  className={`absolute right-3 top-3 rounded-full p-2.5 shadow-lg transition-all duration-300 hover:scale-110 ${favorites.has(p.id) ? "bg-rose-500 text-white" : "bg-white/90 text-stone-600 hover:bg-white"}`}
                  aria-label={favorites.has(p.id) ? "Remove from favorites" : "Add to favorites"}
                >
                  <Heart className={`h-4 w-4 ${favorites.has(p.id) ? "fill-current" : ""}`} />
                </button>
                <div className="absolute left-3 top-3">
                  <span className="chip-primary backdrop-blur-sm">
                    {CATEGORY_LABELS[p.category]}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 transform translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-white/90 backdrop-blur-sm px-3 py-2 text-sm font-medium text-rose-700 shadow-lg">
                    <Eye className="h-4 w-4" />
                    Quick View
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">{p.brand || "Beauty AR"}</p>
                    <h3 className="text-lg font-bold text-stone-900 group-hover:text-gold-800 transition-colors leading-tight">
                      <Link href={`/products/${p.id}`} onClick={(e) => e.stopPropagation()}>{p.name}</Link>
                    </h3>
                    <p className="text-sm text-stone-600 mt-1">{p.shade_name}{p.style ? ` · ${titleCase(p.style)}` : ""}</p>
                  </div>
                  <Swatch hex={p.shade_hex} size={28} />
                </div>
                {p.description && (
                  <p className="text-sm text-stone-500 line-clamp-2 mb-3">{p.description}</p>
                )}
                <div className="mt-auto flex items-center justify-between pt-3 border-t border-stone-100">
                  <span className="text-lg font-bold text-stone-900">{formatPrice(p.price)}</span>
                  <Link
                    href={`/try-on?products=${p.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-800 to-rose-700 px-4 py-2 text-xs font-semibold text-gold-50 shadow-md shadow-rose-900/20 transition-all hover:from-rose-900 hover:to-rose-800 hover:shadow-lg"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Try on
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
    <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  );
}

function ProductDetailModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  if (!product) return null;

  const categoryColors: Record<Category, string> = {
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

  return (
    <Modal open={!!product} onClose={onClose} title={product.name} wide>
      <div className="relative h-72 mb-6 rounded-2xl overflow-hidden shadow-xl">
        {product.image_url ? (
          <ImageWithLoading src={product.image_url} alt={product.name} className="w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full bg-gradient-to-br from-stone-50 to-stone-100">
            <div className={`flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br ${categoryColors[product.category]} text-white shadow-2xl`}>
              <Swatch hex={product.shade_hex} size={72} />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute top-4 left-4">
          <span className="chip-primary backdrop-blur-sm">
            {CATEGORY_LABELS[product.category]}
          </span>
        </div>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <h3 className="font-display text-3xl font-bold text-white drop-shadow-lg">{product.name}</h3>
            <p className="text-lg text-white/90">{product.shade_name}{product.style ? ` · ${titleCase(product.style)}` : ""}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white drop-shadow-lg">{formatPrice(product.price)}</p>
            <p className="text-sm text-white/80">{product.brand || "Beauty AR"}</p>
          </div>
        </div>
      </div>
      
      {product.description && (
        <div className="mb-6 rounded-xl bg-gradient-to-r from-stone-50 to-rose-50/30 p-5 border border-stone-200">
          <p className="text-sm text-stone-700 leading-relaxed">{product.description}</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
          <Swatch hex={product.shade_hex} size={32} />
          <div>
            <p className="text-xs text-stone-500">Shade</p>
            <p className="text-sm font-semibold text-stone-800">{product.shade_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
          <Sparkles className="h-5 w-5 text-rose-600" />
          <div>
            <p className="text-xs text-stone-500">Category</p>
            <p className="text-sm font-semibold text-stone-800">{CATEGORY_LABELS[product.category]}</p>
          </div>
        </div>
        {product.style && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
            <Heart className="h-5 w-5 text-rose-600" />
            <div>
              <p className="text-xs text-stone-500">Style</p>
              <p className="text-sm font-semibold text-stone-800">{titleCase(product.style)}</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex gap-3">
        <button type="button" onClick={() => addToCart(product.id)} className="btn-secondary flex-1 flex items-center justify-center gap-2"><ShoppingCart className="h-4 w-4" /> Add to cart</button>
        <Link
          href={`/products/${product.id}`}
          onClick={onClose}
          className="btn-secondary flex-1 transition-all hover:scale-105 flex items-center justify-center gap-2"
        >
          Full details
        </Link>
        <Link
          href={`/try-on?products=${product.id}`}
          onClick={onClose}
          className="btn-primary flex-1 transition-all hover:scale-105 hover:shadow-xl flex items-center justify-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          Try on now
        </Link>
      </div>
    </Modal>
  );
}
