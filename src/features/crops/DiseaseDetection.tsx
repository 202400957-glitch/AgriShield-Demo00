import React, { useState, useEffect } from "react";
import { farmsAPI, cropsAPI } from "../../services/api";
import {
  ScanEye,
  Upload,
  BrainCircuit,
  FileCheck,
  CheckCircle,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  ArrowRight
} from "lucide-react";

export const DiseaseDetection: React.FC = () => {
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");
  const [cropType, setCropType] = useState("Maize");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Results
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFarms = async () => {
      try {
        const farmsData = await farmsAPI.getFarms();
        setFarms(farmsData);
        if (farmsData.length > 0) {
          setSelectedFarmId(farmsData[0].id.toString());
          setCropType(farmsData[0].crop_type);
        }
      } catch (err) {
        console.error("Failed to load user farms list", err);
      }
    };
    loadFarms();
  }, []);

  const handleFarmChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedFarmId(val);
    if (val) {
      const selected = farms.find((f) => f.id.toString() === val);
      if (selected) {
        setCropType(selected.crop_type);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setError("Please upload an image file (PNG, JPG, or JPEG).");
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setError("");
    const selectedFile = e.dataTransfer.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        setError("Please upload an image file.");
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a crop leaf image to evaluate.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("crop_type", cropType);
    if (selectedFarmId) {
      formData.append("farm_id", selectedFarmId);
    }

    try {
      const data = await cropsAPI.diagnoseCrop(formData);
      setResult(data);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || "AI engine inference failed. Check server connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Helper mock to instantly trigger test uploads for faster evaluation!
  const handleQuickLoadMock = (cropName: string, fileName: string) => {
    setCropType(cropName);
    setFile(new File(["mock"], fileName, { type: "image/jpeg" }));
    setPreviewUrl("mock-preview");
    setResult(null);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">AI Crop Disease Detection</h2>
        <p className="text-xs text-muted-foreground">
          Upload images of crop leaves to diagnose health anomalies and generate recommended treatments
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Diagnostic Input Card */}
        <div className="rounded-xl border border-border bg-card p-5.5 shadow-premium flex flex-col justify-between">
          <form onSubmit={handlePredict} className="space-y-4">
            <h3 className="text-sm font-bold text-foreground">AI Engine Analysis Wizard</h3>

            {error && (
              <div className="rounded-lg bg-destructive/10 p-2.5 text-xs font-semibold text-destructive border border-destructive/20">
                {error}
              </div>
            )}

            {/* Farm Association dropdown */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" /> Associate with Farm (Optional)
              </label>
              <select
                value={selectedFarmId}
                onChange={handleFarmChange}
                className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-xs font-medium focus:border-primary focus:outline-none"
              >
                <option value="">No farm association (Individual test)</option>
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.crop_type})
                  </option>
                ))}
              </select>
            </div>

            {/* Crop Type (if not bound to a farm) */}
            {!selectedFarmId && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Crop Category</label>
                <select
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-xs font-medium focus:border-primary focus:outline-none"
                >
                  <option value="Maize">Maize (Corn)</option>
                  <option value="Cassava">Cassava</option>
                  <option value="Coffee">Coffee</option>
                  <option value="Cocoa">Cocoa</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Rice">Rice</option>
                </select>
              </div>
            )}

            {/* Drag & Drop leaf image */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Crop Leaf Image</label>
              
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="relative border border-dashed border-border hover:border-primary/50 transition-colors bg-muted/20 rounded-xl p-6 text-center flex flex-col items-center justify-center min-h-[160px] cursor-pointer group"
              >
                <input
                  type="file"
                  id="leaf-upload"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                
                {previewUrl ? (
                  <div className="space-y-2">
                    {previewUrl === "mock-preview" ? (
                      <div className="mx-auto h-20 w-32 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
                        <ScanEye className="h-10 w-10 text-primary animate-pulse" />
                      </div>
                    ) : (
                      <img
                        src={previewUrl}
                        alt="Crop leaf preview"
                        className="mx-auto max-h-24 w-auto rounded-lg object-contain border border-border"
                      />
                    )}
                    <p className="text-[10px] font-bold text-foreground">
                      {file?.name} ({(file?.size ? (file.size / 1024).toFixed(1) : 0)} KB)
                    </p>
                    <p className="text-[9px] text-muted-foreground">Click or drag to swap image</p>
                  </div>
                ) : (
                  <>
                    <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold text-foreground">Drag leaf image here</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">PNG, JPG, or JPEG</span>
                  </>
                )}
              </div>
            </div>

            {/* Evaluator trigger button */}
            <button
              type="submit"
              disabled={loading || !file}
              className="flex h-9.5 w-full items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/95 focus:outline-none disabled:opacity-50 transition-colors text-xs"
            >
              {loading ? (
                <>
                  <BrainCircuit className="h-4 w-4 animate-spin" />
                  Running Neural Network Inference...
                </>
              ) : (
                <>
                  Run Diagnostics
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick presets helper */}
          <div className="mt-6 border-t border-border pt-4">
            <h4 className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-primary" /> Quick-Test Preset Images
            </h4>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <button
                type="button"
                onClick={() => handleQuickLoadMock("Coffee", "coffee_rust_sample.jpg")}
                className="rounded-lg border border-border bg-muted/40 px-2 py-1.5 text-[9px] font-semibold hover:bg-muted text-foreground"
              >
                Coffee Rust Spot
              </button>
              <button
                type="button"
                onClick={() => handleQuickLoadMock("Cassava", "cassava_cmd_sample.jpg")}
                className="rounded-lg border border-border bg-muted/40 px-2 py-1.5 text-[9px] font-semibold hover:bg-muted text-foreground"
              >
                Cassava Mosaic
              </button>
              <button
                type="button"
                onClick={() => handleQuickLoadMock("Maize", "healthy_maize_sample.jpg")}
                className="rounded-lg border border-border bg-muted/40 px-2 py-1.5 text-[9px] font-semibold hover:bg-muted text-foreground"
              >
                Healthy Maize
              </button>
            </div>
          </div>
        </div>

        {/* Prediction Results Display Card */}
        <div className="rounded-xl border border-border bg-card p-5.5 shadow-premium flex flex-col justify-between min-h-[350px]">
          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center py-10 space-y-3">
              <div className="relative flex items-center justify-center">
                <div className="h-12 w-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin"></div>
                <BrainCircuit className="absolute h-5 w-5 text-primary animate-pulse" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-foreground">Evaluating crop patterns...</p>
                <p className="text-[10px] text-muted-foreground">Extracting chloroplast indexes & spots</p>
              </div>
            </div>
          )}

          {result && (
            <div className="flex-1 space-y-4.5 animate-fade-in-up">
              <div className="flex items-center justify-between border-b border-border pb-3.5">
                <div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                    Diagnosis Complete
                  </span>
                  <h3 className="text-md font-bold text-foreground mt-0.5">{result.disease_name}</h3>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 ${
                  result.severity === "High"
                    ? "bg-destructive/15 text-destructive border border-destructive/20"
                    : result.severity === "Medium"
                    ? "bg-amber-500/15 text-amber-500 border border-amber-500/20"
                    : "bg-primary/15 text-primary border border-primary/20"
                }`}>
                  {result.severity === "High" ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <CheckCircle className="h-3 w-3" />
                  )}
                  {result.severity} Severity
                </span>
              </div>

              {/* Confidence Score Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-muted-foreground">AI Engine Confidence</span>
                  <span className="font-bold text-primary">{Math.round(result.confidence * 100)}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${result.confidence * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Crop type indicators */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-muted/40 p-2.5 border border-border/50">
                  <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Crop Evaluated</span>
                  <span className="font-bold text-foreground mt-0.5 block">{result.crop_type}</span>
                </div>
                <div className="rounded-lg bg-muted/40 p-2.5 border border-border/50">
                  <span className="text-muted-foreground block text-[10px] font-semibold uppercase">Risk Assessment</span>
                  <span className={`font-bold mt-0.5 block ${result.severity === "High" ? "text-destructive" : "text-primary"}`}>
                    {result.severity === "High" ? "Critical Pathogen" : result.severity === "Medium" ? "Moderate Risk" : "Optimal Health"}
                  </span>
                </div>
              </div>

              {/* Symptoms */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <Info className="h-3 w-3" /> Leaf Symptoms Identified
                </span>
                <p className="text-xs text-foreground leading-relaxed rounded-lg bg-muted/30 p-2.5 border border-border/30">
                  {result.symptoms}
                </p>
              </div>

              {/* Treatment recommendation */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-primary" /> Treatment Recommendations
                </span>
                <p className="text-xs text-foreground leading-relaxed rounded-lg bg-primary/5 p-2.5 border border-primary/20">
                  {result.treatment_recommendation}
                </p>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-muted-foreground">
              <FileCheck className="h-12 w-12 stroke-[1] mb-2.5" />
              <span className="text-xs font-bold text-foreground">Diagnostic Report Panel</span>
              <span className="text-[11px] text-muted-foreground max-w-[200px] mt-0.5 leading-relaxed">
                Report detailing crop leaf pathogen analytics will display here after execution.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default DiseaseDetection;
