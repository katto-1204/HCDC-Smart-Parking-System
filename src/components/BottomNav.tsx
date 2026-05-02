import { Home, MapPin, CalendarCheck, User, Tag } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const items = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/areas", label: "Areas", icon: MapPin },
  { to: "/app/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/app/rates", label: "Rates", icon: Tag },
  { to: "/app/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const loc = useLocation();
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border/60 glass">
      <div className="mx-auto max-w-md md:max-w-2xl px-2 py-2">
        <ul className="grid grid-cols-5 gap-1">
          {items.map(({ to, label, icon: Icon, end }) => {
            const active = end ? loc.pathname === to : loc.pathname.startsWith(to);
            return (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 rounded-2xl text-[11px] font-medium transition-smooth",
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className={cn(
                    "grid place-items-center w-10 h-10 rounded-2xl transition-smooth",
                    active && "bg-gradient-brand text-white shadow-glow"
                  )}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span>{label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
