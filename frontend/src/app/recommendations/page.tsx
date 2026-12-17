"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart, Lightbulb, ShoppingCart, Sparkles, Star } from "lucide-react";
import BeautyWorkspace from "@/components/BeautyWorkspace";
import type { FaceAnalysisResult, Recommendation, Recommendations } from "@/lib/types";
import { api } from "@/lib/api";

const products = [
  ["Estée Lauder", "Advanced Night Repair", "$74.99", "$99.99", "-25%", "4.8", "12k reviews", "/landing-assets/home-product-serum.jpg"],
  ["Lancôme Génifique", "Serum", "$69.99", "$99.99", "-30%", "4.8", "8.5k reviews", "/landing-assets/home-product-cream.jpg"],
  ["Shiseido", "Vital Perfection Cream", "$79.99", "$99.99", "-20%", "4.7", "7.2k reviews", "/landing-assets/home-product-cream.jpg"],
  ["Dior Addict", "Lipstick", "$49.99", "$76.99", "-35%", "4.8", "6.1k reviews", "/landing-assets/home-product-lipstick.jpg"],
] as const;

const demoRecommendations: Recommendation[] = products.map((item, index) => ({ ruleId: -index - 1, category: "Makeup", value: `${item[0]} ${item[1]}`, reason: "Chosen for your beauty profile.", matchedOn: { faceShape: null, skinTone: null }, product: { id: -index - 1, name: `${item[0]} ${item[1]}`, category: "skincare" as never, brand: item[0], shadeHex: "#d88a56", shadeName: null, style: null } }));
export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendations>({ faceShape: "oval", skinTone: "intermediate", makeup: demoRecommendations, accessories: [], hairstyles: [] });
  const [category, setCategory] = useState("Makeup");

  useEffect(() => {
    let cancelled = false;
    api<{ analysis: { face_shape: FaceAnalysisResult["faceShape"]; skin_tone: FaceAnalysisResult["skinTone"]; confidence: number | null; ita: number | null; is_manual: boolean } | null }>("/analyses/latest").then(async ({ analysis: row }) => {
      if (!row || cancelled) return;
      const result: FaceAnalysisResult = { faceShape: row.face_shape, skinTone: row.skin_tone, confidence: row.confidence, ita: row.ita, isManual: row.is_manual };
      const recs = await api<Recommendations>(`/recommendations?faceShape=${result.faceShape}&skinTone=${result.skinTone}${result.skinType ? `&skinType=${result.skinType}` : ""}${result.undertone ? `&undertone=${result.undertone}` : ""}`);{result.faceShape}&skinTone=${result.skinTone}`);
      if (!cancelled) { if (recs.makeup?.length) setRecommendations(recs); }
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  const recItems = category === "Makeup" || category === "Skincare" ? recommendations.makeup : recommendations.hairstyles.length ? recommendations.hairstyles : recommendations.makeup;
  return <BeautyWorkspace active="Recommendations"><div className="recommendations-reference-page">
    <section className="recommendations-reference-hero"><div className="recommendations-hero-copy"><Sparkles /><h1>Your Personal<br />Beauty Guide</h1><p>AI-powered recommendations<br />just for you!</p><Link href="/analysis">Explore Your Recommendations <ArrowRight /></Link></div><div className="recommendations-hero-image" /><div className="recommendations-hero-features"><span><Sparkles /><b>Personalized<br />Suggestions</b></span><span><Sparkles /><b>AI-Powered<br />Insights</b></span><span><Heart /><b>Beauty<br />Inspiration</b></span></div></section>
    <div className="recommendations-reference-grid"><main><div className="recommendations-reference-heading"><h2><Sparkles /> Recommended for You</h2><Link href="/catalog">View All <ArrowRight /></Link></div><div className="recommendations-reference-cards">{recItems.slice(0, 4).map((item, index) => { const p = products[index % products.length]; return <article className="recommendations-reference-card" key={item.ruleId}><span className="recommendation-discount">{p[4]}</span><button type="button" className="recommendation-favorite" aria-label="Save recommendation"><Heart /></button><div className="recommendation-reference-art"><img src={p[7]} alt="" /></div><h3>{p[0]}<br />{p[1]}</h3><div className="recommendation-rating"><Star /> {p[5]} <small>({p[6]})</small></div><div className="recommendation-price">{p[2]} <del>{p[3]}</del></div><Link href={`/try-on?products=${item.product?.id || ""}`}><ShoppingCart /> Add to Cart</Link></article>; })}</div><section className="recommendations-trending-reference"><div className="recommendations-reference-heading"><h2><span>🔥</span> Trending Recommendations</h2></div><div className="recommendation-category-pills">{["Makeup", "Skincare", "Hair Care", "Fragrances", "Beauty Tools", "Premium"].map((item) => <button type="button" className={category === item ? "active" : ""} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div><div className="recommendation-trend-images">{["/landing-assets/beauty-smile.png", "/landing-assets/beauty-portrait.png", "/landing-assets/landing-explore.png", "/landing-assets/landing-hero.png"].map((src) => <img src={src} alt="Trending beauty style" key={src} />)}</div></section></main>
      <aside className="recommendations-reference-aside"><section className="recommendations-beauty-profile"><div className="recommendation-aside-title"><h2>Your Beauty Profile</h2><Sparkles /></div><div className="beauty-score-content"><div className="beauty-score-ring"><b>92%</b><small>Beauty Score</small></div><div className="beauty-score-checks"><p><Check /> Healthy Skin</p><p><Check /> Radiant Look</p><p><Check /> Well Balanced</p></div></div><div className="beauty-score-message"><Sparkles /><span>You’re glowing! Keep up<br />your great beauty care routine.</span><Heart /></div></section><section className="recommendations-personal-tip"><h2><Lightbulb /> Personalized Tips</h2><div><img src="/landing-assets/beauty-smile.png" alt="Beauty skincare tip" /><p>Try a hydrating<br />face mask 2-3 times<br />a week for glowing skin.</p></div><Link href="/articles">Learn More <ArrowRight /></Link></section><section className="recommendations-discount-card"><h2>Get 50% OFF</h2><p>on Your Next Order</p><div>Use code: <b>BEAUTY50</b></div><Link href="/catalog">Shop Now <ArrowRight /></Link></section></aside></div>
  </div></BeautyWorkspace>;
}
