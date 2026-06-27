import React, { useState, useEffect } from "react";
import { adminAPI, masterDataAPI } from "../../services/api";
import {
  ShieldAlert,
  Users,
  Sprout,
  Activity,
  History,
  Lock,
  BookOpen,
  Cpu,
  Trash2,
  Edit2,
  RefreshCcw,
  CheckCircle,
  XCircle,
  ToggleLeft,
  Globe,
  Plus
} from "lucide-react";

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "users" | "farms" | "diseases" | "logs" | "model" | "permissions" | "countries"
  >("users");
  
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [modelStatus, setModelStatus] = useState<any | null>(null);
  const [permissions, setPermissions] = useState<any | null>(null);
  const [countries, setCountries] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Country creation form states
  const [cName, setCName] = useState("");
  const [cIso, setCIso] = useState("");
  const [cLat, setCLat] = useState("");
  const [cLng, setCLng] = useState("");
  const [cActive, setCActive] = useState(true);

  const loadAdminTelemetry = async () => {
    setLoading(true);
    setError("");
    try {
      const usersData = await adminAPI.getUsers();
      const logsData = await adminAPI.getLogs();
      const statusData = await adminAPI.getModelStatus();
      const permissionsData = await adminAPI.getPermissions();
      const countriesData = await masterDataAPI.getAdminCountries();
      
      setUsers(usersData);
      setLogs(logsData);
      setModelStatus(statusData);
      setPermissions(permissionsData);
      setCountries(countriesData);
    } catch (err: any) {
      setError("Failed to fetch admin panels statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminTelemetry();
  }, []);

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      loadAdminTelemetry(); // Reload list
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to update user role.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Synchronizing control decks...</span>
        </div>
      </div>
    );
  }

  // Pre-coded disease database dictionary for the encyclopedia tab
  const diseaseDB = [
    {
      id: 1,
      crop: "Coffee",
      name: "Coffee Leaf Rust (CLR)",
      pathogen: "Hemileia vastatrix",
      severity: "High",
      treatments: "Copper preventive fungicides, prunings to lower shade humidity, or plant Batian mutants."
    },
    {
      id: 2,
      crop: "Cassava",
      name: "Cassava Mosaic Disease (CMD)",
      pathogen: "Gemini virus (whitefly vector)",
      severity: "High",
      treatments: "Clean stem selections, vector suppressions, or TME 419 resistant configurations."
    },
    {
      id: 3,
      crop: "Maize",
      name: "Maize Streak Virus (MSV)",
      pathogen: "Gemini virus (leafhopper vector)",
      severity: "Medium",
      treatments: "Early weed clearances, hybrid selection, or insecticide sprays against hopper vectors."
    },
    {
      id: 4,
      crop: "Cocoa",
      name: "Black Pod Rot",
      pathogen: "Phytophthora palmivora",
      severity: "High",
      treatments: "Periodic pod collections, proper pruning for light penetration, copper treatments."
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Admin System Console</h2>
          <p className="text-xs text-muted-foreground">
            Control user access roles, analyze neural network telemetry, inspect transaction audits, and permissions
          </p>
        </div>
        <button
          onClick={loadAdminTelemetry}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title="Reload Console"
        >
          <RefreshCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: "users", label: "User Accounts", icon: Users },
          { id: "countries", label: "Country Configurations", icon: Globe, idAttr: "admin-tab-bypass" },
          { id: "diseases", label: "Disease Database", icon: BookOpen },
          { id: "logs", label: "System Audit Logs", icon: History },
          { id: "model", label: "AI Model Telemetry", icon: Cpu },
          { id: "permissions", label: "Role Permissions", icon: Lock },
        ].map((tab) => (
          <button
            key={tab.id}
            id={tab.idAttr}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: USER MANAGEMENT */}
      {activeTab === "users" && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium">
          <h3 className="text-sm font-bold text-foreground mb-4">User Accounts Database</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email Address</th>
                  <th className="py-3">Active Role</th>
                  <th className="py-3">Created Date</th>
                  <th className="py-3 text-right">Adjust Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 font-semibold text-foreground">{u.full_name}</td>
                    <td className="py-3 text-muted-foreground">{u.email}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === "Admin"
                          ? "bg-destructive/10 text-destructive"
                          : u.role === "Researcher"
                          ? "bg-sky-500/10 text-sky-500"
                          : "bg-primary/10 text-primary"
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="rounded border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground focus:outline-none focus:border-primary"
                      >
                        <option value="Farmer">Farmer</option>
                        <option value="Researcher">Researcher</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DISEASE DATABASE */}
      {activeTab === "diseases" && (
        <div className="grid gap-6 sm:grid-cols-2">
          {diseaseDB.map((d) => (
            <div key={d.id} className="rounded-xl border border-border bg-card p-5 shadow-premium space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{d.crop} Pathogen</span>
                  <h4 className="font-bold text-foreground mt-0.5">{d.name}</h4>
                </div>
                <span className="bg-destructive/10 text-destructive text-[10px] font-bold px-2 py-0.5 rounded">
                  {d.severity} Risk
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Scientific Classification</span>
                <p className="text-foreground italic">{d.pathogen}</p>
              </div>
              <div className="space-y-1 text-xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Advisory Guidelines</span>
                <p className="text-muted-foreground leading-relaxed">{d.treatments}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: SYSTEM LOGS */}
      {activeTab === "logs" && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-foreground">Transaction Audit Log Stream</h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-2.5 py-0.5 text-[10px] font-bold">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping"></span> Live Streaming
            </span>
          </div>

          <div className="rounded-lg bg-black/5 p-4 border border-border/50 max-h-[350px] overflow-y-auto font-mono text-[11px] space-y-2 dark:bg-black/40">
            {logs.map((log, index) => (
              <div key={index} className="flex items-start gap-3 text-muted-foreground hover:text-foreground">
                <span className="text-primary font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className="text-sky-500 font-semibold">[{log.module}]</span>
                <span className="flex-1 leading-relaxed text-foreground/80">{log.message}</span>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-center text-muted-foreground py-6">No audit records logged yet.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: AI MODEL STATUS */}
      {activeTab === "model" && modelStatus && (
        <div className="grid gap-6 md:grid-cols-3 animate-fade-in-up">
          {/* General Model Metrics */}
          <div className="md:col-span-2 rounded-xl border border-border bg-card p-5.5 shadow-premium space-y-4">
            <h3 className="text-sm font-bold text-foreground">AI Neural Network Details</h3>
            
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Engine Classification</span>
                <span className="font-bold text-foreground mt-0.5 block">{modelStatus.engine_name}</span>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Engine Version</span>
                <span className="font-bold text-foreground mt-0.5 block">{modelStatus.version}</span>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Inference Speed</span>
                <span className="font-bold text-primary mt-0.5 block">{modelStatus.average_latency_ms} ms</span>
              </div>
              <div className="rounded-lg bg-muted/40 p-3 border border-border/50">
                <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Precision Rating</span>
                <span className="font-bold text-primary mt-0.5 block">{Math.round(modelStatus.validation_accuracy * 1000) / 10}%</span>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Engine Device Hardware</span>
              <p className="text-foreground font-semibold">{modelStatus.active_device}</p>
            </div>
            
            <div className="space-y-1 text-xs">
              <span className="text-[10px] font-bold text-muted-foreground uppercase font-sans">Retrained Timestamp</span>
              <p className="text-muted-foreground">{new Date(modelStatus.last_retrained).toLocaleString()}</p>
            </div>
          </div>

          {/* Model Status controls */}
          <div className="rounded-xl border border-border bg-card p-5.5 shadow-premium flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-foreground">Outbreak Settings</h3>
              
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-muted-foreground">Confidence Threshold</span>
                  <span className="font-bold text-primary">{Math.round(modelStatus.outbreak_alert_threshold * 100)}%</span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: "85%" }}></div>
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  Alert reports will fire automatically when diagnosis confidence scores exceed this setting.
                </p>
              </div>
            </div>
            
            <div className="border-t border-border pt-4 mt-4">
              <button className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/95 text-xs">
                Sync Model weights
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ROLE PERMISSIONS */}
      {activeTab === "permissions" && permissions && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium">
          <h3 className="text-sm font-bold text-foreground mb-4">RBAC Authorization Mapping</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="py-2.5">Scope Module</th>
                  <th className="py-2.5 text-center">Farmer Role</th>
                  <th className="py-2.5 text-center">Researcher Role</th>
                  <th className="py-2.5 text-center">Administrator Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { module: "Add / Edit / Delete Farms", farmer: true, researcher: false, admin: true },
                  { module: "Upload crop leaf diagnosis", farmer: true, researcher: false, admin: true },
                  { module: "Review global diagnostics history", farmer: false, researcher: true, admin: true },
                  { module: "Publish regional outbreak articles", farmer: false, researcher: true, admin: true },
                  { module: "Update market pricing card", farmer: false, researcher: false, admin: true },
                  { module: "Control account roles & suspend", farmer: false, researcher: false, admin: true },
                ].map((row) => (
                  <tr key={row.module} className="hover:bg-muted/10">
                    <td className="py-3 font-semibold text-foreground">{row.module}</td>
                    <td className="py-3 text-center">
                      {row.farmer ? (
                        <span className="inline-block rounded-full bg-primary/10 p-1 text-primary">
                          <CheckCircle className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-destructive/10 p-1 text-destructive">
                          <XCircle className="h-4 w-4" />
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {row.researcher ? (
                        <span className="inline-block rounded-full bg-primary/10 p-1 text-primary">
                          <CheckCircle className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-destructive/10 p-1 text-destructive">
                          <XCircle className="h-4 w-4" />
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {row.admin ? (
                        <span className="inline-block rounded-full bg-primary/10 p-1 text-primary">
                          <CheckCircle className="h-4 w-4" />
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-destructive/10 p-1 text-destructive">
                          <XCircle className="h-4 w-4" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: COUNTRY CONFIGURATIONS */}
      {activeTab === "countries" && (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Countries List */}
          <div className="md:col-span-2 rounded-xl border border-border bg-card p-5 shadow-premium">
            <h3 className="text-sm font-bold text-foreground mb-4">Configured Countries</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-semibold">
                    <th className="py-2.5">Name</th>
                    <th className="py-2.5">ISO</th>
                    <th className="py-2.5">Latitude</th>
                    <th className="py-2.5">Longitude</th>
                    <th className="py-2.5 text-center">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {countries.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/10 transition-colors">
                      <td className="py-3 font-semibold text-foreground">{c.name}</td>
                      <td className="py-3 text-muted-foreground">{c.iso_code}</td>
                      <td className="py-3 text-muted-foreground">{c.latitude}</td>
                      <td className="py-3 text-muted-foreground">{c.longitude}</td>
                      <td className="py-3 text-center">
                        <button
                          onClick={async () => {
                            try {
                              await masterDataAPI.updateCountry(c.id, { is_active: !c.is_active });
                              loadAdminTelemetry();
                            } catch (err: any) {
                              alert("Failed to toggle country status.");
                            }
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-colors ${
                            c.is_active
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "bg-muted text-muted-foreground hover:bg-muted/80"
                          }`}
                        >
                          {c.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={async () => {
                            if (confirm(`Are you sure you want to remove ${c.name}?`)) {
                              try {
                                await masterDataAPI.deleteCountry(c.id);
                                loadAdminTelemetry();
                              } catch (err: any) {
                                alert("Failed to delete country.");
                              }
                            }
                          }}
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                          title="Remove Country"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {countries.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-muted-foreground">
                        No countries configured. Use the form to configure your first country.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Country Form */}
          <div className="rounded-xl border border-border bg-card p-5.5 shadow-premium space-y-4 h-fit">
            <h3 className="text-sm font-bold text-foreground">Configure New Country</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!cName || !cIso || !cLat || !cLng) {
                  alert("Please fill in all country fields.");
                  return;
                }
                try {
                  await masterDataAPI.createCountry({
                    name: cName,
                    iso_code: cIso,
                    latitude: parseFloat(cLat),
                    longitude: parseFloat(cLng),
                    is_active: cActive,
                    workflow_status: "Approved"
                  });
                  // Clear form
                  setCName("");
                  setCIso("");
                  setCLat("");
                  setCLng("");
                  setCActive(true);
                  loadAdminTelemetry();
                } catch (err: any) {
                  alert(err.response?.data?.detail || "Failed to configure country.");
                }
              }}
              className="space-y-3.5 text-xs"
            >
              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Country Name</label>
                <input
                  type="text"
                  placeholder="e.g. Kenya"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full rounded border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">ISO 3166-1 Alpha-2 Code</label>
                <input
                  type="text"
                  placeholder="e.g. KE"
                  maxLength={2}
                  value={cIso}
                  onChange={(e) => setCIso(e.target.value.toUpperCase())}
                  className="w-full rounded border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="e.g. -1.29"
                    value={cLat}
                    onChange={(e) => setCLat(e.target.value)}
                    className="w-full rounded border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Longitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    placeholder="e.g. 36.82"
                    value={cLng}
                    onChange={(e) => setCLng(e.target.value)}
                    className="w-full rounded border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="country-active"
                  checked={cActive}
                  onChange={(e) => setCActive(e.target.checked)}
                  className="rounded border-border bg-background text-primary focus:ring-0 h-4 w-4"
                />
                <label htmlFor="country-active" className="font-semibold text-muted-foreground cursor-pointer">
                  Mark as Active immediately
                </label>
              </div>

              <button
                type="submit"
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/95 transition-colors"
              >
                <Plus className="h-4 w-4" /> Add Country outline
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;
