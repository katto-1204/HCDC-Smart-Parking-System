import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/lib/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogOut, ScanLine, Check, X, Clock, Car, Calendar, ShieldCheck, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function GuardScanner() {
  const { user, logout, bookings, updateBookingStatus } = useApp();
  const nav = useNavigate();
  const [code, setCode] = useState("");
  const [scanned, setScanned] = useState<string | null>(null);

  const booking = useMemo(() => bookings.find(b => b.id === scanned), [bookings, scanned]);

  const handleScan = (e?: React.FormEvent) => {
    e?.preventDefault();
    const id = code.trim().toUpperCase();
    if (!id) return;
    const found = bookings.find(b => b.id === id);
    if (!found) { toast.error("Booking not found"); return; }
    setScanned(id);
  };

  const recentUpcoming = bookings.filter(b => b.status === "upcoming").slice(0, 5);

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
        {/* Scanner panel */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-6 text-white shadow-glow">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
          <div className="relative">
            <div className="inline-flex items-center gap-2 text-xs font-medium bg-white/20 px-3 py-1 rounded-full backdrop-blur">
              <ScanLine className="w-3.5 h-3.5" /> Scan Mode
            </div>
            <h1 className="mt-4 text-2xl font-bold">Validate Booking</h1>
            <p className="mt-1 text-white/85 text-sm">Enter or scan the booking ID from the QR code.</p>

            <form onSubmit={handleScan} className="mt-5 flex gap-2">
              <Input value={code} onChange={e => setCode(e.target.value)} placeholder="BK-XXXXXX"
                className="h-12 rounded-2xl bg-white/95 text-foreground font-mono uppercase placeholder:text-muted-foreground border-0 focus-visible:ring-2 focus-visible:ring-white" />
              <Button type="submit" className="h-12 px-6 rounded-2xl bg-white text-primary hover:bg-white/90 font-semibold">
                Scan
              </Button>
            </form>
          </div>
        </section>

        {/* Result */}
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

            {booking.status === "upcoming" || booking.status === "active" ? (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="outline" className="h-12 rounded-2xl text-warning border-warning/30 hover:bg-warning/5 hover:text-warning"
                  onClick={() => { updateBookingStatus(booking.id, "no-show"); toast.success("Marked no-show"); setScanned(null); setCode(""); }}>
                  <X className="w-4 h-4" /> No-Show
                </Button>
                <Button variant="hero" className="h-12 rounded-2xl"
                  onClick={() => { updateBookingStatus(booking.id, "active"); toast.success("Entry granted"); setScanned(null); setCode(""); }}>
                  <Check className="w-4 h-4" /> Mark Arrived
                </Button>
              </div>
            ) : (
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

        {/* Recent upcoming */}
        <section>
          <h2 className="font-bold mb-3">Upcoming Today</h2>
          {recentUpcoming.length === 0 ? (
            <div className="rounded-2xl bg-secondary/50 p-6 text-center text-sm text-muted-foreground">No upcoming bookings.</div>
          ) : (
            <div className="space-y-2">
              {recentUpcoming.map(b => (
                <button key={b.id} onClick={() => { setCode(b.id); setScanned(b.id); }}
                  className="w-full rounded-2xl bg-card border border-border shadow-card p-4 text-left flex items-center justify-between hover:shadow-soft transition-smooth">
                  <div>
                    <p className="font-mono text-[10px] text-muted-foreground">{b.id}</p>
                    <p className="font-bold text-sm">{b.areaName}</p>
                    <p className="text-xs text-muted-foreground">{b.time} • {b.vehicle}</p>
                  </div>
                  <ScanLine className="w-5 h-5 text-primary" />
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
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
