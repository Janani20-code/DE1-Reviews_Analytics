import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, BarChart, Settings, User, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthProvider";
import Sidebar from "./Sidebar";
import { useBoards } from "@/features/boards/context/BoardsContext";
import { useQuery } from "@tanstack/react-query";
import { fetchBrands } from "@/features/settings/api/brands.api";

type SidebarItem = "Assets" | "Settings" | "Profile";

const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [active, setActive] = useState<SidebarItem>("Assets");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { selectedBrandId, setSelectedBrandId, setSelectedBoardId } = useBoards();
  const { data: brandsList } = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });

  useEffect(() => {
    if (location.pathname.startsWith("/library")) setActive("Assets");
    else if (location.pathname.startsWith("/settings")) setActive("Settings");
    else if (location.pathname.startsWith("/profile")) setActive("Profile");
  }, [location.pathname]);

  const handleNav = async (id: SidebarItem | "Logout") => {
    setIsMobileMenuOpen(false);
    if (id === "Logout") {
      await logout();
      navigate("/login");
      return;
    }
    setActive(id);
    switch (id) {
      case "Assets": navigate("/library/search"); break;
      case "Settings": navigate("/settings"); break;
      case "Profile": navigate("/profile"); break;
    }
  };

  const navItems = [
    { id: "Assets" as const, label: "Analytics", icon: BarChart },
    { id: "Profile" as const, label: "Profile", icon: User },
  ];

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#f6f7fb]">
      {/* ── DESKTOP SIDEBAR ── */}
      <div className="hidden md:flex">
        <Sidebar onSelect={() => {}} />
      </div>

      {/* ── MOBILE TOP HEADER ── */}
      <div className="md:hidden shrink-0 flex items-center justify-between px-4 h-14 bg-white border-b border-gray-200 sticky top-0 z-40">
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -ml-2 text-gray-700">
          <Menu className="w-6 h-6" />
        </button>
        <p className="text-lg font-bold text-black flex-1 text-center pr-8">Kalai</p>
      </div>

      {/* ── MOBILE HAMBURGER MENU OVERLAY ── */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="w-[85%] max-w-sm bg-white h-full relative z-[100] shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <span className="font-bold text-lg text-gray-900">Select Brand</span>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2 text-gray-500 bg-gray-50 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {brandsList?.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBrandId(b.id);
                    setSelectedBoardId(null);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full p-4 rounded-xl flex items-center justify-between transition-all ${selectedBrandId === b.id ? 'bg-blue-50 border-blue-200 border shadow-sm' : 'bg-white border border-gray-200 hover:border-gray-300 shadow-sm'}`}
                >
                  <span className={`font-semibold text-[15px] ${selectedBrandId === b.id ? 'text-blue-700' : 'text-gray-800'}`}>{b.name}</span>
                  <ChevronRight className={`w-5 h-5 ${selectedBrandId === b.id ? 'text-blue-600' : 'text-gray-400'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        <Outlet />
      </div>

      {/* ── MOBILE BOTTOM NAV ── */}
      <div className="md:hidden shrink-0 flex items-center justify-around bg-white border-t border-gray-200 pb-safe pt-1 z-40 relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center p-2 min-w-[64px] ${
                isActive ? "text-[#1877F3]" : "text-gray-500"
              }`}
            >
              <Icon className="w-6 h-6 mb-1" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => handleNav("Logout")}
          className="flex flex-col items-center p-2 min-w-[64px] text-gray-500 hover:text-red-500"
        >
          <LogOut className="w-6 h-6 mb-1" />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AppLayout;
