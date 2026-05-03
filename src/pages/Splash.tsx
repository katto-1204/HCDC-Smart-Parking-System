import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Car, ShieldCheck, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-store";

export default function Splash() {
  const nav = useNavigate();
  const { user } = useApp();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      setProgress(Math.min(100, ((Date.now() - start) / 2400) * 100));
    }, 40);
    const t = setTimeout(() => {
      const dest = user
        ? user.role === "admin" ? "/admin" : user.role === "guard" ? "/guard" : "/app"
        : "/login";
      nav(dest, { replace: true });
    }, 2400);
    return () => { clearInterval(interval); clearTimeout(t); };
  }, [nav, user]);

  return (
    <main className="min-h-screen relative overflow-hidden grid place-items-center px-6">
      {/* Tricolor backdrop */}
      <div aria-hidden className="absolute inset-0 bg-gradient-tricolor" />
      <div aria-hidden className="absolute inset-0 bg-white/40" />
      <div aria-hidden className="absolute inset-0" style={{
        backgroundImage: "radial-gradient(circle at 20% 20%, hsl(var(--brand-red)/0.18) 0px, transparent 40%), radial-gradient(circle at 80% 80%, hsl(var(--brand-blue)/0.22) 0px, transparent 40%)"
      }} />

      {/* Floating accent blobs */}
      <div aria-hidden className="absolute -top-40 -right-32 w-[480px] h-[480px] rounded-full bg-brand-blue/20 blur-3xl animate-pulse" />
      <div aria-hidden className="absolute -bottom-40 -left-20 w-[420px] h-[420px] rounded-full bg-brand-red/20 blur-3xl animate-pulse" />

      <div className="relative w-full max-w-md flex flex-col items-center text-center animate-slide-up">
        {/* Logo */}
        <div className="relative">
          <div className="absolute inset-0 rounded-[2.25rem] bg-gradient-brand blur-xl opacity-60 animate-pulse" />
          <div className="relative w-32 h-32 rounded-[2.25rem] bg-white grid place-items-center shadow-glow border border-white animate-float">
            <div className="w-20 h-20 rounded-2xl bg-gradient-brand grid place-items-center shadow-glow">
              <Car className="w-11 h-11 text-white" strokeWidth={2.4} />
            </div>
          </div>
          <div className="absolute -top-2 -right-2 w-10 h-10 rounded-2xl bg-warning grid place-items-center shadow-lg animate-pulse">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="absolute -bottom-2 -left-2 w-10 h-10 rounded-2xl bg-brand-blue grid place-items-center shadow-lg">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="mt-10 text-[2.25rem] sm:text-5xl font-extrabold tracking-tight leading-[1.05]">
          <span className="text-gradient-brand">HCDC</span>
          <span className="block text-foreground/90 mt-1 text-2xl sm:text-3xl font-bold">Smart Parking System</span>
        </h1>
        <p className="mt-4 text-sm text-muted-foreground max-w-xs">
          Reserve your spot before you arrive. Live availability, zero search time.
        </p>

        {/* Tricolor bar */}
        <div className="mt-10 w-64 h-2 rounded-full bg-secondary overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-brand transition-all duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-3 text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-bold">
          Loading {Math.round(progress)}%
        </p>
      </div>

      <div className="absolute bottom-6 inset-x-0 text-center">
        <p className="text-[11px] tracking-[0.3em] text-muted-foreground font-bold">
          HOLY CROSS OF DAVAO COLLEGE
        </p>
        <div className="mt-2 mx-auto flex items-center justify-center gap-1 w-fit">
          <span className="w-6 h-1 rounded-full bg-brand-red" />
          <span className="w-6 h-1 rounded-full bg-foreground/30" />
          <span className="w-6 h-1 rounded-full bg-brand-blue" />
        </div>
      </div>
    </main>
  );
}
