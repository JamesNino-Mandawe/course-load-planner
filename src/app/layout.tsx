import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Load Planner | CIT University BS Computer Engineering",
  description:
    "CIT University Computer Engineering Course Load Planner with section selection, smart conflict resolution, visual slip download, calendar export, and live weekly schedule.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans overflow-x-hidden">{children}</body>
    </html>
  );
}
