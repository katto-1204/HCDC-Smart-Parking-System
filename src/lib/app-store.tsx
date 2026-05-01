import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AREAS, type Booking, type ParkingArea } from "./parking-data";

type Role = "user" | "admin" | "guard";
type User = { id: string; name: string; role: Role };

type Ctx = {
  user: User | null;
  login: (id: string, password: string) => boolean;
  logout: () => void;
  areas: ParkingArea[];
  bookings: Booking[];
  addBooking: (b: Omit<Booking, "id" | "status">) => Booking;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: Booking["status"]) => void;
  updateAreaCapacity: (id: string, capacity: number) => void;
  toggleAreaClosed: (id: string) => void;
};

const AppCtx = createContext<Ctx | null>(null);

// Demo accounts
const ACCOUNTS: Record<string, { pw: string; name: string; role: Role }> = {
  "598-00000": { pw: "598-00000", name: "Student 598-00000", role: "user" },
  "admin": { pw: "admin", name: "Parking Admin", role: "admin" },
  "guard": { pw: "guard", name: "Gate Attendant", role: "guard" },
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { const raw = localStorage.getItem("ps_user"); return raw ? JSON.parse(raw) : null; } catch { return null; }
  });
  const [areas, setAreas] = useState<ParkingArea[]>(AREAS);
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try { const raw = localStorage.getItem("ps_bookings"); return raw ? JSON.parse(raw) : []; } catch { return []; }
  });

  useEffect(() => { localStorage.setItem("ps_bookings", JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => {
    if (user) localStorage.setItem("ps_user", JSON.stringify(user));
    else localStorage.removeItem("ps_user");
  }, [user]);

  // Simulate small live availability fluctuations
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

  const login = (id: string, password: string) => {
    const key = id.trim().toLowerCase();
    const acc = ACCOUNTS[id.trim()] || ACCOUNTS[key];
    if (acc && acc.pw === password) {
      setUser({ id: id.trim(), name: acc.name, role: acc.role });
      return true;
    }
    return false;
  };

  const logout = () => setUser(null);

  const addBooking = (b: Omit<Booking, "id" | "status">) => {
    const booking: Booking = { ...b, id: "BK-" + Math.random().toString(36).slice(2, 8).toUpperCase(), status: "upcoming" };
    setBookings(prev => [booking, ...prev]);
    setAreas(prev => prev.map(a => a.id === b.areaId ? { ...a, available: Math.max(0, a.available - 1) } : a));
    return booking;
  };

  const cancelBooking = (id: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id !== id) return b;
      setAreas(a => a.map(x => x.id === b.areaId ? { ...x, available: Math.min(x.capacity, x.available + 1) } : x));
      return { ...b, status: "cancelled" };
    }));
  };

  const updateBookingStatus = (id: string, status: Booking["status"]) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const updateAreaCapacity = (id: string, capacity: number) => {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, capacity, available: Math.min(a.available, capacity) } : a));
  };

  const toggleAreaClosed = (id: string) => {
    setAreas(prev => prev.map(a => a.id === id ? { ...a, available: a.available === 0 ? a.capacity : 0 } : a));
  };

  return (
    <AppCtx.Provider value={{ user, login, logout, areas, bookings, addBooking, cancelBooking, updateBookingStatus, updateAreaCapacity, toggleAreaClosed }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
}
