import Link from "next/link";
import {
  ArrowRight, CalendarCheck, Glasses, Palette, ScanFace, ShoppingBag, Sparkles, Store,
} from "lucide-react";
import { PageHero } from "@/components/ui";

export const metadata = { title: "Beauty Services · Beauty AR" };

const services = [
  {
    icon: Sparkles,
    title: "Virtual makeup try-on",
    text: "Foundation, lipstick, gloss, blush, eyeshadow, mascara and highlighter rendered live on your camera — plus 3D glasses and earrings anchored to your face.",
    points: ["10 product categories", "Real-time AR rendering", "Intensity controls", "Photo mode"],
    href: "/try-on",
    cta: "Open the studio",
  },
  {
    icon: ScanFace,
    title: "AI face & skin analysis",
    text: "Face-shape classification, skin-tone estimation via ITA scoring, and self-assessed skin type and undertone — computed privately on your device.",
    points: ["5 face shapes", "6 skin tones", "Skin type & undertone", "Confidence scores"],
    href: "/analysis",
    cta: "Analyze your face",
  },
  {
    icon: Palette,
    title: "Personalized recommendations",
    text: "Rule-based matching prepared with beauty professionals — shade picks, accessories and hairstyle ideas tailored to your analysis.",
    points: ["Product-linked picks", "Explainable matches", "Save to profile", "Try instantly"],
    href: "/analysis",
    cta: "See your matches",
  },
  {
    icon: ShoppingBag,
    title: "Product catalog",
    text: "A curated catalog of try-on-ready products with shade data, brand information and instant virtual preview for every item.",
    points: ["Search & filters", "Shade swatches", "Product details", "One-tap try-on"],
    href: "/catalog",
    cta: "Browse catalog",
  },
  {
    icon: Store,
    title: "Salon discovery",
    text: "Browse verified salons with portfolios, transparent service pricing, ratings and reviews — then send an appointment request in minutes.",
    points: ["Verified partners", "Portfolio galleries", "Transparent pricing", "Review system"],
    href: "/salons",
    cta: "Find a salon",
  },
  {
    icon: CalendarCheck,
    title: "Appointment booking",
    text: "Request, confirm, reschedule or cancel appointments with local salons — track every request status from your dashboard.",
    points: ["Request tracking", "Reschedule flow", "Notifications", "History"],
    href: "/appointments",
    cta: "My appointments",
  },
];

export default function ServicesPage() {
  return (
    <div>
      <PageHero
        title="Beauty Services"
        subtitle="Everything Beauty AR offers — from live virtual try-on to AI analysis and salon booking — in one private studio."
        image="/landing-assets/beauty-portrait.png"
        imageAlt="Beauty services"
        variant="default"
        badge="What we do"
      />

      <section className="page -mt-4">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <div key={s.title} className="card-premium group flex flex-col p-6 fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-100 to-cream text-gold-700 transition-transform duration-300 group-hover:scale-110">
                <s.icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-semibold text-charcoal">{s.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-light">{s.text}</p>
              <ul className="mt-4 space-y-1.5">
                {s.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-xs text-charcoal-light">
                    <span className="h-1 w-1 rounded-full bg-gold-500" /> {pt}
                  </li>
                ))}
              </ul>
              <Link href={s.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 transition-all group-hover:gap-2.5">
                {s.cta} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* Accessories note */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sand bg-gradient-to-r from-cream-light to-gold-50 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-charcoal text-gold-300">
              <Glasses className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-charcoal">Frames & earrings, too</h3>
              <p className="mt-1 max-w-xl text-sm text-charcoal-light">
                Accessories aren&apos;t an afterthought — glasses and earrings anchor to your face in real time,
                so you can judge proportion and style before buying.
              </p>
            </div>
          </div>
          <Link href="/try-on?category=glasses" className="btn-primary shrink-0">
            Try accessories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
