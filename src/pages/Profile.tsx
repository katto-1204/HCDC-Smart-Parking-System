import { useApp } from "@/lib/app-store";
import { useNavigate } from "react-router-dom";
import { LogOut, Car, CreditCard, Bell, Shield, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Profile() {
  const { user, logout, bookings } = useApp();
  const nav = useNavigate();

  const items = [
    { icon: Car, label: "My Vehicles", value: "1 saved" },
    { icon: CreditCard, label: "Payment Methods", value: "Manage" },
    { icon: Bell, label: "Notifications", value: "On" },
    { icon: Shield, label: "Privacy & Security", value: "" },
  ];

  return (
    <div className="px-5 pt-6 space-y-6">
      <header className="text-center pt-4">
        <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-brand grid place-items-center text-3xl font-bold text-white shadow-glow">
          {user?.id.slice(-2) ?? "?"}
        </div>
        <h1 className="mt-4 text-xl font-bold">{user?.name}</h1>
        <p className="text-sm text-muted-foreground">ID: {user?.id}</p>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Bookings" value={bookings.length} />
        <Stat label="Active" value={bookings.filter(b => b.status === "upcoming").length} />
        <Stat label="Saved hrs" value={bookings.reduce((s, b) => s + b.duration, 0)} />
      </div>

      <div className="rounded-3xl bg-card border border-border shadow-card overflow-hidden">
        {items.map(({ icon: Icon, label, value }) => (
          <button key={label} className="w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-smooth text-left border-b last:border-0 border-border">
            <div className="w-10 h-10 rounded-2xl bg-gradient-brand-soft grid place-items-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <span className="flex-1 font-medium">{label}</span>
            <span className="text-sm text-muted-foreground">{value}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      <Button onClick={() => { logout(); nav("/", { replace: true }); }} variant="outline" className="w-full h-12 rounded-2xl text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive">
        <LogOut className="w-4 h-4" /> Sign Out
      </Button>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 text-center shadow-card">
      <p className="text-2xl font-bold text-gradient-brand">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  );
}
