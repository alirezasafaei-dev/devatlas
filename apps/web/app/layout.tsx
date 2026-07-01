import type { Metadata } from "next";
import type { ReactNode } from "react";

import { webEnv } from "../lib/env";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(webEnv.siteUrl),
  title: {
    default: "DevAtlas - Developer Knowledge Platform",
    template: "%s - DevAtlas",
  },
  description:
    "Comprehensive guides, tools, and resources for modern software development. Learn frontend, backend, DevOps, and more.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "DevAtlas",
    url: webEnv.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps): ReactNode {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
