import { Toaster } from "@/components/ui/sonner";
import MaintenanceWrapper from "@/components/MaintenanceWrapper";
export const metadata = {
  title: "CTV Admin Portal",
  description: "Hệ thống quản trị nội dung CTV",
  referrer: "strict-origin-when-cross-origin",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="bg-gray-100">
        {children}
        <Toaster />
      </body>
    </html>
  );
}