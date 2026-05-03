import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, IdCard, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useApp } from "@/lib/app-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Login() {
  const { login, user } = useApp();
  const nav = useNavigate();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const idRef = useRef<HTMLInputElement>(null);

  useEffect(() => { idRef.current?.focus(); }, []);
  const routeFor = (role: string) => role === "admin" ? "/admin" : role === "guard" ? "/guard" : "/app";

  useEffect(() => { if (user) nav(routeFor(user.role), { replace: true }); }, [user, nav]);

  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setTimeout(() => {
      const res = login(id, pw);
      setLoading(false);
      if (res.ok) {
        toast.success("Welcome back!", { description: "Redirecting to your dashboard…" });
      } else {
        setShake(true);
        setError(res.error ?? "Sign-in failed");
        toast.error("Sign-in failed", { description: res.error });
        setTimeout(() => setShake(false), 500);
      }
    }, 500);
  };

  return (
    <main className="min-h-screen relative overflow-hidden bg-background">
      {/* Decorative gradient */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-40 -right-32 w-[480px] h-[480px] rounded-full bg-gradient-brand opacity-30 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 w-[420px] h-[420px] rounded-full bg-gradient-brand opacity-20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-md md:max-w-lg px-6 pt-14 pb-10 min-h-screen flex flex-col">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 rounded-3xl bg-gradient-brand grid place-items-center shadow-glow animate-float">
            <Car className="w-10 h-10 text-white" strokeWidth={2.2} />
          </div>
          <h1 className="mt-6 text-3xl font-bold tracking-tight">
            <span className="text-gradient-brand">HCDC Smart Parking</span>
          </h1>
          <p className="mt-1 text-sm font-semibold text-muted-foreground tracking-wider">SYSTEM</p>
          <p className="mt-3 text-muted-foreground text-sm">Reserve your parking in seconds. Skip the search.</p>
        </div>

        <form onSubmit={submit} className={cn("space-y-4", shake && "animate-shake")}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">ID Number</label>
            <div className="relative">
              <IdCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                ref={idRef}
                value={id}
                onChange={e => setId(e.target.value)}
                placeholder="59800000"
                inputMode="text"
                className="h-14 pl-12 rounded-2xl text-base bg-card border-border/60 focus-visible:ring-primary"
                autoComplete="username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={pw}
                onChange={e => setPw(e.target.value)}
                type={show ? "text" : "password"}
                placeholder="••••••••"
                className="h-14 pl-12 pr-12 rounded-2xl text-base bg-card border-border/60 focus-visible:ring-primary"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShow(s => !s)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth">
                {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox className="rounded-md" /> <span className="text-muted-foreground">Remember me</span>
            </label>
            <button type="button" className="text-primary font-medium hover:underline">Forgot?</button>
          </div>

          <Button type="submit" disabled={loading} variant="hero" size="hero" className="w-full">
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground">or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" className="h-12 rounded-2xl">Google</Button>
            <Button type="button" variant="outline" className="h-12 rounded-2xl">School SSO</Button>
          </div>

          {error && (
            <div role="alert" className="rounded-2xl bg-destructive/10 border border-destructive/30 p-3 text-sm text-destructive flex items-start gap-2 animate-slide-up">
              <span className="font-bold">!</span>
              <span>{error}</span>
            </div>
          )}

          <div className="rounded-2xl bg-secondary/60 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">Demo accounts:</p>
            <p>👤 Student: <span className="font-mono text-foreground">598XXXXX</span> (any 5 digits, password = same)</p>
            <p>🛡️ Admin: <span className="font-mono text-foreground">admin / admin</span></p>
            <p>🚧 Guard: <span className="font-mono text-foreground">guard / guard</span></p>
          </div>
        </form>
      </div>
    </main>
  );
}
