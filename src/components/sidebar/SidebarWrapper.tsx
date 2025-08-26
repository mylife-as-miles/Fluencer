"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";

interface SidebarWrapperProps {
  children: React.ReactNode;
}

export function SidebarWrapper({ children }: SidebarWrapperProps) {
  const pathname = usePathname();
  const isAuth =
    pathname === "/login" ||
    pathname === "/sign-up" ||
    pathname === "/appsumo/signup" ||
    pathname.startsWith("/password-reset");

  if (isAuth) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex-1 flex flex-col w-full overflow-auto bg-brand-background">
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
