"use client";

import React, { useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import { LocationData } from "@/shared/lib/mockMapData";
import { ActiveMetric } from "./DashboardScorecards";

// ─── Metric colours ───────────────────────────────────────────────────────────
const METRIC_COLOR: Record<ActiveMetric, string> = {
  orders: "#2563eb",   // blue-600
  items: "#7c3aed",   // violet-600
  revenue: "#059669", // emerald-600
};

// ─── Types ───────────────────────────────────────────────────────────────────
interface DashboardBubbleMapProps {
  activeMetric: ActiveMetric;
  locations: LocationData[];
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function DashboardBubbleMap({ activeMetric, locations }: DashboardBubbleMapProps) {

  const maxValue = useMemo(() => {
    if (!locations.length) return 1;
    return Math.max(
      ...locations.map((loc) =>
        activeMetric === "orders" ? loc.orders :
        activeMetric === "items"  ? loc.itemsSold :
        loc.revenue
      )
    );
  }, [activeMetric, locations]);

  /** Square-root area scaling — accurate visual proportionality */
  const getRadius = (value: number) => 4 + Math.sqrt(value / maxValue) * 26;

  const color = METRIC_COLOR[activeMetric];

  const formatValue = (val: number) =>
    activeMetric === "revenue"
      ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val)
      : new Intl.NumberFormat("en-IN").format(val);

  return (
    /**
     * height:"100%" works here because the parent div in Layout.tsx
     * will carry an explicit pixel height (560px), giving Leaflet a
     * concrete measurement at mount time.
     */
    <div
      className="w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm"
      style={{ height: "100%", position: "relative", zIndex: 0 }}
    >
      <style>{`
        @media (max-width: 768px) {
          .leaflet-control-zoom {
            transform: scale(0.75);
            transform-origin: top left;
          }
        }
      `}</style>

      {/* ── Bubble-size legend ── absolute top-right, above Leaflet tiles ── */}
      <div className="absolute top-2 right-2 md:top-2.5 md:right-2.5 z-[1000] bg-white/95 backdrop-blur-md rounded-lg p-1.5 md:p-2 shadow-md text-[9px] md:text-[11px] leading-snug min-w-[100px] md:min-w-[130px]">
        <p className="font-bold text-gray-900 mb-1 text-[10px] md:text-xs">
          Bubble Size
        </p>
        <div className="flex items-center gap-1 md:gap-1.5 mb-0.5 md:mb-1">
          <span style={{ background: color }} className="inline-block w-1.5 h-1.5 md:w-2 md:h-2 rounded-full opacity-55 shrink-0" />
          <span className="text-gray-500">Low</span>
          <span style={{ background: color }} className="inline-block w-3 h-3 md:w-[18px] md:h-[18px] rounded-full opacity-55 shrink-0" />
          <span className="text-gray-500">High</span>
        </div>
        <p className="m-0 text-gray-400 text-[8px] md:text-[10px]">
          = {activeMetric === "orders" ? "Order Volume" : activeMetric === "items" ? "Items Sold" : "Revenue"}
        </p>
      </div>

      <MapContainer
        center={[22.5937, 78.9629]}   /* geographic centre of India */
        zoom={5}                       /* shows all of India by default */
        minZoom={2}                    /* allow zooming out to see other countries */
        maxZoom={18}
        scrollWheelZoom               /* scroll to zoom in/out */
        zoomControl                   /* renders the +/− buttons */
        style={{ width: "100%", height: "100%" }}
      >
        {/* CartoDB Positron – light, clean, works without an API key */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />

        {locations.map((loc) => {
          const value =
            activeMetric === "orders"  ? loc.orders :
            activeMetric === "items"   ? loc.itemsSold :
            loc.revenue;

          return (
            <CircleMarker
              key={loc.id}
              center={[loc.lat, loc.lng]}
              radius={getRadius(value)}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.45,
                weight: 1.2,
              }}
            >
              <Tooltip direction="top" offset={[0, -4]}>
                <div style={{ minWidth: 140 }}>
                  <p style={{ fontWeight: 700, marginBottom: 2 }}>
                    {loc.name}
                  </p>
                  <p style={{ color: "#6b7280", fontSize: 11, marginBottom: 4 }}>
                    {loc.state}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <span style={{ color: "#9ca3af", textTransform: "capitalize" }}>
                      {activeMetric === "items" ? "Items sold" : activeMetric}:
                    </span>
                    <span style={{ fontWeight: 600 }}>{formatValue(value)}</span>
                  </div>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
