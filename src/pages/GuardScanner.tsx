import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/lib/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogOut, ScanLine, Check, X, Clock, Car, Calendar, ShieldCheck, AlertCircle, LogOut as Exit, Search, Activity, ArrowRightLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function GuardScanner() {
  const { user, logout, bookings, updateBookingStatus, activity } = useApp();
  const nav = useNavigate();
  const [code, setCode] = useState("");
  const [scanned, setScanned] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const booking = useMemo(() => bookings.find(b => b.id === scanned), [bookings, scanned]);

  const handleScan = (e?: React.FormEvent) => {
    e?.preventDefault();
    const id = code.trim().toUpperCase();
    if (!id) return;
    const found = bookings.find(b => b.id === id || b.vehicle === id);
    if (!found) { toast.error("Booking not found"); return; }
    setScanned(found.id);
  };

  const upcoming = bookings.filter(b => b.status === "upcoming");
  const onSite = bookings.filter(b => b.status === "active");
  const filtered = (list: typeof bookings) => search
    ? list.filter(b => b.id.includes(search.toUpperCase()) || b.vehicle.includes(search.toUpperCase()) || b.areaName.toLowerCase().includes(search.toLowerCase()))
    : list;

  const stats = {
    arrivals: bookings.filter(b => b.status === "active").length,
    completed: bookings.filter(b => b.status === "completed").length,
    noShow: bookings.filter(b => b.status === "no-show").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 glass border-b border-border">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gate Attendant</p>
              <p className="font-bold text-sm leading-tight">{user?.name}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => { logout(); nav("/", { replace: true }); }}>
            <LogOut className="w-4 h-4" /> Exit
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6 space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-white shadow-glow">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
          <div className="relative">
            <div className="inline-flex items-center gap-2 text-xs font-medium bg-white/20 px-3 py-1 rounded-full backdrop-blur">
              <ScanLine className="w-3.5 h-3.5" /> Scan Mode
            </div>
            <h1 className="mt-4 text-2xl font-bold">Validate Booking</h1>
            <p className="mt-1 text-white/85 text-sm">Enter booking ID or plate number.</p>

            <form onSubmit={handleScan} className="mt-5 flex gap-2">
              <Input value={code} onChange={e => setCode(e.target.value)} placeholder="BK-XXXXXX or ABC1234"
                className="h-12 rounded-2xl bg-white/95 text-foreground font-mono uppercase placeholder:text-muted-foreground border-0 focus-visible:ring-2 focus-visible:ring-white" />
              <Button type="submit" className="h-12 px-6 rounded-2xl bg-white text-primary hover:bg-white/90 font-semibold">Scan</Button>
            </form>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-3">
          <StatCard label="On-Site" value={stats.arrivals} accent="text-primary" />
          <StatCard label="Completed" value={stats.completed} accent="text-success" />
          <StatCard label="No-Shows" value={stats.noShow} accent="text-warning" />
        </section>

        {scanned && (booking ? (
          <section className="rounded-3xl bg-card border border-border shadow-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-muted-foreground">{booking.id}</p>
              <span className={cn("px-3 py-1 rounded-full text-xs font-semibold capitalize",
                booking.status === "upcoming" && "bg-success/15 text-success",
                booking.status === "active" && "bg-primary/15 text-primary",
                booking.status === "completed" && "bg-muted text-muted-foreground",
                booking.status === "cancelled" && "bg-destructive/15 text-destructive",
                booking.status === "no-show" && "bg-warning/15 text-warning",
              )}>{booking.status}</span>
            </div>
            <div>
              <p className="text-2xl font-bold">{booking.areaName}</p>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <Info icon={Calendar} label="Date" value={booking.date} />
                <Info icon={Clock} label="Time" value={`${booking.time} • ${booking.duration}h`} />
                <Info icon={Car} label="Vehicle" value={booking.vehicle} />
                <Info icon={ShieldCheck} label="Total" value={`₱${booking.total}`} />
              </div>
            </div>

            {booking.status === "upcoming" && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="outline" className="h-12 rounded-2xl text-warning border-warning/30 hover:bg-warning/5 hover:text-warning"
                  onClick={() => { updateBookingStatus(booking.id, "no-show"); toast.success("Marked no-show"); setScanned(null); setCode(""); }}>
                  <X className="w-4 h-4" /> No-Show
                </Button>
                <Button variant="hero" className="h-12 rounded-2xl"
                  onClick={() => { updateBookingStatus(booking.id, "active"); toast.success("Entry granted"); setScanned(null); setCode(""); }}>
                  <Check className="w-4 h-4" /> Check In
                </Button>
              </div>
            )}
            {booking.status === "active" && (
              <Button variant="hero" className="w-full h-12 rounded-2xl"
                onClick={() => { updateBookingStatus(booking.id, "completed"); toast.success("Vehicle checked out"); setScanned(null); setCode(""); }}>
                <Exit className="w-4 h-4" /> Check Out
              </Button>
            )}
            {(booking.status === "completed" || booking.status === "cancelled" || booking.status === "no-show") && (
              <div className="rounded-2xl bg-secondary/60 p-3 flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="w-4 h-4" /> No actions available for this status.
              </div>
            )}
          </section>
        ) : (
          <section className="rounded-3xl bg-destructive/10 border border-destructive/30 p-5 text-center">
            <AlertCircle className="w-8 h-8 mx-auto text-destructive" />
            <p className="font-bold mt-2">Booking not found</p>
            <p className="text-sm text-muted-foreground">Check the ID and try again.</p>
          </section>
        ))}

        <Tabs defaultValue="upcoming">
          <div className="flex items-center gap-2 mb-3">
            <TabsList className="bg-secondary/70 rounded-2xl p-1 h-11">
              <TabsTrigger value="upcoming" className="rounded-xl px-4 data-[state=active]:bg-card data-[state=active]:shadow-card">Upcoming</TabsTrigger>
              <TabsTrigger value="onsite" className="rounded-xl px-4 data-[state=active]:bg-card data-[state=active]:shadow-card">On-Site</TabsTrigger>
              <TabsTrigger value="log" className="rounded-xl px-4 data-[state=active]:bg-card data-[state=active]:shadow-card">Log</TabsTrigger>
            </TabsList>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                className="h-11 pl-9 rounded-2xl bg-card uppercase" />
            </div>
          </div>

          <TabsContent value="upcoming" className="space-y-2">
            {filtered(upcoming).length === 0
              ? <Empty msg="No upcoming bookings." />
              : filtered(upcoming).map(b => <Row key={b.id} b={b} onClick={() => { setCode(b.id); setScanned(b.id); }} />)
            }
          </TabsContent>
          <TabsContent value="onsite" className="space-y-2">
            {filtered(onSite).length === 0
              ? <Empty msg="No active vehicles on-site." />
              : filtered(onSite).map(b => <Row key={b.id} b={b} icon={ArrowRightLeft} onClick={() => { setCode(b.id); setScanned(b.id); }} />)
            }
          </TabsContent>
          <TabsContent value="log" className="space-y-2">
            {activity.length === 0 ? <Empty msg="No activity yet." /> : activity.slice(0, 20).map(a => (
              <div key={a.id} className="rounded-2xl bg-card border border-border shadow-card p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-brand-soft grid place-items-center">
                  <Activity className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{a.action}</p>
                  <p className="text-xs text-muted-foreground">{new Date(a.ts).toLocaleTimeString()}{a.bookingId && <> • <span className="font-mono">{a.bookingId}</span></>}</p>
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function Row({ b, onClick, icon: Icon = ScanLine }: any) {
  return (
    <button onClick={onClick}
      className="w-full rounded-2xl bg-card border border-border shadow-card p-4 text-left flex items-center justify-between hover:shadow-soft transition-smooth">
      <div>
        <p className="font-mono text-[10px] text-muted-foreground">{b.id}</p>
        <p className="font-bold text-sm">{b.areaName}</p>
        <p className="text-xs text-muted-foreground">{b.time} • {b.vehicle}</p>
      </div>
      <Icon className="w-5 h-5 text-primary" />
    </button>
  );
}

function Empty({ msg }: { msg: string }) {
  return <div className="rounded-2xl bg-secondary/50 p-6 text-center text-sm text-muted-foreground">{msg}</div>;
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-card text-center">
      <p className={cn("text-2xl font-bold", accent)}>{value}</p>
      <p className="text-[11px] text-muted-foreground font-medium mt-1">{label}</p>
    </div>
  );
}

function Info({ icon: Icon, label, value }: any) {
  return (
    <div className="rounded-2xl bg-secondary/60 p-3">
      <Icon className="w-4 h-4 text-primary" />
      <p className="text-[10px] text-muted-foreground uppercase mt-1">{label}</p>
      <p className="font-bold text-sm">{value}</p>
    </div>
  );
}
