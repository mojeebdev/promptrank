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
      link.download = `vibecheck-${auditData?.hash ?? "cert"}.png`;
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
    const text = `I just ranked as a ${auditData.rank} on VibeCheck by @BlindspotLab. Verified by Gemini. Can you beat my score? vibe.blindspotlab.xyz`;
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
          --purple: #7B2CBF;
          --purple-light: #9D4EDD;
          --purple-glow: rgba(123, 44, 191, 0.4);
          --bg: #050505;
          --surface: #0D0D0D;
          --border: rgba(123, 44, 191, 0.2);
          --text: #FFFFFF;
          --muted: rgba(255,255,255,0.4);
        }

        html, body {
          background: var(--bg);
          color: var(--text);
          min-height: 100vh;
          font-family: 'Space Mono', monospace;
          overflow-x: hidden;
        }

        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          position: relative;
        }

        .page::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(123,44,191,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(123,44,191,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        .glow-orb {
          position: fixed;
          border-radius: 50%;
          pointer-events: none;
          z-index: 0;
        }

        .glow-orb-1 {
          top: -300px;
          right: -200px;
          width: 700px;
          height: 700px;
          background: radial-gradient(circle, rgba(123,44,191,0.12) 0%, transparent 70%);
          animation: orb-drift 12s ease-in-out infinite alternate;
        }

        .glow-orb-2 {
          bottom: -300px;
          left: -200px;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(90,24,154,0.1) 0%, transparent 70%);
          animation: orb-drift 15s ease-in-out infinite alternate-reverse;
        }

        @keyframes orb-drift {
          from { transform: translate(0, 0); }
          to { transform: translate(40px, 30px); }
        }

        .container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 720px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 48px;
        }

        .header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .logo-tag {
          font-size: 10px;
          letter-spacing: 6px;
          color: var(--purple-light);
          text-transform: uppercase;
          padding: 6px 16px;
          border: 1px solid var(--border);
          animation: pulse-border 3s ease-in-out infinite;
        }

        @keyframes pulse-border {
          0%, 100% { border-color: rgba(123,44,191,0.2); }
          50% { border-color: rgba(123,44,191,0.6); }
        }

        .title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(48px, 8vw, 80px);
          font-weight: 800;
          line-height: 0.9;
          letter-spacing: -2px;
          background: linear-gradient(135deg, #fff 0%, #C77DFF 50%, #7B2CBF 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .subtitle {
          font-size: 13px;
          letter-spacing: 2px;
          color: var(--muted);
          text-transform: uppercase;
          max-width: 400px;
          line-height: 1.8;
        }

        .audit-card {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 40px;
          position: relative;
          transition: border-color 0.3s;
        }

        .audit-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--purple), transparent);
        }

        .audit-card:focus-within {
          border-color: rgba(123,44,191,0.5);
        }

        .card-label {
          font-size: 9px;
          letter-spacing: 4px;
          color: var(--purple-light);
          text-transform: uppercase;
          margin-bottom: 12px;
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
          margin-bottom: 28px;
          caret-color: var(--purple-light);
          transition: border-color 0.3s;
        }

        .name-input:focus {
          border-bottom-color: var(--purple-light);
        }

        .name-input::placeholder {
          color: rgba(255,255,255,0.18);
        }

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

        .prompt-input::placeholder {
          color: rgba(255,255,255,0.18);
        }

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
        }

        .audit-btn {
          width: 100%;
          padding: 18px;
          background: var(--purple);
          border: none;
          color: white;
          font-family: 'Space Mono', monospace;
          font-size: 12px;
          letter-spacing: 4px;
          text-transform: uppercase;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s;
        }

        .audit-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .audit-btn:hover:not(:disabled)::after { opacity: 1; }

        .audit-btn:hover:not(:disabled) {
          background: #9D4EDD;
          box-shadow: 0 0 30px rgba(123,44,191,0.5);
          transform: translateY(-1px);
        }

        .audit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 2px;
          background: var(--purple-light);
          animation: loading-sweep 1.5s ease-in-out infinite;
        }

        @keyframes loading-sweep {
          0% { left: 0; width: 0; }
          50% { left: 0; width: 100%; }
          100% { left: 100%; width: 0; }
        }

        .state-msg {
          padding: 20px 24px;
          border: 1px solid;
          font-size: 13px;
          line-height: 1.7;
          letter-spacing: 0.5px;
          position: relative;
        }

        .state-msg.error {
          border-color: rgba(239, 68, 68, 0.3);
          color: #EF4444;
          background: rgba(239, 68, 68, 0.05);
        }

        .state-msg.ratelimit {
          border-color: rgba(234, 179, 8, 0.3);
          color: #EAB308;
          background: rgba(234, 179, 8, 0.05);
        }

        .state-prefix {
          font-size: 9px;
          letter-spacing: 4px;
          text-transform: uppercase;
          opacity: 0.6;
          display: block;
          margin-bottom: 8px;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(5, 5, 5, 0.92);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          padding: 20px;
          backdrop-filter: blur(8px);
          animation: fade-in 0.3s ease;
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal {
          background: var(--surface);
          border: 1px solid var(--border);
          max-width: 560px;
          width: 100%;
          position: relative;
          animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .modal::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--purple), transparent);
        }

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
          width: 32px;
          height: 32px;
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
          font-size: 48px;
          font-weight: 800;
          color: #C77DFF;
          text-shadow: 0 0 30px rgba(199,125,255,0.5);
        }

        .critique-box {
          font-size: 13px;
          line-height: 1.8;
          color: var(--muted);
          font-style: italic;
          padding: 16px;
          border-left: 2px solid var(--purple);
          background: rgba(123,44,191,0.05);
        }

        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 0 36px 32px;
        }

        .btn-primary {
          padding: 16px;
          background: var(--purple);
          border: none;
          color: white;
          font-family: 'Space Mono', monospace;
          font-size: 11px;
          letter-spacing: 3px;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-primary:hover:not(:disabled) {
          background: #9D4EDD;
          box-shadow: 0 0 20px rgba(123,44,191,0.4);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          padding: 14px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.6);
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
        }

        .btn-ghost {
          padding: 14px;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.08);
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
          color: rgba(255,255,255,0.6);
        }

        .footer {
          text-align: center;
          font-size: 10px;
          letter-spacing: 2px;
          color: rgba(255,255,255,0.15);
          text-transform: uppercase;
        }

        .footer a {
          color: var(--purple-light);
          text-decoration: none;
          opacity: 0.6;
          transition: opacity 0.2s;
        }

        .footer a:hover { opacity: 1; }
      `}</style>

      <div className="page">
        <div className="glow-orb glow-orb-1" />
        <div className="glow-orb glow-orb-2" />

        <div className="container">
          <header className="header">
            <img
              src="/logo.png"
              alt="Blindspot Lab"
              style={{ height: "40px", width: "auto", marginBottom: "8px" }}
            />
            <div className="logo-tag">◆ Blindspot Lab ◆</div>
            <h1 className="title">VibeCheck</h1>
            <p className="subtitle">
              Submit your builder statement. Get graded by the machine. No mercy.
            </p>
          </header>

          <div className="audit-card">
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
              disabled={uiState === "loading" || prompt.trim().length < 10 || name.trim().length < 2}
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
                {uiState === "ratelimit" ? "// 429 Access Denied" : "// 500 System Error"}
              </span>
              {errorMsg}
            </div>
          )}

          <footer className="footer">
            <p>
              Built by{" "}
              <a href="https://blindspotlab.xyz" target="_blank" rel="noopener noreferrer">
                Blindspot Lab
              </a>{" "}
              · Powered by Gemini
            </p>
          </footer>
        </div>

        {/* Modal */}
        {showModal && auditData && (
          <div
            className="modal-overlay"
            onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
          >
            <div className="modal">
              <div className="modal-header">
                <div>
                  <div style={{ fontSize: "9px", letterSpacing: "4px", color: "var(--purple-light)", textTransform: "uppercase", marginBottom: "8px" }}>
                    ✓ Audit Complete
                  </div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "20px", fontWeight: 700 }}>
                    Your VibeCheck Result
                  </div>
                </div>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>

              <div className="modal-body">
                <div style={{ display: "flex", alignItems: "baseline", gap: "16px" }}>
                  <span className="result-score">{auditData.score}</span>
                  <span style={{ fontSize: "13px", color: "var(--muted)" }}>/100</span>
                  <span style={{
                    marginLeft: "auto",
                    fontSize: "11px",
                    letterSpacing: "3px",
                    padding: "6px 14px",
                    border: "1px solid var(--purple)",
                    color: "var(--purple-light)",
                    textTransform: "uppercase",
                  }}>
                    {auditData.rank}
                  </span>
                </div>

                <div className="critique-box">"{auditData.critique}"</div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="result-label">Certified to</span>
                  <span className="result-value">{auditData.name}</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="result-label">Audit ID</span>
                  <span className="result-value">#{auditData.hash.toUpperCase()}</span>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="btn-primary"
                  onClick={handleDownload}
                  disabled={isDownloading}
                >
                  {isDownloading ? "Generating Certificate..." : "↓ Download Certificate (1080×1080)"}
                </button>

                <button className="btn-secondary" onClick={shareToX}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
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