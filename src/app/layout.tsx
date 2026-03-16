import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PromptRank | Arcapush.com",
  description: "Submit your prompt. Get graded by Gemini.",
  metadataBase: new URL("https://promptrank.arcapush.com"),
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/promptrank-logo.png",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "PromptRank | Arcapush.com",
    description: "Submit your prompt. Get graded by Gemini. Walk away with a certificate or a reality check.",
    url: "https://promptrank.arcapush.com",
    siteName: "PromptRank by Arcapush.com",
    images: [{ url: "/og-promptrank.png", width: 1200, height: 630, alt: "PromptRank by Arcapush.com" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@Arcapush",
    creator: "@mojeebeth",
    title: "PromptRank | Arcapush.com",
    description: "Submit your prompt. Get graded by Gemini. Senior, Mid, or Junior — the machine decides.",
    images: ["/og-promptrank.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@400;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, background: "#050505" }} suppressHydrationWarning>
      {children}
      </body>
      <script defer src="https://cloud.umami.is/script.js" data-website-id="fcb5eb59-507c-4794-83a2-c633016be741"></script>
    </html>
  );
}