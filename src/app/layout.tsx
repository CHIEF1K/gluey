import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Footer, Header } from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  robots: { index: false, follow: false, noarchive: true },
  title: { default: "Free sports streaming", template: "%s | Gluey Sports" },
  description: "Find live sports, track upcoming fixtures, and watch when a stream is available.",
};

const themeScript = 'try{if(localStorage.getItem("gluey-theme")==="light")document.documentElement.dataset.theme="light"}catch{}';

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </body>
  </html>;
}
