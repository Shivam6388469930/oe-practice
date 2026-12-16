import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OE Writing Practice & Training Hub",
  description:
    "Operational Excellence (OE) writing training with Admin/User authentication, Admin question seeding, topic-wise practice & writing evaluation, live embedded surveys, and employee quiz management.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
