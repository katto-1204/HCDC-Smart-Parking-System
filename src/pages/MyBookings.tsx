import { useState } from "react";
import { useApp } from "@/lib/app-store";
import { Calendar, MapPin, Clock, X, CalendarX, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { BookingQR } from "@/components/BookingQR";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function MyBookings() {
  const { bookings, cancelBooking } = useApp();
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [qrFor, setQrFor] = useState<string | null>(null);

  const filtered = bookings.filter(b =>
    tab === "upcoming" ? b.status === "upcoming" || b.status === "active" : b.status !== "upcoming" && b.status !== "active"
  );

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
              <div className="flex items-center justify-between pt-3 border-t border-border gap-2">
                <p className="font-bold">₱{b.total}</p>
                <div className="flex gap-2">
                  {b.status === "upcoming" && (
                    <>
                      <Button variant="outline" size="sm" className="rounded-full" onClick={() => setQrFor(b.id)}>
                        <QrCode className="w-3.5 h-3.5" /> QR
                      </Button>
                      <Button variant="outline" size="sm" className="rounded-full text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                        onClick={() => { cancelBooking(b.id); toast.success("Booking cancelled"); }}>
                        <X className="w-3.5 h-3.5" /> Cancel
                      </Button>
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
