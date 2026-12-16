"use client";

import Link from "next/link";
import { startVault } from "@/lib/browser-session";
import { useState } from "react";
import VaultScene from "@/app/components/vault-scene";
import Spinner from "@/app/components/spinner";

export default function AuthForm({ mode }) {
  const [legacyOwner,setLegacyOwner] = useState("");
  const [previousKey,setPreviousKey] = useState("");
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (!window.crypto?.subtle) throw Error("Use HTTPS or localhost to sign in.");
      if (legacyOwner) {
        if (!await startVault(form.password,legacyOwner,previousKey)) throw Error("Enter the original key.");
        location.replace("/");
        return;
      }
      const response = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed.");
      if (!await startVault(form.password,data.user.id)) {
        setLegacyOwner(data.user.id);
        return;
      }
      location.replace("/");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <div className="auth-shell grid lg:grid-cols-[1fr_.82fr]">
        <aside className="auth-showcase relative flex flex-col justify-between p-7 sm:p-10 lg:p-12">
          <VaultScene />
          <div className="auth-content"><Link href="/" className="inline-flex items-center gap-3 text-xs font-semibold tracking-[0.16em]"><span className="brand-mark">✳</span>PROMPT<span className="text-vault-accent">VAULT</span></Link></div>
          <div className="auth-content max-w-lg py-10 lg:pb-4"><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-vault-accent">A workspace for your best thinking</p><h2 className="mt-4 text-4xl font-medium leading-[1.03] tracking-[-.05em] sm:text-5xl">Your ideas deserve a <span className="text-vault-accent">home.</span></h2><p className="mt-5 max-w-sm text-sm leading-7 text-[#b0b9ad]">Keep your most useful prompts close, organized, and private by design.</p></div>
          <div className="auth-content flex items-center gap-3 text-[10px] uppercase tracking-[0.15em] text-vault-muted"><span className="h-px w-8 bg-vault-accent/70"/> BUILT FOR YOUR CREATIVE FLOW</div>
        </aside>
        <section className="auth-form-panel">
          <div className="w-full max-w-md">
            <Link href="/" className="text-xs font-semibold uppercase tracking-[0.18em] text-vault-muted hover:text-vault-accent">← Prompt Vault</Link>
            <p className="mt-9 text-[10px] font-semibold uppercase tracking-[0.2em] text-vault-accent">{isSignup ? "Start your private library" : "Your library is ready"}</p>
            <h1 className="mt-3 text-3xl font-medium tracking-[-.04em]">{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p className="mt-2 text-sm leading-6 text-vault-muted">{isSignup ? "Save the ideas you want to use again." : "Sign in to continue to your saved prompts."}</p>
            <form onSubmit={submit} className="mt-8 space-y-4">
              {legacyOwner && <label className="block text-sm leading-6 text-vault-muted">One-time upgrade for an existing vault. Enter your original 64-character key to link it to your password. Keep a backup.
                <input type="password" autoComplete="off" required value={previousKey} onChange={e=>setPreviousKey(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-vault-bg p-3 text-vault-text" /></label>}
              <fieldset disabled={!!legacyOwner || busy} hidden={!!legacyOwner} className="space-y-4">
              {isSignup && <label className="block text-xs font-medium text-vault-muted">Name<input required minLength={2} maxLength={60} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0e1210] px-4 py-3.5 text-sm text-vault-text outline-none transition focus:border-vault-accent/70 focus:ring-4 focus:ring-vault-accent/[0.06]" /></label>}
              <label className="block text-xs font-medium text-vault-muted">Email<input required type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0e1210] px-4 py-3.5 text-sm text-vault-text outline-none transition focus:border-vault-accent/70 focus:ring-4 focus:ring-vault-accent/[0.06]" /></label>
              <label className="block text-xs font-medium text-vault-muted">Password<input required type="password" minLength={isSignup ? 8 : undefined} autoComplete={isSignup ? "new-password" : "current-password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-[#0e1210] px-4 py-3.5 text-sm text-vault-text outline-none transition focus:border-vault-accent/70 focus:ring-4 focus:ring-vault-accent/[0.06]" /></label>
              </fieldset>
              {isSignup && <p className="text-xs leading-5 text-vault-muted">Use a strong, unique password and keep it safe. Losing it can mean losing access to encrypted prompts.</p>}
              {error && <p role="alert" className="rounded-xl border border-rose-900/60 bg-rose-950/40 px-4 py-3 text-sm text-rose-300">{error}</p>}
              <button disabled={busy} className="group mt-2 flex w-full items-center justify-between rounded-xl bg-vault-accent px-5 py-4 text-sm font-semibold text-vault-bg transition hover:bg-[#d6ffa0] disabled:cursor-wait disabled:opacity-60"><span className="inline-flex items-center gap-2">{busy && <Spinner label={null} />}{busy ? "Please wait…" : isSignup ? "Create account" : "Sign in to your vault"}</span><span className="text-lg transition-transform group-hover:translate-x-1">↗</span></button>
            </form>
            <p className="mt-7 text-sm text-vault-muted">{isSignup ? "Already have an account?" : "New to Prompt Vault?"} <Link className="font-semibold text-vault-accent hover:underline" href={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create account"}</Link></p>
            <p className="mt-12 border-t border-white/[0.08] pt-5 text-[10px] uppercase tracking-[0.13em] text-vault-muted">Your prompts stay yours <span className="ml-1 text-vault-accent">✳</span></p>
          </div>
        </section>
      </div>
    </main>
  );
}
