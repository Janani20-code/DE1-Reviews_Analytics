"use client";

import React from "react";
import { ShoppingCart, Package, IndianRupee, TrendingUp } from "lucide-react";

export type ActiveMetric = "orders" | "items" | "revenue";

interface ScoreCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  trend?: string;
  color: string;
  activeColor: string;
  activeBg: string;
}

function ScoreCard({ title, value, icon, isActive, onClick, trend, color, activeColor, activeBg }: ScoreCardProps) {
  return (
    <button
      onClick={onClick}
      className={`relative w-full h-full min-w-0 rounded-xl border-2 p-3 md:p-5 text-left transition-all duration-300 cursor-pointer group shadow-sm hover:shadow-md active:scale-[0.98] ${
        isActive
          ? `${activeBg} ${activeColor} border-current shadow-lg`
          : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
      }`}
    >
      {/* Active indicator ring */}
      {isActive && (
        <span className="absolute inset-0 rounded-xl ring-2 ring-current ring-offset-1 opacity-30" />
      )}

      <div className="flex items-start justify-between gap-2 md:gap-3">
        <div className="flex-1 min-w-0">
          <p className={`text-[10px] md:text-xs font-semibold uppercase tracking-wider mb-1 md:mb-1.5 ${isActive ? "opacity-90" : "text-gray-500"}`}>
            {title}
          </p>
          <p className={`text-lg md:text-2xl font-bold leading-tight tabular-nums ${isActive ? "" : "text-gray-900"}`}>
            {value}
          </p>
          {trend && (
            <div className={`hidden md:flex items-center gap-1 mt-2 text-xs font-medium ${isActive ? "opacity-80" : "text-green-600"}`}>
              <TrendingUp size={12} />
              <span>{trend}</span>
            </div>
          )}
        </div>

        <div className={`p-1.5 md:p-2.5 rounded-lg ${isActive ? "bg-white/20" : `bg-${color}-50`} transition-colors`}>
          {icon}
        </div>
      </div>

      {/* Bottom indicator bar */}
      <div className={`absolute bottom-0 left-2 right-2 md:left-4 md:right-4 h-0.5 rounded-full transition-all duration-300 ${
        isActive ? "bg-current opacity-40" : "bg-transparent"
      }`} />
    </button>
  );
}

interface DashboardScorecardsProps {
  activeMetric: ActiveMetric;
  onSelect: (metric: ActiveMetric) => void;
  totalOrders: number;
  totalItems: number;
  totalRevenue: number;
}

export default function DashboardScorecards({
  activeMetric,
  onSelect,
  totalOrders,
  totalItems,
  totalRevenue,
}: DashboardScorecardsProps) {
  const formatNumber = (n: number) => n.toLocaleString("en-IN");
  const formatRevenue = (n: number) =>
    "₹" + (n >= 10_000_000
      ? (n / 10_000_000).toFixed(1) + "Cr"
      : n >= 100_000
      ? (n / 100_000).toFixed(1) + "L"
      : n.toLocaleString("en-IN"));

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4 w-full h-auto">
      <div className="col-span-2 md:col-span-1 h-full">
        <ScoreCard
          title="Total Orders"
          value={formatNumber(totalOrders)}
          icon={<ShoppingCart className={`w-4 h-4 md:w-5 md:h-5 ${activeMetric === "orders" ? "text-white" : "text-blue-600"}`} />}
          isActive={activeMetric === "orders"}
          onClick={() => onSelect("orders")}
          color="blue"
          activeColor="text-white"
          activeBg="bg-blue-600"
        />
      </div>
      <div className="col-span-1 h-full">
        <ScoreCard
          title="Items Sold"
          value={formatNumber(totalItems)}
          icon={<Package className={`w-4 h-4 md:w-5 md:h-5 ${activeMetric === "items" ? "text-white" : "text-violet-600"}`} />}
          isActive={activeMetric === "items"}
          onClick={() => onSelect("items")}
          color="violet"
          activeColor="text-white"
          activeBg="bg-violet-600"
        />
      </div>
      <div className="col-span-1 h-full">
        <ScoreCard
          title="Total Revenue"
          value={formatRevenue(totalRevenue)}
          icon={<IndianRupee className={`w-4 h-4 md:w-5 md:h-5 ${activeMetric === "revenue" ? "text-white" : "text-emerald-600"}`} />}
          isActive={activeMetric === "revenue"}
          onClick={() => onSelect("revenue")}
          color="emerald"
          activeColor="text-white"
          activeBg="bg-emerald-600"
        />
      </div>
    </div>
  );
}
