"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Droplets, Eye, EyeOff, Gem, Globe2, Headphones, Heart, LockKeyhole, LogIn, Mail, ScanFace, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Alert, LoadingButton } from "@/components/ui";
import { errorMessage } from "@/lib/api";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(email, password);
      const next = params.get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      router.push(safeNext || (user.role === "admin" ? "/admin" : user.role === "salon_owner" ? "/owner" : "/try-on"));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="login-form">
      <label className="login-input-wrap" htmlFor="email">
        <Mail aria-hidden="true" />
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="Email Address" />
      </label>
      <label className="login-input-wrap" htmlFor="password">
        <LockKeyhole aria-hidden="true" />
        <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Password" />
        <button type="button" className="login-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
          {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </label>
      <div className="login-form-options"><span /><Link href="/forgot-password">Forgot Password?</Link></div>
      <Alert>{error}</Alert>
      <LoadingButton type="submit" className="login-submit" loading={busy} loadingText="Logging in...">
        <LogIn aria-hidden="true" /> Login
      </LoadingButton>
      <div className="login-signup">Don&apos;t have an account? <Link href="/register">Sign Up <span aria-hidden="true">→</span></Link></div>
      <div className="login-trust" aria-label="Beauty AR service information">
        <span><ShieldCheck />Your data<br />is safe</span><span><Gem />Trusted by<br />millions</span><span><Headphones />Help &amp;<br />support</span>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="login-screen">
      <section className="login-showcase" aria-label="BeautyAR introduction">
        <div className="login-photo" aria-hidden="true" />
        <Link href="/" className="login-brand">
          <svg viewBox="0 0 100 72" aria-hidden="true"><path d="M50 65C26 50 19 32 21 12c16 3 27 12 29 30C52 23 63 11 80 7c3 20-4 40-30 58ZM50 65C34 43 34 25 50 5c16 20 16 38 0 60ZM50 65C28 61 14 49 7 31c18-1 32 7 43 34Zm0 0c22-4 36-16 43-34-18-1-32 7-43 34Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /></svg>
          <span>BeautyAR</span>
          <small>AI-Powered Beauty Platform</small>
        </Link>
        <div className="login-welcome">
          <h1>Welcome<br />Back <Heart className="welcome-heart" /></h1>
          <p>Discover Your Beauty,<br />Powered by AI</p>
          <ul>
            <li><span className="welcome-icon"><ScanFace /></span><span><strong>Virtual Try-On</strong><small>See it before you buy</small></span></li>
            <li><span className="welcome-icon"><Droplets /></span><span><strong>AI Skin Analysis</strong><small>Know your skin better</small></span></li>
            <li><span className="welcome-icon"><Gem /></span><span><strong>Personalized Tips</strong><small>Get expert advice</small></span></li>
          </ul>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-language"><Globe2 /> English <ChevronDown aria-hidden="true" /></div>
        <div className="login-card">
          <Link href="/" className="login-card-brand" aria-label="BeautyAR home">
            <svg viewBox="0 0 100 72" aria-hidden="true"><path d="M50 65C26 50 19 32 21 12c16 3 27 12 29 30C52 23 63 11 80 7c3 20-4 40-30 58ZM50 65C34 43 34 25 50 5c16 20 16 38 0 60ZM50 65C28 61 14 49 7 31c18-1 32 7 43 34Zm0 0c22-4 36-16 43-34-18-1-32 7-43 34Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" /></svg>
            <span>BeautyAR</span>
          </Link>
          <p className="login-tagline">AI-Powered Beauty Platform</p>
          <div className="login-heading"><h2>Login to Your Account</h2><p>Continue your beauty journey</p></div>
          <Suspense><LoginForm /></Suspense>
        </div>
      </section>
    </main>
  );
}
