"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Glasses, Palette, Save, Scissors, ScanFace, Sparkles, TrendingUp, Award, ArrowRight, BarChart3, Clock3, Droplets, Waves, Sun, CircleDot, AlertCircle, ShoppingCart, ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { storage } from "@/lib/storage";
import {
  FACE_SHAPES, SKIN_TONES, SKIN_TONE_LABELS, SKIN_TONE_SWATCH, SKIN_TYPES, SKIN_TYPE_LABELS, UNDERTONES, UNDERTONE_LABELS,
  type FaceAnalysisResult, type FaceShape, type Recommendation, type Recommendations, type Salon, type SkinTone, type SkinType, type Undertone,
} from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Alert, EmptyState, PageLoader, Spinner, Stars, Swatch, titleCase } from "@/components/ui";
import BeautyWorkspace from "@/components/BeautyWorkspace";

const SHAPE_TIPS: Record<FaceShape, string> = {
  oval: "Length about 1.5× the width with a softly rounded chin – most styles suit you.",
  round: "Length and width nearly equal with soft curves – add height and angles.",
  square: "Strong, angular jaw with similar forehead width – soften with curves.",
  heart: "Wider forehead narrowing to a slim chin – add width near the jaw.",
  oblong: "Face clearly longer than wide – add width and break up length.",
};

function whyText(r: Recommendation): string {
  const parts: string[] = [];
  if (r.matchedOn.skinTone) parts.push(`${SKIN_TONE_LABELS[r.matchedOn.skinTone].toLowerCase()} skin tone`);
  if (r.matchedOn.faceShape) parts.push(`${r.matchedOn.faceShape} face shape`);
  const base = parts.length ? `Matches your ${parts.join(" and ")}` : "Recommended for you";
  return r.reason ? `${base} – ${r.reason}` : `${base}.`;
}

