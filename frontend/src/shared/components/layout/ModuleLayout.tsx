"use client";

import React, { ReactNode, useState } from "react";
import { Table, Map, Wrench, ChevronLeft, LayoutGrid } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import FilterBar from "./FilterBar";
import BrandSwitcher from "./BrandSwitcher";

// ─── types ─────────────────────────────────────────────────────────────────

export type ViewMode = "table" | "map" | "card";

export interface ModuleLayoutProps {
  /**
   * Content rendered in the middle pane (below BrandSwitcher).
   * Typically a BoardPane or a manage-mode nav list.
   */
  middleContent: ReactNode;

  /**
   * Page heading shown in the content area header row.
   */
  pageTitle: string;

  /**
   * Count label shown as "countLabel: count" in the header row (e.g. "Assets: 292").
   * Only rendered when count is provided.
   */
  countLabel?: string;
  count?: number;

  /**
   * Whether to render the Grid / List / Kanban view-mode switcher.
   * Defaults to true.
   */
  showViewSwitcher?: boolean;

  /**
   * Render function for the main content area.
   * Receives the currently active ViewMode so you can swap content.
   *
   * @example
   * renderContent={(view) => {
   *   if (view === "grid") return <MyGrid items={items} />;
   *   if (view === "list") return <MyList items={items} />;
   *   return <MyKanban items={items} />;
   * }}
   */
  renderContent: (viewMode: ViewMode) => ReactNode;

  // ── FilterBar configuration ─────────────────────────────────────────────

  search?: string;
  onSearchChange?: (value: string) => void;
  onSearch?: () => void;
  searchPlaceholder?: string;
  newLabel?: string;
  onNewClick?: () => void;
  filterContent?: ReactNode;
  filtersActive?: boolean;
  onFiltersApply?: () => void;
  onFiltersReset?: () => void;
  onClear?: () => void;
  hideNew?: boolean;
  hideFilters?: boolean;
  filterContentClassName?: string;

  /**
   * Extra controls rendered to the right of the Reset button in FilterBar.
   */
  rightControl?: ReactNode;

  /**
   * Optional custom leftControl for FilterBar.
   * Defaults to the standard Wrench/Manage button.
   */
  filterLeftControl?: ReactNode;

  /** Called on mobile when the back button in the content pane is tapped. */
  onMobileBack?: () => void;

  /**
   * Whether content is selected. Used on mobile to toggle between the middle pane (list) and the content pane (details).
   * If true, middle pane is hidden on mobile and content is shown.
   * If false, middle pane is shown on mobile and content is hidden.
   * On desktop, both are always shown.
   */
  isContentSelected?: boolean;

  /** Width of the middle pane in pixels. Defaults to 340. */
  middlePaneWidth?: number | string;

  /** Used for the 3-step mobile navigation flow. */
  mobileStep?: "brands" | "dashboards" | "content";
  onBrandBack?: () => void;
  selectedBrandName?: string;
  /** Called whenever the active ViewMode changes. */
  onViewModeChange?: (mode: ViewMode) => void;
  /** Initial view mode. Defaults to 'map'. */
  defaultViewMode?: ViewMode;
}

// ─── component ─────────────────────────────────────────────────────────────

