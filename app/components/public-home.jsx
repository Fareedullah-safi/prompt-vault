import EncryptionDemo from "./encryption-demo";
import Link from "next/link";
import VaultScene from "@/app/components/vault-scene";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Prompt Vault",
  url: siteUrl,
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Any",
  description: "A private workspace to save, organize, search, and reuse your AI prompts.",
};

const features = [
  { number: "01", title: "Save useful prompts", description: "Keep reusable AI prompts in one personal library instead of scattered notes and documents." },
  { number: "02", title: "Find them quickly", description: "Search your saved prompt titles, descriptions, and categories whenever you need them." },
  { number: "03", title: "Keep them private", description: "Your prompt library belongs to your account. New prompts are encrypted automatically. Sign in with your password to read them." },
];

export default function PublicHome() {
  return (
    <main className="vault-shell min-h-screen overflow-hidden bg-vault-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="relative z-10 border-b border-white/[0.07]">
        <nav className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12" aria-label="Main navigation">
          <Link href="/" className="flex items-center gap-1 text-xs font-semibold tracking-wide sm:gap-3 sm:text-sm" aria-label="Prompt Vault home">
            <span className="brand-mark">✳</span>
            <span>PROMPT<span className="text-vault-accent">VAULT</span></span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <Link href="/login" className="rounded-full px-2 py-2 text-sm text-vault-muted transition hover:text-vault-text">Sign in</Link>
            <Link href="/signup" className="rounded-full bg-vault-accent px-3 py-2.5 text-sm font-semibold text-vault-bg transition hover:bg-[#d8ffa0]">Sign up</Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 sm:px-8 lg:px-12">
        <section className="hero-panel relative isolate grid min-h-[560px] overflow-hidden rounded-[30px] border border-white/[0.09] bg-[#151c17] lg:grid-cols-[1.04fr_.96fr]" aria-labelledby="hero-title">
          <div className="hero-grid absolute inset-0 -z-10 opacity-50" />
          <div className="relative z-10 flex flex-col items-start justify-center px-7 py-12 sm:px-11 lg:px-14 lg:py-16">
            <div className="flex items-center gap-2 rounded-full border border-vault-accent/20 bg-vault-accent/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-vault-accent"><span className="h-1.5 w-1.5 rounded-full bg-vault-accent" /> Your private prompt library</div>
            <h1 id="hero-title" className="mt-7 max-w-[650px] text-[clamp(2.7rem,6vw,5.3rem)] font-medium leading-[.99] tracking-[-.065em]">Save your best AI prompts. <span className="text-vault-accent">Find them when you need them.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-[#aab4aa] sm:text-base">Prompt Vault is a focused workspace to save, organize, search, and reuse your AI prompts. Keep writing ideas, workflows, and instructions in one private library.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="group inline-flex items-center gap-3 rounded-full bg-vault-accent px-5 py-3.5 text-sm font-semibold text-[#10150f] shadow-[0_8px_32px_#c8f57a20] transition hover:-translate-y-0.5 hover:bg-[#d8ffa0]">Create an account <span className="text-lg transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span></Link>
              <a href="#encryption" className="text-sm text-vault-accent hover:underline">See encryption in action ↓</a>
            </div>
          </div>
          <div className="hero-art relative min-h-[320px] lg:min-h-full"><div className="art-glow"/><VaultScene/><div className="orbit-label orbit-label-top"><span>01</span> IDEAS, REFINED</div><div className="orbit-label orbit-label-bottom"><span className="text-vault-accent">✳</span> PRIVATE BY DESIGN</div><div className="art-caption"><span className="art-caption-line"/>A library for your imagination</div></div>
        </section>

        <EncryptionDemo />

        <section className="py-20 sm:py-24" aria-labelledby="features-title">
          <div className="max-w-2xl"><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-vault-accent">A calmer way to reuse AI prompts</p><h2 id="features-title" className="mt-4 text-3xl font-medium tracking-[-.045em] sm:text-5xl">Less searching. More creating.</h2><p className="mt-4 text-sm leading-7 text-vault-muted sm:text-base">A prompt library helps you keep your most useful instructions ready for the next project, writing task, or idea.</p></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">{features.map((feature) => <article key={feature.number} className="rounded-2xl border border-vault-border bg-vault-surface p-6 sm:p-7"><span className="text-xs font-semibold tracking-[0.16em] text-vault-accent">{feature.number}</span><h3 className="mt-5 text-xl font-medium">{feature.title}</h3><p className="mt-3 text-sm leading-6 text-vault-muted">{feature.description}</p></article>)}</div>
        </section>

        <section className="rounded-3xl border border-vault-accent/20 bg-vault-accent/[0.05] px-6 py-10 text-center sm:px-10 sm:py-14" aria-labelledby="cta-title">
          <h2 id="cta-title" className="text-2xl font-medium tracking-[-.04em] sm:text-4xl">Give your best prompts a home.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-vault-muted">Create your private library and make your reusable AI prompts easier to manage.</p>
          <Link href="/signup" className="mt-7 inline-flex rounded-full bg-vault-accent px-5 py-3 text-sm font-semibold text-vault-bg transition hover:bg-[#d8ffa0]">Get started <span className="ml-2" aria-hidden="true">↗</span></Link>
        </section>

        <footer className="flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-xs text-vault-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Prompt Vault</span>
          <p>Save, organize, search, and reuse AI prompts in one private workspace.</p>
        </footer>
      </div>
    </main>
  );
}
