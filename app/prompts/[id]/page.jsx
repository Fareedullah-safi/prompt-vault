import VaultGate from "@/app/components/vault-gate";
import PromptDetailClient from "./prompt-detail-client";

export const metadata = {
  title: "Saved prompt",
  robots: { index: false, follow: false },
};

export default function PromptDetailPage() {
  return <VaultGate><PromptDetailClient /></VaultGate>;
}