export default function ModuleLayout({
  middleContent,
  pageTitle,
  countLabel,
  count,
  showViewSwitcher = true,
  renderContent,
  search = "",
  onSearchChange,
  onSearch,
  searchPlaceholder,
  newLabel = "New Item",
  onNewClick,
  filterContent,
  filtersActive = false,
  onFiltersApply,
  onFiltersReset,
  onClear,
  hideNew = false,
  hideFilters = false,
  filterContentClassName,
  rightControl,
  filterLeftControl,
  middlePaneWidth = 340,
  isContentSelected = false,
  onMobileBack,
  mobileStep,
  onBrandBack,
  selectedBrandName,
  onViewModeChange,
  defaultViewMode = "map",
}: ModuleLayoutProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(defaultViewMode);

  const handleSetViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    onViewModeChange?.(mode);
  };

  const viewToggle = showViewSwitcher && (
    <div className="flex items-center gap-1 bg-gray-100 rounded-md p-1">
      {(
        [
          { mode: "map" as const, Icon: Map, title: "Map view" },
          { mode: "table" as const, Icon: Table, title: "Table view", hideOnMobile: true },
          { mode: "card" as const, Icon: LayoutGrid, title: "Card view" },
        ] as const
      ).map(({ mode, Icon, title, hideOnMobile }) => (
        <Button
          key={mode}
          variant="ghost"
          size="sm"
          className={`h-8 px-2 ${hideOnMobile ? 'hidden md:inline-flex' : ''} ${
            viewMode === mode
              ? "bg-black text-white hover:bg-black hover:text-white"
              : ""
          }`}
          onClick={() => handleSetViewMode(mode)}
          title={title}
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );

  const hideMiddlePaneOnMobile = mobileStep ? mobileStep === "content" : isContentSelected;
  const hideContentPaneOnMobile = mobileStep ? mobileStep !== "content" : !isContentSelected;

  return (
    <div className="flex flex-col flex-1 h-full md:h-screen bg-[#f6f7fb] md:py-3 md:mr-3 overflow-hidden">
      <div className="flex flex-1 bg-white md:rounded-s-sm border overflow-hidden h-full">
        {/* ── Middle Pane ──────────────────────────────────────────────── */}
        <div
          className={`${hideMiddlePaneOnMobile ? 'hidden md:block' : 'block flex-1 md:flex-none'} shrink-0 border-r border-gray-200 h-full relative z-50 min-h-0`}
          style={{ width: typeof middlePaneWidth === "number" ? `${middlePaneWidth}px` : middlePaneWidth }}
        >
          <div className="flex flex-col h-full border-r border-gray-200 min-h-0">
            {/* Sticky brand header */}
            <div className="shrink-0 sticky top-0 bg-white z-10 p-4 pb-3">
              <div className="hidden md:block">
                <BrandSwitcher />
              </div>
              <div className="md:hidden">
                {mobileStep === 'dashboards' ? (
                  <div className="flex items-center justify-center">
                    <span className="text-base font-bold text-gray-900">{selectedBrandName || "Dashboards"}</span>
                  </div>
                ) : (
                  <BrandSwitcher />
                )}
              </div>
            </div>
            {/* Scrollable middle body */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              {middleContent}
            </div>
          </div>
        </div>

        {/* ── Content Pane ─────────────────────────────────────────────── */}
        <div className={`${hideContentPaneOnMobile ? 'hidden md:flex' : 'flex'} flex-col flex-1 h-full overflow-hidden min-w-0`}>
          {/* Mobile: back button */}
          {isContentSelected && onMobileBack && (
            <div className="md:hidden flex items-center gap-2 px-3 py-2 border-b border-gray-200 bg-white shrink-0">
              <button
                onClick={onMobileBack}
                className="flex items-center justify-center p-2 text-[#1877F3] rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-gray-800 ml-1">{pageTitle}</span>
            </div>
          )}
          <FilterBar
            leftControl={filterLeftControl}
            search={search}
            onSearchChange={onSearchChange}
            onSearch={onSearch}
            searchPlaceholder={searchPlaceholder}
            newLabel={newLabel}
            onNewClick={onNewClick}
            filterContent={filterContent}
            filtersActive={filtersActive}
            onFiltersApply={onFiltersApply}
            onFiltersReset={onFiltersReset}
            onClear={onClear}
            hideNew={hideNew}
            hideFilters={hideFilters}
            filterContentClassName={filterContentClassName}
            rightControl={viewMode === "map" ? rightControl : undefined}
          />

          <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: "stable" }}>
            <div className="p-6">
              {/* Header row */}
              <div className="mb-4 flex items-center justify-between gap-3">
                <h1 className="text-base font-semibold text-gray-900">{pageTitle}</h1>
                <div className="flex items-center gap-3">
                  {countLabel !== undefined && count !== undefined && (
                    <span className="text-sm text-muted-foreground">
                      {countLabel}: {count}
                    </span>
                  )}
                  {viewToggle}
                </div>
              </div>

              {/* Content */}
              {renderContent(viewMode)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
