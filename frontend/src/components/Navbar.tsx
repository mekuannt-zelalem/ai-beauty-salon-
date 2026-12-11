"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell, BookOpen, Bookmark, Calendar, ChevronDown, Info, LayoutDashboard, LogOut, Mail, Menu,
  ScanFace, Settings, ShieldCheck, ShoppingBag, Sparkles, Store, X,
} from "lucide-react";
import { clsx } from "clsx";
import { useAuth } from "./AuthProvider";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/types";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const loadNotes = useCallback(() => {
    if (!user) return;
    api<{ notifications: Notification[]; unread: number }>("/notifications")
      .then((r) => { setNotes(r.notifications); setUnread(r.unread); })
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    loadNotes();
    if (!user) return undefined;
    const t = setInterval(loadNotes, 30000);
    return () => clearInterval(t);
  }, [user, loadNotes, pathname]);

  useEffect(() => { setOpen(false); setBellOpen(false); setUserMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBellOpen(false);
        setUserMenuOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Public marketing nav — matches the reference design pack
  const publicLinks = [
    { href: "/services", label: "Services", icon: Sparkles },
    { href: "/catalog", label: "Shop", icon: ShoppingBag },
    { href: "/salons", label: "Salons", icon: Store },
    { href: "/articles", label: "Tips", icon: BookOpen },
    { href: "/about", label: "About Us", icon: Info },
    { href: "/contact", label: "Contact Us", icon: Mail },
  ];

  const links = [
    { href: "/try-on", label: "Try On", icon: Sparkles },
    { href: "/analysis", label: "My Analysis", icon: ScanFace },
    { href: "/catalog", label: "Shop", icon: ShoppingBag },
    { href: "/salons", label: "Salons", icon: Store },
    ...(user ? [{ href: "/looks", label: "My Looks", icon: Bookmark }] : []),
    ...(user?.role === "user" ? [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { href: "/appointments", label: "Appointments", icon: Calendar }] : []),
    ...(user?.role === "salon_owner" ? [{ href: "/owner", label: "My Salon", icon: LayoutDashboard }, { href: "/owner/appointments", label: "Requests", icon: Calendar }] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  const openBell = async () => {
    setUserMenuOpen(false);
    setBellOpen((v) => !v);
    if (unread) {
      await api("/notifications/read-all", { method: "PATCH" }).catch(() => undefined);
      setUnread(0);
    }
  };

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));

  // The home canvas includes its own reference-matched navigation.
  if (pathname === "/" || pathname === "/login" || pathname === "/register" || pathname === "/dashboard" || pathname === "/try-on" || pathname === "/analysis" || pathname === "/catalog" || pathname === "/cart" || pathname === "/recommendations" || pathname === "/settings" || pathname === "/admin" || pathname.startsWith("/products/")) return null;

  return (
    <header className={clsx(
      "sticky top-0 z-50 transition-all duration-500",
      scrolled
        ? "bg-ivory/90 backdrop-blur-xl shadow-[0_1px_0_rgba(211,196,168,0.8),0_8px_30px_rgba(80,62,38,0.08)]"
        : "bg-ivory/70 backdrop-blur-md"
    )}>
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-6 px-5 sm:px-8">
        {/* Logo — editorial wordmark */}
        <Link href="/" className="group flex shrink-0 items-baseline gap-2.5">
          <span className="font-display text-[1.65rem] font-semibold tracking-tight text-charcoal">
            Beauty<span className="text-gold-600"> AR</span>
          </span>
          <span className="hidden border-l border-sand-dark pl-2.5 text-[10px] font-medium uppercase tracking-[0.28em] text-stone-500 sm:inline-block">
            Atelier
          </span>
        </Link>

        {/* Desktop Navigation — minimal editorial links */}
        <nav className="hidden flex-1 items-center justify-center gap-7 lg:flex" aria-label="Main navigation">
          {publicLinks.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={clsx(
                  "relative py-1 text-[13px] font-medium tracking-wide transition-colors duration-300",
                  active ? "text-charcoal" : "text-stone-500 hover:text-charcoal"
                )}
              >
                {l.label}
                <span className={clsx(
                  "absolute -bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-gold-500 transition-all duration-300",
                  active ? "w-full" : "w-0 group-hover:w-full"
                )} />
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          {/* Notifications */}
          {user && (
            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={openBell}
                aria-expanded={bellOpen}
                aria-haspopup="true"
                className={clsx(
                  "relative rounded-full p-2.5 text-charcoal-light transition-all duration-300 hover:bg-cream hover:text-charcoal",
                  bellOpen && "bg-cream text-gold-700"
                )}
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-charcoal-dark shadow-sm">
                    {unread}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-3 max-h-96 w-80 overflow-y-auto rounded-2xl border border-sand bg-ivory p-2 shadow-2xl shadow-charcoal/15 fade-in sm:w-96">
                  <div className="mb-2 flex items-center justify-between px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-gold-600" />
                      <span className="font-display text-base font-semibold text-charcoal">Notifications</span>
                    </div>
                    {unread > 0 && (
                      <span className="chip bg-gold-100 text-gold-800 border border-gold-200">{unread} new</span>
                    )}
                  </div>

                  {notes.length === 0 ? (
                    <div className="p-6 text-center">
                      <Bell className="mx-auto mb-2 h-8 w-8 text-stone-300" />
                      <p className="text-sm text-stone-500">No notifications yet</p>
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      {notes.map((n) => (
                        <button
                          type="button"
                          key={n.id}
                          onClick={() => { setBellOpen(false); if (n.link) router.push(n.link); }}
                          className={clsx(
                            "block w-full rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-cream",
                            !n.is_read && "bg-gold-50/60"
                          )}
                        >
                          <p className="font-medium text-charcoal">{n.message}</p>
                          <p className="mt-0.5 text-xs text-stone-400">{new Date(n.created_at).toLocaleString()}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* User Menu */}
          {user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => { setBellOpen(false); setUserMenuOpen((v) => !v); }}
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                className="flex items-center gap-2.5 rounded-full border border-sand bg-white/70 py-1 pl-1 pr-3 transition-all duration-300 hover:border-gold-300 hover:shadow-sm"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-rose-800 font-display text-sm font-semibold text-gold-100">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-[13px] font-medium leading-tight text-charcoal">{user.name.split(" ")[0]}</p>
                  <p className="text-[10px] uppercase tracking-wider text-stone-400">{user.role.replace("_", " ")}</p>
                </div>
                <ChevronDown className={clsx("h-3.5 w-3.5 text-stone-400 transition-transform duration-300", userMenuOpen && "rotate-180")} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-3 w-60 rounded-2xl border border-sand bg-ivory p-2 shadow-2xl shadow-charcoal/15 fade-in">
                  <div className="border-b border-sand-light px-3 py-2.5">
                    <p className="font-display text-base font-semibold text-charcoal">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                  <Link
                    href={user.role === "admin" ? "/admin" : user.role === "salon_owner" ? "/owner" : "/dashboard"}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-charcoal transition-colors hover:bg-cream"
                  >
                    <LayoutDashboard className="h-4 w-4 text-gold-600" />
                    {user.role === "admin" ? "Admin dashboard" : user.role === "salon_owner" ? "Salon dashboard" : "My dashboard"}
                  </Link>
                  <Link
                    href="/settings"
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-charcoal-light transition-colors hover:bg-cream hover:text-charcoal"
                  >
                    <Settings className="h-4 w-4 text-gold-600" />
                    Account settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => { logout(); router.push("/"); }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-700 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-4 sm:flex">
              <Link
                href="/login"
                className="text-[13px] font-medium tracking-wide text-charcoal-light transition-colors hover:text-charcoal"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="btn-primary !px-5 !py-2 !text-[13px]"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="rounded-full p-2.5 text-charcoal transition-colors hover:bg-cream lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <nav className="border-t border-sand-light bg-ivory/95 px-5 py-5 backdrop-blur-xl fade-in lg:hidden" aria-label="Mobile navigation">
          <div className="space-y-0.5">
            {[...publicLinks, ...links.filter((l) => !publicLinks.some((p) => p.href === l.href))].map((l) => {
              const Icon = l.icon;
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={clsx(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                    active
                      ? "bg-cream font-medium text-charcoal"
                      : "text-charcoal-light hover:bg-cream/60 hover:text-charcoal"
                  )}
                >
                  <Icon className={clsx("h-4 w-4", active ? "text-gold-600" : "text-stone-400")} />
                  {l.label}
                </Link>
              );
            })}
            {user && (
              <Link
                href="/settings"
                className={clsx(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                  pathname === "/settings"
                    ? "bg-cream font-medium text-charcoal"
                    : "text-charcoal-light hover:bg-cream/60 hover:text-charcoal"
                )}
              >
                <Settings className={clsx("h-4 w-4", pathname === "/settings" ? "text-gold-600" : "text-stone-400")} />
                Account settings
              </Link>
            )}
          </div>

          <div className="mt-4 border-t border-sand-light pt-4">
            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-rose-800 font-display font-semibold text-gold-100">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-charcoal">{user.name}</p>
                    <p className="text-xs capitalize text-stone-500">{user.role.replace("_", " ")}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-700 transition-colors hover:bg-red-50"
                  onClick={() => { logout(); router.push("/"); }}
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </div>
            ) : (
              <div className="space-y-2 px-1">
                <Link
                  href="/login"
                  className="block rounded-xl px-4 py-3 text-center text-sm font-medium text-charcoal-light transition-colors hover:bg-cream"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="btn-primary block w-full"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
