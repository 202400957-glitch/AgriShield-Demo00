import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Compass, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "Authentication failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = (role: "admin" | "farmer" | "researcher") => {
    setEmail(`${role}@agrishield.org`);
    setPassword(`${role}123`);
  };

  return (
    <div className="flex min-h-screen w-screen bg-background text-foreground items-center justify-center p-4">
      {/* Visual background elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full filter blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/5 rounded-full filter blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md space-y-6 animate-fade-in-up">
        {/* App Logo */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3">
            <Compass className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Access the AgriShield Africa intelligence network
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-premium">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-xs font-semibold text-destructive border border-destructive/20">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-semibold text-muted-foreground">
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-muted-foreground">
                  Password
                </label>
                <span className="text-[11px] text-primary hover:underline cursor-pointer">
                  Forgot?
                </span>
              </div>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/95 focus:outline-none disabled:opacity-50 transition-colors text-sm mt-2"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill Buttons (Extremely helpful for development and evaluation!) */}
          <div className="mt-6 border-t border-border pt-4">
            <p className="text-[11px] font-semibold text-muted-foreground text-center mb-3">
              Developer Demo Accounts (Auto-Seeded)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleFillDemo("farmer")}
                className="rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-[10px] font-semibold text-foreground hover:bg-muted transition-colors text-center"
              >
                Farmer Demo
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo("researcher")}
                className="rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-[10px] font-semibold text-foreground hover:bg-muted transition-colors text-center"
              >
                Researcher
              </button>
              <button
                type="button"
                onClick={() => handleFillDemo("admin")}
                className="rounded-lg border border-border bg-muted/30 px-2 py-1.5 text-[10px] font-semibold text-foreground hover:bg-muted transition-colors text-center"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};
export default Login;
