import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CareerOS for Bharat | AI-Driven NSQF Navigation",
  description: "Navigate your vocational career with AI-powered NSQF pathways.",
};

import { ThemeProvider } from "@/components/theme-provider"
import { SidebarLayout } from "@/components/ui/SidebarLayout";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { TourProvider } from "@/components/providers/TourProvider";
import { LinkedInProvider } from "@/lib/auth/linkedin-context";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <TourProvider>
              <LinkedInProvider>
                <SidebarLayout>
                  {children}
                </SidebarLayout>
              </LinkedInProvider>
            </TourProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
