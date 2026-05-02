import { Navigate } from "react-router-dom";
import { useApp } from "@/lib/app-store";
import { ReactNode } from "react";

export function RoleRoute({ role, children }: { role: "user" | "admin" | "guard"; children: ReactNode }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    const home = user.role === "admin" ? "/admin" : user.role === "guard" ? "/guard" : "/app";
    return <Navigate to={home} replace />;
  }
  return <>{children}</>;
}
