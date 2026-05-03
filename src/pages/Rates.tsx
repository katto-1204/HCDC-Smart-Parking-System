import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, CalendarDays, TrendingUp, TrendingDown, Sparkles, Info, GraduationCap, Percent, Check, Star, BadgeCheck } from "lucide-react";
import { useApp } from "@/lib/app-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

type PlanKey = "student" | "faculty" | "visitor";
const PLANS: { key: PlanKey; name: string; price: number; period: string; popular?: boolean; features: string[] }[] = [
  { key: "student", name: "Student Plan", price: 5000, period: "per semester", features: ["Unlimited parking access", "All campus locations", "Priority booking", "No hourly charges", "Valid student ID required"] },
  { key: "faculty", name: "Faculty & Staff Plan", price: 8000, period: "per semester", popular: true, features: ["Unlimited parking access", "Reserved parking spots", "All campus locations", "Priority booking", "No hourly charges", "24/7 access"] },
  { key: "visitor", name: "Visitor Pass", price: 100, period: "per day", features: ["Day-long parking access", "Selected locations", "Valid for 24 hours", "No booking required"] },
];

export default function Rates() {
  const nav = useNavigate();
  const { areas, pricing, subscribe, paymentMethods, user } = useApp();
  const [planOpen, setPlanOpen] = useState<PlanKey | null>(null);

  return (
    <div className="px-5 pt-6 pb-10 space-y-6">
      <header className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="grid place-items-center w-10 h-10 rounded-2xl bg-card border border-border">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold">Parking Rates</h1>
          <p className="text-xs text-muted-foreground">Transparent pricing for HCDC community</p>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-brand p-6 text-white shadow-glow">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 text-xs font-medium bg-white/20 backdrop-blur px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Dynamic Pricing
          </div>
          <h2 className="mt-3 text-2xl font-bold leading-tight">Pay less when demand is low</h2>
          <p className="mt-1 text-white/85 text-sm">Rates automatically adjust based on time of day and day of week.</p>
        </div>
      </section>

      {/* Subscription Plans */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg">Subscription Plans</h3>
          <span className="text-xs text-muted-foreground">Save more with semester passes</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PLANS.map(p => (
            <div key={p.key}
              className={cn(
                "relative rounded-3xl bg-card border-2 shadow-card p-5 flex flex-col transition-smooth hover:shadow-glow",
                p.popular ? "border-brand-red" : "border-border"
              )}>
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold text-white bg-gradient-brand shadow-glow whitespace-nowrap">
                  <Star className="w-3 h-3 fill-white" /> Most Popular
                </span>
              )}
              <h4 className="font-bold text-base">{p.name}</h4>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold tracking-tight">₱{p.price.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">{p.period}</span>
              </div>
              <ul className="mt-4 space-y-2 flex-1">
                {p.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span className="text-foreground/90">{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => setPlanOpen(p.key)}
                variant={p.popular ? "hero" : "outline"}
                className={cn("mt-5 h-11 rounded-xl font-bold", !p.popular && "border-2 border-brand-red text-brand-red hover:bg-brand-red/5 hover:text-brand-red")}>
                Subscribe Now
              </Button>
            </div>
          ))}
        </div>

        {/* Important info */}
        <div className="mt-4 rounded-3xl bg-accent/40 border border-primary/15 p-5">
          <p className="font-bold flex items-center gap-2"><Info className="w-4 h-4 text-primary" /> Important Information</p>
          <ul className="mt-3 space-y-1.5 text-sm text-foreground/80 list-disc list-inside marker:text-primary">
            <li>All rates are subject to change without prior notice</li>
            <li>Lost parking tickets will be charged the maximum daily rate</li>
            <li>Monthly and semester passes are non-refundable</li>
            <li>Student discounts apply with valid HCDC ID</li>
            <li>Motorcycle parking is 50% of the car parking rate</li>
            <li>Overnight parking requires special permission from campus security</li>
          </ul>
        </div>
      </section>

      <SubscribeDialog
        open={planOpen !== null}
        plan={planOpen ? PLANS.find(p => p.key === planOpen)! : null}
        defaultName={user?.name ?? ""}
        defaultId={user?.id ?? ""}
        defaultPayment={paymentMethods.find(p => p.isDefault)?.label ?? "GCash"}
        onClose={() => setPlanOpen(null)}
        onConfirm={(plan) => { subscribe(plan.key, plan.price); toast.success(`Subscribed to ${plan.name}!`, { description: `₱${plan.price.toLocaleString()} charged` }); setPlanOpen(null); }}
      />

      {/* Per-area rates */}
      <section>
        <h3 className="font-bold mb-3">Hourly Rate by Area</h3>
        <div className="space-y-2">
          {areas.map(a => (
            <div key={a.id} className="rounded-2xl bg-card border border-border shadow-card p-4 flex items-center gap-3">
              <img src={a.image} alt={a.name} className="w-14 h-14 rounded-2xl object-cover" loading="lazy" />
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{a.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{a.zone} Zone • {a.demand} demand</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-gradient-brand">₱{a.pricePerHour}</p>
                <p className="text-[10px] text-muted-foreground font-medium">PER HOUR</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Multipliers */}
      <section>
        <h3 className="font-bold mb-3">Time-Based Multipliers</h3>
        <div className="grid grid-cols-3 gap-3">
          <MultCard icon={TrendingUp} label="Peak" value={`×${pricing.peakMultiplier}`} accent="warning" />
          <MultCard icon={TrendingDown} label="Off-Peak" value={`×${pricing.offPeakMultiplier}`} accent="success" />
          <MultCard icon={CalendarDays} label="Weekend" value={`×${pricing.weekendMultiplier}`} accent="primary" />
        </div>
      </section>

      {/* Hour grid */}
      <section className="rounded-3xl bg-card border border-border shadow-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold">24-Hour Pricing Window</p>
            <p className="text-xs text-muted-foreground">See when rates change throughout the day.</p>
          </div>
        </div>
        <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
          {HOURS.map(h => {
            const peak = pricing.peakHours.includes(h);
            const off = pricing.offPeakHours.includes(h);
            return (
              <div key={h}
                className={cn(
                  "h-10 rounded-xl text-xs font-semibold grid place-items-center",
                  peak && "bg-warning text-warning-foreground",
                  off && "bg-success text-success-foreground",
                  !peak && !off && "bg-secondary/70 text-muted-foreground"
                )}>
                {h.toString().padStart(2, "0")}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3 text-[11px]">
          <Legend swatch="bg-warning" label={`Peak ×${pricing.peakMultiplier}`} />
          <Legend swatch="bg-success" label={`Off-Peak ×${pricing.offPeakMultiplier}`} />
          <Legend swatch="bg-secondary/70" label="Standard ×1.0" />
        </div>
      </section>

      {/* Discount + fees */}
      <section className="grid md:grid-cols-2 gap-3">
        <div className="rounded-3xl bg-gradient-brand-soft border border-primary/20 p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold">Student Discount</p>
              <p className="text-2xl font-bold text-gradient-brand">{Math.round(pricing.studentDiscount * 100)}% OFF</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Applied automatically with valid HCDC student ID.</p>
        </div>
        <div className="rounded-3xl bg-card border border-border shadow-card p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-brand-soft grid place-items-center">
              <Percent className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-bold">Service Fee</p>
              <p className="text-2xl font-bold">₱{pricing.serviceFee}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Flat fee per booking covering payment processing.</p>
        </div>
      </section>

      {/* Example */}
      <section className="rounded-3xl bg-card border border-border shadow-card p-5">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-primary" />
          <p className="font-bold">Example Calculation</p>
        </div>
        <div className="space-y-1 text-sm">
          <Row label="2 hours @ ₱50/hr" value="₱100" />
          <Row label={`Peak multiplier ×${pricing.peakMultiplier}`} value={`₱${Math.round(100 * pricing.peakMultiplier)}`} />
          <Row label={`Student discount −${Math.round(pricing.studentDiscount * 100)}%`} value={`−₱${Math.round(100 * pricing.peakMultiplier * pricing.studentDiscount)}`} />
          <Row label="Service fee" value={`₱${pricing.serviceFee}`} />
          <div className="border-t border-border pt-2 mt-2 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-gradient-brand">₱{Math.round(100 * pricing.peakMultiplier - 100 * pricing.peakMultiplier * pricing.studentDiscount + pricing.serviceFee)}</span>
          </div>
        </div>
      </section>

      <Button variant="hero" size="hero" className="w-full" onClick={() => nav("/app/areas")}>
        <Clock className="w-4 h-4" /> Book a Slot Now
      </Button>
    </div>
  );
}

function MultCard({ icon: Icon, label, value, accent }: any) {
  const map: any = {
    warning: "bg-warning/10 border-warning/20 text-warning",
    success: "bg-success/10 border-success/20 text-success",
    primary: "bg-primary/10 border-primary/20 text-primary",
  };
  return (
    <div className={cn("rounded-2xl border p-4 text-center", map[accent])}>
      <Icon className="w-5 h-5 mx-auto" />
      <p className="text-2xl font-bold mt-2">{value}</p>
      <p className="text-[11px] font-semibold uppercase mt-0.5">{label}</p>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <span className={cn("w-3 h-3 rounded", swatch)} />
      <span className="text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

type Plan = { key: PlanKey; name: string; price: number; period: string; popular?: boolean; features: string[] };

function SubscribeDialog({ open, plan, defaultName, defaultId, defaultPayment, onClose, onConfirm }: {
  open: boolean;
  plan: Plan | null;
  defaultName: string;
  defaultId: string;
  defaultPayment: string;
  onClose: () => void;
  onConfirm: (plan: Plan) => void;
}) {
  const [name, setName] = useState(defaultName);
  const [idNum, setIdNum] = useState(defaultId);
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!plan) return null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Full name is required";
    if (idNum.trim().length < 3) e.idNum = "ID number is required";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = "Enter a valid email address";
    if (!agree) e.agree = "Please accept the terms";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) { toast.error("Please fix the errors in the form"); return; }
    onConfirm(plan);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-3xl max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-primary" /> Subscribe — {plan.name}
          </DialogTitle>
          <DialogDescription>Confirm your details to activate the plan.</DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl bg-gradient-brand text-white p-4 shadow-glow">
          <p className="text-xs uppercase tracking-wider opacity-80 font-semibold">Total Today</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold">₱{plan.price.toLocaleString()}</span>
            <span className="text-sm opacity-80">{plan.period}</span>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Full Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} className="rounded-xl h-11" placeholder="Juan Dela Cruz" />
            {errors.name && <p className="text-[11px] text-destructive font-medium">⚠ {errors.name}</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">ID Number</Label>
            <Input value={idNum} onChange={e => setIdNum(e.target.value)} className="rounded-xl h-11 font-mono" placeholder="59800000" />
            {errors.idNum && <p className="text-[11px] text-destructive font-medium">⚠ {errors.idNum}</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email</Label>
            <Input value={email} onChange={e => setEmail(e.target.value)} className="rounded-xl h-11" placeholder="you@hcdc.edu.ph" />
            {errors.email && <p className="text-[11px] text-destructive font-medium">⚠ {errors.email}</p>}
          </div>

          <div className="rounded-2xl bg-secondary/50 p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-card grid place-items-center"><BadgeCheck className="w-5 h-5 text-primary" /></div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">Paying with</p>
              <p className="font-bold text-sm truncate">{defaultPayment}</p>
            </div>
            <button type="button" className="text-xs font-semibold text-primary" onClick={() => toast.info("Manage payment methods in your Profile")}>Change</button>
          </div>

          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-1" />
            <span className="text-foreground/85">I agree to the parking terms, refund policy, and authorize the charge.</span>
          </label>
          {errors.agree && <p className="text-[11px] text-destructive font-medium">⚠ {errors.agree}</p>}

          <DialogFooter className="gap-2 sm:gap-2 mt-2">
            <Button type="button" variant="outline" className="rounded-xl flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="hero" className="rounded-xl flex-1">Confirm — ₱{plan.price.toLocaleString()}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
