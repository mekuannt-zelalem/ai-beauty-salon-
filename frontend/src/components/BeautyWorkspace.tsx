"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Bookmark, CalendarDays, Camera, ChevronDown, CircleHelp, House, LogOut, Search, Settings, ShoppingBag, ShoppingCart, Sparkles, Store, WandSparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { cartEventName, getCart } from "@/lib/cart";

const baseLinks = [
  { href: "/dashboard", label: "Dashboard", icon: House }, { href: "/try-on", label: "Try Makeup", icon: WandSparkles },
  { href: "/analysis", label: "Skin Analysis", icon: Camera }, { href: "/salons", label: "Salons", icon: Store },
  { href: "/looks", label: "My Looks", icon: Bookmark }, { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/catalog", label: "Shop", icon: ShoppingBag },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles }, { href: "/settings", label: "Settings", icon: Settings },
  { href: "/contact", label: "Help & Support", icon: CircleHelp },
];

export default function BeautyWorkspace({ active, children }: { active: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const firstName = user?.name.split(" ")[0] || "BeautyAR member";
  const links = user?.role === "salon_owner"
    ? [{ href: "/owner", label: "My Salon", icon: Store }, ...baseLinks]
    : user?.role === "admin"
      ? [{ href: "/admin", label: "Administration", icon: Settings }, ...baseLinks]
      : baseLinks;

  useEffect(() => {
    const update = () => setCartCount(getCart().reduce((sum, item) => sum + item.quantity, 0));
    update();
    window.addEventListener(cartEventName(), update);
    return () => window.removeEventListener(cartEventName(), update);
  }, []);

  const search = (e: FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/catalog?q=${encodeURIComponent(query.trim())}` : "/catalog");
  };

  return (
    <main className="workspace-shell">
      <aside className="workspace-sidebar">
        <Link href="/" className="workspace-logo" aria-label="BeautyAR home">
          <svg viewBox="0 0 100 72" aria-hidden="true"><path d="M50 65C26 50 19 32 21 12c16 3 27 12 29 30C52 23 63 11 80 7c3 20-4 40-30 58ZM50 65C34 43 34 25 50 5c16 20 16 38 0 60ZM50 65C28 61 14 49 7 31c18-1 32 7 43 34Zm0 0c22-4 36-16 43-34-18-1-32 7-43 34Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /></svg>
          <strong>BeautyAR</strong><small>AI-Powered Beauty Platform</small>
        </Link>
        <nav className="workspace-nav" aria-label="BeautyAR navigation">
          {links.map(({ href, label, icon: Icon }) => <Link key={label} href={href} className={label === active ? "active" : ""}><Icon /><span>{label}</span></Link>)}
        </nav>
        <div className="workspace-promo"><Sparkles /><strong>Look beautiful.<br />Feel confident.</strong><p>Explore beauty ideas made for you.</p><Link href="/services">Explore services <span>→</span></Link></div>
      </aside>
      <section className="workspace-main">
        <header className="workspace-topbar">
          <form className="workspace-search" onSubmit={search}><Search /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search beauty products..." aria-label="Search beauty products" /><button aria-label="Search"><span>›</span></button></form>
          <Link href="/settings" className="workspace-notifications" aria-label="Notifications"><Bell /></Link>
          <Link href="/cart" className="workspace-cart" aria-label={`Shopping cart, ${cartCount} items`}><ShoppingCart />{cartCount > 0 && <b>{cartCount}</b>}</Link>
          <div className="workspace-user-wrap">
            <button type="button" className="workspace-user" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}><span className="workspace-avatar"><img src="/landing-assets/beauty-smile.png" alt="" /></span><span className="workspace-user-name"><strong>{user?.name || firstName}</strong><small>♛ Premium Member</small></span><ChevronDown /></button>
            {menuOpen && <div className="workspace-menu"><Link href="/settings">Account settings</Link><button type="button" onClick={() => { logout(); router.push("/login"); }}>Sign out <LogOut /></button></div>}
          </div>
        </header>
        <div className="workspace-page">{children}</div>
      </section>
    </main>
  );
}
