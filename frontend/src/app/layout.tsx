import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter, Playfair_Display } from "next/font/google";
import { Bookmark, Calendar, Heart, ScanFace, Settings, ShieldCheck, ShoppingBag, Sparkles, Star, Store } from "lucide-react";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Onboarding from "@/components/Onboarding";
import { ErrorBoundary } from "@/components/ui";

export const metadata: Metadata = {
  title: "Beauty AR – Virtual Try-On, Recommendations & Salon Booking",
  description:
    "AI-powered Beauty AR Platform: try makeup, brows, glasses and earrings on your live camera, get recommendations for your face shape and skin tone, and book local salons.",
};

const display = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["400", "500", "600", "700"],
});
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#292521" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans">
        <AuthProvider>
          <Navbar />
          <Onboarding />
          <ErrorBoundary>
            <div id="main-content">{children}</div>
          </ErrorBoundary>
          <footer className="relative mt-24 overflow-hidden border-t border-sand bg-gradient-to-b from-ivory via-cream-light to-cream">
            {/* Decorative elements */}
            <div className="absolute inset-0 bg-pattern-dots opacity-40" />
            <div className="absolute left-0 top-0 h-72 w-72 -translate-x-36 -translate-y-36 rounded-full bg-gold-200/30 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-72 w-72 translate-x-36 translate-y-36 rounded-full bg-sand/60 blur-3xl" />

            <div className="relative page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <div className="mb-4">
                  <p className="font-display text-3xl font-semibold tracking-tight text-charcoal">
                    Beauty<span className="text-gold-600"> AR</span>
                  </p>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.3em] text-gold-700">Virtual Try-On Atelier</p>
                </div>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-charcoal-light">
                  Your digital beauty mirror — virtual try-on, AI shade matching and local salon booking, with camera processing that stays on your device.
                </p>
                <p className="mt-4 font-display text-lg font-medium italic text-gold-800">Look Beautiful. Feel Confident.</p>
                <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-charcoal-light">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1.5 font-medium text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    On-device privacy
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-200 bg-gold-50/80 px-3 py-1.5 font-medium text-gold-800">
                    <Star className="h-3.5 w-3.5 text-gold-600" fill="currentColor" />
                    AI-powered matching
                  </span>
                </div>
              </div>
              <div>
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-700">Explore</p>
                <ul className="space-y-2.5 text-sm text-charcoal-light">
                  <li><Link href="/dashboard" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Sparkles className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Dashboard</Link></li>
                  <li><Link href="/try-on" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Sparkles className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Virtual try-on</Link></li>
                  <li><Link href="/analysis" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><ScanFace className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Face analysis</Link></li>
                  <li><Link href="/catalog" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><ShoppingBag className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Product catalog</Link></li>
                  <li><Link href="/favorites" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Heart className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Favorites</Link></li>
                  <li><Link href="/salons" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Store className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Salon directory</Link></li>
                  <li><Link href="/looks" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Bookmark className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> My looks</Link></li>
                  <li><Link href="/appointments" className="group flex items-center gap-2 transition-colors hover:text-gold-700"><Calendar className="h-3.5 w-3.5 text-gold-500 transition-transform group-hover:scale-110" /> Appointments</Link></li>
                </ul>
              </div>
              <div>
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-700">Journal</p>
                <ul className="space-y-2.5 text-sm text-charcoal-light">
                  <li><Link href="/articles" className="group flex items-center gap-2 font-medium text-charcoal transition-colors hover:text-gold-700">All articles</Link></li>
                  <li><Link href="/articles/finding-your-perfect-shade" className="transition-colors hover:text-gold-700">Finding your shade</Link></li>
                  <li><Link href="/articles/skin-analysis-explained" className="transition-colors hover:text-gold-700">Skin analysis explained</Link></li>
                  <li><Link href="/articles/virtual-try-on-technology" className="transition-colors hover:text-gold-700">Try-on technology</Link></li>
                </ul>
              </div>
              <div>
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-700">Company & Trust</p>
                <ul className="space-y-2.5 text-sm text-charcoal-light">
                  <li><Link href="/about" className="transition-colors hover:text-gold-700">About us</Link></li>
                  <li><Link href="/services" className="transition-colors hover:text-gold-700">Beauty services</Link></li>
                  <li><Link href="/contact" className="transition-colors hover:text-gold-700">Contact</Link></li>
                  <li><Link href="/privacy" className="flex items-center gap-2 transition-colors hover:text-gold-700"><ShieldCheck className="h-3.5 w-3.5 text-gold-500" /> Privacy notice</Link></li>
                  <li><Link href="/settings" className="flex items-center gap-2 transition-colors hover:text-gold-700"><Settings className="h-3.5 w-3.5 text-gold-500" /> Account settings</Link></li>
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-stone-500">Camera images are processed on your device and never uploaded unless you choose to.</p>
              </div>
            </div>
            <div className="relative border-t border-sand-light py-5 text-center text-xs text-stone-500">
              <p>© {new Date().getFullYear()} Beauty AR Platform · Crafted with <Heart className="inline h-3 w-3 text-gold-600" fill="currentColor" /> for beauty lovers</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
