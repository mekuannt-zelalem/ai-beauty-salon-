import Link from "next/link";
import { ArrowRight, HeartHandshake, ScanFace, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { PageHero } from "@/components/ui";

export const metadata = { title: "About Us · Beauty AR" };

const pillars = [
  {
    icon: ScanFace,
    title: "AI that sees you",
    text: "Face-shape classification, skin-tone estimation and undertone detection — computed on your device with clinical-grade metrics like ITA scoring.",
  },
  {
    icon: Wand2,
    title: "Real-time try-on",
    text: "468 facial landmarks drive live rendering of makeup, glasses and earrings through your camera — no uploads, no waiting, no guesswork.",
  },
  {
    icon: HeartHandshake,
    title: "Human expertise",
    text: "Recommendations are rule-based and prepared with beauty professionals, so the AI augments expert judgment instead of replacing it.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy first",
    text: "Camera images never leave your device. Only the labels you choose to save — face shape, skin tone — are stored on our servers.",
  },
];

const values = [
  { title: "Inclusion", text: "Six skin-tone categories and inclusive shade data — beauty technology should work for every complexion." },
  { title: "Honesty", text: "Experimental models are labeled as experimental. We show confidence scores, never pretend certainty we don't have." },
  { title: "Craft", text: "Every interaction is designed with the same care as the products we help you discover." },
];

export default function AboutPage() {
  return (
    <div>
      <PageHero
        title="About Beauty AR"
        subtitle="We believe choosing beauty products shouldn't be guesswork. We built the technology to prove it."
        image="/landing-assets/beauty-portrait.png"
        imageAlt="Beauty portrait"
        variant="rose"
        badge="Our Story"
      />

      {/* Mission */}
      <section className="page -mt-4">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="fade-up">
            <p className="eyebrow mb-3">Our mission</p>
            <h2 className="font-display text-3xl font-semibold leading-tight text-charcoal sm:text-4xl">
              Beauty decisions, made visible
            </h2>
            <p className="mt-4 leading-relaxed text-charcoal-light">
              Buying makeup is still one of the most frustrating retail experiences — shades that oxidize,
              undertones that clash, products that look nothing like the counter display. We started Beauty AR
              to change that: an AI-powered platform where you can see exactly how products look on your own
              face before you spend a single birr.
            </p>
            <p className="mt-4 leading-relaxed text-charcoal-light">
              From real-time virtual try-on and face analysis to personalized recommendations and local salon
              booking, every feature exists to make beauty choices easier, more personal, and more private.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { img: "/landing-assets/beauty-portrait.png", label: "Virtual try-on" },
              { img: "/landing-assets/beauty-smile.png", label: "AI analysis" },
            ].map((g, i) => (
              <div
                key={g.label}
                className={`group relative overflow-hidden rounded-3xl border border-sand shadow-medium fade-up ${i === 1 ? "mt-8" : ""}`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.img} alt={g.label} className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <p className="absolute bottom-3 left-4 text-sm font-medium text-white">{g.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology pillars */}
      <section className="page mt-20">
        <div className="text-center">
          <p className="eyebrow mb-3">Technology</p>
          <h2 className="font-display text-3xl font-semibold text-charcoal sm:text-4xl">Four pillars of the platform</h2>
          <p className="mx-auto mt-3 max-w-2xl text-charcoal-light">
            Computer vision, machine learning and thoughtful design — working together on your device.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <div key={p.title} className="card-premium p-6 fade-up" style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-100 to-cream text-gold-700">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-light">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="page mt-20">
        <div className="rounded-3xl border border-sand bg-gradient-to-br from-cream-light to-gold-50 p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="eyebrow mb-3">What we stand for</p>
              <h2 className="font-display text-3xl font-semibold text-charcoal">Values, not just features</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {values.map((v) => (
                <div key={v.title}>
                  <h3 className="font-semibold text-charcoal">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-light">{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page mt-16 pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-charcoal-dark via-charcoal to-rose-900 px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #D2B073 0%, transparent 40%), radial-gradient(circle at 80% 70%, #C69A5B 0%, transparent 40%)" }} />
          <div className="relative">
            <Sparkles className="mx-auto mb-4 h-8 w-8 text-gold-400" />
            <h2 className="font-display text-3xl font-semibold text-ivory sm:text-4xl">See it for yourself</h2>
            <p className="mx-auto mt-3 max-w-xl text-gold-100/80">
              The fastest way to understand Beauty AR is to try it — your face, your shades, thirty seconds.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/try-on" className="btn-gold"><Wand2 className="h-4 w-4" /> Try it now</Link>
              <Link href="/services" className="btn border border-gold-300/40 px-7 py-3 text-gold-100 hover:bg-white/10">
                Explore services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
