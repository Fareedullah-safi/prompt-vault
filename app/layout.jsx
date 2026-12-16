import "./globals.css";
import CursorAura from "@/app/components/cursor-aura";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: {
    default: "Prompt Vault — Save and Organize AI Prompts",
    template: "%s | Prompt Vault",
  },
  description:
    "Save, organize, search, and reuse your AI prompts in one private workspace. Keep your best prompts ready for your next project.",
  applicationName: "Prompt Vault",
  keywords: [
    "AI prompt library",
    "save AI prompts",
    "organize prompts",
    "prompt manager",
    "reusable AI prompts",
  ],
  openGraph: {
    type: "website",
    siteName: "Prompt Vault",
    title: "Prompt Vault — Save and Organize AI Prompts",
    description: "A private workspace to save, organize, search, and reuse your AI prompts.",
    url: siteUrl,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Prompt Vault — save and organize AI prompts",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Prompt Vault — Save and Organize AI Prompts",
    description: "A private workspace to save, organize, search, and reuse your AI prompts.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <CursorAura />
        {children}
      </body>
    </html>
  );
}
