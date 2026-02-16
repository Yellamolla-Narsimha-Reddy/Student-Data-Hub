import { Link, useLocation } from "wouter";
import {
  BadgeCheck,
  CalendarClock,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  NotebookPen,
  PieChart,
  UserCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/profile", label: "Profile", icon: UserCircle2 },
  { href: "/marks", label: "Marks & GPA", icon: PieChart },
  { href: "/attendance", label: "Attendance", icon: BadgeCheck },
  { href: "/timetable", label: "Timetable", icon: CalendarClock },
  { href: "/tasks", label: "Tasks", icon: NotebookPen },
  { href: "/announcements", label: "Announcements", icon: Megaphone },
  { href: "/subjects", label: "Subjects", icon: GraduationCap },
];

export function SideNav() {
  const [loc] = useLocation();

  return (
    <aside className="hidden lg:block">
      <div className="sticky top-[72px]">
        <div className="rounded-3xl border border-border/60 bg-card/50 backdrop-blur glass noise relative overflow-hidden shadow-sm">
          <div className="p-4">
            <div className="display text-lg">Navigate</div>
            <p className="mt-1 text-xs text-muted-foreground">
              Everything you need, one calm dashboard.
            </p>

            <nav className="mt-4 grid gap-1">
              {nav.map((item) => {
                const active = loc === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl px-3 py-2.5",
                      "border border-transparent",
                      "transition-all duration-200",
                      "hover:bg-muted/60 hover:border-border/60",
                      "focus:outline-none focus:ring-4 focus:ring-primary/10",
                      active &&
                        "bg-gradient-to-r from-primary/12 to-accent/8 border-border/60 shadow-sm",
                    )}
                  >
                    <span
                      className={cn(
                        "grid place-items-center size-9 rounded-xl",
                        "border border-border/60 bg-background/40",
                        "shadow-[0_1px_0_hsl(var(--foreground)/0.06)]",
                        "group-hover:shadow-sm transition-shadow",
                        active && "border-primary/30 bg-primary/10",
                      )}
                    >
                      <Icon className={cn("size-4", active ? "text-primary" : "text-muted-foreground")} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={cn(
                          "text-sm font-semibold truncate",
                          active ? "text-foreground" : "text-foreground/90",
                        )}
                      >
                        {item.label}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {active ? "You are here" : "Open"}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-4 pt-0">
            <div className="rounded-2xl border border-border/60 bg-gradient-to-br from-muted/60 to-background/40 p-4">
              <div className="text-xs text-muted-foreground">Tip</div>
              <div className="mt-1 text-sm font-semibold">
                Keep attendance above 75%
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Low attendance can impact exam eligibility.
              </p>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/10 to-transparent" />
        </div>
      </div>
    </aside>
  );
}
