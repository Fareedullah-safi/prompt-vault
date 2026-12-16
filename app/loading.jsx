import Spinner from "@/app/components/spinner";

export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-vault-bg text-vault-accent">
      <div className="flex flex-col items-center gap-4">
        <span className="brand-mark text-2xl" aria-hidden="true">
          ✳
        </span>
        <Spinner label="Loading Prompt Vault" size="lg" />
      </div>
    </main>
  );
}
