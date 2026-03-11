iimport type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VibeCheck Auditor | Blindspot Lab",
  description: "Submit your builder statement. Get graded by Gemini 2.5 Flash-Lite.",
  metadataBase: new URL("https://vibe.blindspotlab.xyz"),
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/android-chrome-192x192.png",
    shortcut: "/favicon.ico",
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