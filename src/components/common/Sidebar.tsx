import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Sprout,
  ScanEye,
  CloudSun,
  TrendingUp,
  BookOpen,
  ShieldAlert,
  LogOut,
  User,
  Compass
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    const links = [
      {
        to: "/",
        label: "Overview",
        icon: LayoutDashboard,
        roles: ["Admin", "Farmer", "Researcher"],
      },
      {
        to: "/farms",
        label: "Farms Management",
        icon: Sprout,
        roles: ["Admin", "Farmer", "Researcher"],
      },
      {
        to: "/diagnose",
        label: "AI Disease Detection",
        icon: ScanEye,
        roles: ["Admin", "Farmer"],
      },
      {
        to: "/weather",
        label: "Weather Advisor",
        icon: CloudSun,
        roles: ["Admin", "Farmer", "Researcher"],
      },
      {
        to: "/market",
        label: "Market Price Trends",
        icon: TrendingUp,
        roles: ["Admin", "Farmer", "Researcher"],
      },
      {
        to: "/research",
        label: "Research & Outbreaks",
        icon: BookOpen,
        roles: ["Admin", "Farmer", "Researcher"],
      },
    ];

    // Admin only control deck
    if (user?.role === "Admin") {
      links.push({
        to: "/admin",
        label: "Admin Panel",
        icon: ShieldAlert,
        roles: ["Admin"],
      });
    }

    return links;
  };

  const navLinks = getLinks();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex h-full w-64 flex-col border-r border-border bg-card px-4 py-6 transition-all duration-300">
      {/* Platform Branding */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Compass className="h-6 w-6 stroke-[2]" />
        </div>
        <div>
          <h1 className="text-md font-bold tracking-tight text-foreground leading-none">
            AgriShield
          </h1>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
            Africa Intelligence
          </span>
        </div>
      </div>

      {/* Navigation Options */}
      <nav className="flex-1 space-y-1.5 px-1">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`
            }
          >
            <link.icon className="h-4.5 w-4.5 stroke-[2] transition-transform duration-200 group-hover:scale-105" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* User Footer Profile & Action */}
      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-3 px-2 py-3 rounded-lg bg-muted/30 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-primary">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-foreground truncate">
              {user?.full_name || "User Profile"}
            </p>
            <p className="text-[10px] text-muted-foreground truncate capitalize">
              Role: {user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="h-4.5 w-4.5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
