import { useState } from "react";
import { useApp } from "@/lib/app-store";
import { Calendar, MapPin, Clock, X, CalendarX, QrCode, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { BookingQR } from "@/components/BookingQR";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { calcRate } from "@/lib/pricing";

export default function MyBookings() {
  const { bookings, cancelBooking, extendBooking, areas, pricing, user } = useApp();
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [qrFor, setQrFor] = useState<string | null>(null);
  const [extendFor, setExtendFor] = useState<string | null>(null);
  const [extraHours, setExtraHours] = useState(1);

  const filtered = bookings.filter(b =>
    tab === "upcoming" ? b.status === "upcoming" || b.status === "active" : b.status !== "upcoming" && b.status !== "active"
  );

  const target = bookings.find(b => b.id === extendFor);
  const targetArea = target ? areas.find(a => a.id === target.areaId) : null;
  const extendCost = target && targetArea ? calcRate({
    pricePerHour: targetArea.pricePerHour, duration: extraHours,
    date: target.date, time: target.time, isStudent: user?.role === "user", config: pricing,
  }).total - pricing.serviceFee : 0;

  return (
    <div className="px-5 pt-6 space-y-5">
      <header>
        <h1 className="text-2xl font-bold">My Bookings</h1>
        <p className="text-sm text-muted-foreground">Manage your parking reservations</p>
      </header>

      <div className="grid grid-cols-2 p-1 rounded-2xl bg-secondary/70">
        {(["upcoming", "history"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn(
              "h-10 rounded-xl text-sm font-semibold capitalize transition-smooth",
              tab === t ? "bg-card shadow-card text-foreground" : "text-muted-foreground"
            )}>
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 space-y-3">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-brand-soft grid place-items-center">
            <CalendarX className="w-10 h-10 text-primary" />
          </div>
          <div>
            <p className="font-bold">No bookings yet</p>
            <p className="text-sm text-muted-foreground">Your {tab} bookings will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(b => (
            <div key={b.id} className="rounded-3xl bg-card border border-border shadow-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground tracking-wider">{b.id}</p>
                  <p className="font-bold mt-1 leading-tight">{b.areaName}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {b.date}</span>
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {b.time} • {b.duration}h</span>
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {b.vehicle}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border gap-2 flex-wrap">
                <p className="font-bold">₱{b.total}</p>
                <div className="flex gap-2 flex-wrap">
                  {(b.status === "upcoming" || b.status === "active") && (
                    <>
                      <Button variant="outline" size="sm" className="rounded-full" onClick={() => setQrFor(b.id)}>
                        <QrCode className="w-3.5 h-3.5" /> QR
                      </Button>
                      <Button variant="outline" size="sm" className="rounded-full text-primary border-primary/30 hover:bg-primary/5 hover:text-primary"
                        onClick={() => { setExtendFor(b.id); setExtraHours(1); }}>
                        <Plus className="w-3.5 h-3.5" /> Extend
                      </Button>
                      {b.status === "upcoming" && (
                        <Button variant="outline" size="sm" className="rounded-full text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                          onClick={() => { cancelBooking(b.id); toast.success("Booking cancelled"); }}>
                          <X className="w-3.5 h-3.5" /> Cancel
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!qrFor} onOpenChange={(o) => !o && setQrFor(null)}>
        <DialogContent className="rounded-3xl max-w-xs">
          <DialogHeader><DialogTitle className="text-center">Entry QR Code</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center gap-3 py-2">
            {qrFor && <BookingQR value={qrFor} size={200} />}
            <p className="font-mono text-sm font-bold">{qrFor}</p>
            <p className="text-xs text-muted-foreground text-center">Show this to the gate attendant</p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!extendFor} onOpenChange={(o) => !o && setExtendFor(null)}>
        <DialogContent className="rounded-3xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> Extend Booking</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-2xl bg-secondary/60 p-3">
              <p className="text-xs text-muted-foreground">Booking</p>
              <p className="font-bold">{target?.areaName}</p>
              <p className="text-xs text-muted-foreground">Currently {target?.duration}h</p>
            </div>
            <div>
              <p className="text-sm font-semibold mb-2">Add hours</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map(h => (
                  <button key={h} onClick={() => setExtraHours(h)}
                    className={cn(
                      "flex-1 h-12 rounded-2xl font-bold transition-smooth",
                      extraHours === h ? "bg-gradient-brand text-white shadow-glow" : "bg-card border border-border"
                    )}>+{h}h</button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-gradient-brand-soft border border-primary/20 p-3 flex justify-between items-center">
              <span className="text-sm font-semibold">Additional cost</span>
              <span className="text-xl font-bold text-gradient-brand">₱{extendCost}</span>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-2xl" onClick={() => setExtendFor(null)}>Cancel</Button>
            <Button variant="hero" className="rounded-2xl" onClick={() => {
              if (extendFor) extendBooking(extendFor, extraHours, extendCost);
              toast.success(`Extended by ${extraHours}h`);
              setExtendFor(null);
            }}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    upcoming: "bg-success/15 text-success",
    active: "bg-primary/15 text-primary",
    completed: "bg-muted text-muted-foreground",
    cancelled: "bg-destructive/15 text-destructive",
    "no-show": "bg-warning/15 text-warning",
  };
  return <span className={cn("px-3 py-1 rounded-full text-xs font-semibold capitalize", map[status])}>{status}</span>;
}
