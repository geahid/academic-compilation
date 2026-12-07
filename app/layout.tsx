import "./globals.css";
import type { Metadata } from "next";
import { Bricolage_Grotesque, Source_Serif_4 } from "next/font/google";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-display" });
const body = Source_Serif_4({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = {
  title: "Academic Compilation",
  description: "Hands-on activities, quizzes, projects, portfolio and case studies in one archive.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>);
}
