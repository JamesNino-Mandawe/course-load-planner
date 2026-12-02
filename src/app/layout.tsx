import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Load Planner | CIT-U BS Computer Engineering",
  description:
    "Interactive CIT-U Computer Engineering Course Load Planner with section selection, live conflict detection, workload analytics, and weekly schedule preview.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#FAF8F5] text-[#1C1917] font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
