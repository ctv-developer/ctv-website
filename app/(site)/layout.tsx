// src/app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/slider/Footer"; 
import PageTransition from "@/components/common/PageTransition";
import FloatingContact from "@/components/common/FloatingContact";
import GlobalEventDecor from "@/components/common/GlobalEventDecor";
import FloatingOilWidget from "@/components/common/FloatingOilWidget";
import VisitorTracker from "@/components/VisitorTracker";
import MaintenanceWrapper from "@/components/MaintenanceWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Công ty cổ phần thương mại và dịch vụ CTV",
  description: "Công ty cổ phần thương mại và dịch vụ CTV",
  icons: {
    icon: '/logo-17.png', 
    apple: '/logo-17.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning={true}>
      <head>
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-PDRRXPPP');
            `,
          }}
        />
      </head>
      
      {/* Đã đóng thẻ body đúng cách và đưa class vào đúng vị trí */}
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50`}>
        
        {/* Bọc toàn bộ nội dung web bằng MaintenanceWrapper */}
        <MaintenanceWrapper>
          <noscript>
            <iframe 
              src="https://www.googletagmanager.com/ns.html?id=GTM-PDRRXPPP"
              height="0" 
              width="0" 
              style={{ display: "none", visibility: "hidden" }}
            ></iframe>
          </noscript>

          {/* COMPONENT THEO DÕI LƯỢT TRUY CẬP */}
          <VisitorTracker />

          <GlobalEventDecor />
          <Navbar />
          
          <PageTransition>
              <main className="min-h-screen"> 
                  {children}
              </main>
          </PageTransition>
          
          <Footer/>
          <FloatingContact />
          <FloatingOilWidget />
        </MaintenanceWrapper>
        
      </body>
    </html>
  );
}