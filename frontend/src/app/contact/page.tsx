"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { Alert, PageHero } from "@/components/ui";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    const subject = encodeURIComponent(form.subject || "Beauty AR inquiry");
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:support@beautyar.et?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <div>
      <PageHero
        title="Contact Us"
        subtitle="Questions about try-on, analysis, bookings or partnerships? We'd love to hear from you."
        image="/landing-assets/beauty-smile.png"
        imageAlt="Contact Beauty AR"
        variant="gold"
        badge="Get in touch"
      />

      <section className="page -mt-4 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        {/* Info */}
        <div className="space-y-4">
          {[
            { icon: Mail, title: "Email", lines: ["support@beautyar.et", "We reply within 1–2 business days"] },
            { icon: MessageCircle, title: "Support", lines: ["In-app notifications for account issues", "Appointment updates arrive automatically"] },
            { icon: MapPin, title: "Location", lines: ["Dilla University community", "Serving beauty lovers across the region"] },
            { icon: Clock, title: "Hours", lines: ["Monday – Saturday, 9:00 – 18:00", "AI features available 24/7"] },
          ].map((c) => (
            <div key={c.title} className="card flex items-start gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-100 to-cream text-gold-700">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-charcoal">{c.title}</h3>
                {c.lines.map((l) => (
                  <p key={l} className="mt-0.5 text-sm text-charcoal-light">{l}</p>
                ))}
              </div>
            </div>
          ))}
          <div className="rounded-2xl border border-sand bg-cream-light/60 p-5">
            <p className="text-sm leading-relaxed text-charcoal-light">
              <strong className="text-charcoal">Privacy note:</strong> camera images are processed on your
              device and never sent to our servers. If you contact us about a technical issue, please never
              include photos of your face.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-charcoal">Send us a message</h2>
          <p className="mt-1 text-sm text-charcoal-light">
            This opens your email client with the message pre-filled — no account needed.
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="label">Name</label>
                <input
                  id="c-name" className="input" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name" autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="label">Email</label>
                <input
                  id="c-email" type="email" className="input" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com" autoComplete="email"
                />
              </div>
            </div>
            <div>
              <label htmlFor="c-subject" className="label">Subject</label>
              <input
                id="c-subject" className="input" value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="How can we help?"
              />
            </div>
            <div>
              <label htmlFor="c-message" className="label">Message</label>
              <textarea
                id="c-message" rows={6} className="input resize-y" value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what's on your mind…"
              />
            </div>
            <Alert>{error}</Alert>
            {sent && (
              <Alert kind="success">Your email client should have opened with the message ready to send.</Alert>
            )}
            <button type="submit" className="btn-primary w-full sm:w-auto">
              <Send className="h-4 w-4" /> Send message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
