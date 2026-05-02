import { useNavigate } from "react-router-dom";
import { ArrowRight, Bell, TrendingUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-store";
import { getStatus, statusMeta } from "@/lib/parking-data";
import heroImg from "@/assets/parking-hero.jpg";
import { cn } from "@/lib/utils";

export default function Home() {
  const { user, areas, bookings, favorites } = useApp();
  const nav = useNavigate();
  const totalAvailable = areas.reduce((s, a) => s + a.available, 0);
  const totalCapacity = areas.reduce((s, a) => s + a.capacity, 0);
  const occupancy = Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100);
  const upcoming = bookings.find(b => b.status === "upcoming");
  const favAreas = areas.filter(a => favorites.includes(a.id));

  return (
    <div className="px-5 pt-6 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Good day,</p>
          <h1 className="text-xl font-bold tracking-tight">{user?.name ?? "Driver"} 👋</h1>
        </div>
        <button className="relative grid place-items-center w-11 h-11 rounded-2xl bg-card border border-border shadow-card">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-destructive animate-pulse" />
        </button>
      </header>

      <section className="relative overflow-hidden rounded-3xl shadow-glow">
        <img src={heroImg} alt="Reserve your parking" className="absolute inset-0 w-full h-full object-cover" width={1280} height={896} />
        <div className="absolute inset-0 bg-gradient-to-tr from-brand-red/85 to-brand-blue/85" />
        <div className="relative p-6 text-white">
          <div className="inline-flex items-center gap-2 text-xs font-medium bg-white/20 backdrop-blur px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Smart booking enabled
          </div>
          <h2 className="mt-4 text-2xl font-bold leading-tight">Reserve your parking before you arrive</h2>
          <p className="mt-1 text-white/85 text-sm">Live availability, zero search time.</p>
          <Button onClick={() => nav("/app/areas")} className="mt-5 bg-white text-primary hover:bg-white/90 rounded-full font-semibold h-11 px-5">
            Find a slot <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <StatCard label="Available" value={totalAvailable} accent="text-success" />
        <StatCard label="Occupancy" value={`${occupancy}%`} accent="text-primary" />
        <StatCard label="Areas" value={areas.length} accent="text-brand-blue" />
      </section>

      {upcoming && (
        <section onClick={() => nav("/app/bookings")}
          className="cursor-pointer rounded-3xl bg-gradient-card border border-border p-5 shadow-card hover:shadow-soft transition-smooth">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-primary">UPCOMING BOOKING</p>
              <p className="font-bold mt-1">{upcoming.areaName}</p>
              <p className="text-sm text-muted-foreground">{upcoming.date} • {upcoming.time} • {upcoming.duration}h</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-success/15 text-success">Confirmed</span>
          </div>
        </section>
      )}

      {favAreas.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-lg inline-flex items-center gap-2">⭐ Your Favorites</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {favAreas.map(a => {
              const meta = statusMeta[getStatus(a)];
              return (
                <button key={a.id} onClick={() => nav(`/app/areas/${a.id}`)}
                  className="rounded-2xl bg-card border border-border shadow-card p-3 text-left hover:shadow-soft transition-smooth">
                  <div className="flex items-center gap-2">
                    <span className={cn("w-2 h-2 rounded-full", meta.color)} />
                    <p className="font-bold text-sm truncate flex-1">{a.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{a.available} slots • ₱{a.pricePerHour}/hr</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg">Available Areas</h3>
          <button onClick={() => nav("/app/areas")} className="text-sm font-medium text-primary">See all</button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-5 px-5 pb-2">
          {areas.map(a => {
            const s = getStatus(a);
            const meta = statusMeta[s];
            return (
              <div key={a.id} onClick={() => nav(`/app/areas/${a.id}`)}
                className="shrink-0 w-64 rounded-3xl overflow-hidden bg-card shadow-card border border-border cursor-pointer hover:shadow-soft transition-smooth">
                <div className="relative h-32">
                  <img src={a.image} alt={a.name} className="w-full h-full object-cover" loading="lazy" width={896} height={640} />
                  <span className={cn("absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white", meta.color)}>
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {meta.label}
                  </span>
                  {a.demand === "high" && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/50 text-white backdrop-blur">
                      <TrendingUp className="w-3 h-3" /> High
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-bold leading-tight">{a.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-sm text-muted-foreground"><span className={cn("font-bold", meta.text)}>{a.available}</span> / {a.capacity} slots</p>
                    <p className="text-sm font-bold text-foreground">₱{a.pricePerHour}<span className="text-xs text-muted-foreground font-normal">/hr</span></p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-gradient-brand-soft border border-primary/15 p-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-brand text-white grid place-items-center shadow-glow">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="font-bold">Smart Prediction</p>
            <p className="text-sm text-muted-foreground">Demand drops in 45 min — book later for better rates.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-card">
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className={cn("text-2xl font-bold mt-1", accent)}>{value}</p>
    </div>
  );
}
