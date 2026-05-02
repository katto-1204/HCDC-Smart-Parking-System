import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Car, Sparkles } from "lucide-react";
import { useApp } from "@/lib/app-store";

export default function Splash() {
  const nav = useNavigate();
  const { user } = useApp();

  useEffect(() => {
    const t = setTimeout(() => {
      const dest = user
        ? user.role === "admin" ? "/admin" : user.role === "guard" ? "/guard" : "/app"
        : "/login";
      nav(dest, { replace: true });
    }, 2200);
    return () => clearTimeout(t);
  }, [nav, user]);

  return (
    <main className="min-h-screen relative overflow-hidden bg-gradient-hero text-white grid place-items-center">
      <div aria-hidden className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 20%, white 1.5px, transparent 1.5px)", backgroundSize: "26px 26px" }} />
      <div aria-hidden className="absolute -top-40 -right-32 w-[480px] h-[480px] rounded-full bg-white/20 blur-3xl animate-pulse" />
      <div aria-hidden className="absolute -bottom-40 -left-20 w-[420px] h-[420px] rounded-full bg-white/10 blur-3xl animate-pulse" />

      <div className="relative flex flex-col items-center text-center px-8 animate-in fade-in zoom-in-95 duration-700">
        <div className="relative">
          <div className="w-28 h-28 rounded-[2rem] bg-white grid place-items-center shadow-2xl animate-float">
            <Car className="w-14 h-14 text-primary" strokeWidth={2.4} />
          </div>
          <div className="absolute -top-2 -right-2 w-9 h-9 rounded-2xl bg-warning grid place-items-center shadow-lg animate-pulse">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        <h1 className="mt-8 text-3xl md:text-4xl font-extrabold tracking-tight">
          HCDC Smart Parking
        </h1>
        <p className="mt-2 text-white/85 font-medium">System</p>
        <p className="mt-6 text-sm text-white/75 max-w-xs">
          Reserve your spot before you arrive. Live availability, zero search time.
        </p>

        <div className="mt-10 flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-2 h-2 rounded-full bg-white animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>

      <p className="absolute bottom-6 text-xs text-white/60 font-medium tracking-wider">HOLY CROSS OF DAVAO COLLEGE</p>
    </main>
  );
}
