import VaultGate from "@/app/components/vault-gate";
import PromptForm from "@/app/components/prompt-form";

export const metadata = {
  title: "New prompt",
  robots: { index: false, follow: false },
};

export default function NewPromptPage() {
  return <VaultGate><PromptForm /></VaultGate>;
}
