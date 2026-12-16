"use client";

import { useVault } from "@/app/components/vault-gate";
import { prepareWrite, readPrompt, unlockContent } from "@/lib/vault";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Spinner from "@/app/components/spinner";

export default function PromptDetailClient() {
  const { id } = useParams();
  const vault = useVault();
  const router = useRouter();
  const copyResetTimer = useRef(null);

  const [prompt, setPrompt] = useState(null);
  const [content, setContent] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    fetch(`/api/prompts/${id}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Could not load prompt.");
        const item = await readPrompt(vault, data.prompt);
        if (alive) {
          setPrompt(item);
          setContent(item.content);
        }
      })
      .catch((err) => {
        if (alive) setError(err.message);
      });

    return () => {
      alive = false;
    };
  }, [id, vault]);

  useEffect(() => () => window.clearTimeout(copyResetTimer.current), []);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(content);
      setError("");
      setCopied(true);
      window.clearTimeout(copyResetTimer.current);
      copyResetTimer.current = window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setError("Could not copy. Try using HTTPS or localhost.");
    }
  }

  async function unlock(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (!prompt.legacy) {
        setContent(await unlockContent(vault, prompt, code));
        setCode("");
        return;
      }
      const res = await fetch(`/api/prompts/${id}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not unlock.");
      setContent(data.content);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function migrate() {
    setBusy(true);
    setError("");
    try {
      const lockCode = prompt.isLocked ? code : "";
      const payload = await prepareWrite(vault, id, {...prompt, content, lockCode});
      const res = await fetch(`/api/prompts/${id}`, {
        method:"PATCH", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...payload, migrate:true, updatedAt:prompt.updatedAt, code:lockCode})
      });
      if (!res.ok) throw Error((await res.json()).message);
      location.reload();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function removePrompt() {
    if (!window.confirm("Delete this prompt permanently?")) return;

    try {
      const res = await fetch(`/api/prompts/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not delete prompt.");
      router.replace("/");
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !prompt) {
    return (
      <main className="min-h-screen bg-vault-bg p-8 text-center text-rose-300">
        {error}
        <p className="mt-4"><Link href="/" className="text-vault-accent">Return to vault</Link></p>
      </main>
    );
  }

  if (!prompt) {
    return (
      <main className="grid min-h-screen place-items-center bg-vault-bg text-vault-muted">
        <Spinner label="Loading prompt" size="lg" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-vault-bg px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-vault-muted hover:text-vault-accent">← Back to your vault</Link>
          <button onClick={removePrompt} className="text-sm text-rose-300 hover:text-rose-200">Delete prompt</button>
        </div>

        <article className="mt-8 rounded-3xl border border-vault-border bg-vault-surface p-6 sm:p-10">
          {prompt.legacy && <div className="mb-6 rounded-xl bg-amber-500/10 p-4 text-amber-200">
            Stored in plaintext. {content === null ? "Unlock to encrypt this prompt." :
              <button disabled={busy} onClick={migrate} className="font-bold underline">{busy ? "Encrypting…" : "Encrypt now"}</button>}
          </div>}
          <span className="rounded-full bg-vault-raised px-3 py-1 text-xs text-vault-accent">{prompt.legacy ? "Plaintext · " : ""}{prompt.category}</span>
          <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">{prompt.title}</h1>
          {prompt.description && <p className="mt-3 text-vault-muted">{prompt.description}</p>}
          <p className="mt-5 text-xs text-vault-muted">Created {new Date(prompt.createdAt).toLocaleDateString()}</p>

          <div className="mt-8 border-t border-vault-border pt-8">
            {content !== null ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-semibold">Prompt content</h2>
                  <button
                    onClick={copyPrompt}
                    className="rounded-lg border border-vault-border px-3 py-2 text-xs text-vault-muted transition hover:text-vault-accent"
                  >
                    {copied ? "Copied!" : "Copy prompt"}
                  </button>
                </div>
                <pre className="mt-4 whitespace-pre-wrap break-words rounded-2xl bg-vault-bg p-5 font-sans text-sm leading-7 text-vault-text">{content}</pre>
              </>
            ) : (
              <div className="mx-auto max-w-sm py-8 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-vault-raised text-2xl">⌑</div>
                <h2 className="mt-4 text-xl font-semibold">This prompt is locked</h2>
                <p className="mt-2 text-sm text-vault-muted">Enter its 4-digit code to reveal the content.</p>
                <form onSubmit={unlock} className="mt-5 flex gap-2">
                  <input
                    required
                    type="password" inputMode="numeric"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    className="min-w-0 flex-1 rounded-xl border border-vault-border bg-vault-bg px-4 py-3 text-center tracking-[0.4em] outline-none focus:border-vault-accent"
                  />
                  <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-vault-accent px-4 py-3 font-semibold text-vault-bg disabled:opacity-60">
                    {busy && <Spinner label={null} />}
                    {busy ? "Unlocking" : "Unlock"}
                  </button>
                </form>
              </div>
            )}
          </div>

          {error && <p role="alert" className="mt-5 rounded-xl border border-rose-900/60 bg-rose-950/40 p-4 text-sm text-rose-300">{error}</p>}
        </article>
      </div>
    </main>
  );
}
