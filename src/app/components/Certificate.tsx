"use client";

import { forwardRef } from "react";

export interface CertificateData {
  score: number;
  rank: "Senior" | "Mid" | "Junior";
  critique: string;
  hash: string;
  auditedAt: string;
}

interface SignatureProps {
  src?: string;
  alt?: string;
}


const Signature = ({ src = "/signature.png", alt = "Auditor Signature" }: SignatureProps) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
    <img
      src={src}
      alt={alt}
      style={{
        height: "48px",
        width: "auto",
        objectFit: "contain",
        filter: "brightness(0) invert(1)",
        opacity: 0.9,
        mixBlendMode: "screen",
      }}
      onError={(e) => {
        
        const target = e.currentTarget;
        target.style.display = "none";
        const parent = target.parentElement;
        if (parent && !parent.querySelector(".sig-fallback")) {
          const fallback = document.createElement("div");
          fallback.className = "sig-fallback";
          fallback.style.cssText =
            "font-family: 'Courier New', monospace; font-size: 22px; color: #7B2CBF; opacity: 0.85; letter-spacing: 2px; font-style: italic;";
          fallback.textContent = "Blindspot Lab";
          parent.insertBefore(fallback, parent.firstChild);
        }
      }}
    />
    <div
      style={{
        width: "120px",
        height: "1px",
        background: "linear-gradient(90deg, transparent, #7B2CBF, transparent)",
        opacity: 0.6,
      }}
    />
    <span
      style={{
        fontSize: "9px",
        letterSpacing: "3px",
        color: "#9D4EDD",
        textTransform: "uppercase",
        fontFamily: "'Courier New', monospace",
      }}
    >
      Lead Auditor
    </span>
  </div>
);

const RANK_CONFIG = {
  Senior: {
    color: "#C77DFF",
    accent: "#7B2CBF",
    glow: "rgba(123, 44, 191, 0.6)",
    label: "SENIOR VIBE CODER",
    badge: "S",
  },
  Mid: {
    color: "#9D4EDD",
    accent: "#5A189A",
    glow: "rgba(90, 24, 154, 0.5)",
    label: "MID-LEVEL BUILDER",
    badge: "M",
  },
  Junior: {
    color: "#6D2898",
    accent: "#3C096C",
    glow: "rgba(60, 9, 108, 0.5)",
    label: "JUNIOR CODER",
    badge: "J",
  },
};

interface CertificateProps {
  data: CertificateData;
}


