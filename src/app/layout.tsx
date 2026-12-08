import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { ResearchProvider } from "@/context/research-context";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ResearchIQ — Academic Paper Workbench & Literature Assistant",
  description:
    "Structured research-paper library, annotation workspace, citation comparison, and concept explorer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sourceSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f7f8fa] text-gray-900">
        <ResearchProvider>
          <AppShell>{children}</AppShell>
        </ResearchProvider>
      </body>
    </html>
  );
}
