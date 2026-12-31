import type { Metadata } from "next";
import Script from "next/script";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "DevQuest | Interactive Engineering Learning Platform",
  description:
    "A unified interactive engineering learning hub featuring DBMSQuest (live SQLite sandbox), System Design (HLD/LLD & 16 case studies), JavaScript (Namaste JS + live Playground), and Operating Systems (CodeHelp curriculum + interactive simulators).",
  keywords: [
    "DevQuest",
    "DBMSQuest",
    "System Design",
    "JavaScript",
    "Namaste JavaScript",
    "Operating Systems",
    "CodeHelp OS",
    "DBMS",
    "SQL",
    "Interactive SQL",
    "Backend Engineering",
    "HLD",
    "LLD",
    "SQLite compiler",
    "Study Plan",
  ],
  authors: [{ name: "DevQuest Team" }],
  metadataBase: new URL("https://dbms-quest.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "DevQuest | Interactive Engineering Learning Platform",
    description:
      "Master DBMS/SQL, System Design, JavaScript, and Operating Systems with live sandboxes, visual diagrams, interactive simulators, and cloud-synced study plans.",
    url: "https://dbms-quest.vercel.app",
    siteName: "DevQuest",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevQuest | Interactive Engineering Learning Platform",
    description:
      "Interactive DBMSQuest, System Design, JavaScript Playground, and Operating Systems in one unified engineering hub.",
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/sql-wasm.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
