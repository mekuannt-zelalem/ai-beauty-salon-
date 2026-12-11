"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, FolderPlus, Link2, Pencil, Trash2, Wand2 } from "lucide-react";
import { clsx } from "clsx";
import { api, errorMessage } from "@/lib/api";
import type { Collection, Look } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import {
  Alert, CardSkeleton, EmptyState, ImageWithLoading, Modal, PageHero, RequireAuth, Swatch,
} from "@/components/ui";

function LooksContent() {
  const [looks, setLooks] = useState<Look[] | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [filter, setFilter] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [shareLook, setShareLook] = useState<Look | null>(null);
  const [renamingCollection, setRenamingCollection] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const load = useCallback(async () => {
    try {
      const [l, c] = await Promise.all([
        api<{ looks: Look[] }>(`/looks${filter ? `?collectionId=${filter}` : ""}`),
        api<{ collections: Collection[] }>("/collections"),
      ]);
      setLooks(l.looks);
      setCollections(c.collections);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const createCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/collections", { method: "POST", body: { name: newName } });
      setNewName("");
      setNewOpen(false);
      load();
    } catch (err) { setError(errorMessage(err)); }
  };

  const deleteCollection = async (c: Collection) => {
    if (!window.confirm(`Delete collection "${c.name}"? Looks are kept.`)) return;
    await api(`/collections/${c.id}`, { method: "DELETE" }).catch((e) => setError(errorMessage(e)));
    if (filter === c.id) setFilter(null); else load();
  };

  const renameCollection = async (c: Collection) => {
    if (!renameValue.trim()) return;
    try {
      await api(`/collections/${c.id}`, { method: "PUT", body: { name: renameValue } });
      setRenamingCollection(null);
      setRenameValue("");
      load();
    } catch (e) { setError(errorMessage(e)); }
  };

  const toggleInCollection = async (look: Look, collectionId: number) => {
    const inIt = look.collection_ids.includes(collectionId);
    try {
      if (inIt) await api(`/collections/${collectionId}/looks/${look.id}`, { method: "DELETE" });
      else await api(`/collections/${collectionId}/looks`, { method: "POST", body: { lookId: look.id } });
      load();
    } catch (e) { setError(errorMessage(e)); }
  };

  const remove = async (look: Look) => {
    if (!window.confirm(`Delete "${look.name}"?`)) return;
    await api(`/looks/${look.id}`, { method: "DELETE" }).catch((e) => setError(errorMessage(e)));
    load();
  };

  const share = async (look: Look) => {
    try {
      const { shareToken } = await api<{ shareToken: string }>(`/looks/${look.id}/share`, { method: "POST" });
      setShareLook({ ...look, share_token: shareToken });
      load();
    } catch (e) { setError(errorMessage(e)); }
  };

  const shareUrl = shareLook?.share_token && typeof window !== "undefined" ? `${window.location.origin}/share/${shareLook.share_token}` : "";

  return (
    <div className="page">
      <PageHero
        title="My Looks"
        subtitle="Your personal beauty collection — save, organize and share your favorite looks."
        image="/landing-assets/beauty-smile.png"
        imageAlt="Beautiful makeup look"
        variant="purple"
        badge="Your Collection"
      >
        <Link href="/try-on" className="btn-primary">
          <Wand2 className="h-4 w-4" /> Create a new look
        </Link>
      </PageHero>

      {/* Enhanced collection filters */}
      <div className="mb-8 card-gradient p-6">
        <div className="flex flex-wrap items-center gap-3">
          <button 
            type="button" 
            className={clsx(
              "rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300",
              filter === null 
                ? "bg-gradient-to-r from-rose-800 to-rose-700 text-gold-50 shadow-md shadow-rose-900/20" 
                : "bg-white text-stone-700 border border-stone-200 hover:border-rose-300 hover:shadow-sm"
            )} 
            onClick={() => setFilter(null)}
          >
            All looks
          </button>
          {collections.map((c) => (
            <span key={c.id} className="inline-flex items-center">
              <button 
                type="button" 
                className={clsx(
                  "rounded-l-full px-4 py-2.5 text-sm font-semibold transition-all duration-300",
                  filter === c.id 
                    ? "bg-gradient-to-r from-rose-800 to-rose-700 text-gold-50 shadow-md shadow-rose-900/20" 
                    : "bg-white text-stone-700 border border-stone-200 hover:border-rose-300"
                )} 
                onClick={() => setFilter(c.id)}
              >
                {c.name} <span className="text-xs opacity-70 ml-1">({c.look_count})</span>
              </button>
              <button 
                type="button" 
                className={clsx(
                  "rounded-none px-2.5 py-2.5 text-sm font-semibold transition-all duration-300 border-y border-l",
                  filter === c.id 
                    ? "bg-rose-800 text-gold-100 border-rose-700 hover:bg-rose-900" 
                    : "bg-white text-stone-600 border-stone-200 hover:bg-stone-50"
                )} 
                onClick={() => { setRenamingCollection(c.id); setRenameValue(c.name); }} 
                aria-label={`Rename collection ${c.name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button 
                type="button" 
                className={clsx(
                  "rounded-r-full px-3 py-2.5 text-sm font-semibold transition-all duration-300 border-y border-r border-l",
                  filter === c.id 
                    ? "bg-rose-800 text-gold-100 border-rose-700 hover:bg-rose-900" 
                    : "bg-white text-stone-600 border-stone-200 hover:bg-red-50 hover:text-red-600"
                )} 
                onClick={() => deleteCollection(c)} 
                aria-label={`Delete collection ${c.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          <button 
            type="button" 
            className="btn-ghost ml-auto flex items-center gap-2"
            onClick={() => setNewOpen(true)}
          >
            <FolderPlus className="h-4 w-4" /> New collection
          </button>
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert kind="success">{notice}</Alert>
      
      {!looks ? <CardSkeleton count={6} /> : looks.length === 0 ? (
        <EmptyState title={filter ? "No looks in this collection yet" : "You have not saved any looks yet"}>
          <Link href="/try-on" className="btn-primary mt-3">Start trying on</Link>
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((look, index) => (
            <div 
              key={look.id} 
              className="group relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-rose-900/10 hover:-translate-y-1.5 border border-stone-200/70 hover:border-rose-200 fade-up"
              style={{ animationDelay: `${index * 0.04}s` }}
            >
              {look.snapshot_url ? (
                <div className="relative h-52 overflow-hidden">
                  <ImageWithLoading 
                    src={look.snapshot_url} 
                    alt={look.name} 
                    className="h-full w-full transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </div>
              ) : (
                <div className="relative flex h-36 items-center justify-center gap-3 bg-gradient-to-br from-rose-50 to-amber-50">
                  {look.items.map((i) => (
                    <div key={i.productId} className="transition-transform duration-500 group-hover:scale-110">
                      <Swatch hex={i.shadeHex} size={40} label={i.name} />
                    </div>
                  ))}
                </div>
              )}
              <div className="p-5">
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-stone-900 group-hover:text-rose-700 transition-colors">{look.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-stone-500">
                      {new Date(look.created_at).toLocaleDateString()}
                      {look.face_shape && <span className="capitalize"> · {look.face_shape} face</span>}
                    </p>
                    {look.share_token && (
                      <span className="chip bg-sky-100 text-sky-700 text-[10px]">shared</span>
                    )}
                  </div>
                </div>
                <ul className="space-y-1.5 text-sm mb-4">
                  {look.items.map((i) => (
                    <li key={i.productId} className="flex items-center gap-2">
                      <Swatch hex={i.shadeHex} size={14} />
                      <span className="text-stone-500 text-xs">{CATEGORY_LABELS[i.category]}:</span> 
                      <span className="text-stone-700 font-medium text-xs">{i.shadeName || i.name}</span>
                      {!i.isActive && <span className="chip bg-stone-100 text-stone-500 text-[10px]">discontinued</span>}
                    </li>
                  ))}
                </ul>
                {collections.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {collections.map((c) => (
                      <button 
                        key={c.id} 
                        type="button" 
                        onClick={() => toggleInCollection(look, c.id)} 
                        className={clsx(
                          "chip transition-all duration-300",
                          look.collection_ids.includes(c.id) 
                            ? "bg-rose-100 text-rose-700 border border-rose-200" 
                            : "bg-stone-100 text-stone-500 hover:bg-stone-200 border border-stone-200"
                        )}
                      >
                        {look.collection_ids.includes(c.id) ? "✓ " : "+ "}{c.name}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 pt-3 border-t border-stone-100">
                  <Link 
                    href={`/try-on?look=${look.id}`} 
                    className="btn-primary flex-1 py-2 text-xs transition-all hover:scale-105"
                  >
                    <Eye className="h-3.5 w-3.5" /> Try on
                  </Link>
                  <button 
                    type="button" 
                    className="btn-secondary py-2 px-3 text-xs transition-all hover:scale-105" 
                    onClick={() => share(look)}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary py-2 px-3 text-xs transition-all hover:scale-105 hover:bg-red-50 hover:text-red-600 hover:border-red-200" 
                    onClick={() => remove(look)} 
                    aria-label="Delete look"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="New collection">
        <form onSubmit={createCollection} className="space-y-3">
          <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Wedding season" required maxLength={120} aria-label="Collection name" />
          <button type="submit" className="btn-primary w-full transition-transform hover:scale-105">Create</button>
        </form>
      </Modal>

      <Modal open={renamingCollection !== null} onClose={() => setRenamingCollection(null)} title="Rename collection">
        <form onSubmit={(e) => { e.preventDefault(); const c = collections.find((col) => col.id === renamingCollection); if (c) renameCollection(c); }} className="space-y-3">
          <input className="input" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} required maxLength={120} aria-label="Collection name" />
          <button type="submit" className="btn-primary w-full transition-transform hover:scale-105">Save</button>
        </form>
      </Modal>

      <Modal open={!!shareLook} onClose={() => setShareLook(null)} title={`Share “${shareLook?.name ?? ""}”`}>
        <p className="mb-2 text-sm text-stone-600">Anyone with this link can view the look and try it on. {shareLook?.snapshot_url ? "The attached snapshot is visible too." : "No photo is included."}</p>
        <input className="input" readOnly value={shareUrl} onFocus={(e) => e.target.select()} aria-label="Share link" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn-primary transition-transform hover:scale-105" onClick={async () => { await navigator.clipboard?.writeText(shareUrl); setNotice("Link copied"); setShareLook(null); }}>Copy link</button>
          <button
            type="button"
            className="btn-secondary transition-transform hover:scale-105"
            onClick={async () => {
              if (!shareLook) return;
              await api(`/looks/${shareLook.id}/share`, { method: "DELETE" });
              setShareLook(null);
              setNotice("Share link revoked");
              load();
            }}
          >
            Revoke link
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default function LooksPage() {
  return <RequireAuth><LooksContent /></RequireAuth>;
}
