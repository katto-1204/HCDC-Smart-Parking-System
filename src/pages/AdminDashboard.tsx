import { useNavigate } from "react-router-dom";
import { useApp } from "@/lib/app-store";
import { LogOut, LayoutDashboard, MapPin, CalendarCheck, Settings, TrendingUp, AlertTriangle, X, Power, DollarSign, Activity, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStatus, statusMeta } from "@/lib/parking-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AdminPricing } from "@/components/AdminPricing";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from "recharts";
import { useEffect, useState } from "react";

// seed a fake hourly trend like a stock chart
const HOURS = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"];
function seedTrend(base: number) {
  let v = base * 0.6;
  return HOURS.map((h, i) => {
    const drift = Math.sin(i / 1.6) * base * 0.18;
    const noise = (Math.random() - 0.5) * base * 0.08;
    v = Math.max(0, Math.min(base, v + drift * 0.4 + noise));
    return { time: h + ":00", value: Math.round(v + base * 0.35) };
  });
}

export default function AdminDashboard() {
  const { user, logout, areas, bookings, cancelBooking, updateAreaCapacity, toggleAreaClosed, activity } = useApp();
  const nav = useNavigate();

  const totalCapacity = areas.reduce((s, a) => s + a.capacity, 0);
  const totalAvailable = areas.reduce((s, a) => s + a.available, 0);
  const occupied = totalCapacity - totalAvailable;
  const occupancy = Math.round((occupied / totalCapacity) * 100);
  const activeBookings = bookings.filter(b => b.status === "upcoming" || b.status === "active").length;
  const revenueToday = bookings.filter(b => b.status !== "cancelled").reduce((s, b) => s + b.total, 0);

  const [trend, setTrend] = useState(() => seedTrend(totalCapacity));
  useEffect(() => {
    const t = setInterval(() => {
      setTrend(prev => {
        const last = prev[prev.length - 1];
        const next = Math.max(0, Math.min(totalCapacity, last.value + (Math.random() - 0.5) * (totalCapacity * 0.1)));
        const now = new Date();
        const stamp = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
        return [...prev.slice(1), { time: stamp, value: Math.round(next) }];
      });
    }, 3000);
    return () => clearInterval(t);
  }, [totalCapacity]);

  const trendChange = trend.length > 1 ? trend[trend.length - 1].value - trend[0].value : 0;
  const trendPct = trend[0].value ? Math.round((trendChange / trend[0].value) * 100) : 0;
  const isUp = trendChange >= 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 glass border-b border-border">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Admin Console</p>
              <p className="font-bold text-sm leading-tight">{user?.name}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => { logout(); nav("/", { replace: true }); }}>
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-6 space-y-6">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <KpiCard label="Total Slots" value={totalCapacity} icon={MapPin} />
          <KpiCard label="Occupied" value={occupied} sub={`${occupancy}% full`} icon={TrendingUp} accent />
          <KpiCard label="Active Bookings" value={activeBookings} icon={CalendarCheck} />
          <KpiCard label="Revenue Today" value={`₱${revenueToday.toLocaleString()}`} icon={DollarSign} />
        </section>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-secondary/70 rounded-2xl p-1 h-12 w-full grid grid-cols-5 gap-1">
            <TabsTrigger value="overview" className="rounded-xl px-1 sm:px-3 text-[11px] sm:text-sm gap-1 data-[state=active]:bg-card data-[state=active]:shadow-card min-w-0">
              <BarChart3 className="w-4 h-4 shrink-0" /><span className="truncate">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="areas" className="rounded-xl px-1 sm:px-3 text-[11px] sm:text-sm gap-1 data-[state=active]:bg-card data-[state=active]:shadow-card min-w-0">
              <MapPin className="w-4 h-4 shrink-0" /><span className="truncate">Areas</span>
            </TabsTrigger>
            <TabsTrigger value="bookings" className="rounded-xl px-1 sm:px-3 text-[11px] sm:text-sm gap-1 data-[state=active]:bg-card data-[state=active]:shadow-card min-w-0">
              <CalendarCheck className="w-4 h-4 shrink-0" /><span className="truncate">Books</span>
            </TabsTrigger>
            <TabsTrigger value="pricing" className="rounded-xl px-1 sm:px-3 text-[11px] sm:text-sm gap-1 data-[state=active]:bg-card data-[state=active]:shadow-card min-w-0">
              <DollarSign className="w-4 h-4 shrink-0" /><span className="truncate">Price</span>
            </TabsTrigger>
            <TabsTrigger value="activity" className="rounded-xl px-1 sm:px-3 text-[11px] sm:text-sm gap-1 data-[state=active]:bg-card data-[state=active]:shadow-card min-w-0">
              <Activity className="w-4 h-4 shrink-0" /><span className="truncate">Log</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Stock-style Occupancy Trend */}
            <div className="rounded-3xl bg-card border border-border shadow-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Live Occupancy Trend</p>
                  <div className="flex items-baseline gap-3 mt-1">
                    <p className="text-4xl font-extrabold tracking-tight">{trend[trend.length - 1].value}</p>
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold",
                      isUp ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
                    )}>
                      {isUp ? "▲" : "▼"} {Math.abs(trendChange)} ({Math.abs(trendPct)}%)
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Updated every 3s • slots in use</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-success/15 text-success inline-flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" /> LIVE
                </span>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--brand-blue))" stopOpacity={0.5} />
                        <stop offset="60%" stopColor="hsl(var(--brand-blue))" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="hsl(var(--brand-blue))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="hsl(var(--brand-red))" />
                        <stop offset="100%" stopColor="hsl(var(--brand-blue))" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={40} />
                    <Tooltip
                      contentStyle={{ borderRadius: 14, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))", boxShadow: "var(--shadow-card)" }}
                      labelStyle={{ fontWeight: 600, color: "hsl(var(--foreground))" }}
                      formatter={(v: any) => [`${v} slots`, "Occupied"]}
                    />
                    <ReferenceLine y={totalCapacity} stroke="hsl(var(--destructive))" strokeDasharray="4 4" strokeOpacity={0.4} />
                    <Area type="monotone" dataKey="value" stroke="url(#lineGrad)" strokeWidth={3} fill="url(#occGrad)" dot={false} activeDot={{ r: 5, fill: "hsl(var(--brand-blue))", stroke: "hsl(var(--card))", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Per-zone sparkline cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {areas.map((a, i) => {
                const data = seedTrend(a.capacity).slice(0, 8);
                const used = a.capacity - a.available;
                const pct = Math.round((used / Math.max(a.capacity, 1)) * 100);
                const up = data[data.length - 1].value >= data[0].value;
                return (
                  <div key={a.id} className="rounded-3xl bg-card border border-border shadow-card p-4 overflow-hidden">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase">{a.zone}</p>
                      <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full", up ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive")}>
                        {up ? "▲" : "▼"} {pct}%
                      </span>
                    </div>
                    <p className="font-bold text-sm truncate">{a.name}</p>
                    <p className="text-2xl font-extrabold mt-1">{used}<span className="text-sm text-muted-foreground font-medium">/{a.capacity}</span></p>
                    <div className="h-14 -mx-2 mt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                          <defs>
                            <linearGradient id={`spark-${i}`} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={up ? "hsl(var(--brand-blue))" : "hsl(var(--brand-red))"} stopOpacity={0.4} />
                              <stop offset="100%" stopColor={up ? "hsl(var(--brand-blue))" : "hsl(var(--brand-red))"} stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="value" stroke={up ? "hsl(var(--brand-blue))" : "hsl(var(--brand-red))"} strokeWidth={2} fill={`url(#spark-${i})`} dot={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="rounded-3xl bg-card border border-border shadow-card p-6">
                <p className="text-sm font-semibold text-muted-foreground">Most Used Area</p>
                <p className="text-2xl font-bold mt-2">
                  {[...areas].sort((a, b) => (b.capacity - b.available) - (a.capacity - a.available))[0]?.name ?? "—"}
                </p>
              </div>
              <div className="rounded-3xl bg-card border border-border shadow-card p-6">
                <p className="text-sm font-semibold text-muted-foreground">Peak Window</p>
                <p className="text-2xl font-bold mt-2 text-gradient-brand">10:00 – 12:00</p>
              </div>
              <div className="rounded-3xl bg-gradient-brand-soft border border-primary/20 p-6 md:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold">Smart Insight</p>
                    <p className="text-sm text-muted-foreground">Demand is currently {occupancy > 70 ? "high" : occupancy > 40 ? "moderate" : "low"} — {occupancy > 70 ? "consider opening overflow zones" : "operating normally"}.</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="areas" className="space-y-3">
            {areas.map(a => {
              const s = getStatus(a);
              const meta = statusMeta[s];
              const pct = Math.round(((a.capacity - a.available) / Math.max(a.capacity, 1)) * 100);
              return (
                <div key={a.id} className="rounded-3xl bg-card border border-border shadow-card p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <img src={a.image} alt={a.name} className="w-16 h-16 rounded-2xl object-cover" loading="lazy" />
                      <div>
                        <p className="font-bold">{a.name}</p>
                        <p className="text-xs text-muted-foreground">{a.zone} Zone • {a.distanceMin} min walk</p>
                      </div>
                    </div>
                    <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold text-white", meta.color)}>{meta.label}</span>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{a.available} / {a.capacity} available</span>
                      <span className="font-bold">{pct}% full</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", meta.color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-[140px]">
                      <label className="text-xs text-muted-foreground">Capacity</label>
                      <Input type="number" defaultValue={a.capacity} min={0}
                        onBlur={(e) => {
                          const n = parseInt(e.target.value) || 0;
                          if (n !== a.capacity) { updateAreaCapacity(a.id, n); toast.success("Capacity updated"); }
                        }}
                        className="h-10 rounded-xl mt-1" />
                    </div>
                    <Button variant="outline" className="rounded-xl h-10"
                      onClick={() => { toggleAreaClosed(a.id); toast.success(a.available === 0 ? "Area reopened" : "Area closed"); }}>
                      <Power className="w-4 h-4" /> {a.available === 0 ? "Reopen" : "Close Area"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="bookings" className="space-y-3">
            {bookings.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">No bookings yet.</div>
            ) : bookings.map(b => (
              <div key={b.id} className="rounded-2xl bg-card border border-border shadow-card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] text-muted-foreground">{b.id}</p>
                  <p className="font-bold truncate">{b.areaName}</p>
                  <p className="text-xs text-muted-foreground">{b.date} • {b.time} • {b.duration}h • {b.vehicle} • ₱{b.total}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={cn("px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize",
                    b.status === "upcoming" && "bg-success/15 text-success",
                    b.status === "completed" && "bg-muted text-muted-foreground",
                    b.status === "cancelled" && "bg-destructive/15 text-destructive",
                    b.status === "active" && "bg-primary/15 text-primary",
                    b.status === "no-show" && "bg-warning/15 text-warning",
                  )}>{b.status}</span>
                  {b.status === "upcoming" && (
                    <Button variant="outline" size="sm" className="rounded-full"
                      onClick={() => { cancelBooking(b.id); toast.success("Booking force-cancelled"); }}>
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="pricing">
            <AdminPricing />
          </TabsContent>

          <TabsContent value="activity" className="space-y-2">
            {activity.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">No activity yet.</div>
            ) : activity.map(a => (
              <div key={a.id} className="rounded-2xl bg-card border border-border shadow-card p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-brand-soft grid place-items-center shrink-0">
                  <Activity className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{a.action}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.actor} • {new Date(a.ts).toLocaleString()}
                    {a.bookingId && <> • <span className="font-mono">{a.bookingId}</span></>}
                  </p>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, accent }: { label: string; value: string | number; sub?: string; icon: any; accent?: boolean }) {
  return (
    <div className={cn(
      "rounded-3xl border p-5 shadow-card",
      accent ? "bg-gradient-brand text-white border-transparent shadow-glow" : "bg-card border-border"
    )}>
      <div className="flex items-center justify-between">
        <Icon className={cn("w-5 h-5", accent ? "text-white/80" : "text-primary")} />
      </div>
      <p className={cn("text-xs font-medium mt-3", accent ? "text-white/80" : "text-muted-foreground")}>{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {sub && <p className={cn("text-xs mt-1", accent ? "text-white/70" : "text-muted-foreground")}>{sub}</p>}
    </div>
  );
}
