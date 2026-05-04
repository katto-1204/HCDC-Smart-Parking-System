import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Car } from "lucide-react";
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
    <main className="min-h-screen relative overflow-hidden grid place-items-center px-6 bg-gradient-brand">
      {/* Subtle radial accents */}
      <div aria-hidden className="absolute inset-0" style={{
        backgroundImage: "radial-gradient(circle at 15% 20%, hsl(0 0% 100% / 0.18) 0px, transparent 45%), radial-gradient(circle at 85% 85%, hsl(0 0% 100% / 0.12) 0px, transparent 45%)"
      }} />
      <div aria-hidden className="absolute -top-40 -right-32 w-[460px] h-[460px] rounded-full bg-white/10 blur-3xl animate-pulse" />
      <div aria-hidden className="absolute -bottom-40 -left-20 w-[420px] h-[420px] rounded-full bg-white/10 blur-3xl animate-pulse" />

      <div className="relative w-full max-w-md flex flex-col items-center text-center animate-slide-up">
        {/* Simple logo */}
        <div className="relative animate-float">
          <div className="absolute inset-0 rounded-3xl bg-white/30 blur-2xl" />
          <div className="relative w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-md grid place-items-center border border-white/30 shadow-glow">
            <Car className="w-12 h-12 text-white" strokeWidth={2.4} />
          </div>
        </div>

        {/* Title */}
        <h1 className="mt-10 text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.05]">
          HCDC
        </h1>
        <p className="mt-2 text-lg sm:text-xl font-semibold text-white/90">
          Smart Parking System
        </p>
        <p className="mt-4 text-sm text-white/70 max-w-xs">
          Reserve your spot before you arrive.
        </p>

        {/* Progress bar */}
        <div className="mt-10 w-56 h-1.5 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-100 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="absolute bottom-8 inset-x-0 text-center">
        <p className="text-[11px] tracking-[0.3em] text-white/70 font-bold">
          HOLY CROSS OF DAVAO COLLEGE
        </p>
      </div>
    </main>
  );
}
