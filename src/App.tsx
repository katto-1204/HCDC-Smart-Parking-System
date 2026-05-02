import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/lib/app-store";
import Splash from "./pages/Splash";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Areas from "./pages/Areas";
import AreaDetail from "./pages/AreaDetail";
import Book from "./pages/Book";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import Rates from "./pages/Rates";
import ProtectedShell from "./pages/ProtectedShell";
import AdminDashboard from "./pages/AdminDashboard";
import GuardScanner from "./pages/GuardScanner";
import { RoleRoute } from "./components/RoleRoute";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Splash />} />
            <Route path="/login" element={<Login />} />
            <Route path="/app" element={<ProtectedShell><Home /></ProtectedShell>} />
            <Route path="/app/areas" element={<ProtectedShell><Areas /></ProtectedShell>} />
            <Route path="/app/areas/:id" element={<ProtectedShell><AreaDetail /></ProtectedShell>} />
            <Route path="/app/book/:id" element={<ProtectedShell><Book /></ProtectedShell>} />
            <Route path="/app/bookings" element={<ProtectedShell><MyBookings /></ProtectedShell>} />
            <Route path="/app/rates" element={<ProtectedShell><Rates /></ProtectedShell>} />
            <Route path="/app/profile" element={<ProtectedShell><Profile /></ProtectedShell>} />
            <Route path="/admin" element={<RoleRoute role="admin"><AdminDashboard /></RoleRoute>} />
            <Route path="/guard" element={<RoleRoute role="guard"><GuardScanner /></RoleRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
