import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./universe.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";
import { VisitorTracker } from "@/components/layout/VisitorTracker";

const inter = localFont({ src: "./fonts/inter.woff2", variable: "--font-sans" });
const spaceGrotesk = localFont({ src: "./fonts/display.woff2", variable: "--font-display" });
const jetbrainsMono = localFont({ src: "./fonts/mono.woff2", variable: "--font-mono" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://pranjalshrivastava.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pranjal Shrivastava — Software Engineer | Applied AI & Integrations",
    template: "%s | Pranjal Shrivastava",
  },
  description:
    "Portfolio of Pranjal Shrivastava — Software Engineer experienced in full-cycle enterprise software development, custom ERP software, FastAPI, React, and applied AI integrations.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Pranjal Shrivastava",
    title: "Pranjal Shrivastava — Software Engineer | Applied AI & Integrations",
    description:
      "I build custom ERP software and connect AI services to business workflows through APIs, chatbots, and automation.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pranjal Shrivastava — Software Engineer Portfolio",
    description: "Software Engineer | Applied AI & Integrations",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Pranjal Shrivastava",
    url: SITE_URL,
    jobTitle: "Software Engineer",
    knowsAbout: [
      "Software Engineering",
      "Python",
      "JavaScript",
      "React.js",
      "FastAPI",
      "Frappe Framework",
      "MariaDB",
      "SQL",
      "Applied AI",
      "AI chatbot integration",
      "RAG",
      "Workflow automation",
    ],
  };

  return (
    <html
      lang="en"
      data-theme="light"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ChatbotWidget />
          <VisitorTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
