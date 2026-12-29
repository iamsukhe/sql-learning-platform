import type { Metadata } from "next";
import Script from "next/script";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "DevQuest | Interactive Engineering Learning Platform",
  description: "A unified interactive engineering learning hub featuring DBMSQuest (hands-on SQLite sandbox & DBMS mastery) and System Design (HLD/LLD, architecture diagrams & 16 real-world case studies).",
  keywords: [
    "DevQuest", "DBMSQuest", "System Design", "DBMS", "SQL", "Learn SQL",
    "Interactive SQL", "Backend Engineering", "HLD", "LLD", "SQLite compiler",
    "Database tutorials", "Distributed Systems", "Study Plan"
  ],
  authors: [{ name: "DevQuest Team" }],
  metadataBase: new URL("https://dbms-quest.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DevQuest | Interactive Engineering Learning Platform",
    description: "Learn SQL/DBMS interactively with DBMSQuest and master scalable System Design with architecture diagrams, real-world case studies, and structured study plans.",
    url: "https://dbms-quest.vercel.app",
    siteName: "DevQuest",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevQuest | Interactive Engineering Learning Platform",
    description: "Interactive SQL/DBMS practice (DBMSQuest) + Complete System Design roadmap & study plans in one unified learning hub.",
  },
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