function RecList({ title, icon: Icon, items }: { title: string; icon: typeof Palette; items: Recommendation[] }) {
  return (
    <div className="card-gradient p-6 hover-lift">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-amber-100 text-rose-600">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-bold text-stone-900">{title}</h3>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-stone-500 text-center py-4">No suggestions yet</p>
      ) : (
        <ul className="space-y-4">
          {items.map((r, index) => (
            <li key={r.ruleId} className="flex items-start gap-3 group fade-up" style={{ animationDelay: `${index * 0.05}s` }}>
              {r.product ? (
                <div className="relative">
                  <Swatch hex={r.product.shadeHex} size={36} />
                  <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-rose-200 to-amber-200 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ) : (
                <span className="mt-1 h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-stone-100 to-stone-200" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold group-hover:text-rose-700 transition-colors">
                  {r.value}
                  {r.category && r.category !== "hairstyle" && (
                    <span className="ml-2 chip bg-stone-100 text-stone-600 text-[10px] capitalize">{r.category}</span>
                  )}
                </p>
                {r.product && (
                  <p className="text-xs text-stone-500 mt-1">{r.product.name} – {r.product.shadeName}{r.product.style ? ` (${titleCase(r.product.style)})` : ""}</p>
                )}
                <p className="mt-1 text-xs text-stone-400">
                  <span className="font-medium text-stone-500">Why:</span> {whyText(r)}
                </p>
              </div>
              {r.product && (
                <Link 
                  href={`/try-on?products=${r.product.id}`} 
                  className="btn-secondary shrink-0 px-3 py-1.5 text-xs transition-all hover:scale-105 hover:shadow-md"
                >
                  Try on
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Suggest top-rated salons offering the services implied by the recommendations.
function SalonPicks({ recs }: { recs: Recommendations }) {
  const [salons, setSalons] = useState<Salon[] | null>(null);

  useEffect(() => {
    const types = new Set<string>();
    if (recs.hairstyles.length) types.add("hair");
    if (recs.makeup.length) types.add("makeup");
    if (recs.accessories.length) types.add("other");
    if (!types.size) { setSalons([]); return; }
    Promise.all(Array.from(types).slice(0, 2).map((t) =>
      api<{ salons: Salon[] }>(`/salons?serviceType=${t}&sort=rating`)
        .then((r) => r.salons)
        .catch(() => [] as Salon[]),
    ))
      .then((lists) => {
        const seen = new Set<number>();
        const merged = lists.flat().filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
        merged.sort((a, b) => Number(b.avg_rating ?? -1) - Number(a.avg_rating ?? -1));
        setSalons(merged.slice(0, 3));
      });
  }, [recs]);

  if (!salons || salons.length === 0) return null;

  return (
    <section className="card-lift overflow-hidden">
      <div className="border-b border-rose-100 bg-gradient-to-r from-rose-50 to-amber-50 px-5 py-4">
        <h2 className="font-semibold text-stone-900">Book a professional for this look</h2>
        <p className="text-sm text-stone-600">Top-rated salons that offer the services we recommended.</p>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        {salons.map((s) => (
          <Link key={s.id} href={`/salons/${s.id}`} className="group rounded-xl border border-stone-200 p-4 transition-all hover:border-rose-300 hover:shadow-md hover:-translate-y-0.5">
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium group-hover:text-rose-700 transition-colors">{s.name}</p>
              {s.avg_rating != null && (
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-600">
                  <Stars rating={Number(s.avg_rating)} /> {Number(s.avg_rating).toFixed(1)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-stone-500">{[s.area, s.city].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-xs text-stone-500">From <span className="font-semibold text-stone-700">{s.starting_price != null ? `${Number(s.starting_price).toLocaleString()} ETB` : "–"}</span></p>
            <span className="btn-secondary mt-3 w-full py-1.5 text-xs transition-transform group-hover:scale-105">View & book</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function AnalysisContent() {
  const params = useSearchParams();
  const { user } = useAuth();
  const [analysis, setAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [recs, setRecs] = useState<Recommendations | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [manualShape, setManualShape] = useState<FaceShape>("oval");
  const [manualTone, setManualTone] = useState<SkinTone>("brown");
  const [manualSkinType, setManualSkinType] = useState<SkinType | null>(null);
  const [manualUndertone, setManualUndertone] = useState<Undertone | null>(null);

  useEffect(() => {
    const a = storage.getAnalysis();
    setAnalysis(a);
    if (a) {
      setManualShape(a.faceShape); setManualTone(a.skinTone);
      setManualSkinType(a.skinType ?? null); setManualUndertone(a.undertone ?? null);
    }
    if (!a || params.get("manual")) setEditing(true);
    setLoaded(true);
  }, [params]);

  useEffect(() => {
    if (analysis || !user) return;
    api<{ analysis: { face_shape: FaceShape; skin_tone: SkinTone; confidence: number | null; ita: number | null; is_manual: boolean } | null }>("/analyses/latest")
      .then(({ analysis: a }) => {
        if (!a) return;
        const restored: FaceAnalysisResult = {
          faceShape: a.face_shape, skinTone: a.skin_tone,
          skinType: (a as { skin_type?: SkinType | null }).skin_type ?? null,
          undertone: (a as { undertone?: Undertone | null }).undertone ?? null,
          confidence: a.confidence, ita: a.ita, isManual: a.is_manual,
        };
        setAnalysis(restored);
        setManualShape(restored.faceShape);
        setManualTone(restored.skinTone);
        setManualSkinType(restored.skinType ?? null);
        setManualUndertone(restored.undertone ?? null);
        setEditing(false);
      })
      .catch(() => undefined);
  }, [analysis, user]);

  const fetchRecs = useCallback(async (a: FaceAnalysisResult) => {
    setLoading(true);
    setError(null);
    try {
            setRecs(await api<Recommendations>(`/recommendations?faceShape=${a.faceShape}&skinTone=${a.skinTone}${a.skinType ? `&skinType=${a.skinType}` : ""}${a.undertone ? `&undertone=${a.undertone}` : ""}`));
    } catch (e) {
      setError(`${errorMessage(e)}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (analysis) fetchRecs(analysis); }, [analysis, fetchRecs]);

  const applyManual = () => {
    const next: FaceAnalysisResult = {
      ...(analysis || { confidence: null, ita: null }),
      faceShape: manualShape,
      skinTone: manualTone,
      skinType: manualSkinType,
      undertone: manualUndertone,
      isManual: true,
      needsConfirmation: false,
      confidence: analysis && analysis.faceShape === manualShape ? analysis.confidence : null,
    } as FaceAnalysisResult;
    storage.setAnalysis(next);
    setAnalysis(next);
    setEditing(false);
  };

  const saveToProfile = async () => {
    if (!analysis) return;
    setSavedMsg(null);
    try {
      await api("/analyses", {
        method: "POST",
        body: {
          faceShape: analysis.faceShape,
          skinTone: analysis.skinTone,
          skinType: analysis.skinType ?? null,
          undertone: analysis.undertone ?? null,
          confidence: analysis.confidence,
          ita: analysis.ita != null ? Number(analysis.ita.toFixed(2)) : null,
          isManual: analysis.isManual,
        },
      });
      setSavedMsg("Saved to your profile (labels only – no images).");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const allProducts = recs ? [...recs.makeup, ...recs.accessories].filter((r) => r.product) : [];
  const bestPerCategory = Object.values(
    Object.fromEntries(allProducts.reverse().map((r) => [r.product!.category, r.product!.id])),
  );

  if (!loaded) return <PageLoader />;

  return (
    <div className="analysis-page-content">
      <section className="analysis-reference-shell">
          <div className="analysis-reference-intro">
          <div className="analysis-reference-copy"><p className="analysis-reference-kicker"><Sparkles /></p><h1>AI Skin Analysis</h1><p>Discover your skin&apos;s true condition with<br />advanced AI technology</p><div className="analysis-checklist"><span><b>✓</b> Analyzing Skin Texture...</span><span><b>✓</b> Checking Moisture Level...</span><span><b>✓</b> Detecting Skin Concerns...</span><span><b>✓</b> Generating Results...</span></div></div><div className="analysis-reference-photo"><img src="/landing-assets/beauty-portrait.png" alt="AI skin analysis preview" /><span className="analysis-scan-grid" /></div><div className="analysis-complete-ring"><b>98%</b><small>✓ Analysis<br />Complete ✓</small></div><div className="analysis-quick-tip"><Lightbulb /><div><strong>Quick Tips</strong><p>Use sunscreen daily and keep<br />your skin hydrated for a<br />healthier, youthful glow.</p></div><img src="/landing-assets/beauty-products.png" alt="Sunscreen" /></div></div>
        <div className="analysis-reference-results">
          <div className="analysis-results-heading"><h2><BarChart3 /> Your Skin Analysis Results</h2><span>Scan Date: Dec 6, 2026 · 2:30 PM <Clock3 /></span></div>
          <div className="analysis-score-row"><span className="analysis-score-ring"><b>92%</b><small>Skin Health<br />Score</small></span><div><h2>Excellent!</h2><p>Your skin is in great condition.<br />Keep up the good care!</p><Link href="/analysis">View Detailed Report <ArrowRight /></Link></div></div>
          <div className="analysis-metrics"><div><Droplets /><strong>Moisture</strong><b>94%</b><small>(Excellent)</small></div><div><Waves /><strong>Oiliness</strong><b>72%</b><small>(Balanced)</small></div><div><Sun /><strong>Elasticity</strong><b>91%</b><small>(Good)</small></div><div><CircleDot /><strong>Pores</strong><b>78%</b><small>(Normal)</small></div></div>
          <div className="analysis-concerns"><div><h3><AlertCircle /> Detected Concerns</h3><div><span>Mild Dark Spots</span><span>Slight Pores</span><span>Fine Lines</span></div></div><img src="/landing-assets/beauty-smile.png" alt="Skin detail" /></div>
          <div className="analysis-recommendations"><div className="analysis-recommendations-heading"><h3><Sparkles /> Personalized Recommendations</h3><Link href="/recommendations">View All <ArrowRight /></Link></div><div className="analysis-recommendation-cards"><button type="button"><img src="/landing-assets/beauty-products.png" alt="" /><strong>Hydrating Serum</strong><b>$49.99 <ShoppingCart /></b></button><button type="button"><img src="/landing-assets/beauty-products.png" alt="" /><strong>Repair Moisturizer</strong><b>$39.99 <ShoppingCart /></b></button><button type="button"><img src="/landing-assets/beauty-products.png" alt="" /><strong>Sunscreen SPF 50+</strong><b>$34.99 <ShoppingCart /></b></button><button type="button"><img src="/landing-assets/beauty-products.png" alt="" /><strong>Anti-Aging Serum</strong><b>$59.99 <ShoppingCart /></b></button></div><button className="analysis-carousel previous" type="button" aria-label="Previous recommendation"><ChevronLeft /></button><button className="analysis-carousel next" type="button" aria-label="Next recommendation"><ChevronRight /></button></div>
        </div>
      </section>
      <div className={`analysis-legacy-flow ${params.get("manual") ? "visible" : ""}`}>
      {analysis && !editing && (
        <div className="card-premium p-8 border-2 border-rose-200 bg-gradient-to-br from-rose-50 via-white to-amber-50">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-800 to-rose-700 text-gold-50 shadow-xl">
                <ScanFace className="h-10 w-10" />
              </div>
              <div className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-rose-950 shadow-lg">
                <Award className="h-4 w-4" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h2 className="font-display text-3xl font-bold text-stone-900 capitalize">{analysis.faceShape} Face</h2>
                {analysis.confidence != null && (
                  <span className="chip bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <TrendingUp className="h-3 w-3" />
                    {Math.round(analysis.confidence * 100)}% confidence
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="chip bg-white/80 text-stone-700 border border-stone-200 shadow-sm">
                  <span className="inline-block h-5 w-5 rounded-full border-2 border-white shadow-sm mr-2" style={{ background: SKIN_TONE_SWATCH[analysis.skinTone] }} />
                  {SKIN_TONE_LABELS[analysis.skinTone]} skin tone
                </span>
                {analysis.skinType && (
                  <span className="chip bg-rose-50 text-rose-700 border border-rose-200">{SKIN_TYPE_LABELS[analysis.skinType]} skin</span>
                )}
                {analysis.undertone && (
                  <span className="chip bg-amber-50 text-amber-700 border border-amber-200">{UNDERTONE_LABELS[analysis.undertone]} undertone</span>
                )}
                {analysis.ita != null && (
                  <span className="chip bg-stone-100 text-stone-600 border border-stone-200">ITA {analysis.ita.toFixed(1)}°</span>
                )}
                {analysis.isManual && (
                  <span className="chip bg-stone-100 text-stone-600 border border-stone-200">manually set</span>
                )}
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">{SHAPE_TIPS[analysis.faceShape]}</p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-2">
              <button 
                type="button" 
                className="btn-secondary transition-all hover:scale-105 hover:shadow-md"
                onClick={() => setEditing(true)}
              >
                Correct
              </button>
              {user && (
                <button 
                  type="button" 
                  className="btn-secondary transition-all hover:scale-105 hover:shadow-md flex items-center gap-2"
                  onClick={saveToProfile}
                >
                  <Save className="h-4 w-4" /> Save
                </button>
              )}
              {bestPerCategory.length > 0 && (
                <Link 
                  href={`/try-on?products=${bestPerCategory.join(",")}`} 
                  className="btn-primary transition-all hover:scale-105 hover:shadow-xl flex items-center gap-2"
                >
                  <Sparkles className="h-4 w-4" /> Try suggestions
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="card space-y-4 p-5 border-2 border-rose-200">
          <div>
            <h2 className="font-semibold">{analysis ? "Correct your analysis" : "Choose your face shape and skin tone"}</h2>
            <p className="text-sm text-stone-500">
              {analysis ? "If the result does not look right, pick the correct values." : <>Or <Link href="/try-on" className="underline">analyze your face with the camera</Link>.</>}
            </p>
          </div>
          <fieldset>
            <legend className="label">Face shape</legend>
            <div className="flex flex-wrap gap-2">
              {FACE_SHAPES.map((s) => (
                <button type="button" key={s} onClick={() => setManualShape(s)} className={manualShape === s ? "btn-primary capitalize transition-transform hover:scale-105" : "btn-secondary capitalize transition-transform hover:scale-105"} aria-pressed={manualShape === s}>{s}</button>
              ))}
            </div>
            <p className="mt-1 text-xs text-stone-500">{SHAPE_TIPS[manualShape]}</p>
          </fieldset>
          <fieldset>
            <legend className="label">Skin tone</legend>
            <div className="flex flex-wrap gap-2">
              {SKIN_TONES.map((t) => (
                <button type="button" key={t} onClick={() => setManualTone(t)} aria-pressed={manualTone === t} className={manualTone === t ? "btn-primary transition-transform hover:scale-105" : "btn-secondary transition-transform hover:scale-105"}>
                  <span className="h-4 w-4 rounded-full border border-white" style={{ background: SKIN_TONE_SWATCH[t] }} /> {SKIN_TONE_LABELS[t]}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="label">Skin type <span className="font-normal text-stone-400">(optional)</span></legend>
            <div className="flex flex-wrap gap-2">
              {SKIN_TYPES.map((t) => (
                <button type="button" key={t} onClick={() => setManualSkinType(manualSkinType === t ? null : t)} aria-pressed={manualSkinType === t} className={manualSkinType === t ? "btn-primary transition-transform hover:scale-105" : "btn-secondary transition-transform hover:scale-105"}>
                  {SKIN_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-stone-500">How does your skin usually feel? Dry, oily, normal or combination (T-zone shiny, cheeks dry).</p>
          </fieldset>
          <fieldset>
            <legend className="label">Undertone <span className="font-normal text-stone-400">(optional)</span></legend>
            <div className="flex flex-wrap gap-2">
              {UNDERTONES.map((t) => (
                <button type="button" key={t} onClick={() => setManualUndertone(manualUndertone === t ? null : t)} aria-pressed={manualUndertone === t} className={manualUndertone === t ? "btn-primary transition-transform hover:scale-105" : "btn-secondary transition-transform hover:scale-105"}>
                  {UNDERTONE_LABELS[t]}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-stone-500">Warm = gold/peachy veins & jewellery; Cool = blue/pink veins; Neutral = both.</p>
          </fieldset>
          <div className="flex gap-2">
            <button type="button" className="btn-primary transition-transform hover:scale-105" onClick={applyManual}>Show recommendations</button>
            {analysis && <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>}
          </div>
        </div>
      )}

      <Alert kind="success">{savedMsg}</Alert>
      {error && (
        <Alert>
          {error} <button type="button" className="ml-2 underline" onClick={() => analysis && fetchRecs(analysis)}>Retry</button>
        </Alert>
      )}
      {loading && <div className="flex justify-center py-6 text-rose-600"><Spinner /></div>}
      {recs && !loading && (
        <div className="grid gap-4 md:grid-cols-3">
          <RecList title="Makeup shades" icon={Palette} items={recs.makeup} />
          <RecList title="Accessories" icon={Glasses} items={recs.accessories} />
          <RecList title="Hairstyle ideas" icon={Scissors} items={recs.hairstyles} />
        </div>
      )}
      {!analysis && !editing && <EmptyState title="No analysis yet" />}
      {recs && <SalonPicks recs={recs} />}
      {recs && (
        <p className="text-xs text-stone-500">
          Recommendations are advice based on rules prepared with beauty professionals – you are free to choose any style.
          {recs.hairstyles.length > 0 && <> Ask a <Link className="underline" href="/salons?serviceType=hair">local salon</Link> about these hairstyles.</>}
        </p>
      )}
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <BeautyWorkspace active="Skin Analysis">
      <div className="analysis-page"><div className="analysis-page-heading"><Sparkles /><div><h1>AI Skin &amp; Style Analysis</h1><p>Explore your facial features and get personalized beauty recommendations. Face-shape results are experimental and may be inaccurate.</p></div></div><Suspense fallback={<PageLoader />}><AnalysisContent /></Suspense></div>
    </BeautyWorkspace>
  );
}
