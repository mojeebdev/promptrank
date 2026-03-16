"use client";

import { forwardRef, useState } from "react";

export interface CertificateData {
  score: number;
  rank: "Senior" | "Mid" | "Junior";
  critique: string;
  hash: string;
  auditedAt: string;
  name: string;
}

interface SignatureProps {
  src?: string;
  alt?: string;
}

const Signature = ({
  src = "https://promptrank.arcapush.com/signature.png",
  alt = "Auditor Signature",
}: SignatureProps) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
      {imgFailed ? (
        <div style={{
          fontFamily: "'Courier New', monospace",
          fontSize: "26px",
          color: "#5b2bff",
          opacity: 0.85,
          letterSpacing: "2px",
          fontStyle: "italic",
        }}>
          Arcapush
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          crossOrigin="anonymous"
          onError={() => setImgFailed(true)}
          style={{
            height: "56px",
            width: "auto",
            objectFit: "contain",
            filter: "brightness(0) invert(1)",
            opacity: 0.9,
          }}
        />
      )}
      <div style={{
        width: "140px",
        height: "1px",
        background: "linear-gradient(90deg, transparent, #5b2bff, transparent)",
        opacity: 0.6,
      }} />
      <span style={{
        fontSize: "11px",
        letterSpacing: "3px",
        color: "#7c5fff",
        textTransform: "uppercase",
        fontFamily: "'Courier New', monospace",
      }}>
        Lead Auditor
      </span>
    </div>
  );
};

const RANK_CONFIG = {
  Senior: {
    color: "#b39dff",
    accent: "#5b2bff",
    glow: "rgba(91, 43, 255, 0.6)",
    label: "SENIOR VIBE CODER",
  },
  Mid: {
    color: "#7c5fff",
    accent: "#3d1eb8",
    glow: "rgba(67, 20, 220, 0.5)",
    label: "MID-LEVEL BUILDER",
  },
  Junior: {
    color: "#5b2bff",
    accent: "#2d1680",
    glow: "rgba(45, 22, 128, 0.5)",
    label: "JUNIOR CODER",
  },
};

interface CertificateProps {
  data: CertificateData;
}

