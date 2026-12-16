"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { resumeVault, onSessionChange } from "@/lib/browser-session";

const Context = createContext(null);
export const useVault = () => useContext(Context);

export default function VaultGate({children}) {
  const [vault,setVault] = useState(null);
  useEffect(() => {
    let active = true;
    const stop = onSessionChange(()=>location.reload());
    function restore(e) { if (e.persisted) location.reload(); }
    window.addEventListener("pageshow",restore);
    resumeVault().then(value=>{if (active) setVault(value);})
      .catch(()=>{if (active) location.replace("/login");});
    return ()=>{active=false; stop(); window.removeEventListener("pageshow",restore);};
  },[]);
  if (!vault) return <main className="grid min-h-screen place-items-center bg-vault-bg text-vault-muted">Opening your library…</main>;
  return <Context.Provider value={vault}>{children}</Context.Provider>;
}
