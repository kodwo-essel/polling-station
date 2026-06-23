"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, BarChart3, Users, Settings, LogOut, CheckSquare, Menu } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  
  const [adminName, setAdminName] = useState("Admin");
  const [adminEmail, setAdminEmail] = useState("admin@pollingstation.com");
  const [adminInitials, setAdminInitials] = useState("AD");
  const [adminPhoto, setAdminPhoto] = useState<string | null>(null);

  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.user) {
          const name = data.user.fullName || "Admin";
          setAdminName(name);
          setAdminEmail(data.user.email || "");
          if (data.user.profilePhoto) {
            setAdminPhoto(data.user.profilePhoto);
          }
          
          const parts = name.split(" ").filter(Boolean);
          if (parts.length >= 2) {
            setAdminInitials((parts[0][0] + parts[1][0]).toUpperCase());
          } else if (name.length >= 1) {
            setAdminInitials(name.substring(0, 2).toUpperCase());
          }
        }
      })
      .catch((err) => console.error("Failed to fetch admin profile:", err));
  }, []);

  const navItems = [
    { name: "Overview", href: "/dashboard", icon: BarChart3, exact: true },
    { name: "Elections", href: "/dashboard/elections", icon: CheckSquare, exact: false },
    { name: "Voter Groups", href: "/dashboard/groups", icon: Users, exact: false },
    { name: "Settings", href: "/dashboard/settings", icon: Settings, exact: false },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-blue-900">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-72'}`}>
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
          {!isCollapsed && (
            <Link href="/" className="flex items-center gap-3 overflow-hidden">
              <img src="/logo.jpeg" alt="Logo" className="w-8 h-8 rounded-md object-cover" />
              <span className="font-[family-name:var(--font-varela-round)] font-bold text-xl tracking-tight text-blue-900 whitespace-nowrap">
                Polling Station
              </span>
            </Link>
          )}
          {isCollapsed && (
            <Link href="/" className="flex items-center justify-center w-full">
              <img src="/logo.jpeg" alt="Logo" className="w-8 h-8 rounded-md object-cover" />
            </Link>
          )}
        </div>
        
        <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto overflow-x-hidden">
          {!isCollapsed && (
            <div className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 mt-2">
              Menu
            </div>
          )}
          
          {navItems.map((item) => {
            const isActive = item.exact 
              ? pathname === item.href 
              : pathname.startsWith(item.href);
              
            return (
              <Link 
                key={item.href}
                href={item.href} 
                className={`flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-colors ${
                  isActive 
                    ? "bg-blue-900 text-white shadow-sm" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-blue-900"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                title={isCollapsed ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setIsLogoutModalOpen(true)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors font-medium ${isCollapsed ? "justify-center px-0" : ""}`}
            title={isCollapsed ? "Sign Out" : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-6 sm:px-10 shrink-0">
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)} 
            className="p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-900 rounded-md transition-colors"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-4 relative">
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-3 hover:bg-slate-50 p-1.5 pr-2 rounded-full transition-colors focus:outline-none"
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-blue-900">{adminName}</p>
                <p className="text-xs text-slate-500">Dashboard</p>
              </div>
              <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm border-2 border-white ring-2 ring-slate-100 overflow-hidden shrink-0">
                {adminPhoto ? (
                  <img src={adminPhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  adminInitials
                )}
              </div>
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <>
                {/* Invisible overlay to close dropdown when clicking outside */}
                <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)}></div>
                
                <div className="absolute right-0 top-14 w-56 bg-white border border-slate-200 shadow-lg rounded-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
                    <p className="text-sm font-bold text-slate-900">{adminName}</p>
                    <p className="text-xs text-slate-500 truncate">{adminEmail}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <Link href="/dashboard/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-blue-900 rounded-md transition-colors">
                      <Settings className="w-4 h-4" /> Account Settings
                    </Link>
                    <Link href="/dashboard/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-blue-900 rounded-md transition-colors">
                      <ShieldCheck className="w-4 h-4" /> Security
                    </Link>
                  </div>
                  <div className="p-2 border-t border-slate-100">
                    <button 
                      onClick={() => {
                        setIsProfileOpen(false);
                        setIsLogoutModalOpen(true);
                      }} 
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors font-medium"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 sm:p-10 overflow-y-auto">
          {children}
        </div>
      </main>

      {/* Logout Confirmation Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                <LogOut className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2 font-[family-name:var(--font-varela-round)]">
                Sign Out
              </h3>
              <p className="text-slate-500 text-sm">
                Are you sure you want to log out of your dashboard? You will need to enter your credentials to access it again.
              </p>
            </div>
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button 
                onClick={() => setIsLogoutModalOpen(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 bg-slate-100 rounded-md font-medium transition-colors text-sm"
              >
                Cancel
              </button>
              <Link 
                href="/api/auth/logout"
                onClick={() => setIsLogoutModalOpen(false)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md font-medium transition-colors text-sm shadow-sm"
              >
                Yes, sign out
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
