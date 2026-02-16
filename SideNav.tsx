import React, { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { redirectToLogin } from "@/lib/auth-utils";
import { Topbar } from "@/components/Topbar";
import { SideNav } from "@/components/SideNav";
import { cn } from "@/lib/utils";

export function DashboardLayout({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToLogin((opts) => toast(opts as any));
    }
  }, [isAuthenticated, isLoading, toast]);

  useEffect(() => {
    if (title) document.title = `${title} • Student Dashboard`;
    else document.title = "Student Dashboard";
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description);
  }, [title, description]);

  return (
    <div className="min-h-screen mesh-bg">
      <Topbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 lg:gap-8">
          <SideNav />
          <section
            className={cn(
              "rounded-3xl border border-border/60 bg-card/55 backdrop-blur glass noise relative overflow-hidden",
              "shadow-sm",
              "p-4 sm:p-6 lg:p-8",
            )}
          >
            {children}
            <div className="pointer-events-none absolute inset-x-0 -bottom-10 h-40 bg-gradient-to-t from-primary/8 to-transparent" />
          </section>
        </div>
      </main>
    </div>
  );
}
