import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AREAS, type Booking, type ParkingArea } from "./parking-data";
import { DEFAULT_PRICING, type PricingConfig } from "./pricing";

type Role = "user" | "admin" | "guard";
type User = { id: string; name: string; role: Role };

export type ActivityLog = {
  id: string;
  ts: number;
  actor: string;
  action: string;
  bookingId?: string;
};

export type Vehicle = {
  id: string;
  plate: string;
  make: string;
  model: string;
  color: string;
  type: "car" | "motorcycle";
  isDefault: boolean;
};

export type PaymentMethod = {
  id: string;
  type: "card" | "gcash" | "maya" | "cash";
  label: string;
  last4?: string;
  isDefault: boolean;
};

export type Subscription = {
  id: string;
  plan: "student" | "faculty" | "visitor";
  startDate: string;
  endDate: string;
  amount: number;
  status: "active" | "expired";
};

type Ctx = {
  user: User | null;
  login: (id: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  areas: ParkingArea[];
  bookings: Booking[];
  addBooking: (b: Omit<Booking, "id" | "status">) => Booking;
  cancelBooking: (id: string) => void;
  extendBooking: (id: string, extraHours: number, extraCost: number) => void;
  updateBookingStatus: (id: string, status: Booking["status"]) => void;
  updateAreaCapacity: (id: string, capacity: number) => void;
  toggleAreaClosed: (id: string) => void;
  pricing: PricingConfig;
  updatePricing: (p: Partial<PricingConfig>) => void;
  favorites: string[];
  toggleFavorite: (areaId: string) => void;
  activity: ActivityLog[];
  logActivity: (action: string, bookingId?: string) => void;
  vehicles: Vehicle[];
  addVehicle: (v: Omit<Vehicle, "id" | "isDefault">) => void;
  removeVehicle: (id: string) => void;
  setDefaultVehicle: (id: string) => void;
  paymentMethods: PaymentMethod[];
  addPaymentMethod: (p: Omit<PaymentMethod, "id" | "isDefault">) => void;
  removePaymentMethod: (id: string) => void;
  setDefaultPayment: (id: string) => void;
  subscriptions: Subscription[];
  subscribe: (plan: Subscription["plan"], amount: number) => void;
};

const AppCtx = createContext<Ctx | null>(null);

const ACCOUNTS: Record<string, { pw: string; name: string; role: Role }> = {
  "admin": { pw: "admin", name: "Parking Admin", role: "admin" },
  "guard": { pw: "guard", name: "Gate Attendant", role: "guard" },
};

// Accept any 598XXXXX (5 digits, no dash). Password = same as id.
const STUDENT_REGEX = /^598\d{5}$/;

function loadJSON<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => loadJSON("ps_user", null));
  const [areas, setAreas] = useState<ParkingArea[]>(AREAS);
  const [bookings, setBookings] = useState<Booking[]>(() => loadJSON<Booking[]>("ps_bookings", []));
  const [pricing, setPricing] = useState<PricingConfig>(() => loadJSON("ps_pricing", DEFAULT_PRICING));
  const [favorites, setFavorites] = useState<string[]>(() => loadJSON<string[]>("ps_favs", []));
  const [activity, setActivity] = useState<ActivityLog[]>(() => loadJSON<ActivityLog[]>("ps_activity", []));
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadJSON<Vehicle[]>("ps_vehicles", [
    { id: "V-1", plate: "ABC1234", make: "Toyota", model: "Vios", color: "Silver", type: "car", isDefault: true },
  ]));
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() => loadJSON<PaymentMethod[]>("ps_pm", [
    { id: "P-1", type: "gcash", label: "GCash", last4: "1234", isDefault: true },
  ]));
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(() => loadJSON<Subscription[]>("ps_subs", []));

  useEffect(() => { localStorage.setItem("ps_bookings", JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { localStorage.setItem("ps_pricing", JSON.stringify(pricing)); }, [pricing]);
  useEffect(() => { localStorage.setItem("ps_favs", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem("ps_activity", JSON.stringify(activity.slice(0, 100))); }, [activity]);
  useEffect(() => { localStorage.setItem("ps_vehicles", JSON.stringify(vehicles)); }, [vehicles]);
  useEffect(() => { localStorage.setItem("ps_pm", JSON.stringify(paymentMethods)); }, [paymentMethods]);
  useEffect(() => { localStorage.setItem("ps_subs", JSON.stringify(subscriptions)); }, [subscriptions]);
  useEffect(() => {
    if (user) localStorage.setItem("ps_user", JSON.stringify(user));
    else localStorage.removeItem("ps_user");
  }, [user]);

  useEffect(() => {
    const t = setInterval(() => {
      setAreas(prev => prev.map(a => {
        if (a.available === 0) return a;
        const delta = Math.random() < 0.5 ? -1 : 1;
        const next = Math.max(0, Math.min(a.capacity, a.available + delta));
        return { ...a, available: next };
      }));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const logActivity = (action: string, bookingId?: string) => {
    const entry: ActivityLog = {
      id: "L-" + Math.random().toString(36).slice(2, 8),
      ts: Date.now(),
      actor: user?.name ?? "system",
      action,
      bookingId,
    };
    setActivity(prev => [entry, ...prev].slice(0, 100));
  };

  const login = (id: string, password: string): { ok: boolean; error?: string } => {
    const trimmed = id.trim();
    if (!trimmed) return { ok: false, error: "Please enter your ID" };
    if (!password) return { ok: false, error: "Please enter your password" };

    // Student: 598XXXXX (no dash). Password = same as ID.
    if (STUDENT_REGEX.test(trimmed)) {
      if (password !== trimmed) return { ok: false, error: "Password must match your ID number" };
      setUser({ id: trimmed, name: `Student ${trimmed}`, role: "user" });
      return { ok: true };
    }

    const acc = ACCOUNTS[trimmed.toLowerCase()];
    if (acc && acc.pw === password) {
      setUser({ id: trimmed, name: acc.name, role: acc.role });
      return { ok: true };
    }
    return { ok: false, error: "Invalid credentials. Use a 598XXXXX student ID, admin, or guard account." };
  };

  const logout = () => setUser(null);

  const addBooking = (b: Omit<Booking, "id" | "status">) => {
    const booking: Booking = { ...b, id: "BK-" + Math.random().toString(36).slice(2, 8).toUpperCase(), status: "upcoming" };
    setBookings(prev => [booking, ...prev]);
    setAreas(prev => prev.map(a => a.id === b.areaId ? { ...a, available: Math.max(0, a.available - 1) } : a));
    logActivity(`Booked slot at ${b.areaName}`, booking.id);
    return booking;
  };

  const cancelBooking = (id: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id !== id) return b;
      setAreas(a => a.map(x => x.id === b.areaId ? { ...x, available: Math.min(x.capacity, x.available + 1) } : x));
      return { ...b, status: "cancelled" };
    }));
    logActivity("Cancelled booking", id);
  };

  const extendBooking = (id: string, extraHours: number, extraCost: number) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, duration: b.duration + extraHours, total: b.total + extraCost } : b));
    logActivity(`Extended booking by ${extraHours}h`, id);
  };

  const updateBookingStatus = (id: string, status: Booking["status"]) => {
    setBookings(prev => prev.map(b => {
      if (b.id !== id) return b;
      if ((status === "completed" || status === "no-show") && (b.status === "active" || b.status === "upcoming")) {
        setAreas(a => a.map(x => x.id === b.areaId ? { ...x, available: Math.min(x.capacity, x.available + 1) } : x));
      }
      return { ...b, status };
    }));
    logActivity(`Set booking → ${status}`, id);
  };

  const updateAreaCapacity = (id: string, capacity: number) => {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, capacity, available: Math.min(a.available, capacity) } : a));
    logActivity(`Updated capacity for ${id} → ${capacity}`);
  };

  const toggleAreaClosed = (id: string) => {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, available: a.available === 0 ? a.capacity : 0 } : a));
    logActivity(`Toggled area ${id}`);
  };

  const updatePricing = (p: Partial<PricingConfig>) => setPricing(prev => ({ ...prev, ...p }));

  const toggleFavorite = (areaId: string) => {
    setFavorites(prev => prev.includes(areaId) ? prev.filter(x => x !== areaId) : [...prev, areaId]);
  };

  const addVehicle = (v: Omit<Vehicle, "id" | "isDefault">) => {
    const newV: Vehicle = { ...v, id: "V-" + Math.random().toString(36).slice(2, 6), isDefault: vehicles.length === 0 };
    setVehicles(prev => [...prev, newV]);
    logActivity(`Added vehicle ${v.plate}`);
  };
  const removeVehicle = (id: string) => setVehicles(prev => prev.filter(v => v.id !== id));
  const setDefaultVehicle = (id: string) => setVehicles(prev => prev.map(v => ({ ...v, isDefault: v.id === id })));

  const addPaymentMethod = (p: Omit<PaymentMethod, "id" | "isDefault">) => {
    const newP: PaymentMethod = { ...p, id: "P-" + Math.random().toString(36).slice(2, 6), isDefault: paymentMethods.length === 0 };
    setPaymentMethods(prev => [...prev, newP]);
    logActivity(`Added payment method ${p.label}`);
  };
  const removePaymentMethod = (id: string) => setPaymentMethods(prev => prev.filter(p => p.id !== id));
  const setDefaultPayment = (id: string) => setPaymentMethods(prev => prev.map(p => ({ ...p, isDefault: p.id === id })));

  const subscribe = (plan: Subscription["plan"], amount: number) => {
    const start = new Date();
    const end = new Date();
    if (plan === "visitor") end.setDate(end.getDate() + 1);
    else end.setMonth(end.getMonth() + 5);
    const sub: Subscription = {
      id: "SUB-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
      plan,
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      amount,
      status: "active",
    };
    setSubscriptions(prev => [sub, ...prev]);
    logActivity(`Subscribed to ${plan} plan (₱${amount})`);
  };

  return (
    <AppCtx.Provider value={{
      user, login, logout, areas, bookings,
      addBooking, cancelBooking, extendBooking, updateBookingStatus,
      updateAreaCapacity, toggleAreaClosed,
      pricing, updatePricing,
      favorites, toggleFavorite,
      activity, logActivity,
      vehicles, addVehicle, removeVehicle, setDefaultVehicle,
      paymentMethods, addPaymentMethod, removePaymentMethod, setDefaultPayment,
      subscriptions, subscribe,
    }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
