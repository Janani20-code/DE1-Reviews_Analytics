"use client";

import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LocationData } from "@/shared/lib/mockMapData";

const PAGE_SIZE_OPTIONS = [15, 25, 50];
const COLS = [
  { label: "#",             width: "6%",  right: false },
  { label: "State",         width: "20%", right: false },
  { label: "District",      width: "21%", right: false },
  { label: "Total Orders",  width: "17%", right: true  },
  { label: "Items Sold",    width: "17%", right: true  },
  { label: "Total Revenue", width: "19%", right: true  },
] as const;

interface DataTableProps { data: LocationData[]; }

export default function DataTable({ data }: DataTableProps) {
  const [page, setPage]         = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const sortedData = useMemo(
    () =>
      [...data].sort(
        (a, b) => b.orders - a.orders || b.itemsSold - a.itemsSold || b.revenue - a.revenue
      ),
    [data]
  );

  const totalOrders  = useMemo(() => data.reduce((s, r) => s + r.orders,    0), [data]);
  const totalItems   = useMemo(() => data.reduce((s, r) => s + r.itemsSold, 0), [data]);
  const totalRevenue = useMemo(() => data.reduce((s, r) => s + r.revenue,   0), [data]);

  const totalPages = Math.ceil(sortedData.length / pageSize);
  const pageData   = useMemo(() => sortedData.slice((page - 1) * pageSize, page * pageSize), [sortedData, page, pageSize]);
  const goTo       = (p: number) => setPage(Math.min(Math.max(1, p), totalPages));

  const fmt    = (n: number) => n.toLocaleString("en-IN");
  const fmtRev = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  // Up to 10 visible page buttons, window around current page
  const pageButtons = useMemo(() => {
    const total = Math.min(totalPages, 10);
    const start = Math.max(1, Math.min(page - 4, totalPages - total + 1));
    return Array.from({ length: total }, (_, i) => start + i);
  }, [page, totalPages]);

  return (
    <div
      className="flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-white w-full"
      style={{ maxHeight: "calc(100vh - 220px)" }}
    >
      {/* ── Sticky header ─────────────────────────────────────────────── */}
      <div className="flex shrink-0 bg-gray-50 border-b-2 border-gray-200">
        {COLS.map(({ label, width, right }) => (
          <div
            key={label}
            style={{ width, flexShrink: 0 }}
            className={`px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-800 ${right ? "text-right" : "text-left"}`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* ── Scrollable body — rows grow to fill space ─────────────────── */}
      <div className="flex-1 overflow-y-auto min-h-0 relative">
        <div className="flex flex-col min-h-full">
          {/* Data rows */}
          <div className="flex-1 flex flex-col">
            {pageData.map((row, idx) => {
              const n = (page - 1) * pageSize + idx + 1;
              const cells = [
                <span className="text-gray-400 font-mono text-sm">{n}</span>,
                <span className="text-gray-600 text-base">{row.state}</span>,
                <span className="text-gray-900 font-semibold text-base">{row.name}</span>,
                <span className="tabular-nums text-gray-700 text-base">{fmt(row.orders)}</span>,
                <span className="tabular-nums text-gray-700 text-base">{fmt(row.itemsSold)}</span>,
                <span className="tabular-nums text-gray-900 font-semibold text-base">{fmtRev(row.revenue)}</span>,
              ];
              return (
                <div
                  key={row.id}
                  className={`flex items-center border-b border-gray-100 transition-colors hover:bg-blue-50/40 ${idx % 2 === 1 ? "bg-gray-50/50" : "bg-white"}`}
                  style={{ flexShrink: 0 }}
                >
                  {COLS.map(({ width, right }, ci) => (
                    <div
                      key={ci}
                      style={{ width, flexShrink: 0 }}
                      className={`px-3 py-3 overflow-hidden text-ellipsis whitespace-nowrap ${right ? "text-right" : "text-left"}`}
                    >
                      {cells[ci]}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Grand Total — sticky to bottom of scroll viewport */}
          <div className="flex shrink-0 bg-gray-100 border-t-2 border-gray-300 sticky bottom-0 z-10 w-full mt-auto">
            <div style={{ width: COLS[0].width, flexShrink: 0 }} className="px-3 py-2.5" />
            <div style={{ width: COLS[1].width, flexShrink: 0 }} className="px-3 py-2.5" />
            <div style={{ width: COLS[2].width, flexShrink: 0 }} className="px-3 py-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-800">Grand Total</span>
              <span className="ml-1.5 text-xs text-gray-500">({data.length})</span>
            </div>
            {[fmt(totalOrders), fmt(totalItems), fmtRev(totalRevenue)].map((val, i) => (
              <div key={i} style={{ width: COLS[3 + i].width, flexShrink: 0 }} className="px-3 py-2.5 text-right font-bold text-gray-900 tabular-nums text-base">
                {val}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Pagination bar ─────────────────────────────────────────────── */}
      <div className="shrink-0 grid grid-cols-3 items-center px-4 py-2 bg-white border-t border-gray-200 text-xs text-gray-500">

        {/* Left — rows selector + record count */}
        <div className="flex items-center gap-2">
          <span>Rows:</span>
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            className="border border-gray-200 rounded px-1.5 py-0.5 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {PAGE_SIZE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <span className="text-gray-400">
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sortedData.length)} of {sortedData.length}
          </span>
        </div>

        {/* Centre — Prev | page number boxes | Next */}
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => goTo(page - 1)} disabled={page === 1}
            className="flex items-center gap-0.5 px-2.5 py-1 rounded border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft size={12} /> Prev
          </button>

          {pageButtons.map((p) => (
            <button
              key={p} onClick={() => goTo(p)}
              className={`w-7 h-7 rounded border text-xs font-semibold transition ${
                page === p
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => goTo(page + 1)} disabled={page === totalPages}
            className="flex items-center gap-0.5 px-2.5 py-1 rounded border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Next <ChevronRight size={12} />
          </button>
        </div>

        {/* Right — spacer */}
        <div />
      </div>
    </div>
  );
}
