"use client";
import { useEffect, useState } from "react";
import { importVault, newKey, newId, encryptPrompt, readPrompt } from "@/lib/vault";

export default function EncryptionDemo() {
  const [example,setExample] = useState(null);
  const [error,setError] = useState("");
  const [title,setTitle] = useState("Launch email");
  const [content,setContent] = useState("Write a welcoming email for our first customers.");
  const [decoded,setDecoded] = useState(null);
  const [busy,setBusy] = useState(false);

  async function show() {
    setBusy(true);
    setError("");
    setDecoded(null);
    try {
      const vault = await importVault(newKey(),"demo");
      const id = newId();
      const box = await encryptPrompt(vault,id,{title,content});
      setExample({vault,id,box});
    } catch { setError("Enter a title and text, and use HTTPS or localhost for this demo."); }
    finally { setBusy(false); }
  }
  useEffect(()=>{show();},[]);
  async function reveal() {
    try { setDecoded(await readPrompt(example.vault,example)); }
    catch { setError("Could not verify the example. Try encrypting again."); }
  }
  function clear() { setExample(null); setDecoded(null); setError(""); }
  const field = "mt-2 block w-full rounded-xl border border-white/10 bg-vault-bg p-3 text-sm text-vault-text focus:border-vault-accent";
  return <section id="encryption" className="mt-10 rounded-[28px] border border-vault-border bg-vault-surface p-6 sm:p-10" aria-labelledby="privacy-title">
    <p className="text-xs font-semibold uppercase tracking-[.16em] text-vault-accent">Live encryption demo · AES-256-GCM</p>
    <h2 id="privacy-title" className="mt-4 text-3xl font-medium tracking-tight sm:text-4xl">Your prompts are encrypted before they leave your browser.</h2>
    <p className="mt-4 max-w-3xl text-sm leading-7 text-vault-muted">Sign in to read your library. We encrypt the title, text, description and category of every new prompt. Try the same encryption below. This example stays in your browser and is never saved.</p>
    <div className="mt-7 grid gap-5 md:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <label className="block text-sm">Title<input disabled={busy} className={field} value={title} maxLength={100} onChange={e=>{clear();setTitle(e.target.value);}} /></label>
        <label className="block text-sm">Prompt<textarea disabled={busy} className={field} rows={3} value={content} maxLength={500} onChange={e=>{clear();setContent(e.target.value);}} /></label>
        <button type="button" disabled={busy || !title.trim() || !content.trim()} onClick={show} className="rounded-full bg-vault-accent px-5 py-3 text-sm font-semibold text-vault-bg disabled:opacity-50">{example ? "Encrypt again" : "Encrypt example"}</button>
      </div>
      <div className="min-w-0 rounded-2xl border border-vault-accent/20 bg-vault-bg p-5">
        <p className="text-sm font-medium text-vault-accent">What the database stores · example</p>
        <div aria-live="polite">
          {decoded ? <div className="my-5 break-words text-sm"><p className="text-vault-muted">Decrypted locally</p><strong className="mt-3 block">{decoded.title}</strong><p className="mt-2 whitespace-pre-wrap">{decoded.content}</p></div> :
            <pre className="my-5 h-36 overflow-auto whitespace-pre-wrap break-all font-mono text-xs leading-6 text-[#bccab9]">{example ? JSON.stringify({box:example.box},null,2) : busy ? "Encrypting…" : "Encrypt the example to see the result."}</pre>}
        </div>
        <button disabled={!example || busy} onClick={()=>decoded ? setDecoded(null) : reveal()} className="text-sm font-semibold text-vault-accent disabled:opacity-40">{decoded ? "Show encrypted text" : "Decrypt example"} ↗</button>
      </div>
    </div>
    {error && <p role="alert" className="mt-4 text-rose-300">{error}</p>}
    <p className="mt-6 border-t border-white/10 pt-4 text-xs leading-6 text-vault-muted">Each encryption produces a different string. Account details, record IDs and timestamps remain visible. Older prompts marked Plaintext need conversion.</p>
  </section>;
}
