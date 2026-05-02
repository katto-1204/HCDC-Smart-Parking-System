import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Car, Check, Sparkles, TrendingUp, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/app-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { BookingQR } from "@/components/BookingQR";
import { calcRate } from "@/lib/pricing";

const TIMES = ["07:00", "08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00", "19:00"];
const DURATIONS = [1, 2, 3, 4, 6, 8];

export default function Book() {
  const { id } = useParams();
  const nav = useNavigate();
  const { areas, addBooking, pricing, user } = useApp();
  const area = areas.find(a => a.id === id);

  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("09:00");
  const [duration, setDuration] = useState(2);
  const [vehicle, setVehicle] = useState("");
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState<string | null>(null);

  const rate = useMemo(() => area ? calcRate({
    pricePerHour: area.pricePerHour, duration, date, time,
    isStudent: user?.role === "user", config: pricing,
  }) : null, [area, duration, date, time, user, pricing]);

  if (!area || !rate) return <div className="p-6">Area not found.</div>;

  const submit = () => {
    if (!vehicle.trim()) { toast.error("Please enter your vehicle plate."); return; }
    const b = addBooking({ areaId: area.id, areaName: area.name, date, time, duration, vehicle: vehicle.toUpperCase(), total: rate.total });
    setDone(b.id);
  };

  const isPeak = pricing.peakHours.includes(parseInt(time.slice(0, 2), 10));
  const isOffPeak = pricing.offPeakHours.includes(parseInt(time.slice(0, 2), 10));

  if (done) {
    return (
      <div className="px-6 pt-16 text-center space-y-6 animate-in fade-in">
        <div className="w-24 h-24 mx-auto rounded-full bg-gradient-brand grid place-items-center shadow-glow animate-pulse-glow">
          <Check className="w-12 h-12 text-white" strokeWidth={3} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
          <p className="text-muted-foreground mt-1">Your slot at {area.name} is reserved.</p>
        </div>
        <div className="flex justify-center pt-2">
          <BookingQR value={done} size={160} />
        </div>
        <p className="text-xs text-muted-foreground">Show this QR at the gate for entry</p>
        <div className="rounded-3xl bg-card border border-border shadow-card p-5 text-left space-y-3">
          <Row label="Booking ID" value={done} />
          <Row label="Date & Time" value={`${date} • ${time}`} />
          <Row label="Duration" value={`${duration} hours`} />
          <Row label="Vehicle" value={vehicle.toUpperCase()} />
          <div className="border-t border-border pt-3 flex justify-between font-bold">
            <span>Total</span><span className="text-gradient-brand">₱{rate.total}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-12 rounded-2xl" onClick={() => nav("/app")}>Home</Button>
          <Button variant="hero" className="h-12 rounded-2xl" onClick={() => nav("/app/bookings")}>My Bookings</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 pt-6 pb-44 space-y-6">
      <header className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="grid place-items-center w-10 h-10 rounded-2xl bg-card border border-border">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold">Book Parking</h1>
          <p className="text-xs text-muted-foreground">{area.name}</p>
        </div>
      </header>

      <Section title="Date" icon={Calendar}>
        <Input type="date" value={date} min={today} onChange={e => setDate(e.target.value)} className="h-12 rounded-2xl bg-card" />
      </Section>

      <Section title="Time" icon={Clock}>
        <div className="grid grid-cols-3 gap-2">
          {TIMES.map(t => {
            const h = parseInt(t.slice(0, 2), 10);
            const peak = pricing.peakHours.includes(h);
            const off = pricing.offPeakHours.includes(h);
            return (
              <button key={t} onClick={() => setTime(t)}
                className={cn(
                  "relative h-14 rounded-2xl font-semibold text-sm transition-smooth flex flex-col items-center justify-center",
                  time === t ? "bg-gradient-brand text-white shadow-glow" : "bg-card border border-border text-foreground"
                )}>
                <span>{t}</span>
                {peak && <span className={cn("text-[9px] font-bold mt-0.5", time === t ? "text-white/90" : "text-warning")}>PEAK ×{pricing.peakMultiplier}</span>}
                {off && <span className={cn("text-[9px] font-bold mt-0.5", time === t ? "text-white/90" : "text-success")}>SAVE ×{pricing.offPeakMultiplier}</span>}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Duration">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {DURATIONS.map(d => (
            <button key={d} onClick={() => setDuration(d)}
              className={cn(
                "shrink-0 px-5 h-11 rounded-full font-semibold text-sm transition-smooth",
                duration === d ? "bg-gradient-brand text-white shadow-glow" : "bg-card border border-border"
              )}>
              {d}h
            </button>
          ))}
        </div>
      </Section>

      <Section title="Vehicle Plate" icon={Car}>
        <Input value={vehicle} onChange={e => setVehicle(e.target.value)} placeholder="ABC 1234" className="h-12 rounded-2xl bg-card uppercase" maxLength={10} />
      </Section>

      <Section title="Notes (optional)">
        <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Any special requirements?" className="rounded-2xl bg-card resize-none" />
      </Section>

      <div className="rounded-3xl bg-card border border-border shadow-card p-5 space-y-2">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">Rate Breakdown</h3>
        </div>
        <Row label={`Base (${duration}h × ₱${area.pricePerHour})`} value={`₱${area.pricePerHour * duration}`} />
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground inline-flex items-center gap-1.5">
            {isPeak ? <TrendingUp className="w-3.5 h-3.5 text-warning" /> : isOffPeak ? <TrendingDown className="w-3.5 h-3.5 text-success" /> : null}
            {rate.multiplierLabel}
          </span>
          <span className="font-semibold">₱{rate.base}</span>
        </div>
        {rate.discount > 0 && <Row label="Student discount" value={`−₱${rate.discount}`} />}
        <Row label="Service fee" value={`₱${rate.serviceFee}`} />
      </div>

      <div className="fixed bottom-20 inset-x-0 z-30 px-5">
        <div className="mx-auto max-w-md md:max-w-2xl glass rounded-3xl shadow-glow p-4 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-2xl font-bold text-gradient-brand">₱{rate.total}</p>
            </div>
            <p className="text-xs text-muted-foreground text-right">{rate.multiplierLabel}</p>
          </div>
          <Button onClick={submit} variant="hero" size="hero" className="w-full">Confirm Booking</Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon?: any; children: any }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        {Icon && <Icon className="w-4 h-4 text-primary" />}
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
