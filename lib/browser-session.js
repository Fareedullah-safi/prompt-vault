import { importVault, newKey, unwrapSecret, wrapSecret } from "./vault.js";

const storage = "prompt-vault/session-v2";
export function forgetVault() { localStorage.removeItem(storage); }

async function account() {
  if (!window.crypto?.subtle) throw Error("Use HTTPS or localhost to open Prompt Vault.");
  const res = await fetch("/api/auth/me",{cache:"no-store"});
  if (!res.ok) throw Error("Please sign in again.");
  return res.json();
}

export async function startVault(password, expectedOwner, previousKey) {
  const { user, browserWrap, fingerprint, envelope } = await account();
  if (user.id !== expectedOwner) throw Error("Account changed. Sign in again.");
  if (fingerprint && !envelope && !previousKey) return false;
  let secret;
  if (envelope) {
    try { secret = await unwrapSecret(envelope,user.id,password,"account-v1"); }
    catch { throw Error("Unable to decrypt your vault. Use the original sign-in password."); }
  } else {
    secret = fingerprint ? previousKey.trim().toLowerCase() : newKey();
  }
  const vault = await importVault(secret,user.id);
  if (fingerprint && vault.fingerprint !== fingerprint) throw Error("Incorrect original vault key.");
  if (!envelope) {
    const wrapped = await wrapSecret(secret,user.id,password,"account-v1");
    if (await unwrapSecret(wrapped,user.id,password,"account-v1") !== secret)
      throw Error("Vault setup failed.");
    const res = await fetch("/api/auth/me",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({owner:user.id,fingerprint:vault.fingerprint,envelope:wrapped})});
    if (!res.ok) throw Error((await res.json()).message);
  }
  const cache = await wrapSecret(secret,user.id,browserWrap,"session");
  localStorage.setItem(storage,JSON.stringify(cache));
  return true;
}

export async function resumeVault() {
  const {user,browserWrap,fingerprint} = await account();
  const encrypted = JSON.parse(localStorage.getItem(storage) || "null");
  if (!encrypted) throw Error("Sign in again.");
  const secret = await unwrapSecret(encrypted,user.id,browserWrap,"session");
  const vault = await importVault(secret,user.id);
  if (vault.fingerprint !== fingerprint) throw Error("Session expired.");
  return vault;
}
export function onSessionChange(handler) {
  function changed(e) { if (e.key === storage || e.key === null) handler(); }
  window.addEventListener("storage",changed);
  return () => window.removeEventListener("storage",changed);
}
