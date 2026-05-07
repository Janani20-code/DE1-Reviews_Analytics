/**
 * LocationData is the canonical shape used by all dashboard components.
 * Data is loaded at runtime via fetchLocationOrders() in
 * src/shared/api/analytics.api.ts — no hardcoded rows live here.
 */

export interface LocationData {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  orders: number;
  itemsSold: number;
  revenue: number;
}
