/**
 * Mock data for frontend-only development.
 * Replace these with real API calls once a backend is connected.
 */

import type { BrandViewModel, BoardViewModel, UserViewModel } from "@/shared/types/domain";

export const MOCK_BRAND: BrandViewModel = {
  id: "mock-brand-1",
  name: "Twinbirds",
  icon: "Building2",
  description: "",
};

export const MOCK_BRANDS: BrandViewModel[] = [
  MOCK_BRAND,
  { id: "mock-brand-a", name: "Brand A", icon: "Building2", description: "" },
  { id: "mock-brand-b", name: "Brand B", icon: "Network", description: "" },
  { id: "mock-brand-c", name: "Brand C", icon: "Factory", description: "" }
];

export const MOCK_BOARDS: BoardViewModel[] = [
  {
    id: "board-1",
    name: "Order Based Location",
    brandId: "mock-brand-1",
    assetIds: [],
    assetCount: 0,
  },
  {
    id: "board-2",
    name: "Dashboard 2",
    brandId: "mock-brand-1",
    assetIds: [],
    assetCount: 0,
  },
  {
    id: "board-3",
    name: "Dashboard 3",
    brandId: "mock-brand-1",
    assetIds: [],
    assetCount: 0,
  }
];

export const MOCK_ASSETS = { items: [], total: 0 };

export const MOCK_PRODUCTS = [];

export const MOCK_USER: UserViewModel = {
  id: "mock-user-1",
  email: "admin@example.com",
  name: "Admin User",
  role: "admin",
  createdAt: "2024-01-01T00:00:00Z",
};
