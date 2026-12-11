"use client";

import React, { useEffect, useState } from "react";
import { clsx } from "clsx";
import { AlertCircle, AlertTriangle, Award, CheckCircle2, Info, Loader2, Sparkles, Star, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "./AuthProvider";
import type { AppointmentStatus, Role } from "@/lib/types";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={clsx("animate-spin", className || "h-5 w-5")} aria-label="Loading" />;
}

export function LoadingButton({ children, loading, loadingText, className, ...props }: {
  children: React.ReactNode;
  loading?: boolean;
  loadingText?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} disabled={loading || props.disabled} className={className}>
      {loading && <Spinner className="h-4 w-4" />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

export function ImageWithLoading({ src, alt, className, ...props }: {
  src: string;
  alt: string;
  className?: string;
} & React.ImgHTMLAttributes<HTMLImageElement>) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <div className={clsx("relative overflow-hidden", className)}>
      {loading && !error && (
        <div className="absolute inset-0 animate-pulse bg-stone-200" />
      )}
      {error ? (
        <div className="flex h-full w-full items-center justify-center bg-stone-100 text-stone-400">
          <span className="text-sm">Failed to load</span>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className={clsx("h-full w-full object-cover transition-opacity", loading ? "opacity-0" : "opacity-100")}
          loading="lazy"
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
          {...props}
        />
      )}
    </div>
  );
}

