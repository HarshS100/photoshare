import { Toaster } from "@/components/ui/sonner";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";
import { BottomNav } from "./BottomNav";
import { Header } from "./Header";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Main content — offset for header (56px) and bottom nav if authenticated (64px) */}
      <main
        className={`flex-1 pt-14 ${isAuthenticated ? "pb-16" : ""} bg-background`}
        style={{ minHeight: "100dvh" }}
      >
        {children}
      </main>

      <BottomNav />
      <Toaster position="top-center" richColors />
    </div>
  );
}
