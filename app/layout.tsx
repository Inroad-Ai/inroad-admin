import type { Metadata } from "next";
import { DM_Mono, DM_Sans } from "next/font/google";
import { headers } from "next/headers";

import { ThemeSync } from "@/components/composed/ThemeSync";
import { THEME_INIT_SCRIPT } from "@/lib/theme/theme-init-script";

import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Inroad Admin",
  description: "Private Inroad operations console",
  robots: { index: false, follow: false },
};

// Middleware puts the per-request policy on the request. Reading it here gives
// the theme script its nonce, and keeps every page dynamic: a static page has
// no nonce, so the policy would block all of its scripts.
async function cspNonce() {
  const policy = (await headers()).get("content-security-policy");
  return policy?.match(/'nonce-([^']+)'/)?.[1];
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = await cspNonce();
  return (
    <html lang="en" className={`${dmSans.variable} ${dmMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
