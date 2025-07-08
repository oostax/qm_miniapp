import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/common/appprovider";
import { Toaster } from "@/components/ui/toaster";
import { Navigation } from "@/components/common/navigation";
import { Background } from "@/components/common/background";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "QMVPN - Secure VPN Service",
  description: "Premium VPN service with global coverage and maximum security",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppProvider>
          {/* Background effects */}
          <Background />
          
          <div className="container max-w-screen-md mx-auto p-4">
            <div className="flex flex-col min-h-screen">
              <main className="flex-1 relative z-10">
                {children}
              </main>
              <Navigation />
            </div>
          </div>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
