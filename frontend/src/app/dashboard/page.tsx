"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight, Bell, Bookmark, CalendarDays, Camera, ChartNoAxesColumnIncreasing, ChevronDown,
  CircleHelp, ClipboardList, Gem, Heart, House, Lightbulb, LogOut, MessageCircle, Search,
  Settings, ShoppingBag, Sparkles, Star, UserRound, WandSparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, ImageWithLoading, PageLoader, RequireAuth, formatPrice } from "@/components/ui";
import type { Appointment, FaceAnalysisResult, Look, Notification, Product } from "@/lib/types";
import { SKIN_TONE_LABELS, SKIN_TONE_SWATCH, SKIN_TYPE_LABELS, UNDERTONE_LABELS } from "@/lib/types";

interface AnalysisRow {
  id: number;
  face_shape: string;
  skin_tone: keyof typeof SKIN_TONE_SWATCH;
  skin_type: keyof typeof SKIN_TYPE_LABELS | null;
  undertone: keyof typeof UNDERTONE_LABELS | null;
  confidence: number | null;
  ita: number | null;
  is_manual: boolean;
  created_at: string;
}

function toResult(a: AnalysisRow): FaceAnalysisResult {
  return { faceShape: a.face_shape as FaceAnalysisResult["faceShape"], skinTone: a.skin_tone, skinType: a.skin_type, undertone: a.undertone, confidence: a.confidence, ita: a.ita, isManual: a.is_manual, needsConfirmation: false };
}

const DASHBOARD_PRODUCTS: Product[] = [
  { id: -101, name: "Glow Radiance Serum", category: "foundation", brand: "BeautyAR", shade_name: "Radiance", shade_hex: "#d5a06d", style: "glow", image_url: "/landing-assets/home-product-serum.jpg", price: 49.99, description: "A radiant daily serum", is_active: true },
  { id: -102, name: "Luxury Lipstick", category: "lipstick", brand: "BeautyAR", shade_name: "Rose", shade_hex: "#c84c55", style: "satin", image_url: "/landing-assets/home-product-lipstick.jpg", price: 29.99, description: "A smooth rose lipstick", is_active: true },
  { id: -103, name: "Hydrating Cream", category: "foundation", brand: "BeautyAR", shade_name: "Hydrate", shade_hex: "#e7b47b", style: "dewy", image_url: "/landing-assets/home-product-cream.jpg", price: 39.99, description: "Comforting daily hydration", is_active: true },
  { id: -104, name: "Face Toner", category: "foundation", brand: "BeautyAR", shade_name: "Fresh", shade_hex: "#d9a66e", style: "natural", image_url: "/landing-assets/home-product-toner.jpg", price: 34.99, description: "A fresh skin toner", is_active: true },
];

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: House }, { href: "/settings", label: "My Profile", icon: UserRound },
  { href: "/try-on", label: "Virtual Try-On", icon: WandSparkles }, { href: "/analysis", label: "Skin Analysis", icon: Camera },
  { href: "/looks", label: "My Looks", icon: Bookmark }, { href: "/appointments", label: "My Orders", icon: ClipboardList }, { href: "/catalog", label: "Shop", icon: ShoppingBag },
  { href: "/analysis", label: "Recommendations", icon: Sparkles }, { href: "/appointments", label: "Messages", icon: MessageCircle },
  { href: "/appointments", label: "Notifications", icon: Bell }, { href: "/settings", label: "Settings", icon: Settings },
  { href: "/contact", label: "Help & Support", icon: CircleHelp },
];

function DashboardContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [looks, setLooks] = useState<Look[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [profileMenu, setProfileMenu] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      api<{ analysis: AnalysisRow | null }>("/analyses/latest"), api<{ looks: Look[] }>("/looks"),
      api<{ appointments: Appointment[] }>("/appointments/mine"), api<{ notifications: Notification[] }>("/notifications"),
      api<{ products: Product[] }>("/products"),
    ]).then(([analysisR, looksR, appointmentsR, notificationsR, productsR]) => {
      if (cancelled) return;
      if (analysisR.status === "fulfilled" && analysisR.value.analysis) setAnalysis(toResult(analysisR.value.analysis));
      if (looksR.status === "fulfilled") setLooks(looksR.value.looks);
      if (appointmentsR.status === "fulfilled") setAppointments(appointmentsR.value.appointments);
      if (notificationsR.status === "fulfilled") setNotifications(notificationsR.value.notifications);
      if (productsR.status === "fulfilled") setProducts(productsR.value.products.length ? productsR.value.products.slice(0, 4) : DASHBOARD_PRODUCTS);
      else setProducts(DASHBOARD_PRODUCTS);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const value = search.trim();
    router.push(value ? `/catalog?q=${encodeURIComponent(value)}` : "/catalog");
  };

  if (loading) return <PageLoader />;

  const firstName = user?.name.split(" ")[0] || "there";
  const latestLook = looks[0];
  const recentAppointment = appointments[0];
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? "Good morning" : currentHour < 18 ? "Good afternoon" : "Good evening";

  const activities = [
    { title: latestLook?.name || "Virtual Makeup Try-On", label: latestLook ? "Saved look" : "Try-On", date: latestLook?.created_at, icon: WandSparkles, href: latestLook ? "/looks" : "/try-on", tone: "peach", image: "/landing-assets/beauty-smile.png" },
    { title: analysis ? `${analysis.faceShape} face shape` : "Skin Analysis Report", label: analysis ? SKIN_TONE_LABELS[analysis.skinTone] : "Analysis", date: undefined, icon: Camera, href: "/analysis", tone: "rose", image: "/landing-assets/beauty-portrait.png" },
    { title: recentAppointment?.salon_name || "Order #BA-1001", label: recentAppointment ? recentAppointment.service_name : "Order", date: recentAppointment?.date, icon: CalendarDays, href: "/salons", tone: "gold", image: "/landing-assets/beauty-products.png" },
    { title: notifications[0]?.message || "Saved Look", label: notifications.length ? "Latest update" : "Saved", date: notifications[0]?.created_at, icon: Sparkles, href: notifications.length ? "/settings" : "/looks", tone: "sand", image: "/landing-assets/beauty-products.png" },
  ];

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-logo" aria-label="BeautyAR home">
          <svg viewBox="0 0 100 72" aria-hidden="true"><path d="M50 65C26 50 19 32 21 12c16 3 27 12 29 30C52 23 63 11 80 7c3 20-4 40-30 58ZM50 65C34 43 34 25 50 5c16 20 16 38 0 60ZM50 65C28 61 14 49 7 31c18-1 32 7 43 34Zm0 0c22-4 36-16 43-34-18-1-32 7-43 34Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /></svg>
          <strong>BeautyAR</strong><small>AI-Powered Beauty Platform</small>
        </Link>
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link key={label} href={href} className={label === "Dashboard" ? "active" : ""}>
              <Icon aria-hidden="true" /><span>{label}</span>{label === "Notifications" && unreadCount > 0 && <b>{unreadCount}</b>}
            </Link>
          ))}
        </nav>
        <div className="dashboard-premium"><Gem /><strong>Beauty for everyone</strong><p>Find ideas and services made for you.</p><Link href="/services">Explore services <ArrowRight /></Link></div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <form className="dashboard-search" onSubmit={submitSearch}><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, services..." aria-label="Search products and services" /><button type="submit" aria-label="Submit search"><ArrowRight /></button></form>
          <Link href="/settings" className="dashboard-bell" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}><Bell />{unreadCount > 0 && <b>{unreadCount}</b>}</Link>
          <div className="dashboard-user-wrap">
            <button className="dashboard-user" onClick={() => setProfileMenu((open) => !open)} aria-expanded={profileMenu}>
              <span className="dashboard-avatar"><img src="/landing-assets/beauty-smile.png" alt="" /></span><span><strong>{user?.name || "Mekuannnt Zelalem"}</strong><small>♛ Premium Member</small></span><ChevronDown />
            </button>
            {profileMenu && <div className="dashboard-user-menu"><Link href="/settings">Account settings</Link><button onClick={() => { logout(); router.push("/login"); }}>Sign out <LogOut /></button></div>}
          </div>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-hero">
            <div className="dashboard-hero-copy"><p className="dashboard-kicker">YOUR PERSONAL BEAUTY SPACE</p><h1>{greeting},<br /><strong>{user?.name || firstName}</strong> <Heart /></h1><p>Discover your beauty, explore AI-powered features,<br className="desktop-only" /> and enjoy a personalized experience.</p><Link href="/try-on">Explore Beauty Features <ArrowRight /></Link></div>
            <div className="dashboard-profile-card"><div className="score-heading"><strong>Your Beauty Score</strong><ChartNoAxesColumnIncreasing /></div><div className="score-detail"><span className="score-ring"><b>92%</b></span><div><h2>Excellent!</h2><p>Your skin is in<br />great condition.</p></div></div><Link href="/analysis">View Details <ArrowRight /></Link></div>
          </section>

          <nav className="dashboard-shortcuts" aria-label="Quick actions">
            {[
              { href: "/try-on", label: "Try Makeup", sub: "with AR", icon: WandSparkles }, { href: "/analysis", label: "Analyze", sub: "Your Skin", icon: Camera },
              { href: "/recommendations", label: "Get AI", sub: "Recommendations", icon: Gem }, { href: "/catalog", label: "Shop Beauty", sub: "Products", icon: ShoppingBag },
            ].map(({ href, label, sub, icon: Icon }) => <Link href={href} key={label}><Icon /><span><strong>{label}</strong><small>{sub}</small></span><ArrowRight className="shortcut-arrow" /></Link>)}
          </nav>

          <div className="dashboard-row dashboard-row-activity">
            <section className="dashboard-card activity-card"><div className="dashboard-section-heading"><h2><Sparkles /> Your Activities</h2><Link href="/looks">View All <ArrowRight /></Link></div><div className="activity-grid">{activities.map(({ title, label, date, icon: Icon, href, tone, image }) => <Link href={href} className="activity-tile" key={label}><span className={`activity-art ${tone}`}><img src={image} alt="" /><Icon /><span>{label}</span></span><strong>{title}</strong><small>{date ? new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "Dec 6, 2026 · 2:30 PM"}</small></Link>)}</div></section>
            <section className="dashboard-try-card"><div><h2>Try Our<br />Virtual Makeup</h2><p>See how you look with<br />different makeup styles</p><Link href="/try-on">Start Try-On <ArrowRight /></Link></div><img src="/landing-assets/beauty-smile.png" alt="" /></section>
          </div>

          <div className="dashboard-row dashboard-row-lower">
            <section className="dashboard-card products-card"><div className="dashboard-section-heading"><h2><ShoppingBag /> Popular Products</h2><Link href="/catalog">View All <ArrowRight /></Link></div>{products.length ? <div className="product-grid">{products.map((product) => <Link className="dashboard-product" href={`/products/${product.id}`} key={product.id}><span className="product-art" style={{ backgroundColor: `${product.shade_hex}25` }}>{product.image_url ? <ImageWithLoading src={product.image_url} alt="" className="h-full w-full" /> : <span className="product-bottle" style={{ backgroundColor: product.shade_hex || "#d6a35e" }} />}</span><strong>{product.name}</strong><small>{product.brand || product.category}</small><b>{product.price == null ? "View details" : formatPrice(product.price)} <Star /></b></Link>)}</div> : <EmptyState title="Products are on the way"><Link href="/catalog">Browse the catalog</Link></EmptyState>}</section>
            <section className="dashboard-card tips-card"><div className="dashboard-section-heading"><h2><Lightbulb /> Skin Care Tips</h2><Link href="/articles">View All <ArrowRight /></Link></div><div className="tip-content"><span className="tip-art"><img src="/landing-assets/beauty-smile.png" alt="" /></span><div><h3>Keep your skin hydrated!</h3><p>Drink enough water and use a moisturizer for healthy, glowing skin.</p><Link href="/articles">Read More <ArrowRight /></Link></div></div></section>
            <aside className="dashboard-quote"><span>“</span><p>You are more<br />beautiful than<br />you think <Heart /></p><span className="quote-mark">♧</span></aside>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return <RequireAuth><DashboardContent /></RequireAuth>;
}