const Certificate = forwardRef<HTMLDivElement, CertificateProps>(({ data }, ref) => {
  const { score, rank, critique, hash, auditedAt, name } = data;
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
        background: "#04030f",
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
      {/* Background dot grid */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(circle, rgba(91,43,255,0.25) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />

      {/* Background line grid */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(91,43,255,0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(91,43,255,0.05) 1px, transparent 1px)
        `,
        backgroundSize: "96px 96px",
      }} />

      {/* Corner glows */}
      <div style={{
        position: "absolute",
        top: "-200px", right: "-200px",
        width: "600px", height: "600px",
        borderRadius: "50%",
        background: `radial-gradient(circle, ${config.glow} 0%, transparent 70%)`,
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        bottom: "-200px", left: "-200px",
        width: "500px", height: "500px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(91,43,255,0.15) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Border frames */}
      <div style={{ position: "absolute", inset: "24px", border: "1px solid rgba(91,43,255,0.35)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: "30px", border: "1px solid rgba(91,43,255,0.12)", pointerEvents: "none" }} />

      {/* Corner ornaments */}
      {[
        { top: "28px",    left: "28px"  },
        { top: "28px",    right: "28px" },
        { bottom: "28px", left: "28px"  },
        { bottom: "28px", right: "28px" },
      ].map((pos, i) => (
        <div key={i} style={{
          position: "absolute",
          width: "20px", height: "20px",
          borderTop:    i < 2       ? `2px solid ${config.color}` : "none",
          borderBottom: i >= 2      ? `2px solid ${config.color}` : "none",
          borderLeft:   i % 2 === 0 ? `2px solid ${config.color}` : "none",
          borderRight:  i % 2 === 1 ? `2px solid ${config.color}` : "none",
          ...pos,
        }} />
      ))}

      {/* Main content */}
      <div style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "24px",
        width: "100%",
        zIndex: 1,
      }}>

        {/* Logo + wordmark */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src="https://arcapush.com/arcapush-logo.png"
              alt="Arcapush"
              crossOrigin="anonymous"
              style={{ height: "28px", width: "auto", objectFit: "contain" }}
            />
            <span style={{
              fontFamily: "'Courier New', monospace",
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#ffffff",
            }}>
              Arcapush
            </span>
          </div>
          <div style={{
            fontSize: "11px",
            letterSpacing: "6px",
            color: "#5b2bff",
            textTransform: "uppercase",
          }}>
            ◆ PROMPTRANK ◆
          </div>
          <div style={{
            fontSize: "13px",
            letterSpacing: "4px",
            color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase",
          }}>
            Official Audit Certificate
          </div>
        </div>

        {/* Divider */}
        <div style={{
          width: "300px", height: "1px",
          background: `linear-gradient(90deg, transparent, ${config.color}, transparent)`,
        }} />

        {/* Certified name */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <div style={{
            fontSize: "13px",
            letterSpacing: "4px",
            color: "rgba(255,255,255,0.4)",
            textTransform: "uppercase",
          }}>
            This certifies that
          </div>
          <div style={{
            fontSize: "36px",
            fontWeight: "bold",
            color: "#ffffff",
            letterSpacing: "4px",
            textTransform: "uppercase",
            textAlign: "center",
            textShadow: `0 0 24px ${config.glow}`,
          }}>
            {name}
          </div>
        </div>

        {/* Score ring */}
        <div style={{
          width: "160px", height: "160px",
          borderRadius: "50%",
          border: `3px solid ${config.color}`,
          boxShadow: `0 0 40px ${config.glow}, inset 0 0 40px rgba(91,43,255,0.1)`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          background: "rgba(4,3,15,0.9)",
        }}>
          <div style={{
            fontSize: "64px", fontWeight: "bold",
            color: config.color, lineHeight: 1,
            fontFamily: "'Courier New', monospace",
            textShadow: `0 0 20px ${config.glow}`,
          }}>
            {score}
          </div>
          <div style={{
            fontSize: "12px", letterSpacing: "3px",
            color: "rgba(255,255,255,0.5)", marginTop: "4px",
          }}>
            /100
          </div>
        </div>

        {/* Rank */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            fontSize: "32px", letterSpacing: "6px",
            color: "#ffffff", textTransform: "uppercase",
            fontWeight: "bold", textShadow: `0 0 20px ${config.glow}`,
          }}>
            {rank}
          </div>
          <div style={{
            fontSize: "13px", letterSpacing: "4px",
            color: config.color, marginTop: "6px",
          }}>
            {config.label}
          </div>
        </div>

        {/* Critique */}
        <div style={{
          maxWidth: "720px", textAlign: "center",
          fontSize: "16px", lineHeight: "1.9",
          color: "rgba(255,255,255,0.72)", fontStyle: "italic",
          borderLeft: `2px solid ${config.accent}`,
          borderRight: `2px solid ${config.accent}`,
          padding: "16px 36px",
        }}>
          "{critique}"
        </div>

        {/* Divider */}
        <div style={{
          width: "300px", height: "1px",
          background: "linear-gradient(90deg, transparent, rgba(91,43,255,0.45), transparent)",
        }} />

        {/* Signature + metadata */}
        <div style={{
          display: "flex", alignItems: "flex-end",
          justifyContent: "space-between",
          width: "100%", paddingLeft: "40px", paddingRight: "40px",
        }}>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.32)", lineHeight: "2" }}>
            <div>DATE: {date}</div>
            <div>AUDIT ID: #{hash.toUpperCase()}</div>
            <div>ENGINE: GEMINI</div>
          </div>
          <Signature src="https://promptrank.arcapush.com/signature.png" />
        </div>
      </div>

      {/* Built with Gemini */}
      <div style={{
        position: "absolute", bottom: "46px", right: "56px",
        display: "flex", alignItems: "center", gap: "6px",
        fontSize: "11px", letterSpacing: "2px",
        color: "rgba(255,255,255,0.22)", textTransform: "uppercase",
      }}>
        <span style={{ color: "#4285F4", fontSize: "14px" }}>✦</span>
        Built with Gemini
      </div>

      {/* Domain */}
      <div style={{
        position: "absolute", bottom: "46px", left: "56px",
        fontSize: "11px", letterSpacing: "3px",
        color: "rgba(91,43,255,0.5)", textTransform: "uppercase",
      }}>
        promptrank.arcapush.com
      </div>
    </div>
  );
});

Certificate.displayName = "Certificate";
export default Certificate;