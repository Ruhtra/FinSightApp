"use client";

import type React from "react";
import { Analytics } from "@vercel/analytics/next";
import { BottomNav } from "@/components/bottom-nav";
import { ThemeProvider } from "@/components/theme-provider";
import { usePathname } from "next/navigation";
import { Providers } from "./providers";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const hideNavigation =
    pathname === "/login" ||
    pathname === "/registrar" ||
    pathname === "/recuperar-senha";

  return (
    <>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <Providers>
          <div className={hideNavigation ? "" : "md:pl-64"}>{children}</div>
          {!hideNavigation && <BottomNav />}
        </Providers>
      </ThemeProvider>
      <Analytics />
    </>
  );
}
