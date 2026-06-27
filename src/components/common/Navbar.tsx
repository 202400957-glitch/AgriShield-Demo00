import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Sun, Moon, Bell, Search, Activity, ChevronDown } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">(
    (localStorage.getItem("theme") as "light" | "dark") || "dark"
  );
  const [showNotifications, setShowNotifications] = useState(false);

  // Apply theme class to document root
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const notifications = [
    {
      id: 1,
      title: "Outbreak Warning (East Africa)",
      desc: "Coffee Leaf Rust disease activity is rising near Kilimanjaro.",
      time: "2 hours ago",
      urgent: true,
    },
    {
      id: 2,
      title: "Market Price Alert",
      desc: "Maize prices in Western Kenya rose +4.5% this morning.",
      time: "5 hours ago",
      urgent: false,
    },
  ];

  return (
    <header className="glass-header sticky top-0 z-10 flex h-16 w-full items-center justify-between bg-card/75 px-8 border-b border-border shadow-sm">
      {/* Search Input Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search crop indices, farms, articles..."
            className="h-9 w-64 rounded-lg border border-border bg-background pl-9 pr-4 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Control Actions & User Banner */}
      <div className="flex items-center gap-4">
        {/* API / Engine Health Indicator */}
        <div className="hidden items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 text-[11px] font-semibold text-muted-foreground md:flex">
          <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
          <span>Engine Status:</span>
          <span className="text-primary font-bold">Online</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          title="Toggle Light/Dark Theme"
        >
          {theme === "dark" ? (
            <Sun className="h-4.5 w-4.5 stroke-[2]" />
          ) : (
            <Moon className="h-4.5 w-4.5 stroke-[2]" />
          )}
        </button>

        {/* Notifications Dropdown Panel */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Bell className="h-4.5 w-4.5 stroke-[2]" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-background"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 rounded-xl border border-border bg-card p-4 shadow-xl animate-fade-in-up z-50">
              <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
                <h3 className="text-xs font-bold text-foreground">Alert Hub</h3>
                <span className="text-[10px] text-primary hover:underline cursor-pointer">
                  Mark all read
                </span>
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-lg p-2.5 text-xs transition-colors ${
                      n.urgent ? "bg-destructive/10" : "bg-muted/40"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold ${n.urgent ? "text-destructive" : "text-foreground"}`}>
                        {n.title}
                      </span>
                      <span className="text-[9px] text-muted-foreground">{n.time}</span>
                    </div>
                    <p className="text-muted-foreground text-[11px] leading-relaxed">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Account Details */}
        <div className="flex items-center gap-2 border-l border-border pl-4">
          <div className="flex flex-col items-end">
            <span className="text-xs font-semibold text-foreground">
              {user?.full_name?.split(" ")[0] || "User"}
            </span>
            <span className="text-[9px] font-bold text-primary uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
};
export default Navbar;
