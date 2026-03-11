import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VibeCheck Auditor | Blindspot Lab",
  description:
    "Submit your builder statement. Get graded by Gemini. Senior, Mid, or Junior — the machine decides.",
  openGraph: {
    title: "VibeCheck Auditor | Blindspot Lab",
    description: "Where the Next Unicorn Gets Discovered. Get your vibe checked.",
    url: "https://vibe.blindspotlab.xyz",
    siteName: "VibeCheck by Blindspot Lab",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@BlindspotLab",
    title: "VibeCheck Auditor | Blindspot Lab",
    description: "Submit your builder statement. Get graded by Gemini.",
  },
  metadataBase: new URL("https://vibe.blindspotlab.xyz"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body style={{ margin: 0, background: "#050505" }}>{children}</body>
    </html>
  );
}