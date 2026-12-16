export default function manifest() {
  return {
    name: "Prompt Vault",
    short_name: "Prompt Vault",
    description: "A private workspace to save, organize, search, and reuse AI prompts.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0e1210",
    theme_color: "#0e1210",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
