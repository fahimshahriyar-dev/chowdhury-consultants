import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  User,
  Calendar,
  Sparkles,
  Briefcase,
  Info,
  Layers,
  Users,
  PhoneCall,
  ShieldAlert,
  LogOut,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import { removeToken, getStoredUser, apiRequest } from "../../utils/api";

interface SidebarProps {
  currentTab?: string;
}

const navItems = [
  { id: "profile", label: "Profile", path: "/admin/profile", icon: User },
  { id: "meetings", label: "Meetings", path: "/admin/meetings", icon: Calendar },
  { id: "hero", label: "Hero", path: "/admin/hero", icon: Sparkles },
  { id: "works", label: "Works", path: "/admin/works", icon: Briefcase },
  { id: "about", label: "About", path: "/admin/about", icon: Info },
  { id: "services", label: "Services", path: "/admin/services", icon: Layers },
  { id: "clients", label: "Clients", path: "/admin/clients", icon: Users },
  { id: "contact", label: "Contact", path: "/admin/contact", icon: PhoneCall },
  { id: "team", label: "Team Management", path: "/admin/team-management", icon: ShieldAlert },
];

const Sidebar: React.FC<SidebarProps> = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<any>(getStoredUser());
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    // Refresh user role & details
    apiRequest("/auth/me")
      .then((res) => {
        if (res.user) {
          setUser(res.user);
          localStorage.setItem("cc_admin_user", JSON.stringify(res.user));
        }
      })
      .catch(() => {
        // If unauthenticated or token expired, redirect to signin
        removeToken();
        navigate("/admin/signin");
      });
  }, [navigate]);

  const handleLogout = () => {
    removeToken();
    navigate("/");
  };

  return (
    <>
      {/* Mobile Top Header */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-zinc-200 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm tracking-tight text-black uppercase">
            Chowdhury Consultants
          </span>
          <span className="text-[10px] font-semibold uppercase bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
            Admin
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#F8F9FA] border-r border-zinc-200/80 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Top Branding */}
          <div className="h-[95px] px-6 flex items-center justify-center border-b border-zinc-200/60 bg-white">
            <h2 className="text-base font-bold tracking-tight text-black uppercase text-center whitespace-nowrap">
              Chowdhury Consultants
            </h2>
          </div>

          {/* User profile snippet */}
          <div className="px-5 py-3.5 mx-3 mt-3 bg-white rounded-2xl border border-zinc-200/60 shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
              {user?.name ? user.name[0].toUpperCase() : "A"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-900 truncate">
                {user?.name || "Admin User"}
              </p>
              <p className="text-[11px] text-zinc-500 truncate">{user?.email || ""}</p>
            </div>
          </div>

          {/* 9 Sidebar Options */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                      : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive
                          ? "text-white"
                          : "text-zinc-400 group-hover:text-zinc-700"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isActive
                        ? "text-blue-200"
                        : "text-zinc-300 group-hover:translate-x-0.5"
                    }`}
                  />
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout Area */}
        <div className="p-3 border-t border-zinc-200/80 bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
