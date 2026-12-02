import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Load Planner | CIT-U BS Computer Engineering",
  description:
    "Minimal, studio-grade CIT-U Computer Engineering Course Load Planner with section switching, smart conflict resolution, .ics calendar export, and live weekly schedule.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans overflow-x-hidden">{children}</body>
    </html>
  );
}
