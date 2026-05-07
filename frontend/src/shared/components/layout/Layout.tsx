"use client";

import React, { useEffect, useMemo, useState, Suspense, lazy } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { fetchBrands } from "@/features/settings/api/brands.api";
import { fetchRawLocationOrders, aggregateRows } from "@/shared/api/analytics.api";
import BoardPane from "@/features/boards/components/BoardPane";
import ManagePane from "./ManagePane";
import ModuleLayout, { ViewMode } from "./ModuleLayout";
import DashboardScorecards, { ActiveMetric } from "@/features/dashboard/components/DashboardScorecards";
import { LocationData } from "@/shared/lib/mockMapData";
import DataTable from "@/features/dashboard/components/DataTable";
import DataCardView from "@/features/dashboard/components/DataCardView";
import { useBoards } from "@/features/boards/context/BoardsContext";

const DashboardBubbleMap = lazy(() => import("@/features/dashboard/components/DashboardBubbleMap"));

type ContentView = "browse" | "manageCategoryA" | "manageCategoryB" | "manageCategoryC" | "upload";
type ManageItem = "categoryA" | "categoryB" | "categoryC" | "upload";

const ORDER_TIERS = [
  { label: "Below 100",          test: (n: number) => n < 100 },
  { label: "Between 100 and 500", test: (n: number) => n >= 100 && n <= 500 },
  { label: "Above 500",           test: (n: number) => n > 500 },
];

