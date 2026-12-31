import type { Metadata, Viewport } from "next";
import { DM_Sans, Inter } from "next/font/google";
import { CmsProvider } from "@/components/CmsProvider";
import { CanvasProvider } from "@/components/cms/Canvas";
import { SiteChrome } from "@/components/SiteChrome";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";
import { CookieBanner } from "@/components/CookieBanner";
import { SITE } from "@/data/site";
import "./globals.css";
import { Toaster } from "@/components/Toaster";
import { PageViewTracker } from "@/components/PageViewTracker";
import { getPublicOverrides } from "@/lib/content/repository";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `Professional Cleaning Services London | ${SITE.shortName}`,
    template: `%s | ${SITE.shortName}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: SITE.name,
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: "summary_large_image",
    images: [SITE.ogImage],
  },
  verification: {
    google: SITE.googleSiteVerification,
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE.url}/feed.xml`,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c01f6f",
};

/** Saved changes appear at once; this also catches changes made directly in the database. */
export const revalidate = 300;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const overrides = await getPublicOverrides();
  return (
    <html lang="en-GB" className={`${dmSans.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-background text-foreground font-sans">
        <CmsProvider initial={overrides}>
          <CanvasProvider>
            <SiteChrome
              header={<Header />}
              footer={
                <>
                  <Footer />
                  <div data-cms-hide>
                    <MobileStickyBar />
                    <CookieBanner />
                  </div>
                </>
              }
            >
              {children}
            </SiteChrome>
            <Toaster />
            <PageViewTracker />
          </CanvasProvider>
        </CmsProvider>
      </body>
    </html>
  );
}
