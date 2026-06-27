import React, { useState, useEffect } from "react";
import CountryPath from "./CountryPath";

interface AfricaMapProps {
  activeCountries: any[];
  selectedCountryName: string | null;
  onSelectCountry: (country: any | null) => void;
  onHoverCountry: (country: any | null) => void;
}

const isoToPathIdMap: Record<string, string> = {
  "AO": "angola",
  "BI": "burundi",
  "BJ": "benin",
  "BF": "burkina_faso",
  "BW": "botswana",
  "CF": "central_african_republic",
  "CI": "ivory_coast",
  "CM": "cameroon",
  "CD": "democratic_republic_of_congo",
  "CG": "republic_of_congo",
  "DJ": "djibouti",
  "DZ": "algeria",
  "EG": "egypt",
  "ER": "eritrea",
  "ET": "ethiopia",
  "GA": "gabon",
  "GH": "ghana",
  "GM": "gambia",
  "GN": "guinea",
  "GW": "guinea_bissau",
  "GQ": "equatorial_guinea",
  "KE": "kenya",
  "LR": "liberia",
  "LY": "lybia",
  "LS": "lesotho",
  "MA": "morocco",
  "MG": "madagascar",
  "ML": "mali",
  "MZ": "mozambique",
  "MR": "mauritania",
  "MW": "malawi",
  "NA": "namibia",
  "NE": "niger",
  "NG": "nigeria",
  "RW": "rwanda",
  "SD": "sudan",
  "SN": "senegal",
  "SL": "sierra_leone",
  "SO": "somalia",
  "SS": "south_sudan",
  "SZ": "swaziland",
  "TD": "chad",
  "TG": "togo",
  "TN": "tunisia",
  "TZ": "tanzania",
  "UG": "uganda",
  "ZA": "south_africa",
  "ZM": "zambia",
  "ZW": "zimbabwe",
  "EH": "western_sahara"
};

const getPathId = (iso: string, name: string): string => {
  const key = (iso || "").toUpperCase();
  if (isoToPathIdMap[key]) {
    return isoToPathIdMap[key];
  }
  return (name || "").toLowerCase().replace(/[^a-z0-9]+/g, "_");
};

export const AfricaMap: React.FC<AfricaMapProps> = ({
  activeCountries,
  selectedCountryName,
  onSelectCountry,
  onHoverCountry
}) => {
  const [paths, setPaths] = useState<{ id: string; d: string }[]>([]);
  const [svgLoading, setSvgLoading] = useState(true);

  useEffect(() => {
    fetch("/africa.svg")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load map asset");
        }
        return res.text();
      })
      .then((text) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, "image/svg+xml");
        const pathElements = doc.getElementsByTagName("path");
        const parsedPaths = [];
        for (let i = 0; i < pathElements.length; i++) {
          const path = pathElements[i];
          const id = path.getAttribute("id") || "";
          const d = path.getAttribute("d") || "";
          if (id && d) {
            parsedPaths.push({ id, d });
          }
        }
        setPaths(parsedPaths);
        setSvgLoading(false);
      })
      .catch((err) => {
        console.error("Error loading Africa SVG:", err);
        setSvgLoading(false);
      });
  }, []);

  if (svgLoading) {
    return (
      <div className="flex h-[250px] items-center justify-center">
        <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <span className="text-[10px] font-medium">Drawing cartography...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center relative select-none">
      <svg
        viewBox="-2300 -2000 11200 12600"
        className="w-full max-w-[280px] md:max-w-[320px] h-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.18)]"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        {paths.map((p) => {
          // Find matching database country
          const dbCountry = activeCountries.find(
            (c) => getPathId(c.iso_code, c.name) === p.id
          );

          const isActive = !!dbCountry;
          const isSelected = selectedCountryName === (dbCountry?.name || null);

          // Health status color mapping: Green (Healthy), Yellow (Medium Risk), Red (High Risk), Inactive (gray)
          let color = "#374151"; // Inactive neutral dark-gray
          if (isActive && dbCountry) {
            if (dbCountry.health_status === "High Risk") {
              color = "#EF4444"; // Red
            } else if (dbCountry.health_status === "Medium Risk") {
              color = "#F59E0B"; // Yellow
            } else {
              color = "#10B981"; // Green
            }
          }

          const displayName = dbCountry ? dbCountry.name : p.id.replace(/_/g, " ");

          return (
            <CountryPath
              key={p.id}
              id={p.id}
              pathData={p.d}
              name={displayName}
              color={color}
              isActive={isActive}
              isSelected={isSelected}
              onClick={() => onSelectCountry(dbCountry)}
              onMouseEnter={() => onHoverCountry(dbCountry)}
              onMouseLeave={() => onHoverCountry(null)}
            />
          );
        })}
      </svg>
    </div>
  );
};

export default AfricaMap;
