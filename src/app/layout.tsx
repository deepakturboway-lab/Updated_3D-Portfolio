import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { site } from "@/content/site";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT", "WONK"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://deepak-portfolio-navy.vercel.app"),
  title: "Deepak R — AI & ML Student · Graphic Designer",
  description:
    "Portfolio of Deepak R — AI & ML student, graphic designer and interface tinkerer. Glass Horizon: an anime coastline seen through frosted glass, sunlit by day and snowing by night.",
  keywords: [
    "Deepak R",
    "AI Engineer",
    "AI ML Student",
    "Graphic Designer",
    "3D Portfolio",
    "WebGL",
    "Three.js",
    "React Three Fiber",
    "Tamil Nadu",
  ],
  authors: [{ name: "Deepak R" }],
  creator: "Deepak R",
  openGraph: {
    title: "Deepak R — AI & ML Student · Graphic Designer",
    description:
      "AI & ML student, graphic designer and interface tinkerer. Step into Glass Horizon — sunlit coast by day, moonlit snow by night.",
    type: "website",
    siteName: "Deepak R · Glass Horizon",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Deepak R — Glass Horizon portfolio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Deepak R — AI & ML Student · Graphic Designer",
    description: "Glass Horizon — the 3D portfolio of Deepak R.",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#eaf5ff",
};

const themeScript = `(function(){try{var k='dr-theme';var t=localStorage.getItem(k);if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduce){r.classList.add('js-motion');}var off=reduce;try{off=off||sessionStorage.getItem('dr-intro-seen')==='1';}catch(e){}if(off){r.classList.add('intro-off');}}catch(e){document.documentElement.dataset.theme='light';}})();`;

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Deepak R",
  jobTitle: "AI & ML Student · Graphic Designer",
  email: "mailto:deepakr.in3@gmail.com",
  telephone: "+91-8754257904",
  knowsAbout: ["Artificial Intelligence", "Machine Learning", "Graphic Design", "Web Development", "Three.js", "Python"],
  sameAs: [
    "https://www.linkedin.com/in/deepak-r-1873a8338",
    "https://www.instagram.com/deepakkkk_r",
    "https://x.com/Deepakkk_R",
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${manrope.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <meta name="theme-color" content="#eaf5ff" />
        <link rel="preload" as="image" href="/images/bg-light-2560.avif" type="image/avif" fetchPriority="high" />
        <link rel="preload" as="image" href="/images/portrait-light-864.webp" type="image/webp" fetchPriority="high" />
        <link rel="preload" as="image" href="/images/portrait-900.webp" type="image/webp" fetchPriority="high" />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important;filter:none!important}.intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <span className="sr-only" aria-hidden="true">
          {site.name}
        </span>
      </body>
    </html>
  );
}
