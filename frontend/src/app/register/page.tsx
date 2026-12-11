"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Gift, Gem, Heart, LockKeyhole, Mail, Sparkles, Star, UserRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Alert, LoadingButton } from "@/components/ui";
import { errorMessage } from "@/lib/api";

function RegisterForm() {
  const { register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({
    name: "", email: "", password: "", role: params.get("role") === "salon_owner" ? "salon_owner" as const : "user" as const,
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== confirmPassword) { setError("Your passwords do not match."); return; }
    setBusy(true);
    try {
      const user = await register(form);
      router.push(user.role === "salon_owner" ? "/owner" : "/try-on");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="signup-form">
      <label className="signup-input" htmlFor="name"><UserRound /><input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} autoComplete="name" placeholder="Full Name" /></label>
      <label className="signup-input" htmlFor="email"><Mail /><input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" placeholder="Email Address" /></label>
      <label className="signup-input" htmlFor="password"><LockKeyhole /><input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} autoComplete="new-password" placeholder="Password (8+ characters)" /></label>
      <label className="signup-input" htmlFor="confirm-password"><LockKeyhole /><input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} autoComplete="new-password" placeholder="Confirm Password" /></label>
      <fieldset className="signup-role">
        <legend>Account type</legend>
        <button type="button" onClick={() => setForm({ ...form, role: "user" })} aria-pressed={form.role === "user"} className={form.role === "user" ? "selected" : ""}>Beauty lover</button>
        <button type="button" onClick={() => setForm({ ...form, role: "salon_owner" })} aria-pressed={form.role === "salon_owner"} className={form.role === "salon_owner" ? "selected" : ""}>Salon owner</button>
      </fieldset>
      <label className="signup-consent"><input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} required /><span>I agree to the <Link href="/privacy">Privacy Policy</Link></span></label>
      <Alert>{error}</Alert>
      <LoadingButton type="submit" className="signup-submit" loading={busy} loadingText="Creating account..."><UserRound /> Sign Up</LoadingButton>
      <p className="signup-existing">Already have an account? <Link href="/login">Login <span aria-hidden="true">→</span></Link></p>
    </form>
  );
}

function BrandMark({ className = "" }: { className?: string }) {
  return <Link href="/" className={`signup-brand ${className}`} aria-label="BeautyAR home">
    <svg viewBox="0 0 100 72" aria-hidden="true"><path d="M50 65C26 50 19 32 21 12c16 3 27 12 29 30C52 23 63 11 80 7c3 20-4 40-30 58ZM50 65C34 43 34 25 50 5c16 20 16 38 0 60ZM50 65C28 61 14 49 7 31c18-1 32 7 43 34Zm0 0c22-4 36-16 43-34-18-1-32 7-43 34Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /></svg>
    <span>BeautyAR</span><small>AI-Powered Beauty Platform</small>
  </Link>;
}

export default function RegisterPage() {
  return (
    <main className="signup-screen">
      <header className="signup-header">
        <BrandMark className="signup-header-brand" />
        <nav aria-label="Main navigation">
          <Link href="/" className="active">Home</Link><Link href="/about">About</Link><Link href="/services">Services⌄</Link><Link href="/catalog">Shop⌄</Link><Link href="/analysis">AI Features⌄</Link><Link href="/articles">Blog</Link><Link href="/contact">Contact</Link>
        </nav>
        <div className="signup-header-actions"><Link href="/login"><UserRound /> Login</Link><span className="signup-language">◎ English⌄</span></div>
      </header>
      <section className="signup-visual" aria-label="Join the BeautyAR community">
        <div className="signup-photo" aria-hidden="true" />
        <div className="signup-message">
          <p className="signup-script">Join Our<br />Beauty Community <Heart /></p>
          <h1>Discover<br />Your True<br />Beauty</h1>
          <h2>Create. Explore. Glow.</h2>
          <p className="signup-description">Join BeautyAR and get personalized<br />beauty experiences with AI.</p>
          <div className="signup-benefits">
            <span><Gem /><small>Exclusive<br />Benefits</small></span>
            <span><Gift /><small>Special<br />Offers</small></span>
            <span><Star /><small>Personalized<br />Recommendations</small></span>
          </div>
        </div>
      </section>
      <section className="signup-panel">
        <div className="signup-card">
          <BrandMark className="signup-card-brand" />
          <p className="signup-tagline">AI-Powered Beauty Platform</p>
          <div className="signup-heading"><h2>Create Your Account</h2><p>Join us and start your beauty journey</p></div>
          <Suspense><RegisterForm /></Suspense>
        </div>
      </section>
      <footer className="signup-footer"><span><span className="footer-icon"><Sparkles /></span><span><strong>Secure &amp; Private</strong><small>Your data is protected</small></span></span><span><span className="footer-icon">◉</span><span><strong>24/7 Support</strong><small>We&apos;re here to help</small></span></span><span><Heart /><span><strong>Beauty for Everyone</strong><small>All skin tones &amp; types</small></span></span></footer>
    </main>
  );
}
