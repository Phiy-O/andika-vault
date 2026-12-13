import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Fraunces,
  Geist_Mono,
  Inter,
} from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import AuthProvider from "@/components/SessionProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { getSiteUrl, DEFAULT_OG_IMAGE } from "@/src/lib/site-url";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const calligraphy = Cormorant_Garamond({
  variable: "--font-calligraphy",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["600"],
  preload: false,
});

const display = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = getSiteUrl();
  const image = `${siteUrl}${DEFAULT_OG_IMAGE}`;
  const title = "Andika Vio Pratama | Software Engineer and Informatics Student";
  const description = "The portfolio and journal of Andika Vio Pratama, a software engineer and Informatics student creating thoughtful digital products.";

  return {
    metadataBase: new URL(siteUrl),
    applicationName: "Andika Portfolio",
    title,
    description,
    openGraph: {
      type: "website",
      url: siteUrl,
      title,
      description,
      siteName: "Andika Portfolio",
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${display.variable} ${calligraphy.variable} ${geistMono.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
