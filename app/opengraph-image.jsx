import { ImageResponse } from "next/og";

export const alt = "Prompt Vault — save and organize AI prompts";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 72, background: "#0e1210", color: "#f2f5ef", position: "relative", overflow: "hidden", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", position: "absolute", right: 100, top: 64, width: 440, height: 440, borderRadius: 220, border: "1px solid #c8f57a55", boxShadow: "0 0 90px #c8f57a28", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", width: 280, height: 280, borderRadius: 140, background: "linear-gradient(145deg,#b8f66f,#398c54)", border: "1px solid #e3ffbd", boxShadow: "0 0 80px #9eea5340", alignItems: "center", justifyContent: "center", fontSize: 126, color: "#f2ffe5" }}>✳</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 24, fontWeight: 700, letterSpacing: 5 }}>
          <div style={{ display: "flex", width: 54, height: 54, borderRadius: 16, background: "#c8f57a", color: "#101510", alignItems: "center", justifyContent: "center", fontSize: 33 }}>✳</div>
          PROMPT <span style={{ color: "#c8f57a" }}>VAULT</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 710 }}>
          <div style={{ display: "flex", color: "#c8f57a", fontSize: 18, fontWeight: 700, letterSpacing: 5, textTransform: "uppercase" }}>Your private prompt library</div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 66, lineHeight: 1.04, fontWeight: 650, letterSpacing: -3 }}>Save your best AI prompts. Find them when you need them.</div>
          <div style={{ display: "flex", marginTop: 24, color: "#a1aea4", fontSize: 23 }}>Save · Organize · Search · Reuse</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
