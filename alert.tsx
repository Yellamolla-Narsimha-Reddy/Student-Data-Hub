import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function initials(name?: string | null) {
  const s = (name ?? "").trim();
  if (!s) return "S";
  const parts = s.split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("");
}

export function Topbar() {
  const { user, isLoading, logout, isLoggingOut } = useAuth();
  const [loc] = useLocation();

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  return (
    <header className="sticky top-0 z-40">
      <div className="mesh-bg">
        <div className="glass noise relative border-b border-border/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className={cn(
                    "group inline-flex items-center gap-2 rounded-xl px-2 py-1",
                    "transition-colors hover:bg-muted/60 focus:outline-none focus:ring-4 focus:ring-primary/10",
                  )}
                >
                  <span
                    className={cn(
                      "grid place-items-center size-9 rounded-xl",
                      "bg-gradient-to-br from-primary/18 to-accent/14",
                      "border border-border/70 shadow-sm",
                    )}
                  >
                    <Sparkles className="size-4 text-primary" />
                  </span>
                  <div className="leading-tight">
                    <div className="display text-base sm:text-lg">
                      Student Dashboard
                    </div>
                    <div className="text-[11px] text-muted-foreground -mt-0.5">
                      Academic command center
                    </div>
                  </div>
                </Link>

                <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full px-2 py-1 bg-muted/60 border border-border/60">
                    {loc === "/" ? "Overview" : loc.replace("/", "")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isLoading ? (
                  <div className="h-10 w-32 rounded-xl bg-muted/70 animate-pulse" />
                ) : user ? (
                  <>
                    <div className="hidden sm:flex items-center gap-3 px-3 py-2 rounded-2xl border border-border/60 bg-background/40 backdrop-blur">
                      <Avatar className="h-8 w-8 ring-2 ring-primary/10">
                        <AvatarImage src={user.profileImageUrl ?? undefined} />
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {initials(fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="leading-tight">
                        <div className="text-sm font-semibold">
                          {fullName || user.email || "Student"}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Signed in
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="secondary"
                      onClick={() => logout()}
                      disabled={isLoggingOut}
                      className={cn(
                        "rounded-xl",
                        "border border-border/60 bg-background/40 hover:bg-background/70",
                        "shadow-sm hover:shadow-md transition-all",
                      )}
                    >
                      <LogOut className="size-4 mr-2" />
                      {isLoggingOut ? "Signing out…" : "Logout"}
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => {
                      window.location.href = "/api/login";
                    }}
                    className={cn(
                      "rounded-xl font-semibold",
                      "bg-gradient-to-r from-primary to-primary/85",
                      "text-primary-foreground shadow-lg shadow-primary/20",
                      "hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5",
                      "active:translate-y-0 active:shadow-md",
                      "transition-all duration-200",
                    )}
                  >
                    Sign in
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>
      </div>
    </header>
  );
}
