import { useState } from "react";
import { useApp, type Vehicle, type PaymentMethod } from "@/lib/app-store";
import { useNavigate } from "react-router-dom";
import { LogOut, Car, CreditCard, Bell, Shield, ChevronRight, Plus, Trash2, Check, Star, Smartphone, Wallet, BadgeCheck, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Profile() {
  const { user, logout, bookings, vehicles, paymentMethods, subscriptions } = useApp();
  const nav = useNavigate();
  const [openVehicles, setOpenVehicles] = useState(false);
  const [openPayments, setOpenPayments] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const items = [
    { icon: Car, label: "My Vehicles", value: `${vehicles.length} saved`, onClick: () => setOpenVehicles(true) },
    { icon: CreditCard, label: "Payment Methods", value: `${paymentMethods.length} added`, onClick: () => setOpenPayments(true) },
    { icon: BadgeCheck, label: "Subscriptions", value: subscriptions.filter(s => s.status === "active").length ? "Active" : "None", onClick: () => nav("/app/rates") },
    { icon: Bell, label: "Notifications", value: "On", onClick: () => toast.info("Notification preferences coming soon") },
    { icon: Shield, label: "Privacy & Security", value: "", onClick: () => toast.info("Privacy settings coming soon") },
  ];

  return (
    <div className="px-5 pt-6 pb-4 space-y-6">
      <header className="text-center pt-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-brand grid place-items-center text-3xl font-bold text-white shadow-glow">
            {user?.id.slice(-2) ?? "?"}
          </div>
          {subscriptions.some(s => s.status === "active") && (
            <span className="absolute -top-1 -right-1 w-8 h-8 rounded-2xl bg-warning grid place-items-center shadow-lg">
              <Crown className="w-4 h-4 text-white" />
            </span>
          )}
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
        {items.map(({ icon: Icon, label, value, onClick }) => (
          <button key={label} onClick={onClick}
            className="w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-smooth text-left border-b last:border-0 border-border">
            <div className="w-10 h-10 rounded-2xl bg-gradient-brand-soft grid place-items-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <span className="flex-1 font-medium">{label}</span>
            <span className="text-sm text-muted-foreground">{value}</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      <Button onClick={() => setConfirmLogout(true)} variant="outline" className="w-full h-12 rounded-2xl text-destructive border-destructive/30 hover:bg-destructive/5 hover:text-destructive">
        <LogOut className="w-4 h-4" /> Sign Out
      </Button>

      <VehiclesDialog open={openVehicles} onOpenChange={setOpenVehicles} />
      <PaymentMethodsDialog open={openPayments} onOpenChange={setOpenPayments} />

      <AlertDialog open={confirmLogout} onOpenChange={setConfirmLogout}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of HCDC Smart Parking?</AlertDialogTitle>
            <AlertDialogDescription>You'll need to sign back in to view bookings and reserve slots.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { logout(); nav("/", { replace: true }); toast.success("Signed out"); }}
              className="rounded-xl bg-destructive hover:bg-destructive/90">
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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

/* =============== VEHICLES =============== */
function VehiclesDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { vehicles, addVehicle, removeVehicle, setDefaultVehicle } = useApp();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ plate: "", make: "", model: "", color: "", type: "car" as "car" | "motorcycle" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!/^[A-Z0-9-]{4,10}$/i.test(form.plate.trim())) e.plate = "Plate must be 4–10 alphanumeric characters";
    if (form.make.trim().length < 2) e.make = "Make is required";
    if (form.model.trim().length < 1) e.model = "Model is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) { toast.error("Please fix the errors before saving"); return; }
    if (vehicles.some(v => v.plate.toLowerCase() === form.plate.trim().toLowerCase())) {
      toast.error("That plate number is already saved");
      return;
    }
    addVehicle({ ...form, plate: form.plate.toUpperCase().trim(), color: form.color.trim() || "—" });
    toast.success("Vehicle added");
    setForm({ plate: "", make: "", model: "", color: "", type: "car" });
    setAdding(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Car className="w-5 h-5 text-primary" /> My Vehicles</DialogTitle>
          <DialogDescription>Manage vehicles linked to your bookings.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {vehicles.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No vehicles yet. Add one to start booking.
            </div>
          )}
          {vehicles.map(v => <VehicleRow key={v.id} v={v} onSetDefault={() => { setDefaultVehicle(v.id); toast.success(`${v.plate} set as default`); }}
            onRemove={() => { removeVehicle(v.id); toast.success("Vehicle removed"); }} />)}
        </div>

        {adding ? (
          <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border p-4 bg-secondary/40">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Plate Number" error={errors.plate}>
                <Input value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value.toUpperCase() }))} placeholder="ABC1234" className="rounded-xl uppercase font-mono" />
              </Field>
              <Field label="Type">
                <RadioGroup value={form.type} onValueChange={(v: any) => setForm(f => ({ ...f, type: v }))} className="flex gap-2 mt-1">
                  <label className={cn("flex-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer text-center", form.type === "car" ? "border-primary bg-primary/10 text-primary" : "border-border")}>
                    <RadioGroupItem value="car" className="sr-only" /> 🚗 Car
                  </label>
                  <label className={cn("flex-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer text-center", form.type === "motorcycle" ? "border-primary bg-primary/10 text-primary" : "border-border")}>
                    <RadioGroupItem value="motorcycle" className="sr-only" /> 🏍️ Moto
                  </label>
                </RadioGroup>
              </Field>
              <Field label="Make" error={errors.make}>
                <Input value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} placeholder="Toyota" className="rounded-xl" />
              </Field>
              <Field label="Model" error={errors.model}>
                <Input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="Vios" className="rounded-xl" />
              </Field>
              <Field label="Color" className="col-span-2">
                <Input value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} placeholder="Silver" className="rounded-xl" />
              </Field>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={() => setAdding(false)}>Cancel</Button>
              <Button type="submit" variant="hero" className="flex-1 rounded-xl">Save Vehicle</Button>
            </div>
          </form>
        ) : (
          <Button onClick={() => setAdding(true)} variant="hero" className="w-full rounded-xl h-12">
            <Plus className="w-4 h-4" /> Add Vehicle
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function VehicleRow({ v, onSetDefault, onRemove }: { v: Vehicle; onSetDefault: () => void; onRemove: () => void }) {
  return (
    <div className={cn("rounded-2xl border p-3 flex items-center gap-3", v.isDefault ? "border-primary/40 bg-primary/5" : "border-border bg-card")}>
      <div className="w-11 h-11 rounded-xl bg-gradient-brand-soft grid place-items-center text-lg">
        {v.type === "car" ? "🚗" : "🏍️"}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="font-mono font-bold">{v.plate}</p>
          {v.isDefault && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground font-semibold">DEFAULT</span>}
        </div>
        <p className="text-xs text-muted-foreground truncate">{v.make} {v.model} • {v.color}</p>
      </div>
      <div className="flex gap-1">
        {!v.isDefault && <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={onSetDefault}><Star className="w-4 h-4" /></Button>}
        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10" onClick={onRemove}><Trash2 className="w-4 h-4" /></Button>
      </div>
    </div>
  );
}

/* =============== PAYMENTS =============== */
function PaymentMethodsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { paymentMethods, addPaymentMethod, removePaymentMethod, setDefaultPayment } = useApp();
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<PaymentMethod["type"]>("gcash");
  const [number, setNumber] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    setError(null);
    if (type === "card") {
      const digits = number.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19) { setError("Card number must be 13–19 digits"); return; }
      addPaymentMethod({ type, label: "Visa/Mastercard", last4: digits.slice(-4) });
    } else if (type === "gcash" || type === "maya") {
      const digits = number.replace(/\D/g, "");
      if (digits.length !== 11) { setError("Mobile number must be 11 digits"); return; }
      addPaymentMethod({ type, label: type === "gcash" ? "GCash" : "Maya", last4: digits.slice(-4) });
    } else {
      addPaymentMethod({ type, label: "Cash on Arrival" });
    }
    toast.success("Payment method added");
    setNumber(""); setAdding(false);
  };

  const icon = (t: PaymentMethod["type"]) => t === "card" ? CreditCard : t === "cash" ? Wallet : Smartphone;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Payment Methods</DialogTitle>
          <DialogDescription>Choose how you'd like to pay for bookings.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {paymentMethods.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No payment methods yet.
            </div>
          )}
          {paymentMethods.map(p => {
            const Icon = icon(p.type);
            return (
              <div key={p.id} className={cn("rounded-2xl border p-3 flex items-center gap-3", p.isDefault ? "border-primary/40 bg-primary/5" : "border-border bg-card")}>
                <div className="w-11 h-11 rounded-xl bg-gradient-brand grid place-items-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-sm">{p.label}</p>
                    {p.isDefault && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary text-primary-foreground font-semibold">DEFAULT</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{p.last4 ? `•••• ${p.last4}` : "Pay at the gate"}</p>
                </div>
                <div className="flex gap-1">
                  {!p.isDefault && <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => { setDefaultPayment(p.id); toast.success("Default payment updated"); }}><Star className="w-4 h-4" /></Button>}
                  <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10" onClick={() => { removePaymentMethod(p.id); toast.success("Removed"); }}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            );
          })}
        </div>

        {adding ? (
          <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border p-4 bg-secondary/40">
            <div className="grid grid-cols-4 gap-2">
              {(["card", "gcash", "maya", "cash"] as const).map(t => {
                const Icon = icon(t);
                return (
                  <button key={t} type="button" onClick={() => setType(t)}
                    className={cn("rounded-xl border p-2 flex flex-col items-center gap-1 text-[10px] font-bold uppercase transition-smooth",
                      type === t ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}>
                    <Icon className="w-4 h-4" />
                    {t}
                  </button>
                );
              })}
            </div>
            {type !== "cash" && (
              <Field label={type === "card" ? "Card Number" : "Mobile Number"} error={error ?? undefined}>
                <Input value={number} onChange={e => setNumber(e.target.value)}
                  placeholder={type === "card" ? "4242 4242 4242 4242" : "09171234567"}
                  inputMode="numeric" className="rounded-xl font-mono" />
              </Field>
            )}
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={() => { setAdding(false); setError(null); }}>Cancel</Button>
              <Button type="submit" variant="hero" className="flex-1 rounded-xl">Save</Button>
            </div>
          </form>
        ) : (
          <Button onClick={() => setAdding(true)} variant="hero" className="w-full rounded-xl h-12">
            <Plus className="w-4 h-4" /> Add Payment Method
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children, error, className }: { label: string; children: React.ReactNode; error?: string; className?: string }) {
  return (
    <div className={cn("space-y-1", className)}>
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</Label>
      {children}
      {error && <p className="text-[11px] text-destructive font-medium flex items-center gap-1">⚠ {error}</p>}
    </div>
  );
}
