"use client";

import React, { useState, useMemo } from "react";
import {
  ChevronDown,
  ChevronUp,
  ShoppingCart,
  Package,
  IndianRupee,
  ArrowUpDown,
} from "lucide-react";
import { LocationData } from "@/shared/lib/mockMapData";

interface DataCardViewProps {
  data: LocationData[];
}

const fmt = (n: number) => n.toLocaleString("en-IN");
const fmtRev = (n: number) => n.toLocaleString("en-IN");

interface StateGroup {
  state: string;
  totalOrders: number;
  totalItemsSold: number;
  totalRevenue: number;
  districts: LocationData[];
}

// How many districts to show before "Show More"
const DISTRICT_PAGE = 5;

export default function DataCardView({ data }: DataCardViewProps) {
  const [expandedStates, setExpandedStates] = useState<Set<string>>(new Set());
  const [visibleCount, setVisibleCount] = useState<Record<string, number>>({});
  const [sortBy, setSortBy] = useState<"orders" | "itemsSold" | "revenue">("orders");

  const toggleState = (state: string) => {
    setExpandedStates((prev) => {
      const next = new Set(prev);
      if (next.has(state)) {
        next.delete(state);
      } else {
        next.add(state);
        setVisibleCount((vc) => ({ ...vc, [state]: vc[state] ?? DISTRICT_PAGE }));
      }
      return next;
    });
  };

  const showMore = (state: string, total: number) => {
    setVisibleCount((vc) => ({
      ...vc,
      [state]: Math.min((vc[state] ?? DISTRICT_PAGE) + DISTRICT_PAGE, total),
    }));
  };

  const showLess = (state: string) => {
    setVisibleCount((vc) => ({
      ...vc,
      [state]: DISTRICT_PAGE,
    }));
  };

  const stateGroups = useMemo<StateGroup[]>(() => {
    const map = new Map<string, StateGroup>();
    for (const loc of data) {
      if (!map.has(loc.state)) {
        map.set(loc.state, {
          state: loc.state,
          totalOrders: 0,
          totalItemsSold: 0,
          totalRevenue: 0,
          districts: [],
        });
      }
      const g = map.get(loc.state)!;
      g.totalOrders += loc.orders;
      g.totalItemsSold += loc.itemsSold;
      g.totalRevenue += loc.revenue;
      g.districts.push(loc);
    }
    for (const g of map.values()) {
      g.districts.sort((a, b) => b[sortBy] - a[sortBy]);
    }
    return Array.from(map.values()).sort((a, b) => {
      const key = sortBy === 'orders' ? 'totalOrders' : sortBy === 'itemsSold' ? 'totalItemsSold' : 'totalRevenue';
      return b[key] - a[key];
    });
  }, [data, sortBy]);

  const grandOrders = useMemo(() => data.reduce((s, r) => s + r.orders, 0), [data]);
  const grandItems = useMemo(() => data.reduce((s, r) => s + r.itemsSold, 0), [data]);
  const grandRevenue = useMemo(() => data.reduce((s, r) => s + r.revenue, 0), [data]);

  return (
    <div
      className="flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-[#f8f9fb] w-full"
      style={{ maxHeight: "calc(100vh - 220px)" }}
    >
      {/* ── Scrollable body ── */}
      <div className="flex-1 overflow-y-auto min-h-0 p-3 md:p-4 space-y-2.5">
        {stateGroups.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">
            No results found
          </div>
        )}

        {stateGroups.map((group, idx) => {
          const isExpanded = expandedStates.has(group.state);
          const visible = visibleCount[group.state] ?? DISTRICT_PAGE;
          const shownDistricts = group.districts.slice(0, visible);
          const remaining = group.districts.length - visible;

          return (
            <div
              key={group.state}
              className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm"
            >
              {/* ── State header row ── */}
              <button
                onClick={() => toggleState(group.state)}
                className="w-full px-4 py-3.5 flex items-center gap-3 hover:bg-gray-50/70 transition-colors text-left"
                aria-expanded={isExpanded}
              >
                {/* Rank */}
                <div className="shrink-0 w-7 h-7 rounded-full border-2 border-gray-300 text-gray-600 text-xs font-bold flex items-center justify-center leading-none">
                  {idx + 1}
                </div>

                {/* Name */}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-gray-900 text-sm md:text-base leading-tight">
                    {group.state}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {group.districts.length} district
                    {group.districts.length !== 1 ? "s" : ""}
                  </p>
                </div>

                {/* Metrics — desktop: inline with icons */}
                <div className="hidden md:flex items-center gap-5 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <ShoppingCart className="w-4 h-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">
                        ORDERS
                      </p>
                      <p className="text-sm font-bold text-gray-900 leading-none">
                        {fmt(group.totalOrders)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">
                        ITEMS
                      </p>
                      <p className="text-sm font-bold text-gray-900 leading-none">
                        {fmt(group.totalItemsSold)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-4 h-4 text-violet-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">
                        REVENUE
                      </p>
                      <p className="text-sm font-bold text-gray-900 leading-none">
                        {fmtRev(group.totalRevenue)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile: compact metric strip */}
                <div className="md:hidden flex flex-col items-end gap-1 shrink-0 text-right">
                  <p className="text-xs font-bold text-gray-900 flex items-center gap-1"><ShoppingCart className="w-3 h-3 text-blue-500"/> {fmt(group.totalOrders)}</p>
                  <p className="text-xs font-bold text-emerald-600 flex items-center gap-1"><Package className="w-3 h-3 text-emerald-500"/> {fmt(group.totalItemsSold)}</p>
                  <p className="text-xs font-bold text-violet-600 flex items-center gap-1"><IndianRupee className="w-3 h-3 text-violet-500"/> {fmtRev(group.totalRevenue)}</p>
                </div>

                {/* Chevron */}
                <div className="shrink-0 ml-1 text-gray-400">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* ── Expanded district section ── */}
              {isExpanded && (
                <div className="border-t border-gray-100 flex flex-col max-h-[400px]">
                  {/* Sub-header */}
                  <div className="px-4 py-2.5 flex items-center justify-between bg-gray-50/80 border-b border-gray-100 shrink-0">
                    <p className="text-xs font-semibold text-gray-600">
                      Districts ({group.districts.length})
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500">
                      <label htmlFor={`sort-${group.state}`}>Sort by:</label>
                      <select
                        id={`sort-${group.state}`}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as "orders" | "itemsSold" | "revenue")}
                        className="bg-white border border-gray-200 rounded px-1 py-0.5"
                      >
                        <option value="orders">Orders</option>
                        <option value="itemsSold">Items Sold</option>
                        <option value="revenue">Revenue</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {/* Desktop: 3-col grid of cards */}
                    <div className="hidden md:grid grid-cols-3 gap-3 p-4">
                      {shownDistricts.map((d, di) => (
                        <div
                          key={d.id}
                          className="border border-gray-200 rounded-xl p-3 bg-white shadow-sm hover:shadow transition-shadow flex flex-col justify-center"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className="shrink-0 w-6 h-6 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold flex items-center justify-center">
                              #{di + 1}
                            </div>
                            <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                              {d.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-semibold pl-8">
                            <div className="flex items-center gap-1 text-gray-700" title="Orders">
                              <ShoppingCart className="w-3.5 h-3.5 text-blue-500" /> {fmt(d.orders)}
                            </div>
                            <div className="flex items-center gap-1 text-gray-700" title="Items Sold">
                              <Package className="w-3.5 h-3.5 text-emerald-500" /> {fmt(d.itemsSold)}
                            </div>
                            <div className="flex items-center gap-1 text-gray-700" title="Revenue">
                              <IndianRupee className="w-3.5 h-3.5 text-violet-500" /> {fmtRev(d.revenue)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Mobile: clean vertical cards */}
                    <div className="md:hidden flex flex-col gap-2 p-3 bg-gray-50/50">
                      {shownDistricts.map((d, di) => (
                        <div key={d.id} className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="shrink-0 w-5 h-5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold flex items-center justify-center">
                              #{di + 1}
                            </div>
                            <p className="font-bold text-gray-900 text-sm leading-tight truncate">
                              {d.name}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold pl-7">
                            <div className="flex items-center gap-1 text-gray-700">
                              <ShoppingCart className="w-3.5 h-3.5 text-blue-500" /> {fmt(d.orders)}
                            </div>
                            <div className="flex items-center gap-1 text-gray-700">
                              <Package className="w-3.5 h-3.5 text-emerald-500" /> {fmt(d.itemsSold)}
                            </div>
                            <div className="flex items-center gap-1 text-gray-700 shrink-0">
                              <IndianRupee className="w-3.5 h-3.5 text-violet-500" /> {fmtRev(d.revenue)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Show More / Show Less buttons */}
                    <div className="flex justify-center py-3 border-t border-gray-100 bg-white gap-2 shrink-0">
                      {remaining > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            showMore(group.state, group.districts.length);
                          }}
                          className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                        >
                          Show More ({remaining})
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {visible > DISTRICT_PAGE && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            showLess(group.state);
                          }}
                          className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                        >
                          Show Less
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Grand Total Bar ── */}
      <div className="shrink-0 bg-white border-t-2 border-gray-200 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
          Grand Total{" "}
          <span className="font-normal text-gray-400 normal-case">
            ({stateGroups.length} states · {data.length} districts)
          </span>
        </p>
        <div className="flex gap-5 sm:gap-8">
          <div className="text-center">
            <p className="text-[10px] text-gray-400 uppercase font-semibold">Orders</p>
            <p className="text-sm font-bold text-gray-900">{fmt(grandOrders)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 uppercase font-semibold">Items</p>
            <p className="text-sm font-bold text-gray-900">{fmt(grandItems)}</p>
          </div>
          <div className="text-center flex flex-col items-center">
            <p className="text-[10px] text-gray-400 uppercase font-semibold">Revenue</p>
            <p className="text-sm font-bold text-violet-700 flex items-center gap-0.5"><IndianRupee className="w-3.5 h-3.5"/> {fmtRev(grandRevenue)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