const Certificate = forwardRef<HTMLDivElement, CertificateProps>(
  ({ data }, ref) => {
    const { score, rank, critique, hash, auditedAt } = data;
    const config = RANK_CONFIG[rank];
    const date = new Date(auditedAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return (
      <div
        ref={ref}
        style={{
          width: "1080px",
          height: "1080px",
          background: "#050505",
          position: "relative",
          overflow: "hidden",
          fontFamily: "'Courier New', monospace",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px",
          boxSizing: "border-box",
        }}
      >
        {/* Background grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(123,44,191,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(123,44,191,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Corner glows */}
        <div
          style={{
            position: "absolute",
            top: "-200px",
            right: "-200px",
            width: "600px",
            height: "600px",
            borderRadius: "50%",
            background: `radial-gradient(circle, ${config.glow} 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-200px",
            left: "-200px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(123,44,191,0.15) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Outer border frame */}
        <div
          style={{
            position: "absolute",
            inset: "24px",
            border: `1px solid rgba(123,44,191,0.3)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: "30px",
            border: `1px solid rgba(123,44,191,0.1)`,
            pointerEvents: "none",
          }}
        />

        {/* Corner ornaments */}
        {[
          { top: "28px", left: "28px" },
          { top: "28px", right: "28px" },
          { bottom: "28px", left: "28px" },
          { bottom: "28px", right: "28px" },
        ].map((pos, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: "20px",
              height: "20px",
              borderTop: i < 2 ? `2px solid ${config.color}` : "none",
              borderBottom: i >= 2 ? `2px solid ${config.color}` : "none",
              borderLeft: i % 2 === 0 ? `2px solid ${config.color}` : "none",
              borderRight: i % 2 === 1 ? `2px solid ${config.color}` : "none",
              ...pos,
            }}
          />
        ))}

        {/* MAIN CONTENT */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "36px",
            width: "100%",
            zIndex: 1,
          }}
        >
          {/* Logo area */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                fontSize: "11px",
                letterSpacing: "8px",
                color: "#7B2CBF",
                textTransform: "uppercase",
              }}
            >
              ◆ BLINDSPOT LAB ◆
            </div>
            <div
              style={{
                fontSize: "13px",
                letterSpacing: "4px",
                color: "rgba(255,255,255,0.3)",
                textTransform: "uppercase",
              }}
            >
              Official Audit Certificate
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              width: "300px",
              height: "1px",
              background: `linear-gradient(90deg, transparent, ${config.color}, transparent)`,
            }}
          />

          {/* Score ring */}
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                width: "180px",
                height: "180px",
                borderRadius: "50%",
                border: `3px solid ${config.color}`,
                boxShadow: `0 0 40px ${config.glow}, inset 0 0 40px rgba(123,44,191,0.1)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(5,5,5,0.9)",
              }}
            >
              <div
                style={{
                  fontSize: "72px",
                  fontWeight: "bold",
                  color: config.color,
                  lineHeight: 1,
                  fontFamily: "'Courier New', monospace",
                  textShadow: `0 0 20px ${config.glow}`,
                }}
              >
                {score}
              </div>
              <div
                style={{
                  fontSize: "10px",
                  letterSpacing: "3px",
                  color: "rgba(255,255,255,0.4)",
                  marginTop: "4px",
                }}
              >
                /100
              </div>
            </div>
          </div>

          {/* Rank label */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "32px",
                letterSpacing: "6px",
                color: "#ffffff",
                textTransform: "uppercase",
                fontWeight: "bold",
                textShadow: `0 0 20px ${config.glow}`,
              }}
            >
              {rank}
            </div>
            <div
              style={{
                fontSize: "11px",
                letterSpacing: "4px",
                color: config.color,
                marginTop: "6px",
              }}
            >
              {config.label}
            </div>
          </div>

          {/* Critique */}
          <div
            style={{
              maxWidth: "720px",
              textAlign: "center",
              fontSize: "15px",
              lineHeight: "1.8",
              color: "rgba(255,255,255,0.55)",
              fontStyle: "italic",
              borderLeft: `2px solid ${config.accent}`,
              borderRight: `2px solid ${config.accent}`,
              padding: "16px 32px",
            }}
          >
            "{critique}"
          </div>

          {/* Divider */}
          <div
            style={{
              width: "300px",
              height: "1px",
              background: `linear-gradient(90deg, transparent, rgba(123,44,191,0.4), transparent)`,
            }}
          />

          {/* Signature + metadata row */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              width: "100%",
              paddingLeft: "40px",
              paddingRight: "40px",
            }}
          >
            {/* Metadata */}
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.25)", lineHeight: "1.8" }}>
              <div>DATE: {date}</div>
              <div>AUDIT ID: #{hash.toUpperCase()}</div>
              <div>ENGINE: GEMINI </div>
            </div>

            {/* Signature */}
            <Signature src="/signature.png" />
          </div>
        </div>

        {/* Bottom: Built with Gemini badge */}
        <div
          style={{
            position: "absolute",
            bottom: "46px",
            right: "56px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "9px",
            letterSpacing: "2px",
            color: "rgba(255,255,255,0.2)",
            textTransform: "uppercase",
          }}
        >
          <span style={{ color: "#4285F4", fontSize: "11px" }}>✦</span>
          Built with Gemini
        </div>

        {/* Bottom left: domain */}
        <div
          style={{
            position: "absolute",
            bottom: "46px",
            left: "56px",
            fontSize: "9px",
            letterSpacing: "3px",
            color: "rgba(123,44,191,0.4)",
            textTransform: "uppercase",
          }}
        >
          vibe.blindspotlab.xyz
        </div>
      </div>
    );
  }
);

Certificate.displayName = "Certificate";
export default Certificate;