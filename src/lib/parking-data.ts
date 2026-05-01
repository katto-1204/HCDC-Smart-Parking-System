import northImg from "@/assets/area-north.jpg";
import southImg from "@/assets/area-south.jpg";
import eastImg from "@/assets/area-east.jpg";

export type ParkingArea = {
  id: string;
  name: string;
  zone: string;
  capacity: number;
  available: number;
  pricePerHour: number;
  image: string;
  features: string[];
  demand: "low" | "medium" | "high";
  distanceMin: number;
};

export type Booking = {
  id: string;
  areaId: string;
  areaName: string;
  date: string;
  time: string;
  duration: number;
  vehicle: string;
  total: number;
  status: "upcoming" | "active" | "completed" | "cancelled" | "no-show";
};

export const AREAS: ParkingArea[] = [
  {
    id: "north",
    name: "North Wing Garage",
    zone: "North",
    capacity: 120,
    available: 42,
    pricePerHour: 50,
    image: northImg,
    features: ["CCTV", "24/7 Security", "Covered", "EV Charging"],
    demand: "medium",
    distanceMin: 3,
  },
  {
    id: "south",
    name: "South Open Lot",
    zone: "South",
    capacity: 80,
    available: 8,
    pricePerHour: 35,
    image: southImg,
    features: ["CCTV", "Open Air", "Visitor Friendly"],
    demand: "high",
    distanceMin: 6,
  },
  {
    id: "east",
    name: "East Underground",
    zone: "East",
    capacity: 200,
    available: 0,
    pricePerHour: 60,
    image: eastImg,
    features: ["CCTV", "24/7 Security", "Underground", "Premium"],
    demand: "high",
    distanceMin: 4,
  },
];

export const getStatus = (a: ParkingArea): "available" | "limited" | "full" => {
  if (a.available === 0) return "full";
  if (a.available / a.capacity < 0.2) return "limited";
  return "available";
};

export const statusMeta = {
  available: { label: "Available", color: "bg-success", text: "text-success", ring: "ring-success/30" },
  limited: { label: "Limited", color: "bg-warning", text: "text-warning", ring: "ring-warning/30" },
  full: { label: "Full", color: "bg-destructive", text: "text-destructive", ring: "ring-destructive/30" },
};
