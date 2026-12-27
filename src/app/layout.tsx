import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { ObservatoryShell } from "@/components/layout/ObservatoryShell";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "COSMORA — Interactive 3D Digital Observatory",
  description:
    "Explore the solar system in interactive 3D, study NASA and ESA planetary profiles, browse historic space missions, and ask COSMO AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#070B16] text-[#DCE7F5] selection:bg-[#70C8FF] selection:text-[#070B16]">
        <ObservatoryShell>{children}</ObservatoryShell>
      </body>
    </html>
  );
}