const Layout: React.FC = () => {
  const [isManageMode, setIsManageMode] = useState(false);
  const [contentView, setContentView] = useState<ContentView>("browse");
  const [search, setSearch] = useState("");
  const [activeMetric, setActiveMetric] = useState<ActiveMetric>("orders");
  const [scope, setScope] = useState<"state" | "district">("state");

  // Filter state
  const [filterState, setFilterState] = useState("");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [filterTier, setFilterTier] = useState("");
  // Pending = what's in the popover before Apply; applied = what's active on the data
  const [appliedState, setAppliedState] = useState("");
  const [appliedMonth, setAppliedMonth] = useState("");
  const [appliedYear, setAppliedYear] = useState("");
  const [appliedTier, setAppliedTier] = useState("");

  const { selectedBoardId, setSelectedBoardId, selectedBrandId } = useBoards();
  const location = useLocation();
  const navigate = useNavigate();

  const isContentSelected = !!selectedBoardId;

  useEffect(() => {
    if (location.pathname.startsWith("/library/manage/category-a")) {
      setIsManageMode(true); setContentView("manageCategoryA");
    } else if (location.pathname.startsWith("/library/manage/category-b")) {
      setIsManageMode(true); setContentView("manageCategoryB");
    } else if (location.pathname.startsWith("/library/manage/category-c")) {
      setIsManageMode(true); setContentView("manageCategoryC");
    } else if (location.pathname.startsWith("/library/upload")) {
      setIsManageMode(true); setContentView("upload");
    } else if (location.pathname.startsWith("/library")) {
      setIsManageMode(false); setContentView("browse");
    }
  }, [location.pathname]);

  const handleSelectCategoryA = () => navigate("/library/manage/category-a");
  const handleSelectCategoryB = () => navigate("/library/manage/category-b");
  const handleSelectCategoryC = () => navigate("/library/manage/category-c");
  const handleSelectUpload = () => navigate("/library/upload");
  const handleBack = () => navigate("/library/search");

  const mobileStep = selectedBoardId ? "content" : "dashboards";

  const { data: brandsList } = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });
  const { data: rawRows = [] } = useQuery({
    queryKey: ["rawLocationOrders"],
    queryFn: fetchRawLocationOrders,
  });

  // Derive unique states, months and years from the data for the filter dropdowns
  const availableStates = useMemo(() => {
    const states = new Set<string>();
    for (const row of rawRows) if (row.state) states.add(row.state);
    return Array.from(states).sort();
  }, [rawRows]);

  const availableMonths = useMemo(() => {
    const seen = new Map<string, string>(); // month number → month name
    for (const row of rawRows) {
      if (!seen.has(row.order_month)) seen.set(row.order_month, row.order_month_name);
    }
    return Array.from(seen.entries())
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([, name]) => name);
  }, [rawRows]);

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    for (const row of rawRows) years.add(row.order_year);
    return Array.from(years).sort();
  }, [rawRows]);

  // Apply month/year filters on raw rows before aggregation, then filter the aggregated list
  const allLocations = useMemo(() => {
    let rows = rawRows;
    if (appliedMonth) rows = rows.filter(r => r.order_month_name === appliedMonth);
    if (appliedYear)  rows = rows.filter(r => r.order_year === appliedYear);
    return aggregateRows(rows);
  }, [rawRows, appliedMonth, appliedYear]);

  // Apply state + tier filters on the aggregated locations
  const filteredLocations = useMemo(() => {
    let locs = allLocations;

    const q = search.trim().toLowerCase();
    if (q) locs = locs.filter(l => l.name.toLowerCase().includes(q) || l.state.toLowerCase().includes(q));

    if (appliedState) locs = locs.filter(l => l.state.toLowerCase().includes(appliedState.toLowerCase()));

    if (appliedTier) {
      const tier = ORDER_TIERS.find(t => t.label === appliedTier);
      if (tier) locs = locs.filter(l => tier.test(l.orders));
    }

    return locs;
  }, [allLocations, search, appliedState, appliedTier]);

  const filtersActive = !!(appliedState || appliedMonth || appliedYear || appliedTier);

  const totalOrders  = useMemo(() => filteredLocations.reduce((s, l) => s + l.orders, 0), [filteredLocations]);
  const totalItems   = useMemo(() => filteredLocations.reduce((s, l) => s + l.itemsSold, 0), [filteredLocations]);
  const totalRevenue = useMemo(() => filteredLocations.reduce((s, l) => s + l.revenue, 0), [filteredLocations]);

  const mapLocations = useMemo(() => {
    if (scope === "district") return filteredLocations;
    const stateMap = new Map<string, LocationData>();
    for (const loc of filteredLocations) {
      if (stateMap.has(loc.state)) {
        const existing = stateMap.get(loc.state)!;
        existing.orders    += loc.orders;
        existing.itemsSold += loc.itemsSold;
        existing.revenue   += loc.revenue;
      } else {
        stateMap.set(loc.state, { ...loc, id: loc.state, name: loc.state });
      }
    }
    return Array.from(stateMap.values());
  }, [scope, filteredLocations]);

  const handleFiltersApply = () => {
    setAppliedState(filterState);
    setAppliedMonth(filterMonth);
    setAppliedYear(filterYear);
    setAppliedTier(filterTier);
  };

  const handleFiltersReset = () => {
    setFilterState(""); setAppliedState("");
    setFilterMonth(""); setAppliedMonth("");
    setFilterYear("");  setAppliedYear("");
    setFilterTier("");  setAppliedTier("");
    setSearch("");
  };

  const filterContent = (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-700">State</label>
        <Select
          value={filterState || "__all__"}
          onValueChange={v => setFilterState(v === "__all__" ? "" : v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="All states" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All states</SelectItem>
            {availableStates.map(s => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-700">Month</label>
        <Select
          value={filterMonth || "__all__"}
          onValueChange={v => setFilterMonth(v === "__all__" ? "" : v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="All months" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All months</SelectItem>
            {availableMonths.map(m => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-700">Year</label>
        <Select
          value={filterYear || "__all__"}
          onValueChange={v => setFilterYear(v === "__all__" ? "" : v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="All years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All years</SelectItem>
            {availableYears.map(y => (
              <SelectItem key={y} value={y}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-gray-700">Order Volume Tier</label>
        <Select
          value={filterTier || "__all__"}
          onValueChange={v => setFilterTier(v === "__all__" ? "" : v)}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue placeholder="All tiers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All tiers</SelectItem>
            {ORDER_TIERS.map(t => (
              <SelectItem key={t.label} value={t.label}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const activeManageItem = useMemo<ManageItem | undefined>(() => {
    if (!isManageMode) return undefined;
    if (contentView === "manageCategoryA") return "categoryA";
    if (contentView === "manageCategoryB") return "categoryB";
    if (contentView === "manageCategoryC") return "categoryC";
    if (contentView === "upload") return "upload";
    return undefined;
  }, [isManageMode, contentView]);

  const middleContent = isManageMode ? (
    <ManagePane
      onBack={handleBack}
      onSelectCategoryA={handleSelectCategoryA}
      onSelectCategoryB={handleSelectCategoryB}
      onSelectCategoryC={handleSelectCategoryC}
      onSelectUpload={handleSelectUpload}
      activeItem={activeManageItem}
    />
  ) : (
    <div className="h-full">
      <BoardPane />
    </div>
  );

  const renderContent = (view: ViewMode) => {
    if (contentView !== "browse") {
      return (
        <div className="flex flex-1 items-center justify-center text-muted-foreground text-sm h-40">
          {contentView === "manageCategoryA" && "Manage Category A"}
          {contentView === "manageCategoryB" && "Manage Category B"}
          {contentView === "manageCategoryC" && "Manage Category C"}
          {contentView === "upload" && "Upload"}
        </div>
      );
    }

    if (!selectedBoardId) {
      return (
        <div className="flex flex-1 items-center justify-center text-muted-foreground text-sm h-full pt-20">
          Select a dashboard to view content
        </div>
      );
    }

    if (view === "table") return <DataTable data={filteredLocations} />;
    if (view === "card")  return <DataCardView data={filteredLocations} />;

    if (selectedBoardId === "board-2" || selectedBoardId === "board-3") {
      return (
        <div className="flex flex-1 items-center justify-center text-muted-foreground text-sm h-full pt-20">
          This dashboard is currently empty.
        </div>
      );
    }

    return (
      <div
        className="flex flex-col gap-2 md:gap-4 h-[calc(100vh-210px)] md:h-[calc(100vh-210px)]"
        style={{ minHeight: 400 }}
      >
        <div className="shrink-0 w-full">
          <DashboardScorecards
            activeMetric={activeMetric}
            onSelect={setActiveMetric}
            totalOrders={totalOrders}
            totalItems={totalItems}
            totalRevenue={totalRevenue}
          />
        </div>

        <div className="relative w-full flex-1 min-h-[300px] md:min-h-0">
          <Suspense fallback={
            <div className="absolute inset-0 flex items-center justify-center rounded-xl border border-gray-200 bg-gray-50">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-sm text-gray-500">Loading map…</p>
              </div>
            </div>
          }>
            <DashboardBubbleMap
              activeMetric={activeMetric}
              locations={mapLocations}
            />
          </Suspense>
        </div>
      </div>
    );
  };

  const selectedBrandName = brandsList?.find(b => b.id === selectedBrandId)?.name;

  const scopeToggle = (
    <div className="flex bg-gray-100 rounded-md p-1 items-center h-9">
      <button
        onClick={() => setScope("state")}
        className={`px-3 py-1 text-xs font-semibold rounded transition-colors h-full flex items-center justify-center ${scope === "state" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
      >
        State
      </button>
      <button
        onClick={() => setScope("district")}
        className={`px-3 py-1 text-xs font-semibold rounded transition-colors h-full flex items-center justify-center ${scope === "district" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
      >
        District
      </button>
    </div>
  );

  return (
    <ModuleLayout
      isContentSelected={isContentSelected}
      mobileStep={mobileStep}
      selectedBrandName={selectedBrandName}
      onMobileBack={() => setSelectedBoardId(null)}
      middleContent={middleContent}
      pageTitle={
        selectedBoardId === "board-1" ? "Order Based Location" :
        selectedBoardId === "board-2" ? "Customer Based Location" :
        selectedBoardId === "board-3" ? "Revenue Based Location" : "Dashboard"
      }
      showViewSwitcher={contentView === "browse" && selectedBoardId === "board-1"}
      renderContent={renderContent}
      search={search}
      onSearchChange={setSearch}
      onSearch={() => {}}
      newLabel="New Item"
      onNewClick={() => {}}
      filtersActive={filtersActive}
      filterContent={filterContent}
      onFiltersApply={handleFiltersApply}
      onFiltersReset={handleFiltersReset}
      onClear={handleFiltersReset}
      rightControl={scopeToggle}
    />
  );
};

export default Layout;
