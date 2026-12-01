import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// import Navbar from "@/components/navbar/Navbar";
// import Banner from "@/components/slider/Banner";
// import Footer from "@/components/slider/Footer";
import PageTransition from "@/components/common/PageTransition";
import Reveal from "@/components/common/Reveal";
<Reveal>
  <section className="max-w-7xl mx-auto px-6 py-20">
    <h2 className="text-3xl font-bold text-blue-700 mb-6">
      Giới thiệu về CTV
    </h2>
    <p className="text-gray-700">
      Công ty cổ phần dịch vụ và thương mại CTV hoạt động trong lĩnh vực...
    </p>
  </section>
</Reveal>
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Công ty cổ phần dịch vụ và thương mại CTV",
  description: "Công ty cổ phần dịch vụ và thương mại CTV",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {/* <Navbar />
        
<Banner/>

        
        
        <Footer/> */}
        <PageTransition><main className="pt-6">{children}</main></PageTransition>
      </body>
    </html>
  );
}
