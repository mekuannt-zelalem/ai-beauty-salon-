"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import type { Appointment } from "@/lib/types";
import {
  Alert, EmptyState, LoadingButton, PageHero, RequireAuth, StatusBadge, TableSkeleton, formatPrice,
} from "@/components/ui";
import { Calendar, Clock, Sparkles } from "lucide-react";

function MyAppointments() {
  const [items, setItems] = useState<Appointment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ appointments: Appointment[] }>("/appointments/mine").then((r) => setItems(r.appointments)).catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (a: Appointment, action: "cancel" | "accept-proposal") => {
    if (action === "cancel" && !window.confirm("Cancel this appointment request?")) return;
    setActing(`${a.id}-${action}`);
    try {
      await api(`/appointments/${a.id}/${action}`, { method: "PATCH" });
      load();
    } catch (e) { setError(errorMessage(e)); }
    finally { setActing(null); }
  };

  return (
    <div className="page max-w-3xl">
      <PageHero
        title="My Appointments"
        subtitle="Track your salon bookings, confirmations and reschedules in one place."
        image="/landing-assets/beauty-portrait.png"
        imageAlt="Salon workspace"
        variant="gold"
        badge="Booking Management"
      />
      <Alert>{error}</Alert>
      {!items ? <TableSkeleton rows={3} columns={3} /> : items.length === 0 ? (
        <EmptyState title="No appointment requests yet">
          <Link href="/salons" className="btn-primary mt-3">Browse salons</Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {items.map((a, index) => (
            <div 
              key={a.id} 
              className="card-premium p-6 hover-lift fade-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-rose-100 to-amber-100 text-rose-600">
                      <Calendar className="h-6 w-6" />
                    </div>
                    <div>
                      <Link href={`/salons/${a.salon_id}`} className="text-lg font-bold text-stone-900 hover:text-rose-700 transition-colors">
                        {a.salon_name}
                      </Link>
                      <p className="text-sm text-stone-600">{a.service_name}</p>
                      {a.staff_name && <p className="text-sm text-stone-500">Stylist: {a.staff_name}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <Calendar className="h-4 w-4 text-rose-600" />
                      <span>{a.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <Clock className="h-4 w-4 text-rose-600" />
                      <span>{a.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-stone-600">
                      <Sparkles className="h-4 w-4 text-rose-600" />
                      <span>{formatPrice(a.service_price)} · {a.duration_min} min</span>
                    </div>
                  </div>
                  {a.note && (
                    <div className="mt-3 p-3 rounded-lg bg-stone-50 border border-stone-200">
                      <p className="text-xs text-stone-500 mb-1">Your note:</p>
                      <p className="text-sm text-stone-700">{a.note}</p>
                    </div>
                  )}
                  {a.owner_note && (
                    <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200">
                      <p className="text-xs text-rose-600 mb-1">Salon note:</p>
                      <p className="text-sm text-stone-700">{a.owner_note}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <StatusBadge status={a.status} />
                  {a.status === "rescheduled" && a.proposed_date && (
                    <div className="text-right">
                      <p className="text-xs text-stone-500">Proposed:</p>
                      <p className="text-sm font-semibold text-sky-700">{a.proposed_date} at {a.proposed_time}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {a.status === "rescheduled" && a.proposed_date && (
                <div className="mt-4 rounded-xl bg-gradient-to-r from-sky-50 to-blue-50 p-4 border border-sky-200">
                  <p className="text-sm text-stone-700 mb-3">
                    The salon proposed <strong>{a.proposed_date} at {a.proposed_time}</strong>
                  </p>
                  <div className="flex gap-2">
                    <LoadingButton
                      type="button"
                      className="btn-primary py-2 px-4 text-sm"
                      loading={acting === `${a.id}-accept-proposal`}
                      loadingText="Accepting..."
                      onClick={() => act(a, "accept-proposal")}
                    >
                      Accept new time
                    </LoadingButton>
                    <LoadingButton
                      type="button"
                      className="btn-secondary py-2 px-4 text-sm"
                      loading={acting === `${a.id}-cancel`}
                      loadingText="Cancelling..."
                      onClick={() => act(a, "cancel")}
                    >
                      Decline & cancel
                    </LoadingButton>
                  </div>
                </div>
              )}
              
              {["pending", "confirmed"].includes(a.status) && (
                <div className="mt-4 pt-4 border-t border-stone-200">
                  <LoadingButton
                    type="button"
                    className="btn-ghost text-sm text-red-600 hover:bg-red-50"
                    loading={acting === `${a.id}-cancel`}
                    loadingText="Cancelling..."
                    onClick={() => act(a, "cancel")}
                  >
                    Cancel request
                  </LoadingButton>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppointmentsPage() {
  return <RequireAuth roles={["user"]}><MyAppointments /></RequireAuth>;
}
