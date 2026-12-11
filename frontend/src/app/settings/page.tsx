"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BookHeart, Check, ChevronRight, CircleHelp, Crown, Heart, KeyRound, LockKeyhole, Mail, Package, Pencil, Save, ShieldCheck, Sparkles, Trash2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import BeautyWorkspace from "@/components/BeautyWorkspace";
import { Alert, LoadingButton, PageLoader, RequireAuth } from "@/components/ui";
import { api, errorMessage, tokenStore } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

const preferenceGroups = ["Makeup", "Skincare", "Hair Care", "Fragrances"];

function SettingsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);
  const [preferences, setPreferences] = useState<string[]>(["Makeup", "Skincare"]);
  const [notifications, setNotifications] = useState({ offers: true, recommendations: true, orders: true });
  const [twoFactor, setTwoFactor] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmNext, setConfirmNext] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (user) { setName(user.name); setEmail(user.email); } try { const saved = JSON.parse(localStorage.getItem("beautyar_settings") || "{}"); if (saved.preferences) setPreferences(saved.preferences); if (saved.notifications) setNotifications(saved.notifications); setTwoFactor(Boolean(saved.twoFactor)); } catch { /* defaults */ } }, [user]);
  const saveLocal = (nextPreferences = preferences, nextNotifications = notifications, nextTwoFactor = twoFactor) => localStorage.setItem("beautyar_settings", JSON.stringify({ preferences: nextPreferences, notifications: nextNotifications, twoFactor: nextTwoFactor }));
  const saveProfile = async (event: React.FormEvent) => { event.preventDefault(); setBusy("profile"); setError(null); setNotice(null); try { await api("/auth/me", { method: "PATCH", body: { name } }); setEditing(false); setNotice("Profile details updated."); } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); } };
  const changePassword = async (event: React.FormEvent) => { event.preventDefault(); setBusy("password"); setError(null); setNotice(null); try { if (next !== confirmNext) throw new Error("New passwords do not match"); await api("/auth/change-password", { method: "POST", body: { currentPassword: current, newPassword: next } }); setCurrent(""); setNext(""); setConfirmNext(""); setNotice("Password changed successfully."); } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); } };
  const deleteAccount = async () => { if (!window.confirm("Delete your account? This cannot be undone.")) return; setBusy("delete"); try { await api("/auth/me", { method: "DELETE" }); tokenStore.clear(); router.push("/"); } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); } };
  const togglePreference = (item: string) => { const nextPreferences = preferences.includes(item) ? preferences.filter((value) => value !== item) : [...preferences, item]; setPreferences(nextPreferences); saveLocal(nextPreferences); };
  const updateNotification = (key: keyof typeof notifications) => { const nextNotifications = { ...notifications, [key]: !notifications[key] }; setNotifications(nextNotifications); saveLocal(preferences, nextNotifications); };
  const updateTwoFactor = () => { const nextValue = !twoFactor; setTwoFactor(nextValue); saveLocal(preferences, notifications, nextValue); };
  if (!user) return <PageLoader />;

  return <BeautyWorkspace active="Settings"><div className="account-reference-page">
    <header className="account-reference-header"><div><span><UserRound /> Account Center</span><h1>Profile &amp; Account Settings</h1><p>Manage your personal information, beauty preferences, and account security.</p></div><div className="account-profile-avatar"><img src="/landing-assets/beauty-smile.png" alt="" /><button type="button" aria-label="Edit profile photo"><Pencil /></button></div></header>
    <div className="account-reference-grid"><main>
      <section className="account-card account-profile-card"><div className="account-section-title"><div><h2><UserRound /> Personal Information</h2><p>Keep your details up to date.</p></div><button type="button" onClick={() => setEditing((value) => !value)}><Pencil /> {editing ? "Cancel" : "Edit Profile"}</button></div><form onSubmit={saveProfile} className="account-fields"><label>Full Name<input value={name} onChange={(event) => setName(event.target.value)} disabled={!editing} /></label><label>Email Address<div className="account-input-icon"><Mail /><input value={email} onChange={(event) => setEmail(event.target.value)} disabled /></div></label><label>Phone Number<input placeholder="Add phone number" disabled={!editing} /></label><label>Date of Birth<input placeholder="Add your birthday" disabled={!editing} /></label><div className="account-form-actions">{editing && <LoadingButton type="submit" className="account-save" loading={busy === "profile"} loadingText="Saving..."><Save /> Save Changes</LoadingButton>}</div></form></section>
      <section className="account-card"><div className="account-section-title"><div><h2><Sparkles /> Beauty Preferences</h2><p>Personalize your recommendations and shopping experience.</p></div><span className="account-status">{preferences.length} selected</span></div><div className="account-preference-grid">{preferenceGroups.map((item) => <button type="button" className={preferences.includes(item) ? "active" : ""} onClick={() => togglePreference(item)} key={item}><span>{item === "Makeup" ? "💄" : item === "Skincare" ? "✨" : item === "Hair Care" ? "💇" : "🌸"}</span><b>{item}</b><small>{preferences.includes(item) ? "Selected" : "Select interest"}</small>{preferences.includes(item) && <Check />}</button>)}</div></section>
      <section className="account-card"><div className="account-section-title"><div><h2><Bell /> Notification Preferences</h2><p>Choose the updates you would like to receive.</p></div></div><div className="account-setting-list"><SettingToggle title="Beauty offers and promotions" text="Get notified about new products and special discounts." checked={notifications.offers} onChange={() => updateNotification("offers")} /><SettingToggle title="Personalized recommendations" text="Receive beauty tips based on your preferences." checked={notifications.recommendations} onChange={() => updateNotification("recommendations")} /><SettingToggle title="Order updates" text="Stay informed about your purchases and deliveries." checked={notifications.orders} onChange={() => updateNotification("orders")} /></div></section>
      <section className="account-card"><div className="account-section-title"><div><h2><LockKeyhole /> Privacy &amp; Security</h2><p>Protect your account and manage your sign-in settings.</p></div></div><div className="account-security-row"><span><KeyRound /></span><div><b>Change Password</b><small>Use a strong password to keep your account secure.</small></div><button type="button" onClick={() => document.getElementById("password-panel")?.scrollIntoView({ behavior: "smooth" })}>Update <ChevronRight /></button></div><div className="account-security-row"><span><ShieldCheck /></span><div><b>Two-Factor Authentication</b><small>Add an extra layer of protection when signing in.</small></div><button type="button" className={twoFactor ? "enabled" : ""} onClick={updateTwoFactor}>{twoFactor ? "Enabled" : "Enable"}</button></div></section>
      <section className="account-card" id="password-panel"><div className="account-section-title"><div><h2><KeyRound /> Update Password</h2><p>Change your password whenever you need to.</p></div></div><form onSubmit={changePassword} className="account-password-grid"><input type="password" placeholder="Current password" value={current} onChange={(event) => setCurrent(event.target.value)} required /><input type="password" placeholder="New password" value={next} onChange={(event) => setNext(event.target.value)} minLength={8} required /><input type="password" placeholder="Confirm new password" value={confirmNext} onChange={(event) => setConfirmNext(event.target.value)} minLength={8} required /><LoadingButton type="submit" className="account-save" loading={busy === "password"} loadingText="Updating...">Update Password</LoadingButton></form></section>
      <div className="account-alerts"><Alert>{error}</Alert><Alert kind="success">{notice}</Alert></div>
    </main><aside className="account-reference-aside"><section className="account-stat-card"><div className="account-stat-title"><h2>Your Beauty Stats</h2><Sparkles /></div><div className="account-score"><div><b>92%</b><small>Beauty Score</small></div><span><Check /> Healthy Skin</span><span><Check /> Radiant Look</span></div><div className="account-stat-grid"><div><b>12</b><small>Saved Looks</small></div><div><b>24</b><small>Orders</small></div><div><b>18</b><small>Favorites</small></div></div></section><section className="account-side-links"><h2>Quick Access</h2><Link href="/cart"><Package /> Order History <ChevronRight /></Link><Link href="/favorites"><Heart /> Favorite Products <ChevronRight /></Link><Link href="/looks"><BookHeart /> My Saved Looks <ChevronRight /></Link><Link href="/contact"><CircleHelp /> Help &amp; Support <ChevronRight /></Link></section><section className="account-premium-card"><Crown /><h2>Premium Member</h2><p>Unlock more personalized beauty features and exclusive rewards.</p><Link href="/services">Explore Premium <ChevronRight /></Link></section><section className="account-danger"><h2><Trash2 /> Danger Zone</h2><p>Deleting your account removes your saved profile and preferences.</p><button type="button" onClick={deleteAccount} disabled={busy === "delete"}>Delete My Account</button></section></aside></div>
  </div></BeautyWorkspace>;
}

function SettingToggle({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: () => void }) { return <div className="account-setting-row"><div><b>{title}</b><small>{text}</small></div><button type="button" className={`account-toggle ${checked ? "active" : ""}`} aria-pressed={checked} onClick={onChange}><span /></button></div>; }

export default function SettingsPage() { return <RequireAuth><SettingsContent /></RequireAuth>; }
