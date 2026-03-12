import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VibeCheck Auditor | Blindspot Lab",
  description: "Submit your builder statement. Get graded by Gemini.",
  metadataBase: new URL("https://vibe.blindspotlab.xyz"),
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/android-chrome-192x192.png",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#050505" }}>{children}</body>
      <script defer src="https://cloud.umami.is/script.js" data-website-id="fcb5eb59-507c-4794-83a2-c633016be741"></script>
    </html>
  );
}