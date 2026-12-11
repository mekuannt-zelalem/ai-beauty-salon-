"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Heart, MapPin, Search, Sparkles } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { SERVICE_TYPES, type Salon } from "@/lib/types";
import {
  Alert, CardSkeleton, EmptyState, ImageWithLoading, InlineLoader, PageHero, SalonImage, Stars, formatPrice, titleCase,
} from "@/components/ui";

function SalonDirectory() {
  const params = useSearchParams();
  const [salons, setSalons] = useState<Salon[] | null>(null);
  const [areas, setAreas] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [serviceType, setServiceType] = useState(params.get("serviceType") || "");
  const [area, setArea] = useState("");
  const [sort, setSort] = useState<"name" | "rating">("name");
  const [error, setError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [favorites, setFavorites] = useState<Set<number>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const saved = window.localStorage.getItem("beautyar_fav_salons");
      return saved ? new Set(JSON.parse(saved) as number[]) : new Set();
    } catch {
      return new Set();
    }
  });

  const toggleFavorite = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem("beautyar_fav_salons", JSON.stringify(Array.from(next)));
      } catch { /* ignore */ }
      return next;
    });
  };

  useEffect(() => { api<{ areas: string[] }>("/salons/areas").then((r) => setAreas(r.areas)).catch(() => undefined); }, []);

  useEffect(() => {
    setSearching(true);
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      if (q) p.set("q", q);
      if (serviceType) p.set("serviceType", serviceType);
      if (area) p.set("area", area);
      p.set("sort", sort);
      api<{ salons: Salon[] }>(`/salons?${p}`).then((r) => { setSalons(r.salons); setError(null); }).catch((e) => setError(errorMessage(e))).finally(() => setSearching(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q, serviceType, area, sort]);

  return (
    <>
      {/* Enhanced filters */}
      <div className="mb-8 card-gradient p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
            <input 
              className="input-lg pl-12 pr-28 shadow-sm" 
              placeholder="Search salons or services..." 
              value={q} 
              onChange={(e) => setQ(e.target.value)} 
              aria-label="Search salons" 
            />
            {searching && <InlineLoader text="Searching..." className="absolute right-4 top-1/2 -translate-y-1/2" />}
          </div>
          <select className="input-lg" value={serviceType} onChange={(e) => setServiceType(e.target.value)} aria-label="Service type">
            <option value="">All services</option>
            {SERVICE_TYPES.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}
          </select>
          <select className="input-lg" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
            <option value="">All areas</option>
            {areas.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <select className="input-lg" value={sort} onChange={(e) => setSort(e.target.value as "name" | "rating")} aria-label="Sort salons">
            <option value="name">Name A–Z</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>

      <Alert>{error}</Alert>
      {!salons ? <CardSkeleton count={6} /> : salons.length === 0 ? (
        <EmptyState title="No salons match your filters">
          {(q || serviceType || area) && (
            <button type="button" className="btn-secondary mt-3" onClick={() => { setQ(""); setServiceType(""); setArea(""); }}>
              Clear filters
            </button>
          )}
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {salons.map((s, index) => (
            <Link 
              key={s.id} 
              href={`/salons/${s.id}`} 
              className="group relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-rose-900/10 hover:-translate-y-1.5 border border-stone-200/70 hover:border-rose-200 fade-up"
              style={{ animationDelay: `${index * 0.04}s` }}
            >
              <div className="relative h-48 overflow-hidden">
                {s.cover_url && !s.cover_url.startsWith("placeholder:") ? (
                  <ImageWithLoading 
                    src={s.cover_url} 
                    alt={s.name} 
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105" 
                  />
                ) : (
                  <SalonImage 
                    url={s.cover_url} 
                    seed={s.name} 
                    label={s.name} 
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105" 
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute top-3 right-3">
                  <button 
                    type="button" 
                    aria-label={favorites.has(s.id) ? "Remove salon from favorites" : "Save salon to favorites"}
                    className={`rounded-full p-2 shadow-lg backdrop-blur-sm transition-all hover:scale-110 ${favorites.has(s.id) ? "bg-rose-600 text-white" : "bg-white/90 text-stone-600 hover:bg-white"}`}
                    onClick={(e) => toggleFavorite(e, s.id)}
                  >
                    <Heart className={`h-4 w-4 ${favorites.has(s.id) ? "fill-current" : ""}`} />
                  </button>
                </div>
                <div className="absolute bottom-3 left-3 right-3 transform translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-white/90 backdrop-blur-sm px-3 py-2 text-sm font-medium text-rose-700 shadow-lg">
                    <Sparkles className="h-4 w-4" />
                    View Details
                  </div>
                </div>
              </div>
              <div className="p-5">
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-stone-900 group-hover:text-rose-700 transition-colors">{s.name}</h3>
                  <p className="flex items-center gap-1.5 text-sm text-stone-500 mt-1">
                    <MapPin className="h-4 w-4" /> 
                    {[s.area, s.city].filter(Boolean).join(", ")}
                  </p>
                </div>
                {s.avg_rating != null && (
                  <div className="flex items-center gap-2 mb-3">
                    <Stars rating={Number(s.avg_rating)} />
                    <span className="font-semibold text-stone-700">{Number(s.avg_rating).toFixed(1)}</span>
                    <span className="text-stone-400 text-sm">({s.review_count} reviews)</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {s.service_types?.slice(0, 3).map((t) => (
                    <span key={t} className="chip-secondary">
                      {titleCase(t)}
                    </span>
                  ))}
                  {s.service_types && s.service_types.length > 3 && (
                    <span className="chip bg-stone-100 text-stone-600">
                      +{s.service_types.length - 3}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                  <div>
                    <p className="text-xs text-stone-500">Starting from</p>
                    <p className="text-lg font-bold text-stone-900">{formatPrice(s.starting_price)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-stone-500">Services</p>
                    <p className="text-sm font-semibold text-stone-700">{s.service_count}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export default function SalonsPage() {
  return (
    <div className="page">
      <PageHero
        title="Salon Directory"
        subtitle="Discover premium beauty salons near you — browse portfolios, transparent pricing, and book your perfect appointment."
        image="/landing-assets/beauty-portrait.png"
        imageAlt="Luxury salon interior"
        variant="gold"
        badge="Verified Salons"
      />
      <Suspense fallback={<CardSkeleton count={6} />}><SalonDirectory /></Suspense>
    </div>
  );
}
