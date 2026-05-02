import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Shield, Camera, Zap, MapPin, Clock, TrendingUp, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-store";
import { getStatus, statusMeta } from "@/lib/parking-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const featureIcon: Record<string, any> = {
  "CCTV": Camera,
  "24/7 Security": Shield,
  "EV Charging": Zap,
};

export default function AreaDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { areas, favorites, toggleFavorite } = useApp();
  const area = areas.find(a => a.id === id);

  if (!area) return <div className="p-6">Area not found.</div>;
  const s = getStatus(area);
  const meta = statusMeta[s];
  const pct = Math.round(((area.capacity - area.available) / area.capacity) * 100);
  const isFav = favorites.includes(area.id);

  return (
    <div className="pb-32">
      <div className="relative h-72">
        <img src={area.image} alt={area.name} className="w-full h-full object-cover" width={896} height={640} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <button onClick={() => nav(-1)} className="absolute top-6 left-5 grid place-items-center w-10 h-10 rounded-2xl glass">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="absolute top-6 right-5 flex items-center gap-2">
          <button onClick={() => { toggleFavorite(area.id); toast.success(isFav ? "Removed from favorites" : "Added to favorites"); }}
            className="grid place-items-center w-10 h-10 rounded-2xl glass">
            <Heart className={cn("w-5 h-5 transition-smooth", isFav ? "fill-destructive text-destructive" : "text-foreground")} />
          </button>
          <span className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white", meta.color)}>
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> {meta.label}
          </span>
        </div>
      </div>

      <div className="px-5 -mt-10 relative space-y-5">
        <div className="rounded-3xl bg-card border border-border shadow-card p-5">
          <h1 className="text-2xl font-bold leading-tight">{area.name}</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5" /> {area.zone} Zone • {area.distanceMin} min walk
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Availability</span>
              <span className={cn("font-bold", meta.text)}>{area.available}/{area.capacity} slots</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className={cn("h-full rounded-full", meta.color)} style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <Info icon={Clock} label="Price" value={`₱${area.pricePerHour}/hr`} />
            <Info icon={TrendingUp} label="Demand" value={area.demand} />
            <Info icon={MapPin} label="Distance" value={`${area.distanceMin}min`} />
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-3">Features</h3>
          <div className="flex flex-wrap gap-2">
            {area.features.map(f => {
              const Icon = featureIcon[f] || Shield;
              return (
                <span key={f} className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-card border border-border text-sm">
                  <Icon className="w-4 h-4 text-primary" /> {f}
                </span>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-3">About</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Convenient and secure parking in the {area.zone} zone. Real-time monitoring ensures
            your reserved slot is held until you arrive. Booking includes a 15-minute grace period.
          </p>
        </div>
      </div>

      <div className="fixed bottom-20 inset-x-0 z-30 px-5">
        <div className="mx-auto max-w-md md:max-w-2xl glass rounded-3xl shadow-glow p-3 flex items-center justify-between gap-3 border border-border">
          <div className="pl-3">
            <p className="text-xs text-muted-foreground">From</p>
            <p className="font-bold text-lg">₱{area.pricePerHour}<span className="text-xs text-muted-foreground font-normal">/hr</span></p>
          </div>
          <Button onClick={() => nav(`/app/book/${area.id}`)} disabled={s === "full"} variant="hero" size="hero" className="flex-1">
            {s === "full" ? "Currently Full" : "Book Now"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: any) {
  return (
    <div className="rounded-2xl bg-secondary/60 p-3">
      <Icon className="w-4 h-4 text-primary" />
      <p className="text-[10px] text-muted-foreground uppercase mt-2">{label}</p>
      <p className="font-bold text-sm capitalize">{value}</p>
    </div>
  );
}
