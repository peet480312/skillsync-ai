import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const siteUrl = "https://skillsync-ai-henna.vercel.app";

const googleVerificationCode =
  "IW5t3QjgyVLmohM9Y-lUF-ZFNJbobU5mz7xTLZcmCcY";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Nontaphat SkillSync AI | Career Match Portfolio Project",
    template: "%s | Nontaphat SkillSync AI",
  },

  description:
    "SkillSync AI is a career match portfolio project by Nontaphat Petgorn, a Computer Engineering and Artificial Intelligence student at Walailak University. It analyzes selected skills, weighted career match scores, missing skills, and learning priorities for internship and entry-level opportunities.",

  verification: {
    google: googleVerificationCode,
  },

  keywords: [
    "Nontaphat Petgorn",
    "Nontaphat",
    "SkillSync AI",
    "skillsync-ai",
    "Nontaphat SkillSync AI",
    "AI career match",
    "career matching portfolio",
    "skill gap analysis",
    "weighted skill matching",
    "Computer Engineering and Artificial Intelligence",
    "Walailak University",
    "Next.js portfolio project",
    "Supabase project",
    "Vercel portfolio",
    "internship portfolio",
    "entry-level developer portfolio",
    "AI Engineer portfolio",
    "Frontend Developer portfolio",
    "Data Analyst portfolio",
  ],

  authors: [{ name: "Nontaphat Petgorn" }],
  creator: "Nontaphat Petgorn",
  publisher: "Nontaphat Petgorn",
  applicationName: "Nontaphat SkillSync AI",

  alternates: {
    canonical: siteUrl,
  },

  openGraph: {
    title: "Nontaphat SkillSync AI | Career Match Portfolio Project",
    description:
      "A weighted skill-matching portfolio project for Computer Engineering and AI internship opportunities.",
    url: siteUrl,
    siteName: "Nontaphat SkillSync AI",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Nontaphat SkillSync AI | Career Match Portfolio Project",
    description:
      "A weighted skill-matching portfolio project for Computer Engineering and AI internship opportunities.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={inter.variable}
      data-scroll-behavior="smooth"
    >
      <head>
        <meta
          name="google-site-verification"
          content={googleVerificationCode}
        />
      </head>

      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}