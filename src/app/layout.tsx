import type { Metadata } from "next";
import "./globals.css";
import "./signal.css";

import { DitherWave } from "@/components/DitherWave";
import { CustomCursor } from "@/components/CustomCursor";
import { ThemeProvider } from "@/components/theme-provider";
import { ModeToggle } from "@/components/ModeToggle";

export const metadata: Metadata = {
  title: "Aditya Sharma",
  description: "Creative Developer at AEOS. Previously AI Intern at EO2 Exp. Open-source tools, native apps and experiments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-mono antialiased overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <DitherWave />
          <CustomCursor />
          <ModeToggle />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
