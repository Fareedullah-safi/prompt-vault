"use client";

import { forgetVault } from "@/lib/browser-session";
import { useVault } from "@/app/components/vault-gate";
import { readPrompt } from "@/lib/vault";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import VaultScene from "@/app/components/vault-scene";

export default function Dashboard({ user }) {
  const vault = useVault();
  const [prompts, setPrompts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/prompts", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load prompts.");
      const rows = await Promise.all(data.prompts.map(async record => {
        const {id,title,description,category,isLocked,updatedAt,legacy} = await readPrompt(vault, record);
        return {id,title,description,category,isLocked,updatedAt,legacy};
      }));
      setPrompts(rows);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);
  const visible = useMemo(() => prompts.filter((p) => `${p.title} ${p.description} ${p.category}`.toLowerCase().includes(query.toLowerCase())), [prompts, query]);

  async function logout() {
    try { const res = await fetch("/api/auth/logout", { method: "POST" }); if (!res.ok) throw Error(); }
    catch { setError("Sign out failed. Check your connection and try again."); return; }
    forgetVault();
    location.replace("/");
  }

  return (
    <main className="vault-shell min-h-screen overflow-hidden bg-vault-bg">
      <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#0e1210]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-wide"><span className="brand-mark">✳</span><span className="text-sm tracking-[0.16em]">PROMPT<span className="text-vault-accent">VAULT</span></span></Link>
          <nav className="hidden items-center gap-8 text-sm text-vault-muted md:flex"><a href="#library" className="transition hover:text-vault-text">Library</a><a href="#overview" className="transition hover:text-vault-text">Overview</a><span className="h-4 w-px bg-white/10" /> <span className="text-vault-text">{user.name}</span></nav>
          <button onClick={logout} className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-vault-muted transition hover:border-vault-accent/50 hover:text-vault-text">SIGN OUT <span className="ml-1 text-vault-accent">↗</span></button>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-7 sm:px-8 lg:px-12">
        <div className="mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-vault-muted"><span className="h-1.5 w-1.5 rounded-full bg-vault-accent shadow-[0_0_12px_#c8f57a]" /> Personal workspace <span className="text-white/20">/</span> Library</div>
        <section id="overview" className="hero-panel relative isolate grid min-h-[420px] overflow-hidden rounded-[30px] border border-white/[0.09] bg-[#151c17] lg:grid-cols-[1.05fr_.95fr]">
          <div className="hero-grid absolute inset-0 -z-10 opacity-50" />
          <div className="relative z-10 flex flex-col items-start justify-center px-7 py-10 sm:px-11 lg:px-14 lg:py-14">
            <div className="flex items-center gap-2 rounded-full border border-vault-accent/20 bg-vault-accent/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-vault-accent"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-vault-accent" /> Your ideas, in orbit</div>
            <h1 className="mt-7 max-w-[620px] text-[clamp(2.7rem,6vw,5.65rem)] font-medium leading-[.99] tracking-[-.065em]">Make room for<br /><span className="text-vault-accent">your next</span> great idea.</h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-[#aab4aa] sm:text-base">A considered home for the prompts that make your best work happen. Private, searchable, always yours.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3"><Link href="/prompts/new" className="group inline-flex items-center gap-3 rounded-full bg-vault-accent px-5 py-3.5 text-sm font-semibold text-[#10150f] shadow-[0_8px_32px_#c8f57a20] transition hover:-translate-y-0.5 hover:bg-[#d8ffa0]">Create a prompt <span className="text-lg transition-transform group-hover:translate-x-1">↗</span></Link><span className="text-xs text-vault-muted">{prompts.length} saved {prompts.length === 1 ? "idea" : "ideas"}</span></div>
            <div className="mt-10 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-vault-muted"><span className="flex -space-x-1"><span className="h-2 w-2 rounded-full bg-[#c8f57a]"/><span className="h-2 w-2 rounded-full bg-[#9887ff]"/><span className="h-2 w-2 rounded-full bg-[#82d7c4]"/></span> Focused. Organized. Yours.</div>
          </div>
          <div className="hero-art relative min-h-[280px] lg:min-h-full"><div className="art-glow"/><VaultScene/><div className="orbit-label orbit-label-top"><span>01</span> IDEAS, REFINED</div><div className="orbit-label orbit-label-bottom"><span className="text-vault-accent">✳</span> PRIVATE BY DESIGN</div><div className="art-caption"><span className="art-caption-line"/>A library for your imagination</div></div>
        </section>
        <section className="mt-5 grid gap-3 sm:grid-cols-3">
          <Stat label="Saved prompts" value={prompts.length} number="01" />
          <Stat label="Encrypted" value={prompts.filter((p) => !p.legacy).length} number="02" />
          <Stat label="Collections" value={new Set(prompts.map((p) => p.category)).size} number="03" />
        </section>
        <section id="library" className="mt-14 scroll-mt-28">
          <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-vault-accent">The collection</p><h2 className="mt-2 text-3xl font-medium tracking-[-.04em]">Your prompt library<span className="ml-2 align-top text-sm text-vault-muted">{prompts.length.toString().padStart(2,"0")}</span></h2><p className="mt-2 text-sm text-vault-muted">A quiet place to keep your best thinking.</p></div><label className="search-field flex w-full items-center gap-3 rounded-full border border-white/10 bg-white/[0.035] px-4 py-3 transition focus-within:border-vault-accent/50 sm:max-w-[300px]"><span className="text-vault-muted">⌕</span><input aria-label="Search prompts" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a prompt…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-vault-muted/70"/><span className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[9px] text-vault-muted sm:inline">⌘ K</span></label></div>
          {error && <p role="alert" className="mt-6 rounded-xl border border-rose-900/60 bg-rose-950/40 p-4 text-rose-300">{error}</p>}
          {prompts.some(p=>p.legacy) && <p className="mt-4 rounded-xl bg-amber-500/10 p-4 text-amber-200">{prompts.filter(p=>p.legacy).length} old prompts still in plaintext. Open each marked prompt and choose Encrypt now.</p>}
          {loading ? <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0,1,2].map((i)=><div key={i} className="h-52 animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.025]" />)}</div> : visible.length ? <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visible.map((prompt, index) => <PromptTile key={prompt.id} prompt={prompt} index={index} />)}</div> : <div className="empty-state mt-7 rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-vault-accent/20 bg-vault-accent/[0.07] text-2xl text-vault-accent">✳</div><h3 className="mt-5 text-xl font-medium">{query ? "Nothing found in this orbit" : "Your library is waiting"}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-vault-muted">{query ? "Try another title, description, or category." : "Start with one useful prompt. Your future self will thank you."}</p>{!query && <Link href="/prompts/new" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-vault-accent hover:underline">Add your first prompt <span>↗</span></Link>}</div>}
        </section>
        <footer className="mt-16 flex flex-col justify-between gap-3 border-t border-white/[0.07] pt-5 text-[10px] uppercase tracking-[0.15em] text-vault-muted sm:flex-row"><span>Prompt Vault <span className="text-white/25">·</span> A little more focus</span><span>Private workspace <span className="text-vault-accent">●</span></span></footer>
      </div>
    </main>
  );
}

