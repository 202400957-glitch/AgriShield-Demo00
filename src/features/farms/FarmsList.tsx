import React, { useState, useEffect } from "react";
import { farmsAPI, cropsAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import {
  Sprout,
  Plus,
  MapPin,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
  Activity,
  Maximize2
} from "lucide-react";

interface Farm {
  id: number;
  name: string;
  size_hectares: number;
  crop_type: string;
  latitude: number;
  longitude: number;
  health_status: string;
  last_inspection: string;
  created_at: string;
}

export const FarmsList: React.FC = () => {
  const { user } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFarmId, setActiveFarmId] = useState<number | null>(null);

  // Dialog configurations
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const [cropType, setCropType] = useState("Maize");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const refreshData = async () => {
    setLoading(true);
    try {
      const farmsData = await farmsAPI.getFarms();
      const diagnosesData = await cropsAPI.getDiagnosisHistory();
      setFarms(farmsData);
      setDiagnoses(diagnosesData);
    } catch (err) {
      setError("Failed to load farms database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleOpenAdd = () => {
    setName("");
    setSize("");
    setCropType("Maize");
    setLatitude("");
    setLongitude("");
    setError("");
    setShowAddModal(true);
  };

  const handleOpenEdit = (farm: Farm) => {
    setSelectedFarm(farm);
    setName(farm.name);
    setSize(farm.size_hectares.toString());
    setCropType(farm.crop_type);
    setLatitude(farm.latitude.toString());
    setLongitude(farm.longitude.toString());
    setError("");
    setShowEditModal(true);
  };

  const handleGeoFill = (region: "uganda" | "nigeria" | "tanzania" | "ghana") => {
    const coords = {
      uganda: { lat: "0.3476", lng: "32.5825" },
      nigeria: { lat: "7.2571", lng: "5.2058" },
      tanzania: { lat: "-3.0674", lng: "37.3556" },
      ghana: { lat: "6.2208", lng: "-1.4064" },
    };
    setLatitude(coords[region].lat);
    setLongitude(coords[region].lng);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsedSize = parseFloat(size);
    const parsedLat = parseFloat(latitude);
    const parsedLng = parseFloat(longitude);

    if (isNaN(parsedSize) || isNaN(parsedLat) || isNaN(parsedLng)) {
      setError("Size and GPS coordinates must be valid numbers.");
      return;
    }

    try {
      await farmsAPI.createFarm({
        name,
        size_hectares: parsedSize,
        crop_type: cropType,
        latitude: parsedLat,
        longitude: parsedLng,
        health_status: "Healthy"
      });
      setShowAddModal(false);
      refreshData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error adding farm listing.");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarm) return;
    setError("");
    const parsedSize = parseFloat(size);
    const parsedLat = parseFloat(latitude);
    const parsedLng = parseFloat(longitude);

    if (isNaN(parsedSize) || isNaN(parsedLat) || isNaN(parsedLng)) {
      setError("Size and GPS coordinates must be valid numbers.");
      return;
    }

    try {
      await farmsAPI.updateFarm(selectedFarm.id, {
        name,
        size_hectares: parsedSize,
        crop_type: cropType,
        latitude: parsedLat,
        longitude: parsedLng
      });
      setShowEditModal(false);
      refreshData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Error updating farm details.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this farm from AgriShield monitoring?")) {
      return;
    }
    try {
      await farmsAPI.deleteFarm(id);
      refreshData();
    } catch (err) {
      alert("Failed to delete farm.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Querying farm layouts...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Farms Management</h2>
          <p className="text-xs text-muted-foreground">
            Configure geographic zones, sizes, crop categories, and inspect health status
          </p>
        </div>
        {user?.role !== "Researcher" && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95 transition-colors"
          >
            <Plus className="h-4 w-4" /> Add Monitored Farm
          </button>
        )}
      </div>

      {/* Grid of Farm Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {farms.map((farm) => {
          const farmDiagnoses = diagnoses.filter((d) => d.farm_id === farm.id);
          const isActive = activeFarmId === farm.id;

          return (
            <div
              key={farm.id}
              className={`rounded-xl border bg-card p-5 shadow-premium transition-all duration-200 ${
                isActive ? "border-primary ring-1 ring-primary/25" : "border-border hover:border-muted-foreground/30"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded text-[10px] font-bold">
                    <Sprout className="h-3 w-3" /> {farm.crop_type}
                  </span>
                  <h3 className="font-bold text-foreground mt-2">{farm.name}</h3>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                  farm.health_status === "High Risk"
                    ? "bg-destructive/10 text-destructive"
                    : farm.health_status === "Medium Risk"
                    ? "bg-amber-500/10 text-amber-500"
                    : "bg-primary/10 text-primary"
                }`}>
                  {farm.health_status === "High Risk" ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <CheckCircle className="h-3 w-3" />
                  )}
                  {farm.health_status}
                </span>
              </div>

              {/* Card Telemetry Details */}
              <div className="my-4 space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Size: <b>{farm.size_hectares} hectares</b></span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Coordinates: <b>{farm.latitude}, {farm.longitude}</b></span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Last Inspected: <b>{new Date(farm.last_inspection).toLocaleDateString()}</b></span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-border pt-4 flex items-center justify-between mt-4">
                <button
                  onClick={() => setActiveFarmId(isActive ? null : farm.id)}
                  className="flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                >
                  {isActive ? (
                    <>Hide History <ChevronUp className="h-3 w-3" /></>
                  ) : (
                    <>Inspection Logs ({farmDiagnoses.length}) <ChevronDown className="h-3 w-3" /></>
                  )}
                </button>

                {user?.role !== "Researcher" && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(farm)}
                      className="rounded p-1 hover:bg-muted text-muted-foreground hover:text-foreground"
                      title="Edit specifications"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(farm.id)}
                      className="rounded p-1 hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                      title="Delete shamba"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Expanded History Logs */}
              {isActive && (
                <div className="mt-4 border-t border-border pt-3 space-y-2 animate-fade-in-up">
                  <h4 className="text-[11px] font-bold text-foreground">Diagnostic Log History:</h4>
                  {farmDiagnoses.map((d) => (
                    <div key={d.id} className="rounded-lg bg-muted/40 p-2.5 text-[11px] border border-border/50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-foreground">{d.disease_name}</span>
                        <span className="text-[9px] text-muted-foreground">
                          {new Date(d.diagnosed_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">Symptoms: {d.symptoms}</p>
                      <div className="mt-1 flex justify-between items-center text-[9px]">
                        <span className="text-primary font-bold">Conf: {Math.round(d.confidence * 100)}%</span>
                        <span className={`px-1 rounded font-bold ${
                          d.severity === "High" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
                        }`}>
                          {d.severity} Severity
                        </span>
                      </div>
                    </div>
                  ))}
                  {farmDiagnoses.length === 0 && (
                    <p className="text-[10px] text-muted-foreground text-center py-2">
                      No inspection diagnoses have been recorded for this farm zone yet.
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {farms.length === 0 && (
          <div className="col-span-3 rounded-xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
            <Sprout className="mx-auto h-12 w-12 stroke-[1] mb-3 text-muted-foreground" />
            <h3 className="text-md font-bold text-foreground">No monitored farms found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Configure your first farm zone coordinates using the Add Monitored Farm wizard.
            </p>
          </div>
        )}
      </div>

      {/* ADD DIALOG MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-md font-bold text-foreground mb-1">Add Monitored Farm</h3>
            <p className="text-xs text-muted-foreground mb-4">Input specifications and coordinate bounds</p>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-destructive/10 p-2.5 text-xs font-semibold text-destructive border border-destructive/20">
                  {error}
                </div>
              )}

              {/* Farm Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Farm / Shamba Name</label>
                <input
                  type="text"
                  required
                  placeholder="Green Valley Crop Zone"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Crop Type & Size */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Crop Type</label>
                  <select
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="Maize">Maize (Corn)</option>
                    <option value="Cassava">Cassava (Yuca)</option>
                    <option value="Coffee">Coffee</option>
                    <option value="Cocoa">Cocoa (Chocolate)</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Rice">Rice</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Size (Hectares)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="3.5"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Latitude & Longitude */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Latitude (GPS)</label>
                  <input
                    type="text"
                    required
                    placeholder="0.3476"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Longitude (GPS)</label>
                  <input
                    type="text"
                    required
                    placeholder="32.5825"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Quick Geo Fills */}
              <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
                <p className="text-[10px] font-bold text-muted-foreground mb-2">Autofill Realistic GPS Coordinates:</p>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGeoFill("uganda")}
                    className="bg-background border border-border hover:bg-muted text-[9px] py-1 rounded font-semibold text-foreground"
                  >
                    Uganda
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGeoFill("nigeria")}
                    className="bg-background border border-border hover:bg-muted text-[9px] py-1 rounded font-semibold text-foreground"
                  >
                    Nigeria
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGeoFill("tanzania")}
                    className="bg-background border border-border hover:bg-muted text-[9px] py-1 rounded font-semibold text-foreground"
                  >
                    Tanzania
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGeoFill("ghana")}
                    className="bg-background border border-border hover:bg-muted text-[9px] py-1 rounded font-semibold text-foreground"
                  >
                    Ghana
                  </button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95"
                >
                  Add Zone
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DIALOG MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in-up">
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl">
            <h3 className="text-md font-bold text-foreground mb-1">Edit Farm Specifications</h3>
            <p className="text-xs text-muted-foreground mb-4">Modify details and dimensions</p>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-destructive/10 p-2.5 text-xs font-semibold text-destructive border border-destructive/20">
                  {error}
                </div>
              )}

              {/* Farm Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Farm / Shamba Name</label>
                <input
                  type="text"
                  required
                  placeholder="Green Valley Crop Zone"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {/* Crop Type & Size */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Crop Type</label>
                  <select
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="Maize">Maize (Corn)</option>
                    <option value="Cassava">Cassava (Yuca)</option>
                    <option value="Coffee">Coffee</option>
                    <option value="Cocoa">Cocoa (Chocolate)</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Rice">Rice</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Size (Hectares)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="3.5"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Latitude & Longitude */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Latitude (GPS)</label>
                  <input
                    type="text"
                    required
                    placeholder="0.3476"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Longitude (GPS)</label>
                  <input
                    type="text"
                    required
                    placeholder="32.5825"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default FarmsList;
