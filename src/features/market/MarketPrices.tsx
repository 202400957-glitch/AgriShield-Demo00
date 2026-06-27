import React, { useState, useEffect } from "react";
import { marketAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  TrendingUp,
  MapPin,
  Calendar,
  Edit2,
  DollarSign,
  Briefcase,
  Layers,
  Activity,
  ArrowUpRight
} from "lucide-react";

interface PriceRecord {
  id: number;
  crop_name: string;
  region: string;
  price_per_kg: number;
  currency: string;
  updated_at: string;
}

export const MarketPrices: React.FC = () => {
  const { user } = useAuth();
  const [prices, setPrices] = useState<PriceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Edit forms states
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editCurrency, setEditCurrency] = useState("USD");

  const loadPrices = async () => {
    setLoading(true);
    try {
      const data = await marketAPI.getPrices();
      setPrices(data);
    } catch (err) {
      setError("Failed to fetch market pricing.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrices();
  }, []);

  const handleEditClick = (p: PriceRecord) => {
    setEditingId(p.id);
    setEditPrice(p.price_per_kg.toString());
    setEditCurrency(p.currency);
  };

  const handleUpdateSubmit = async (e: React.FormEvent, id: number) => {
    e.preventDefault();
    const parsedPrice = parseFloat(editPrice);
    if (isNaN(parsedPrice)) {
      alert("Please input a valid price decimal.");
      return;
    }

    try {
      await marketAPI.updatePrice(id, {
        price_per_kg: parsedPrice,
        currency: editCurrency,
      });
      setEditingId(null);
      loadPrices();
    } catch (err) {
      alert("Failed to update price index.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Downloading crop price indices...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Market Price Trends</h2>
          <p className="text-xs text-muted-foreground">
            Fair trade crop indices and transaction rates across major African regional centers
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold text-muted-foreground">
          <Activity className="h-3.5 w-3.5 text-primary" />
          <span>Rates updated daily</span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-xs font-semibold text-destructive border border-destructive/20">
          {error}
        </div>
      )}

      {/* Grid of pricing cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {prices.map((p) => {
          const isEditing = editingId === p.id;

          return (
            <div
              key={p.id}
              className="rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between hover:border-muted-foreground/30 transition-colors"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold">
                    {p.crop_name}
                  </span>
                  <h3 className="font-bold text-foreground mt-2 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    {p.region.split("(")[0].trim()}
                  </h3>
                  <span className="text-[10px] text-muted-foreground block">{p.region}</span>
                </div>

                {user?.role === "Admin" && !isEditing && (
                  <button
                    onClick={() => handleEditClick(p)}
                    className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                    title="Update Rate"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Price Content */}
              {isEditing ? (
                <form
                  onSubmit={(e) => handleUpdateSubmit(e, p.id)}
                  className="my-4 space-y-3 bg-muted/40 p-3 rounded-lg border border-border"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-muted-foreground">Price / kg</label>
                      <input
                        type="text"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="h-8 w-full rounded border border-border bg-background px-2 text-xs font-semibold focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-muted-foreground">Currency</label>
                      <select
                        value={editCurrency}
                        onChange={(e) => setEditCurrency(e.target.value)}
                        className="h-8 w-full rounded border border-border bg-background px-1 text-xs font-semibold focus:outline-none focus:border-primary"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="KES">KES (Sh)</option>
                        <option value="NGN">NGN (₦)</option>
                        <option value="GHS">GHS (₵)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded bg-background border border-border px-2 py-1 text-[10px] font-bold text-foreground hover:bg-muted"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-primary px-2.5 py-1 text-[10px] font-bold text-primary-foreground hover:bg-primary/95"
                    >
                      Update
                    </button>
                  </div>
                </form>
              ) : (
                <div className="my-5 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-foreground tracking-tight">
                    {p.currency === "USD" ? "$" : p.currency} {p.price_per_kg.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">/ kg</span>
                </div>
              )}

              {/* Price Footer */}
              <div className="border-t border-border pt-3.5 flex items-center justify-between text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Updated: {new Date(p.updated_at).toLocaleDateString()}
                </span>
                {!isEditing && (
                  <span className="flex items-center gap-0.5 text-primary font-bold hover:underline cursor-pointer">
                    Local Trends <ArrowUpRight className="h-3 w-3" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default MarketPrices;
