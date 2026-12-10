import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorkspaceProvider } from "@/context/workspace-context";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "CreatorPilot — Multi-Channel YouTube Automation Platform",
  description:
    "Manage multiple YouTube channels, AI metadata, thumbnails, scheduled uploads, and analytics from one unified workspace.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans bg-background text-foreground antialiased">
        <TooltipProvider delayDuration={250}>
          <ToastProvider>
            <WorkspaceProvider>
              <AppShell>{children}</AppShell>
            </WorkspaceProvider>
          </ToastProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
