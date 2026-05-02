import { useApp } from "@/lib/app-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DEFAULT_PRICING } from "@/lib/pricing";
import { Sparkles, RotateCcw, Save, TrendingUp, TrendingDown, CalendarDays, Percent } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function AdminPricing() {
  const { pricing, updatePricing } = useApp();
  const [local, setLocal] = useState(pricing);

  const save = () => { updatePricing(local); toast.success("Pricing rules updated"); };
  const reset = () => { setLocal(DEFAULT_PRICING); updatePricing(DEFAULT_PRICING); toast.success("Reset to defaults"); };

  const toggleHour = (h: number, key: "peakHours" | "offPeakHours") => {
    setLocal(p => {
      const has = p[key].includes(h);
      const next = has ? p[key].filter(x => x !== h) : [...p[key], h].sort((a, b) => a - b);
      // ensure mutually exclusive
      const other = key === "peakHours" ? "offPeakHours" : "peakHours";
      const otherList = p[other].filter(x => x !== h);
      return { ...p, [key]: next, [other]: otherList };
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-brand-soft border border-primary/20 p-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold">Dynamic Pricing Engine</p>
            <p className="text-sm text-muted-foreground">Apply multipliers based on demand windows and customer type.</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <MultiplierCard
          icon={TrendingUp} accent="warning"
          label="Peak Multiplier" value={local.peakMultiplier}
          onChange={(v) => setLocal({ ...local, peakMultiplier: v })}
        />
        <MultiplierCard
          icon={TrendingDown} accent="success"
          label="Off-Peak Multiplier" value={local.offPeakMultiplier}
          onChange={(v) => setLocal({ ...local, offPeakMultiplier: v })}
        />
        <MultiplierCard
          icon={CalendarDays} accent="primary"
          label="Weekend Multiplier" value={local.weekendMultiplier}
          onChange={(v) => setLocal({ ...local, weekendMultiplier: v })}
        />
      </div>

      <div className="rounded-3xl bg-card border border-border shadow-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold">Peak Hours</p>
            <p className="text-xs text-muted-foreground">Tap to mark hours as peak (warning) or off-peak (success).</p>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded-full bg-warning/15 text-warning font-semibold">PEAK</span>
            <span className="px-2 py-0.5 rounded-full bg-success/15 text-success font-semibold">OFF</span>
          </div>
        </div>
        <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
          {HOURS.map(h => {
            const peak = local.peakHours.includes(h);
            const off = local.offPeakHours.includes(h);
            return (
              <button key={h}
                onClick={(e) => toggleHour(h, e.shiftKey ? "offPeakHours" : peak ? "peakHours" : off ? "offPeakHours" : "peakHours")}
                onContextMenu={(e) => { e.preventDefault(); toggleHour(h, "offPeakHours"); }}
                className={cn(
                  "h-10 rounded-xl text-xs font-semibold transition-smooth",
                  peak && "bg-warning text-warning-foreground shadow-card",
                  off && "bg-success text-success-foreground shadow-card",
                  !peak && !off && "bg-secondary/70 text-muted-foreground hover:bg-secondary"
                )}>
                {h.toString().padStart(2, "0")}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-muted-foreground">Tip: click to toggle peak, right-click (or shift+click) for off-peak.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div className="rounded-3xl bg-card border border-border shadow-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Percent className="w-4 h-4 text-primary" />
            <p className="font-bold">Service Fee (₱)</p>
          </div>
          <Input type="number" min={0} value={local.serviceFee}
            onChange={e => setLocal({ ...local, serviceFee: parseInt(e.target.value || "0") })}
            className="h-12 rounded-2xl" />
        </div>
        <div className="rounded-3xl bg-card border border-border shadow-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Percent className="w-4 h-4 text-primary" />
            <p className="font-bold">Student Discount (%)</p>
          </div>
          <Input type="number" min={0} max={100} value={Math.round(local.studentDiscount * 100)}
            onChange={e => setLocal({ ...local, studentDiscount: Math.max(0, Math.min(100, parseInt(e.target.value || "0"))) / 100 })}
            className="h-12 rounded-2xl" />
        </div>
      </div>

      <div className="flex gap-3 sticky bottom-4">
        <Button variant="outline" className="flex-1 h-12 rounded-2xl" onClick={reset}>
          <RotateCcw className="w-4 h-4" /> Reset
        </Button>
        <Button variant="hero" className="flex-1 h-12 rounded-2xl" onClick={save}>
          <Save className="w-4 h-4" /> Save Pricing Rules
        </Button>
      </div>
    </div>
  );
}

function MultiplierCard({ icon: Icon, label, value, onChange, accent }: any) {
  const colorMap: any = {
    warning: "text-warning bg-warning/10 border-warning/20",
    success: "text-success bg-success/10 border-success/20",
    primary: "text-primary bg-primary/10 border-primary/20",
  };
  return (
    <div className="rounded-3xl bg-card border border-border shadow-card p-5">
      <div className={cn("inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold border", colorMap[accent])}>
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <Input type="number" step="0.05" min={0} max={5} value={value}
          onChange={e => onChange(parseFloat(e.target.value || "1"))}
          className="h-14 rounded-2xl text-2xl font-bold" />
        <span className="text-2xl font-bold text-muted-foreground">×</span>
      </div>
    </div>
  );
}
