import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/Navbar";
import { AudioRecorderProvider } from "@/contexts/AudioRecorderContext";
import GlobalLoading from "@/components/GlobalLoading";
import { Nunito_Sans } from "next/font/google";
import { GenerateVideoLoading } from "@/components/GenerateVideoLoading";
import TutorialPopover from "@/components/TutorialPopover";
import { SidebarWrapper } from "@/components/sidebar/SidebarWrapper";
import Script from "next/script";
import ProfileFetcher from "@/components/ProfileFetcher";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fluencer",
  description: "AI Video Generator for Social Media Videos and Marketing Clips",
  keywords: [
    "AI video generator",
    "social media video maker",
    "marketing videos",
    "fluencer.video",
    "video ads",
    "content creation",
    "AI filmmaking",
  ],
  openGraph: {
    title: "Fluencer",
    description: "AI Video Generator",
    url: "https://app.fluencer.video",
    siteName: "Fluencer",
    images: [
      {
        url: "https://app.fluencer.video/images/logo.webp",
        width: 800,
        height: 600,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@fluencer",
    title: "Fluencer",
    description: "AI Video Generator",
    images: ["https://app.fluencer.video/images/logo.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${nunitoSans.variable} antialiased bg-brand-background`}
      >
        {/* JSON-LD structured data for SEO */}
        <Script id="schema-jsonld" type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            url: "https://app.fluencer.video/",
            name: "Fluencer",
            description:
              "AI Video Generator for Social Media Videos and Marketing Clips",
            publisher: {
              "@type": "Organization",
              name: "Fluencer",
              logo: {
                "@type": "ImageObject",
                url: "https://app.fluencer.video/images/logo.webp",
              },
            },
          })}
        </Script>
        <ProfileFetcher />
        <TooltipProvider>
          <SidebarWrapper>
            <Navbar />
            <AudioRecorderProvider>
              <main>{children}</main>
            </AudioRecorderProvider>
          </SidebarWrapper>
        </TooltipProvider>
        <GlobalLoading />
        <GenerateVideoLoading />
        <TutorialPopover />
        <Toaster />
      </body>
    </html>
  );
}
