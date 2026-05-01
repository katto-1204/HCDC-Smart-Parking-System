import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Filter, MapPin } from "lucide-react";
import { useApp } from "@/lib/app-store";
import { getStatus, statusMeta } from "@/lib/parking-data";
import { cn } from "@/lib/utils";

export default function Areas() {
  const { areas } = useApp();
  const nav = useNavigate();
  const [sort, setSort] = useState<"nearest" | "available">("available");

  const sorted = [...areas].sort((a, b) =>
    sort === "nearest" ? a.distanceMin - b.distanceMin : b.available - a.available
  );

  const totalAvailable = areas.reduce((s, a) => s + a.available, 0);
  const totalCapacity = areas.reduce((s, a) => s + a.capacity, 0);
  const occ = Math.round(((totalCapacity - totalAvailable) / totalCapacity) * 100);

  return (
    <div className="px-5 pt-6 space-y-5">
      <header className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="grid place-items-center w-10 h-10 rounded-2xl bg-card border border-border">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold">Parking Areas</h1>
          <p className="text-xs text-muted-foreground">{totalAvailable} slots available • {occ}% occupancy</p>
        </div>
      </header>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {([["available", "Most available"], ["nearest", "Closest"]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setSort(k)}
            className={cn(
              "shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-smooth",
              sort === k ? "bg-gradient-brand text-white border-transparent shadow-glow" : "bg-card border-border text-foreground"
            )}>
            {label}
          </button>
        ))}
        <button className="shrink-0 grid place-items-center w-10 h-10 rounded-full bg-card border border-border">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        {sorted.map(a => {
          const s = getStatus(a);
          const meta = statusMeta[s];
          const pct = Math.round(((a.capacity - a.available) / a.capacity) * 100);
          return (
            <div key={a.id} onClick={() => nav(`/app/areas/${a.id}`)}
              className="rounded-3xl overflow-hidden bg-card border border-border shadow-card cursor-pointer hover:shadow-soft transition-smooth">
              <div className="flex">
                <img src={a.image} alt={a.name} className="w-28 h-28 object-cover" loading="lazy" width={896} height={640} />
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold leading-tight">{a.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {a.zone} Zone • {a.distanceMin} min walk
                      </p>
                    </div>
                    <span className={cn("shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white", meta.color)}>{meta.label}</span>
                  </div>
                  <div className="mt-3">
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-smooth", meta.color)} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className={cn("font-bold", meta.text)}>{a.available} slots left</span>
                      <span className="font-bold text-foreground">₱{a.pricePerHour}/hr</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
