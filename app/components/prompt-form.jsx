"use client";

import { useVault } from "@/app/components/vault-gate";
import { prepareWrite, newId } from "@/lib/vault";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Spinner from "@/app/components/spinner";

export default function PromptForm() {
  const vault = useVault();
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", category: "General", content: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/prompts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(await prepareWrite(vault, newId(), form)) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save prompt.");
      router.push(`/prompts/${data.prompt.id}`);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-vault-bg px-5 py-10 sm:px-8"><div className="mx-auto max-w-3xl"><Link href="/" className="text-sm text-vault-muted hover:text-vault-accent">← Back to your vault</Link><div className="mt-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-vault-accent">Add to your library</p><h1 className="mt-2 text-4xl font-semibold">New prompt</h1><p className="mt-2 text-vault-muted">Your title, description, category and prompt are encrypted automatically before upload.</p></div><form onSubmit={submit} className="mt-8 space-y-5 rounded-3xl border border-vault-border bg-vault-surface p-6 sm:p-8"><Field label="Title"><input required minLength={2} maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Product launch email" className={inputClass} /></Field><Field label="Short description"><input maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What is this prompt useful for?" className={inputClass} /></Field><Field label="Category"><input maxLength={40} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="General" className={inputClass} /></Field><Field label="Prompt content"><textarea required maxLength={30000} rows={12} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write or paste your prompt here…" className={`${inputClass} resize-y leading-6`} /><span className="mt-1 block text-right text-xs text-vault-muted">{form.content.length}/30,000</span></Field>{error && <p role="alert" className="rounded-xl border border-rose-900/60 bg-rose-950/40 p-4 text-sm text-rose-300">{error}</p>}<div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row"><Link href="/" className="rounded-xl border border-vault-border px-5 py-3 text-center text-sm font-medium text-vault-muted hover:text-vault-text">Cancel</Link><button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-vault-accent px-6 py-3 font-semibold text-vault-bg hover:bg-[#d6ffa0] disabled:opacity-60">{busy && <Spinner label={null} />}{busy ? "Saving…" : "Save prompt"}</button></div></form></div></main>;
}

const inputClass = "mt-2 w-full rounded-xl border border-vault-border bg-vault-bg px-4 py-3 text-vault-text outline-none placeholder:text-vault-muted focus:border-vault-accent";
function Field({ label, children }) { return <label className="block text-sm font-medium text-vault-muted">{label}{children}</label>; }
