import React, { useState, useEffect } from "react";
import { farmsAPI, weatherAPI } from "../../services/api";
import {
  CloudSun,
  Droplets,
  Thermometer,
  Sprout,
  Compass,
  AlertTriangle,
  Info,
  Layers,
  CheckCircle,
  Wind
} from "lucide-react";

export const WeatherAdvisor: React.FC = () => {
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");
  const [selectedFarm, setSelectedFarm] = useState<any | null>(null);
  
  const [weather, setWeather] = useState<any | null>(null);
  const [advice, setAdvice] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFarms = async () => {
      try {
        const data = await farmsAPI.getFarms();
        setFarms(data);
        if (data.length > 0) {
          setSelectedFarmId(data[0].id.toString());
          setSelectedFarm(data[0]);
        }
      } catch (err) {
        console.error("Failed to load farms", err);
      }
    };
    loadFarms();
  }, []);

  useEffect(() => {
    // Load weather forecast whenever active farm changes
    const fetchWeatherTelemetry = async () => {
      let lat = 0.3476; // Kampala default
      let lng = 32.5825;
      let crop = "Maize";

      if (selectedFarm) {
        lat = selectedFarm.latitude;
        lng = selectedFarm.longitude;
        crop = selectedFarm.crop_type;
      }

      setLoading(true);
      setError("");
      try {
        const forecastData = await weatherAPI.getForecast(lat, lng);
        const adviceData = await weatherAPI.getIrrigationAdvice(lat, lng, crop);
        setWeather(forecastData);
        setAdvice(adviceData);
      } catch (err) {
        setError("Failed to fetch weather telemetry or irrigation guidelines.");
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherTelemetry();
  }, [selectedFarm]);

  const handleFarmSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedFarmId(id);
    const farm = farms.find((f) => f.id.toString() === id);
    setSelectedFarm(farm || null);
  };

  if (loading && !weather) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <span className="text-sm text-muted-foreground font-medium">Fetching satellite weather telemetry...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Title */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Weather & Smart Irrigation Advisor</h2>
          <p className="text-xs text-muted-foreground">
            Location-based climate tracking and smart moisture recommendations for African agricultural zones
          </p>
        </div>

        {/* Farm selector dropdown */}
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedFarmId}
            onChange={handleFarmSelect}
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground focus:outline-none focus:border-primary"
          >
            {farms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.crop_type})
              </option>
            ))}
            {farms.length === 0 && <option value="">Default presets (Kampala)</option>}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 p-3 text-xs font-semibold text-destructive border border-destructive/20">
          {error}
        </div>
      )}

      {weather && advice && (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Weather Widget */}
          <div className="md:col-span-2 rounded-xl border border-border bg-card p-5.5 shadow-premium flex flex-col justify-between">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                  Region: {weather.region}
                </span>
                <h3 className="text-md font-bold text-foreground mt-0.5">
                  {selectedFarm ? selectedFarm.name : "Kampala, Uganda"}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 bg-muted px-2.5 py-1 rounded-full text-xs font-semibold text-muted-foreground">
                <Compass className="h-3.5 w-3.5" />
                {selectedFarm ? `${selectedFarm.latitude}, ${selectedFarm.longitude}` : "0.34, 32.58"}
              </span>
            </div>

            {/* Current temperature section */}
            <div className="flex items-center gap-6 my-6">
              <div className="rounded-2xl bg-primary/10 text-primary p-4.5">
                <CloudSun className="h-12 w-12 stroke-[1.5]" />
              </div>
              <div>
                <p className="text-4xl font-extrabold text-foreground tracking-tight">
                  {weather.current_temp}°C
                </p>
                <p className="text-sm font-semibold text-muted-foreground capitalize mt-0.5">
                  {weather.current_condition}
                </p>
              </div>
            </div>

            {/* Weather parameters */}
            <div className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Thermometer className="h-4.5 w-4.5 text-primary" />
                <span>Ambient Temp: <b>{weather.current_temp}°C</b></span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="h-4.5 w-4.5 text-sky-500" />
                <span>Humidity: <b>58%</b></span>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="h-4.5 w-4.5 text-muted-foreground" />
                <span>Wind Speed: <b>12 km/h</b></span>
              </div>
            </div>
          </div>

          {/* Smart Irrigation Advice Widget */}
          <div className="rounded-xl border border-border bg-card p-5.5 shadow-premium flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <Droplets className="h-4.5 w-4.5 text-primary" /> Smart Irrigation advisor
              </h3>

              {/* Moisture gauge */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-muted-foreground">Soil Moisture Level</span>
                  <span className="font-bold text-primary">{advice.soil_moisture_level}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      advice.should_irrigate ? "bg-amber-500" : "bg-primary"
                    }`}
                    style={{ width: `${advice.soil_moisture_level}%` }}
                  ></div>
                </div>
              </div>

              {/* Status Alert Card */}
              <div className={`rounded-lg p-3 text-xs border flex gap-3 ${
                advice.should_irrigate
                  ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                  : "bg-primary/10 border-primary/20 text-primary"
              }`}>
                {advice.should_irrigate ? (
                  <>
                    <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Watering Recommended</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                        Soil moisture is deficient for {selectedFarm?.crop_type || "Maize"}.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Moisture Optimal</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                        No immediate irrigation required for {selectedFarm?.crop_type || "Maize"}.
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Text advice */}
              <div className="space-y-1 text-xs">
                <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <Info className="h-3.5 w-3.5 text-primary" /> Recommendation Details
                </span>
                <p className="text-muted-foreground leading-relaxed rounded-lg bg-muted/40 p-2.5 border border-border/50">
                  {advice.advice}
                </p>
              </div>
            </div>

            {/* Action guidelines */}
            {advice.should_irrigate && (
              <div className="border-t border-border pt-4 mt-4 text-xs font-semibold text-foreground flex items-center justify-between">
                <span>Recommend water depth:</span>
                <span className="text-primary font-bold">{advice.recommended_water_litres_per_sqm} L / m²</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Weekly Forecast List */}
      {weather && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-premium">
          <h3 className="text-sm font-bold text-foreground mb-4">7-Day Regional Climate Forecast</h3>
          <div className="grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {weather.weekly_forecast.map((w: any, index: number) => (
              <div
                key={w.date}
                className={`rounded-lg p-3 text-center border transition-colors ${
                  index === 0 ? "border-primary bg-primary/5" : "border-border/60 hover:border-muted-foreground/30 bg-muted/10"
                }`}
              >
                <p className="text-[10px] font-bold text-muted-foreground uppercase">{w.date.substring(0, 3)}</p>
                <div className="my-2.5 flex justify-center text-primary">
                  <CloudSun className="h-6 w-6 stroke-[1.5]" />
                </div>
                <p className="text-md font-bold text-foreground">{w.temp_c}°C</p>
                <p className="text-[9px] text-muted-foreground capitalize truncate mt-0.5">{w.condition}</p>
                
                <div className="border-t border-border/40 pt-1.5 mt-2 text-[9px] text-muted-foreground space-y-0.5">
                  <p>Precip: <b>{w.precipitation_prob}%</b></p>
                  <p>Humid: <b>{w.humidity}%</b></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default WeatherAdvisor;
