import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Load Planner | CIT-U CPE",
  description:
    "Interactive CIT-U Computer Engineering Course Load Planner built with Next.js App Router, React, and TypeScript.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
