import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/providers";
import { Navbar } from "@/components/navbar";
export const metadata: Metadata = { title: "NestMate — Find your place and people", description: "AI-powered rental and flatmate matching." };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers><Navbar/>{children}</Providers></body></html>;
}