function Stat({ label, value, number }) {
  return <div className="stat-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151b16] px-5 py-5"><span className="absolute right-5 top-5 text-[9px] tracking-[0.18em] text-white/25">{number}</span><p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-vault-muted">{label}</p><div className="mt-3 flex items-end justify-between"><p className="text-3xl font-medium tracking-tight">{value.toString().padStart(2,"0")}</p><span className="mb-1 text-xs text-vault-accent">↗</span></div><div className="stat-rule mt-4 h-px w-full bg-white/[0.08]" /></div>;
}

function PromptTile({ prompt, index }) {
  return <Link href={`/prompts/${prompt.id}`} className="prompt-tile group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151b16] p-5 transition duration-300 hover:-translate-y-1 hover:border-vault-accent/35"><div className="tile-topline absolute inset-x-0 top-0 h-px opacity-0 transition group-hover:opacity-100"/><div className="flex items-center justify-between"><span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-vault-accent"><span className="h-1.5 w-1.5 rounded-full bg-vault-accent"/>{prompt.legacy ? "Plaintext · " : ""}{prompt.category}</span><span className="text-[10px] text-white/30">{String(index+1).padStart(2,"0")}</span></div><h3 className="mt-7 line-clamp-2 min-h-[3.5rem] text-xl font-medium leading-7 tracking-[-.025em] transition group-hover:text-vault-accent">{prompt.title}</h3><p className="mt-2 min-h-10 line-clamp-2 text-sm leading-5 text-vault-muted">{prompt.description || "A saved idea, ready when you are."}</p><div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4"><span className="text-[10px] uppercase tracking-[0.13em] text-vault-muted">Updated {new Date(prompt.updatedAt).toLocaleDateString()}</span>{prompt.isLocked ? <span title="Locked prompt" className="text-vault-accent">⌑</span> : <span className="text-vault-muted transition group-hover:translate-x-1 group-hover:text-vault-accent">↗</span>}</div></Link>;
}
