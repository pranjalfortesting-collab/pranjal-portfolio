import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChatbotWidget } from "@/components/ui/ChatbotWidget";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://pranjalshrivastava.in";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pranjal Shrivastava — Software Engineer | Full-Stack Developer | AI Engineer",
    template: "%s | Pranjal Shrivastava",
  },
  description:
    "Portfolio of Pranjal Shrivastava — Software Engineer experienced in full-cycle enterprise software development, Python backend engineering with FastAPI, React, and Generative AI exploration.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Pranjal Shrivastava",
    title: "Pranjal Shrivastava — Software Engineer | Full-Stack Developer | AI Engineer",
    description:
      "Building Software. Engineering Solutions. Exploring AI. End-to-end software development, scalable backend systems, and AI experimentation.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pranjal Shrivastava — Software Engineer Portfolio",
    description: "Software Engineer | Full-Stack Developer | AI Engineer",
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
      "PyTorch",
      "Hugging Face Diffusers",
      "Stable Video Diffusion",
    ],
  };

  return (
    <html
      lang="en"
      data-theme="dark"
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
        </ThemeProvider>
      </body>
    </html>
  );
}
