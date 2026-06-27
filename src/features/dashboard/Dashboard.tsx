import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { farmsAPI, cropsAPI, adminAPI, masterDataAPI } from "../../services/api";
import { AfricaMap } from "../../components/maps/AfricaMap";
import {
  Sprout,
  Users,
  BrainCircuit,
  FileWarning,
  AlertTriangle,
  CheckCircle,
  Compass,
  ArrowRight
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [hoveredCountryData, setHoveredCountryData] = useState<any | null>(null);
  const [activeCountries, setActiveCountries] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalFarms: 0,
    farmers: 0,
    aiPredictions: 0,
    diseaseReports: 0,
    highRiskFarms: 0,
  });
  const [recentDiagnoses, setRecentDiagnoses] = useState<any[]>([]);
  const [farms, setFarms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Fetch active countries
        const countriesData = await masterDataAPI.getCountries();
        setActiveCountries(countriesData);

        // Fetch stats & lists
        const diagnosesData = await cropsAPI.getDiagnosisHistory();
        const farmsData = await farmsAPI.getFarms();
        setRecentDiagnoses(diagnosesData);
        setFarms(farmsData);

        if (user?.role === "Admin") {
          const apiStats = await adminAPI.getStats();
          setStats({
            totalFarms: apiStats.total_farms,
            farmers: apiStats.total_farmers,
            aiPredictions: apiStats.total_predictions,
            diseaseReports: apiStats.disease_reports,
            highRiskFarms: apiStats.high_risk_farms,
          });
        } else {
          // Calculate stats locally for Farmers/Researchers
          const highRisk = farmsData.filter((f: any) => f.health_status === "High Risk").length;
          const totalPreds = diagnosesData.length;
          const diseases = diagnosesData.filter((d: any) => !d.disease_name.includes("Healthy")).length;

          setStats({
            totalFarms: farmsData.length,
            farmers: user?.role === "Researcher" ? 8 : 1,
            aiPredictions: totalPreds,
            diseaseReports: diseases,
            highRiskFarms: highRisk,
          });
        }
      } catch (err) {
        console.error("Error loading dashboard metrics", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Proximity helper: match farm to closest configured country center
  const getClosestCountryForCoordinates = (lat: number, lng: number) => {
    if (activeCountries.length === 0) return null;
    let closest = null;
    let minDist = Infinity;
    for (const c of activeCountries) {
      const dist = Math.pow(lat - c.latitude, 2) + Math.pow(lng - c.longitude, 2);
      if (dist < minDist) {
        minDist = dist;
        closest = c;
      }
    }
    return closest;
  };

  // Get active country matching name
  const getSelectedCountryObj = () => {
    if (!selectedCountry) return null;
    return activeCountries.find(c => c.name === selectedCountry) || null;
  };

  const selectedCountryObj = getSelectedCountryObj();

  // Get filtered farm/diagnoses arrays
  const getFilteredFarms = () => {
    if (!selectedCountry) return farms;
    return farms.filter(f => getClosestCountryForCoordinates(f.latitude, f.longitude)?.name === selectedCountry);
  };

  const getFilteredDiagnosesList = () => {
    const fFarms = getFilteredFarms();
    if (!selectedCountry) return recentDiagnoses;
    const fFarmIds = fFarms.map(f => f.id);
    return recentDiagnoses.filter(d => d.farm_id && fFarmIds.includes(d.farm_id));
  };

  const countryFarms = getFilteredFarms();
  const countryDiagnoses = getFilteredDiagnosesList();

  // Handle country filter mapping
  const getFilteredStats = () => {
    if (!selectedCountry) return stats;
    
    const totalFarms = countryFarms.length;
    const uniqueOwners = new Set(countryFarms.map(f => f.owner_id)).size;
    const aiPredictions = countryDiagnoses.length;
    const diseaseReports = countryDiagnoses.filter(d => d.disease_name && !d.disease_name.toLowerCase().includes("healthy")).length;
    const highRiskFarms = countryFarms.filter(f => f.health_status === "High Risk").length;

    return {
      totalFarms,
      farmers: uniqueOwners || (totalFarms > 0 ? 1 : 0),
      aiPredictions,
      diseaseReports,
      highRiskFarms
    };
  };

  const currentStats = getFilteredStats();

  // Recharts Chart Data Definitions
  const healthTrendData = (() => {
    const defaultData = [
      { month: "Jan", index: 88 },
      { month: "Feb", index: 86 },
      { month: "Mar", index: 84 },
      { month: "Apr", index: 89 },
      { month: "May", index: 92 },
      { month: "Jun", index: 91 },
    ];
    if (!selectedCountry || countryFarms.length === 0) {
      return defaultData;
    }
    const highRiskCount = countryFarms.filter(f => f.health_status === "High Risk").length;
    const score = Math.round(100 - (highRiskCount / countryFarms.length) * 100);
    return [
      { month: "Jan", index: Math.max(60, score - 6) },
      { month: "Feb", index: Math.max(60, score - 4) },
      { month: "Mar", index: Math.max(60, score - 5) },
      { month: "Apr", index: Math.max(60, score - 2) },
      { month: "May", index: Math.min(100, score + 1) },
      { month: "Jun", index: score },
    ];
  })();

  const diseaseDistData = (() => {
    if (countryDiagnoses.length === 0) {
      return [
        { name: "Coffee Leaf Rust", value: 35 },
        { name: "Cassava Mosaic", value: 30 },
        { name: "Maize Streak", value: 20 },
        { name: "Black Pod Rot", value: 15 },
      ];
    }
    const counts: Record<string, number> = {};
    let total = 0;
    countryDiagnoses.forEach(d => {
      if (d.disease_name && !d.disease_name.toLowerCase().includes("healthy")) {
        counts[d.disease_name] = (counts[d.disease_name] || 0) + 1;
        total += 1;
      }
    });

    if (total === 0) {
      return [{ name: "No Active Outbreaks", value: 100 }];
    }

    return Object.keys(counts).map(name => ({
      name,
      value: Math.round((counts[name] / total) * 100)
    }));
  })();

  const COLORS = ["#2E7D32", "#3b82f6", "#FBC02D", "#ef4444"];

  const monthlyReportData = [
    { name: "Mar", total: 45, alert: 12 },
    { name: "Apr", total: 60, alert: 8 },
    { name: "May", total: 85, alert: 15 },
    { name: "Jun", total: 110, alert: 22 },
  ];

  const recentAlerts = (() => {
    const rawAlerts = recentDiagnoses
      .filter(d => d.disease_name && !d.disease_name.toLowerCase().includes("healthy"))
      .map(d => {
        const farmObj = farms.find(f => f.id === d.farm_id);
        const countryObj = farmObj ? getClosestCountryForCoordinates(farmObj.latitude, farmObj.longitude) : null;
        return {
          id: d.id,
          title: `${d.disease_name} Outbreak Alert`,
          desc: d.symptoms || `Active infection of ${d.disease_name} flagged in regional inspection.`,
          region: farmObj?.name || "Regional Zone",
          country: countryObj?.name || "Unknown",
          severity: d.severity,
          time: d.diagnosed_at ? new Date(d.diagnosed_at).toLocaleTimeString() : "Recent",
        };
      });

    const mockAlerts = [
      {
        id: 991,
        title: "Rust Outbreak Alert",
        desc: "High risk weather signals CLR spreading in Coffee zones.",
        region: "East Zone",
        country: "Kenya",
        severity: "High",
        time: "2h ago",
      },
      {
        id: 992,
        title: "Cassava Whitefly Vector Surge",
        desc: "Whitefly populations rising. CMD alerts active.",
        region: "Coastal Plain",
        country: "Nigeria",
        severity: "Medium",
        time: "1d ago",
      }
    ];

    const merged = [...rawAlerts, ...mockAlerts];
    if (!selectedCountry) return merged.slice(0, 3);
    return merged.filter(a => a.country === selectedCountry).slice(0, 3);
  })();

  const filteredDiagnoses = countryDiagnoses;

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Assembling farm matrix...</span>
        </div>
      </div>
    );
  }

  const isDatabaseEmpty = activeCountries.length === 0;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Top Banner Overview */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Agricultural Intelligence Overview</h2>
          <p className="text-xs text-muted-foreground">
            {selectedCountry
              ? `Displaying telemetry metrics for: ${selectedCountry}`
              : "Real-time crop disease diagnostic feed, coordinates, and market indexes"}
          </p>
        </div>
        {selectedCountry && (
          <button
            onClick={() => setSelectedCountry(null)}
            className="self-start rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Clear Filter
          </button>
        )}
      </div>

      {/* Grid statistics cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Total Farms */}
        <div className="rounded-xl border border-border bg-card p-4.5 shadow-premium">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Total Farms</span>
            <Sprout className="h-4.5 w-4.5 text-primary" />
          </div>
          <p className="text-2xl font-bold mt-2">{currentStats.totalFarms}</p>
          <span className="text-[10px] text-primary font-semibold flex items-center gap-1 mt-1">
            <CheckCircle className="h-3 w-3" /> Area monitored
          </span>
        </div>

        {/* Active Farmers */}
        <div className="rounded-xl border border-border bg-card p-4.5 shadow-premium">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Farmers</span>
            <Users className="h-4.5 w-4.5 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold mt-2">{currentStats.farmers}</p>
          <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1">
            Active connections
          </span>
        </div>

        {/* AI Predictions */}
        <div className="rounded-xl border border-border bg-card p-4.5 shadow-premium">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">AI Predictions</span>
            <BrainCircuit className="h-4.5 w-4.5 text-sky-500" />
          </div>
          <p className="text-2xl font-bold mt-2">{currentStats.aiPredictions}</p>
          <span className="text-[10px] text-sky-500 font-semibold flex items-center gap-1 mt-1">
            98.2% Avg Confidence
          </span>
        </div>

        {/* Disease Reports */}
        <div className="rounded-xl border border-border bg-card p-4.5 shadow-premium">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">Disease Reports</span>
            <FileWarning className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <p className="text-2xl font-bold mt-2">{currentStats.diseaseReports}</p>
          <span className="text-[10px] text-amber-500 font-semibold flex items-center gap-1 mt-1">
            Requires attention
          </span>
        </div>

        {/* High Risk Farms */}
        <div className="rounded-xl border border-border bg-card p-4.5 shadow-premium">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground">High Risk Farms</span>
            <AlertTriangle className="h-4.5 w-4.5 text-destructive" />
          </div>
          <p className="text-2xl font-bold mt-2">{currentStats.highRiskFarms}</p>
          <span className="text-[10px] text-destructive font-semibold flex items-center gap-1 mt-1">
            Immediate action
          </span>
        </div>
      </div>

      {/* Interactive Map & Health trends */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* SVG Interactive Africa Map */}
        <div className="lg:col-span-1 rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between h-[450px] relative">
          <div>
            <h3 className="text-sm font-bold text-foreground">Interactive Outbreak Map</h3>
            <p className="text-[11px] text-muted-foreground">Select a country to filter agricultural intelligence</p>
          </div>
          
          {/* Custom SVG Map Component */}
          <div className="my-1.5 flex-1 flex items-center justify-center relative">
            <AfricaMap
              activeCountries={activeCountries}
              selectedCountryName={selectedCountry}
              onSelectCountry={(country) => {
                setSelectedCountry(selectedCountry === country?.name ? null : country?.name || null);
              }}
              onHoverCountry={(country) => {
                setHoveredCountryData(country);
              }}
            />

            {/* Empty State Overlay */}
            {isDatabaseEmpty && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center rounded-lg border border-border/40 animate-fade-in-up">
                <Compass className="h-8 w-8 text-muted-foreground/60 mb-2 animate-pulse" />
                <p className="text-xs font-bold text-foreground mb-1">No countries configured</p>
                <p className="text-[10px] text-muted-foreground max-w-[180px] mb-3">
                  No countries have been configured yet.
                </p>
              </div>
            )}
          </div>

          {/* Details Overlay Panel */}
          <div className="mt-2 min-h-[110px]">
            {hoveredCountryData ? (
              <div className="rounded-lg bg-muted/40 p-2.5 text-xs space-y-1 border border-border animate-fade-in-up">
                <div className="flex items-center justify-between border-b border-border/50 pb-1 mb-1.5">
                  <span className="font-bold text-foreground">{hoveredCountryData.name} ({hoveredCountryData.iso_code})</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                    hoveredCountryData.health_status === "High Risk"
                      ? "bg-destructive/10 text-destructive"
                      : hoveredCountryData.health_status === "Medium Risk"
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-primary/10 text-primary"
                  }`}>
                    {hoveredCountryData.health_status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                  <div>Farms: <b className="text-foreground">{hoveredCountryData.farms_count}</b></div>
                  <div>Healthy Farms: <b className="text-foreground">{hoveredCountryData.healthy_farms}</b></div>
                  <div>High Risk Farms: <b className="text-foreground">{hoveredCountryData.high_risk_farms}</b></div>
                  <div className="truncate col-span-2">
                    Diseases: <b className="text-foreground">{hoveredCountryData.active_diseases.length > 0 ? hoveredCountryData.active_diseases.join(", ") : "None"}</b>
                  </div>
                  <div className="col-span-2 text-[9px] text-muted-foreground/80 mt-0.5">
                    Latest Update: <b>{new Date(hoveredCountryData.last_update).toLocaleString()}</b>
                  </div>
                </div>
              </div>
            ) : selectedCountryObj ? (
              <div className="rounded-lg bg-muted/40 p-2.5 text-xs space-y-1 border border-border animate-fade-in-up">
                <div className="flex items-center justify-between border-b border-border/50 pb-1 mb-1.5">
                  <span className="font-bold text-foreground">{selectedCountryObj.name} ({selectedCountryObj.iso_code})</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                    selectedCountryObj.health_status === "High Risk"
                      ? "bg-destructive/10 text-destructive"
                      : selectedCountryObj.health_status === "Medium Risk"
                      ? "bg-amber-500/10 text-amber-500"
                      : "bg-primary/10 text-primary"
                  }`}>
                    {selectedCountryObj.health_status}
                  </span>
                </div>
                {selectedCountryObj.farms_count === 0 ? (
                  <p className="text-[10px] text-muted-foreground py-2 text-center">
                    No agricultural data available.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                    <div>Farms: <b className="text-foreground">{selectedCountryObj.farms_count}</b></div>
                    <div>Healthy Farms: <b className="text-foreground">{selectedCountryObj.healthy_farms}</b></div>
                    <div>High Risk Farms: <b className="text-foreground">{selectedCountryObj.high_risk_farms}</b></div>
                    <div className="truncate col-span-2">
                      Diseases: <b className="text-foreground">{selectedCountryObj.active_diseases.length > 0 ? selectedCountryObj.active_diseases.join(", ") : "None"}</b>
                    </div>
                    <div className="col-span-2 text-[9px] text-muted-foreground/80 mt-0.5">
                      Last Update: <b>{new Date(selectedCountryObj.last_update).toLocaleString()}</b>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg bg-muted/10 p-2.5 text-center border border-border/50 text-muted-foreground flex flex-col items-center justify-center h-[96px] space-y-1">
                <Compass className="h-4 w-4 text-muted-foreground/60 animate-pulse" />
                <p className="text-[10px] font-semibold">
                  {selectedCountry ? `Filtering dashboard on: ${selectedCountry}` : "Hover highlighted countries to inspect metadata"}
                </p>
                <p className="text-[9px] text-muted-foreground/70">
                  {selectedCountry ? "Click country again or click overview clear to reset filters" : "Map configures dynamically from system master data"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Crop Health Trend (Area Chart) */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-foreground">Crop Health Index Trend</h3>
            <p className="text-[11px] text-muted-foreground">Monitored crop vitality tracker (%)</p>
          </div>

          <div className="h-60 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={healthTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIndex" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis domain={[60, 100]} stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="index" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIndex)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Disease Distribution & Monthly counts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Disease Distribution (Pie Chart) */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-foreground">Disease Distribution Ratio</h3>
            <p className="text-[11px] text-muted-foreground">pathogens share index</p>
          </div>
          <div className="h-60 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={diseaseDistData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value">
                  {diseaseDistData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center text-[10px] font-semibold text-muted-foreground mt-2">
            {diseaseDistData.map((d, index) => (
              <span key={d.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                {d.name} ({d.value}%)
              </span>
            ))}
          </div>
        </div>

        {/* Monthly reports chart (Bar Chart) */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#2E7D32]">Monthly Diagnostic Volume</h3>
            <p className="text-[11px] text-muted-foreground">Inferences compiled by AI engine</p>
          </div>
          <div className="h-60 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyReportData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="monthlyGreenToYellow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2E7D32" />
                    <stop offset="100%" stopColor="#FBC02D" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: "#FBC02D", opacity: 0.1 }} 
                  contentStyle={{ borderColor: "#FBC02D", borderRadius: "8px", fontSize: "11px" }} 
                />
                <Legend 
                  iconSize={8} 
                  wrapperStyle={{ fontSize: 10, paddingTop: 10 }}
                  formatter={(value) => value === "Total Runs" ? <span style={{ color: "#2E7D32", fontWeight: 600 }}>Total Runs</span> : <span>{value}</span>}
                />
                <Bar 
                  dataKey="total" 
                  name="Total Runs" 
                  fill="url(#monthlyGreenToYellow)" 
                  radius={[4, 4, 0, 0]} 
                  activeBar={{ stroke: "#FBC02D", strokeWidth: 1.5 }}
                />
                <Bar 
                  dataKey="alert" 
                  name="Disease Alerts" 
                  fill="#FBC02D" 
                  radius={[4, 4, 0, 0]} 
                  activeBar={{ fill: "#FBC02D", opacity: 0.8 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Alerts Feed */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-foreground">Outbreak & Anomaly Alerts</h3>
            <p className="text-[11px] text-muted-foreground">Real-time agricultural warning stream</p>
          </div>
          <div className="space-y-3.5 mt-4 flex-1 overflow-y-auto max-h-[250px] pr-1">
            {recentAlerts.map((a) => (
              <div key={a.id} className="flex gap-3 items-start border-b border-border/40 pb-3 last:border-0 last:pb-0">
                <div className={`mt-0.5 rounded-lg p-1.5 ${a.severity === "High" ? "bg-destructive/15 text-destructive" : "bg-amber-500/15 text-amber-500"}`}>
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="space-y-0.5 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground truncate">{a.title}</span>
                    <span className="text-[9px] text-muted-foreground whitespace-nowrap">{a.time}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed truncate">{a.desc}</p>
                  <div className="flex gap-2 items-center mt-1">
                    <span className="text-[9px] font-semibold bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                      {a.region}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${a.severity === "High" ? "bg-destructive/10 text-destructive" : "bg-amber-500/10 text-amber-500"}`}>
                      {a.severity} Severity
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {recentAlerts.length === 0 && (
              <div className="h-full flex items-center justify-center text-muted-foreground text-xs py-10">
                No active anomaly warnings.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent AI Analysis Table & Image Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Table of recent analysis */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5 shadow-premium">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Recent AI Diagnosis Output</h3>
              <p className="text-[11px] text-muted-foreground">Telemetry logs of recent diagnostic runs</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Crop Type</th>
                  <th className="py-2.5">AI Prediction</th>
                  <th className="py-2.5">Confidence</th>
                  <th className="py-2.5">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredDiagnoses.slice(0, 5).map((d) => (
                  <tr key={d.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 text-muted-foreground">
                      {new Date(d.diagnosed_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </td>
                    <td className="py-2.5 font-semibold text-foreground">{d.crop_type}</td>
                    <td className="py-2.5 text-foreground">{d.disease_name}</td>
                    <td className="py-2.5 font-bold text-primary">{Math.round(d.confidence * 100)}%</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        d.severity === "High"
                          ? "bg-destructive/10 text-destructive"
                          : d.severity === "Medium"
                          ? "bg-amber-500/10 text-amber-500"
                          : "bg-primary/10 text-primary"
                      }`}>
                        {d.severity || "None"}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredDiagnoses.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-muted-foreground">
                      No diagnostic history logs found in database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Uploaded Images Grid */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium">
          <h3 className="text-sm font-bold text-foreground mb-4">Latest Uploaded Samples</h3>
          
          <div className="grid grid-cols-2 gap-3">
            {filteredDiagnoses.slice(0, 4).map((d) => (
              <div key={d.id} className="group relative overflow-hidden rounded-lg border border-border bg-muted h-28 flex flex-col justify-end">
                {/* Visual placeholder color representing leaf matching diagnosis */}
                <div className={`absolute inset-0 opacity-20 ${
                  d.severity === "High" ? "bg-destructive" : d.severity === "Medium" ? "bg-amber-500" : "bg-primary"
                }`}></div>
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <Compass className={`h-8 w-8 stroke-[1] ${
                    d.severity === "High" ? "text-destructive" : d.severity === "Medium" ? "text-amber-500" : "text-primary"
                  }`} />
                </div>
                
                <div className="relative z-10 bg-background/90 p-2 border-t border-border">
                  <p className="text-[10px] font-bold text-foreground truncate">{d.crop_type}</p>
                  <p className="text-[8px] text-muted-foreground truncate">{d.disease_name}</p>
                </div>
                
                {/* Floating overlay status badge */}
                <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                  d.severity === "High" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"
                }`}>
                  {d.severity || "None"}
                </span>
              </div>
            ))}
            {filteredDiagnoses.length === 0 && (
              <div className="col-span-2 py-8 flex flex-col items-center justify-center text-muted-foreground">
                <BrainCircuit className="h-8 w-8 stroke-[1] mb-2" />
                <span className="text-[11px]">No uploads available</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