export function ProgressBar({ value, max = 100, className }: {
  value: number;
  max?: number;
  className?: string;
}) {
  const percentage = Math.min((value / max) * 100, 100);
  return (
    <div className={clsx("h-2 w-full overflow-hidden rounded-full bg-stone-200", className)}>
      <div
        className="h-full bg-gradient-to-r from-gold-600 to-gold-400 transition-all duration-300 ease-out"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export function InlineLoader({ text = "Loading...", className }: { text?: string; className?: string }) {
  return (
    <div className={clsx("flex items-center gap-2 text-sm text-stone-500", className)}>
      <Spinner className="h-4 w-4" />
      <span>{text}</span>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-rose-800 text-gold-200 shadow-xl">
            <Sparkles className="h-8 w-8 animate-pulse" />
          </div>
          <div className="absolute inset-0 animate-ping rounded-full bg-gold-200 opacity-60" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold text-stone-800">Loading…</p>
          <p className="text-sm text-stone-500">Please wait while we prepare your experience</p>
        </div>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("animate-pulse rounded-lg bg-stone-200", className)} />;
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden p-0">
          <Skeleton className="h-40 w-full rounded-none" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="card overflow-x-auto">
      <div className="border-b border-stone-200 bg-stone-50 p-4">
        <div className="flex gap-4">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
      </div>
      <div className="divide-y divide-stone-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex gap-4 p-4">
            {Array.from({ length: columns }).map((_, j) => (
              <Skeleton key={j} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageHero({ title, subtitle, image, imageAlt = "", children, variant = "default", badge, compact = false }: {
  title: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  children?: React.ReactNode;
  variant?: "default" | "rose" | "gold" | "purple";
  badge?: string;
  compact?: boolean;
}) {
  const bgClass = {
    default: "bg-mesh",
    rose: "bg-mesh-rose",
    gold: "bg-mesh-gold",
    purple: "bg-mesh-purple",
  }[variant];

  const patternClass = {
    default: "bg-pattern-dots",
    rose: "bg-pattern-diamond",
    gold: "bg-pattern-waves",
    purple: "bg-pattern-grid",
  }[variant];

  return (
    <div className={clsx("fade-up relative overflow-hidden rounded-3xl border border-stone-200/50", compact ? "mb-6 px-6 py-6 sm:px-8 sm:py-7" : "mb-10 p-8 sm:p-12", bgClass)}>
      {/* Decorative pattern overlay */}
      <div className={clsx("absolute inset-0 opacity-35", patternClass)} />
      
      {/* Decorative blobs */}
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold-200/40 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sand/50 blur-3xl" />

      <div className="relative flex flex-wrap items-center justify-between gap-6 sm:gap-8">
        <div className="max-w-2xl">
          <div className={clsx("inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold-700", compact ? "mb-2.5" : "mb-4")}>
            <span className="h-px w-8 bg-gold-400" />
            <Sparkles className="h-3.5 w-3.5 text-gold-600" />
            {badge || "Beauty AR Atelier"}
          </div>
          <h1 className={compact ? "h2" : "h1"}>{title}</h1>
          {subtitle && <p className={clsx("text-stone-600 leading-relaxed", compact ? "mt-2 text-sm sm:text-base" : "mt-4 text-lg sm:text-xl")}>{subtitle}</p>}
          {children && <div className={compact ? "mt-4" : "mt-6"}>{children}</div>}
        </div>
        {image && (
          <div className="relative hidden shrink-0 sm:block">
            <div className={clsx("animate-float-slow overflow-hidden rounded-3xl shadow-2xl shadow-rose-900/20 ring-4 ring-white/75", compact ? "h-32 w-48" : "h-48 w-64 sm:h-56 sm:w-80")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt={imageAlt} className="h-full w-full object-cover" />
            </div>
            {!compact && <div className="absolute -bottom-6 -left-8 h-28 w-28 rounded-2xl border border-sand bg-ivory/70 shadow-xl backdrop-blur-sm" aria-hidden />}
            <div className={clsx("absolute -right-4 -top-4 flex items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-xl", compact ? "h-10 w-10" : "h-14 w-14 sm:-right-6 sm:-top-6")} aria-hidden>
              <Star className={compact ? "h-4 w-4" : "h-6 w-6"} fill="currentColor" />
            </div>
            {!compact && (
              <>
                <div className="absolute -bottom-4 -right-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-rose-800 text-gold-200 shadow-xl" aria-hidden>
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="absolute -top-4 -left-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-lg" aria-hidden>
                  <Award className="h-5 w-5" />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "success" | "info" | "warning"; children: React.ReactNode }) {
  if (!children) return null;
  const styles = {
    error: "border-red-200 bg-gradient-to-r from-red-50 to-red-50/50 text-red-800",
    success: "border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-50/50 text-emerald-800",
    info: "border-sky-200 bg-gradient-to-r from-sky-50 to-sky-50/50 text-sky-800",
    warning: "border-amber-200 bg-gradient-to-r from-amber-50 to-amber-50/50 text-amber-900",
  }[kind];
  const Icon = {
    error: AlertCircle,
    success: CheckCircle2,
    info: Info,
    warning: AlertTriangle,
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={clsx("fade-in rounded-xl border px-4 py-3 text-sm font-medium shadow-sm", styles)}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="flex-1">{children}</span>
      </div>
    </div>
  );
}

class ErrorBoundaryClass extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page max-w-md">
          <div className="card p-6 text-center">
            <h2 className="mb-2 text-xl font-semibold text-red-700">Something went wrong</h2>
            <p className="mb-4 text-sm text-stone-600">{this.state.error?.message || "An unexpected error occurred"}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function ErrorBoundary({ children }: { children: React.ReactNode }) {
  return <ErrorBoundaryClass>{children}</ErrorBoundaryClass>;
}

export function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm p-0 sm:items-center sm:p-4 fade-in" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={clsx(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl scale-in",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-100 to-cream text-gold-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-stone-900">{title}</h2>
          </div>
          <button 
            type="button" 
            className="rounded-full p-2 hover:bg-stone-100 hover:scale-110 transition-all" 
            onClick={onClose} 
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  approved: "bg-emerald-100 text-emerald-800",
  declined: "bg-red-100 text-red-700",
  suspended: "bg-red-100 text-red-700",
  rescheduled: "bg-sky-100 text-sky-800",
  cancelled: "bg-stone-200 text-stone-600",
};

export function StatusBadge({ status }: { status: AppointmentStatus | string }) {
  return <span className={clsx("chip capitalize", STATUS_STYLES[status] || "bg-stone-100 text-stone-700")}>{status}</span>;
}

export function Swatch({ hex, size = 28, selected, label, onClick }: {
  hex: string; size?: number; selected?: boolean; label?: string; onClick?: () => void;
}) {
  const cls = clsx("shrink-0 rounded-full border-2 transition", selected ? "border-gold-600 ring-2 ring-gold-300" : "border-white shadow ring-1 ring-stone-200", onClick && !selected && "hover:scale-105");
  if (!onClick) {
    return <span role="img" title={label} aria-label={label || "color swatch"} className={clsx(cls, "inline-block")} style={{ background: hex, width: size, height: size }} />;
  }
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={selected}
      className={cls}
      style={{ background: hex, width: size, height: size }}
    />
  );
}

/** Five-star rating with fractional fill (e.g. 4.5). */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center", className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="relative inline-block">
          <Star className="h-3.5 w-3.5 text-stone-300" fill="currentColor" strokeWidth={0} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.min(Math.max(rating - i, 0), 1) * 100}%` }}>
            <Star className="h-3.5 w-3.5 text-amber-400" fill="currentColor" strokeWidth={0} />
          </span>
        </span>
      ))}
    </span>
  );
}

export function EmptyState({ title, children, icon: Icon = Sparkles }: { 
  title: string; 
  children?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="card-gradient flex flex-col items-center gap-4 p-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gold-100 to-cream text-gold-700">
        <Icon className="h-8 w-8" />
      </div>
      <div>
        <p className="text-lg font-semibold text-stone-800">{title}</p>
        {children && <div className="mt-2 text-sm text-stone-500">{children}</div>}
      </div>
    </div>
  );
}

/** Guards a page by authentication and (optionally) role. */
export function RequireAuth({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) {
    const next = typeof window !== "undefined" ? encodeURIComponent(window.location.pathname + window.location.search) : "";
    return (
      <div className="page max-w-md">
        <EmptyState title="Please log in to continue">
          <Link href={`/login?next=${next}`} className="btn-primary mt-3">Log in</Link>
        </EmptyState>
      </div>
    );
  }
  if (roles && !roles.includes(user.role)) {
    return <div className="page max-w-md"><EmptyState title="You do not have access to this page" /></div>;
  }
  return <>{children}</>;
}

/** Deterministic gradient placeholder for salons/portfolio without uploaded photos. */
export function Placeholder({ seed, label, className }: { seed: string; label?: string; className?: string }) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) % 360;
  return (
    <div
      className={clsx("flex items-center justify-center text-center text-sm font-medium text-white/90", className)}
      style={{ background: `linear-gradient(135deg, hsl(${h} 65% 62%), hsl(${(h + 40) % 360} 60% 45%))` }}
    >
      {label}
    </div>
  );
}

export function SalonImage({ url, seed, label, className }: { url: string | null; seed: string; label?: string; className?: string }) {
  if (url && !url.startsWith("placeholder:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={label || seed} className={clsx("object-cover", className)} />;
  }
  return <Placeholder seed={seed} label={label} className={className} />;
}

export const formatPrice = (p: number | null | undefined) => (p == null ? "–" : `${Number(p).toLocaleString()} ETB`);
export const titleCase = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
