/**
 * Analytics API abstraction.
 *
 * Currently reads from a static JSON file in /public/data/.
 * To switch to a real backend, replace the `fetch` URL below with
 * your API endpoint — no other files need to change.
 */

import { LocationData } from "@/shared/lib/mockMapData";

/** Raw row shape as exported from BigQuery / mart_location_orders */
export interface RawMartRow {
  geo_level: string;
  country: string;
  state: string;
  district: string;
  latitude: string;
  longitude: string;
  district_location: string;
  total_orders: string;
  total_items_sold: string;
  total_revenue: string;
  order_year: string;
  order_month: string;
  order_month_name: string;
}

async function loadRawRows(): Promise<RawMartRow[]> {
  const response = await fetch("/data/mart_location_orders_sample.json");
  if (!response.ok) {
    throw new Error(
      `Failed to load sample data: ${response.status} ${response.statusText}`
    );
  }
  return response.json();
}

/** Returns all raw rows for use when filtering by month/year is needed. */
export async function fetchRawLocationOrders(): Promise<RawMartRow[]> {
  return loadRawRows();
}

/**
 * Aggregate an array of raw rows into LocationData[].
 * Each (state, district) pair becomes one entry, with orders/items/revenue summed.
 */
export function aggregateRows(rows: RawMartRow[]): LocationData[] {
  const districtMap = new Map<
    string,
    {
      state: string;
      district: string;
      lat: number;
      lng: number;
      orders: number;
      itemsSold: number;
      revenue: number;
    }
  >();

  for (const row of rows) {
    if (row.geo_level !== "district") continue;
    if (!row.district || !row.state) continue;

    const key = `${row.state}___${row.district}`;
    const orders = Number(row.total_orders) || 0;
    const itemsSold = Number(row.total_items_sold) || 0;
    const revenue = Number(row.total_revenue) || 0;
    const lat = parseFloat(row.latitude) || 0;
    const lng = parseFloat(row.longitude) || 0;

    if (districtMap.has(key)) {
      const existing = districtMap.get(key)!;
      existing.orders += orders;
      existing.itemsSold += itemsSold;
      existing.revenue += revenue;
      if (!existing.lat && lat) existing.lat = lat;
      if (!existing.lng && lng) existing.lng = lng;
    } else {
      districtMap.set(key, { state: row.state, district: row.district, lat, lng, orders, itemsSold, revenue });
    }
  }

  return Array.from(districtMap.entries()).map(([key, d]) => ({
    id: key,
    name: d.district,
    state: d.state,
    lat: d.lat,
    lng: d.lng,
    orders: d.orders,
    itemsSold: d.itemsSold,
    revenue: d.revenue,
  }));
}

/**
 * Fetch, aggregate (across all months), and transform mart_location_orders
 * into the LocationData shape that the dashboard components expect.
 */
export async function fetchLocationOrders(): Promise<LocationData[]> {
  const rows = await loadRawRows();
  return aggregateRows(rows);
}
