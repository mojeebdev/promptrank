"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Certificate from "./components/Certificate";
import type { CertificateData } from "./components/Certificate";

type UIState = "idle" | "loading" | "success" | "error" | "ratelimit";

interface AuditResponse {
  score?: number;
  rank?: "Senior" | "Mid" | "Junior";
  critique?: string;
  hash?: string;
  auditedAt?: string;
  error?: string;
  resetAt?: string;
}

const PLACEHOLDER_PROMPT =
  "e.g. I'm building a vibe-coded SaaS that lets solo founders launch AI-powered products in 48 hours using prompt stacks and Vercel...";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [name, setName] = useState("");
  const [uiState, setUiState] = useState<UIState>("idle");
  const [auditData, setAuditData] = useState<CertificateData | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAudit = useCallback(async () => {
    if (!prompt.trim() || prompt.length < 10) return;
    if (name.trim().length < 2) return;
    setUiState("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data: AuditResponse = await res.json();

      if (res.status === 429) {
        setErrorMsg(data.error || "Rate limited.");
        setUiState("ratelimit");
        return;
      }

      if (!res.ok || data.error) {
        setErrorMsg(data.error || "System disruption. Try again.");
        setUiState("error");
        return;
      }

      setAuditData({
        score: data.score!,
        rank: data.rank!,
        critique: data.critique!,
        hash: data.hash!,
        auditedAt: data.auditedAt!,
        name: name.trim(),
      });
      setUiState("success");
      setShowModal(true);

      if (typeof window !== "undefined" && (window as any).umami) {
        (window as any).umami.track("audit-completed", {
          rank: data.rank,
          score: data.score,
        });
      }
    } catch {
      setErrorMsg("System Disruption. The machine is not responding.");
      setUiState("error");
    }
  }, [prompt, name]);

  const handleDownload = useCallback(async () => {
    if (isDownloading) return;
    setIsDownloading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const node = certRef.current;
      if (!node) {
        console.error("Certificate ref not found");
        setIsDownloading(false);
        return;
      }

      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(node, {
        width: 1080,
        height: 1080,
        pixelRatio: 1,
        backgroundColor: "#050505",
        skipFonts: false,
      });

      const link = document.createElement("a");
      link.download = `promptrank-${auditData?.hash ?? "cert"}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  }, [auditData, isDownloading]);

  const shareToX = () => {
    if (!auditData) return;
    const text = `I just ranked as a ${auditData.rank} on PromptRank by @Arcapush. Verified by Gemini. Can you beat my score? promptrank.arcapush.com`;
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const reset = () => {
    setUiState("idle");
    setAuditData(null);
    setShowModal(false);
    setErrorMsg("");
    setPrompt("");
    setName("");
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --purple:        #5b2bff;
          --purple-light:  #7c5fff;
          --purple-dim:    #3d1eb8;
          --purple-glow:   rgba(91, 43, 255, 0.45);
          --bg:            #04030f;
          --surface:       #080616;
          --surface-2:     #0d0a20;
          --border:        rgba(91, 43, 255, 0.22);
          --border-bright: rgba(91, 43, 255, 0.55);
          --text:          #FFFFFF;
          --muted:         rgba(255,255,255,0.38);
          --accent-hi:     #b39dff;
        }

        html, body {
          background: var(--bg);
          color: var(--text);
          min-height: 100vh;
          font-family: 'Space Mono', monospace;
          overflow-x: hidden;
        }

        /* ─── GRID BACKGROUND ─────────────────────────────── */
        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          position: relative;
        }

        /* Fine dot grid */
        .page::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image: radial-gradient(circle, rgba(91,43,255,0.28) 1px, transparent 1px);
          background-size: 36px 36px;
          pointer-events: none;
          z-index: 0;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
        }

        /* Coarser line grid layered on top */
        .page::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(91,43,255,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(91,43,255,0.06) 1px, transparent 1px);
          background-size: 108px 108px;
          pointer-events: none;
          z-index: 0;
        }

        /* ─── GLOW ORBS ───────────────────────────────────── */
        .glow-orb {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }

        .glow-orb-1 {
          top: -280px;
          right: -180px;
          width: 720px;
          height: 720px;
          background: radial-gradient(circle, rgba(91,43,255,0.18) 0%, transparent 68%);
          animation: orb-drift 14s ease-in-out infinite alternate;
        }

        .glow-orb-2 {
          bottom: -280px;
          left: -180px;
          width: 640px;
          height: 640px;
          background: radial-gradient(circle, rgba(67,20,220,0.13) 0%, transparent 68%);
          animation: orb-drift 18s ease-in-out infinite alternate-reverse;
        }

        /* Subtle centre bloom */
        .glow-orb-3 {
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(91,43,255,0.07) 0%, transparent 70%);
          pointer-events: none;
          z-index: 0;
        }

        @keyframes orb-drift {
          from { transform: translate(0, 0); }
          to   { transform: translate(44px, 34px); }
        }

        /* ─── LAYOUT ──────────────────────────────────────── */
        .container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 740px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 52px;
        }

        /* ─── HEADER ──────────────────────────────────────── */
        .header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
        }

        .logo-tag {
          font-size: 10px;
          letter-spacing: 6px;
          color: var(--purple-light);
          text-transform: uppercase;
          padding: 6px 18px;
          border: 1px solid var(--border);
          position: relative;
          animation: pulse-border 3.5s ease-in-out infinite;
        }

        /* corner ticks on logo tag */
        .logo-tag::before,
        .logo-tag::after {
          content: '';
          position: absolute;
          width: 6px;
          height: 6px;
          border-color: var(--purple-light);
          border-style: solid;
          opacity: 0.6;
        }
        .logo-tag::before { top: -1px; left: -1px; border-width: 1px 0 0 1px; }
        .logo-tag::after  { bottom: -1px; right: -1px; border-width: 0 1px 1px 0; }

        @keyframes pulse-border {
          0%, 100% { border-color: rgba(91,43,255,0.22); }
          50%       { border-color: rgba(91,43,255,0.65); }
        }

        .title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(52px, 9vw, 88px);
          font-weight: 800;
          line-height: 0.88;
          letter-spacing: -3px;
          background: linear-gradient(135deg, #fff 0%, var(--accent-hi) 45%, var(--purple) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          font-size: 12px;
          letter-spacing: 2.5px;
          color: var(--muted);
          text-transform: uppercase;
          max-width: 380px;
          line-height: 2;
        }

        /* ─── AUDIT CARD ──────────────────────────────────── */
        .audit-card {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 40px;
          position: relative;
          transition: border-color 0.3s;

          /* grid texture inside the card */
          background-image:
            linear-gradient(var(--surface) 0%, var(--surface) 100%),
            linear-gradient(rgba(91,43,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(91,43,255,0.05) 1px, transparent 1px);
          background-size: 100% 100%, 36px 36px, 36px 36px;
        }

        /* top accent line */
        .audit-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--purple), var(--purple-light), transparent);
        }

        /* corner brackets */
        .audit-card::after {
          content: '';
          position: absolute;
          bottom: -1px; right: -1px;
          width: 20px; height: 20px;
          border-right: 2px solid var(--purple);
          border-bottom: 2px solid var(--purple);
          opacity: 0.5;
        }

        .card-corner-tl {
          position: absolute;
          top: -1px; left: -1px;
          width: 20px; height: 20px;
          border-left: 2px solid var(--purple);
          border-top: 2px solid var(--purple);
          opacity: 0.5;
        }

        .audit-card:focus-within {
          border-color: rgba(91,43,255,0.5);
        }

        .card-label {
          font-size: 9px;
          letter-spacing: 4px;
          color: var(--purple-light);
          text-transform: uppercase;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .card-label::after {
          content: '';
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, var(--border), transparent);
        }

        .name-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid var(--border);
          outline: none;
          color: var(--text);
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          padding: 8px 0;
          margin-bottom: 32px;
          caret-color: var(--purple-light);
          transition: border-color 0.3s;
        }

        .name-input:focus { border-bottom-color: var(--purple-light); }
        .name-input::placeholder { color: rgba(255,255,255,0.16); }

        .prompt-input {
          width: 100%;
          min-height: 160px;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text);
          font-family: 'Space Mono', monospace;
          font-size: 14px;
          line-height: 1.8;
          resize: vertical;
          caret-color: var(--purple-light);
        }

        .prompt-input::placeholder { color: rgba(255,255,255,0.16); }

        .char-count {
          text-align: right;
          font-size: 10px;
          color: var(--muted);
          margin-top: 12px;
          letter-spacing: 1px;
        }

        .divider {
          width: 100%;
          height: 1px;
          background: var(--border);
          margin: 24px 0;
          position: relative;
        }

        .divider::after {
          content: '◆';
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          font-size: 8px;
          color: var(--purple);
          background: var(--surface);
          padding: 0 8px;
        }

        /* ─── BUTTON ──────────────────────────────────────── */
        .audit-btn {
          width: 100%;
          padding: 20px;
          background: var(--purple);
          border: none;
          color: white;
          font-family: 'Space Mono', monospace;
          font-size: 12px;
          letter-spacing: 5px;
          text-transform: uppercase;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s;
        }

        .audit-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 55%);
          opacity: 0;
          transition: opacity 0.3s;
        }

        /* scan line animation on hover */
        .audit-btn::after {
          content: '';
          position: absolute;
          top: -100%;
          left: 0;
          right: 0;
          height: 100%;
          background: linear-gradient(transparent, rgba(255,255,255,0.06), transparent);
          transition: top 0.5s;
        }

        .audit-btn:hover:not(:disabled)::before { opacity: 1; }
        .audit-btn:hover:not(:disabled)::after  { top: 100%; }

        .audit-btn:hover:not(:disabled) {
          background: var(--purple-light);
          box-shadow: 0 0 40px rgba(91,43,255,0.55), 0 0 80px rgba(91,43,255,0.2);
          transform: translateY(-1px);
        }

        .audit-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        .loading-bar {
          position: absolute;
          bottom: 0; left: 0;
          height: 2px;
          background: var(--accent-hi);
          animation: loading-sweep 1.5s ease-in-out infinite;
        }

        @keyframes loading-sweep {
          0%   { left: 0;    width: 0; }
          50%  { left: 0;    width: 100%; }
          100% { left: 100%; width: 0; }
        }

        /* ─── STATE MESSAGES ──────────────────────────────── */
        .state-msg {
          padding: 20px 24px;
          border: 1px solid;
          font-size: 13px;
          line-height: 1.7;
          letter-spacing: 0.5px;
          position: relative;
          width: 100%;
        }

        .state-msg.error {
          border-color: rgba(239,68,68,0.3);
          color: #EF4444;
          background: rgba(239,68,68,0.05);
        }

        .state-msg.ratelimit {
          border-color: rgba(234,179,8,0.3);
          color: #EAB308;
          background: rgba(234,179,8,0.05);
        }

        .state-prefix {
          font-size: 9px;
          letter-spacing: 4px;
          text-transform: uppercase;
          opacity: 0.6;
          display: block;
          margin-bottom: 8px;
        }

        /* ─── MODAL ───────────────────────────────────────── */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(4,3,15,0.92);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          z-index: 100;
          padding: 16px;
          padding-top: 24px;
          backdrop-filter: blur(10px);
          animation: fade-in 0.3s ease;
          overflow-y: auto;
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        .modal {
          background: var(--surface);
          border: 1px solid var(--border);
          max-width: 560px;
          width: 100%;
          position: relative;
          animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          margin: auto;

          /* subtle grid inside modal */
          background-image:
            linear-gradient(var(--surface) 0%, var(--surface) 100%),
            linear-gradient(rgba(91,43,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(91,43,255,0.04) 1px, transparent 1px);
          background-size: 100% 100%, 36px 36px, 36px 36px;
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .modal::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--purple), var(--purple-light), transparent);
        }

        /* corner brackets on modal */
        .modal-corner-tr,
        .modal-corner-bl {
          position: absolute;
          width: 16px; height: 16px;
          border-color: var(--purple);
          border-style: solid;
          opacity: 0.5;
        }
        .modal-corner-tr { top: -1px; right: -1px; border-width: 2px 2px 0 0; }
        .modal-corner-bl { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; }

        .modal-header {
          padding: 32px 36px 24px;
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
        }

        .modal-close {
          background: none;
          border: 1px solid var(--border);
          color: var(--muted);
          cursor: pointer;
          width: 32px; height: 32px;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          font-family: 'Space Mono', monospace;
          flex-shrink: 0;
        }

        .modal-close:hover {
          border-color: var(--purple);
          color: var(--text);
          background: rgba(91,43,255,0.1);
        }

        .modal-body {
          padding: 32px 36px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .result-label {
          font-size: 10px;
          letter-spacing: 3px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .result-value {
          font-size: 14px;
          color: var(--purple-light);
          letter-spacing: 1px;
        }

        .result-score {
          font-family: 'Syne', sans-serif;
          font-size: 52px;
          font-weight: 800;
          color: var(--accent-hi);
          text-shadow: 0 0 40px rgba(91,43,255,0.6), 0 0 80px rgba(91,43,255,0.2);
        }

        .rank-badge {
          margin-left: auto;
          font-size: 11px;
          letter-spacing: 3px;
          padding: 6px 16px;
          border: 1px solid var(--purple);
          color: var(--purple-light);
          text-transform: uppercase;
          position: relative;
          background: rgba(91,43,255,0.08);
        }

        .rank-badge::before,
        .rank-badge::after {
          content: '';
          position: absolute;
          width: 5px; height: 5px;
          border-color: var(--purple-light);
          border-style: solid;
          opacity: 0.7;
        }
        .rank-badge::before { top: -1px; left: -1px; border-width: 1px 0 0 1px; }
        .rank-badge::after  { bottom: -1px; right: -1px; border-width: 0 1px 1px 0; }

        .critique-box {
          font-size: 13px;
          line-height: 1.85;
          color: var(--muted);
          font-style: italic;
          padding: 16px 20px;
          border-left: 2px solid var(--purple);
          background: rgba(91,43,255,0.06);
          position: relative;
        }

        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 0 36px 32px;
        }

        .btn-primary {
          padding: 17px;
          background: var(--purple);
          border: none;
          color: white;
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
          overflow: hidden;
        }

        .btn-primary::after {
          content: '';
          position: absolute;
          top: -100%; left: 0; right: 0; height: 100%;
          background: linear-gradient(transparent, rgba(255,255,255,0.07), transparent);
          transition: top 0.5s;
        }

        .btn-primary:hover:not(:disabled)::after { top: 100%; }

        .btn-primary:hover:not(:disabled) {
          background: var(--purple-light);
          box-shadow: 0 0 30px rgba(91,43,255,0.5);
        }

        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

        .btn-secondary {
          padding: 15px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.13);
          color: rgba(255,255,255,0.55);
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-secondary:hover {
          border-color: #1D9BF0;
          color: #1D9BF0;
          background: rgba(29,155,240,0.06);
        }

        .btn-ghost {
          padding: 15px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.07);
          color: var(--muted);
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-ghost:hover {
          border-color: var(--border);
          color: rgba(255,255,255,0.55);
        }

        /* ─── FOOTER ──────────────────────────────────────── */
        .footer {
          text-align: center;
          font-size: 10px;
          letter-spacing: 2px;
          color: rgba(255,255,255,0.13);
          text-transform: uppercase;
        }

        .footer a {
          color: var(--purple-light);
          text-decoration: none;
          opacity: 0.55;
          transition: opacity 0.2s;
        }

        .footer a:hover { opacity: 1; }
      `}</style>

      <div className="page">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />
        <div className="glow-orb glow-orb-3" />

        <div className="container">
          <header className="header">
            <a
              href="https://arcapush.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "10px", textDecoration: "none", marginBottom: "8px" }}
            >
              <img
                src="https://arcapush.com/arcapush-logo.png"
                alt="Arcapush"
                style={{ height: "28px", width: "auto", objectFit: "contain" }}
              />
              <span style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: "0.7rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#ffffff",
              }}>
                Arcapush
              </span>
            </a>
            <div className="logo-tag">◆ Arcapush.com ◆</div>
            <h1 className="title">Promptrank</h1>
            <p className="subtitle">
              Submit your prompt. Get graded by the machine. No mercy.
            </p>
          </header>

          <div className="audit-card">
            <div className="card-corner-tl" />

            <div className="card-label">// Your name</div>
            <input
              className="name-input"
              placeholder="e.g. Mojeeb Titilayo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={uiState === "loading"}
              maxLength={60}
            />

            <div className="card-label">// Your prompt</div>
            <textarea
              className="prompt-input"
              placeholder={PLACEHOLDER_PROMPT}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={uiState === "loading"}
              maxLength={10000}
            />
            <div className="char-count">{prompt.length} / 10000</div>
            <div className="divider" />
            <button
              className="audit-btn"
              onClick={handleAudit}
              disabled={
                uiState === "loading" ||
                prompt.trim().length < 10 ||
                name.trim().length < 2
              }
            >
              {uiState === "loading" ? (
                <>
                  <span>Auditing</span>
                  <div className="loading-bar" />
                </>
              ) : (
                "Run Audit →"
              )}
            </button>
          </div>

          {(uiState === "error" || uiState === "ratelimit") && (
            <div className={`state-msg ${uiState}`}>
              <span className="state-prefix">
                {uiState === "ratelimit"
                  ? "// 429 Access Denied"
                  : "// 500 System Error"}
              </span>
              {errorMsg}
            </div>
          )}

          <footer className="footer">
            <p>
              Built by{" "}
              <a
                href="https://arcapush.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Arcapush.com
              </a>{" "}
              · Powered by Gemini
            </p>
            {/* PromptRank's Arcapush listing. The badge is an SVG drawn by arcapush.com (dark version); the image
                loads with no referrer, and the link keeps its referrer so Arcapush can count the visits. */}
            <a
              href="https://arcapush.com/startup/developer-tools/promptrank"
              target="_blank"
              rel="noopener"
              style={{ display: "inline-block", marginTop: "12px", lineHeight: 0, opacity: 1 }}
            >
              <img
                src="https://arcapush.com/badge/product/promptrank?theme=dark"
                alt="PromptRank on Arcapush"
                height={28}
                loading="lazy"
                referrerPolicy="no-referrer"
                style={{ display: "block", height: "28px", width: "auto" }}
              />
            </a>
          </footer>
        </div>

        {/* ─── MODAL ─── */}
        {showModal && auditData && (
          <div
            className="modal-overlay"
            onClick={(e) =>
              e.target === e.currentTarget && setShowModal(false)
            }
          >
            <div className="modal">
              <div className="modal-corner-tr" />
              <div className="modal-corner-bl" />

              <div className="modal-header">
                <div>
                  <div
                    style={{
                      fontSize: "9px",
                      letterSpacing: "4px",
                      color: "var(--purple-light)",
                      textTransform: "uppercase",
                      marginBottom: "8px",
                    }}
                  >
                    ✓ Audit Complete
                  </div>
                  <div
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: "20px",
                      fontWeight: 700,
                    }}
                  >
                    Your Promptrank Result
                  </div>
                </div>
                <button
                  className="modal-close"
                  onClick={() => setShowModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className="modal-body">
                <div
                  style={{ display: "flex", alignItems: "baseline", gap: "16px" }}
                >
                  <span className="result-score">{auditData.score}</span>
                  <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                    /100
                  </span>
                  <span className="rank-badge">{auditData.rank}</span>
                </div>

                <div className="critique-box">"{auditData.critique}"</div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span className="result-label">Certified to</span>
                  <span className="result-value">{auditData.name}</span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span className="result-label">Audit ID</span>
                  <span className="result-value">
                    #{auditData.hash.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-primary"
                  onClick={handleDownload}
                  disabled={isDownloading}
                >
                  {isDownloading
                    ? "Generating Certificate..."
                    : "↓ Download Certificate (1080×1080)"}
                </button>

                <button className="btn-secondary" onClick={shareToX}>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  Share on X
                </button>

                <button className="btn-ghost" onClick={reset}>
                  Run another audit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Off-screen certificate */}
        {mounted && auditData && (
          <div
            style={{
              position: "fixed",
              top: "-9999px",
              left: "-9999px",
              width: "1080px",
              height: "1080px",
              zIndex: -1,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            <Certificate ref={certRef} data={auditData} />
          </div>
        )}
      </div>
    </>
  );
}