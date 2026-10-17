import React from "react";
import Sidebar from "./Sidebar";

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  title,
  subtitle,
  action,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#FDFDFE] flex flex-col lg:flex-row">
      <Sidebar />
      <main className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Header bar */}
        <header className="bg-white border-b border-zinc-200/80 px-6 py-5 sticky top-0 z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="flex items-center gap-3">{action}</div>}
        </header>

        {/* Content View */}
        <div className="p-6 sm:p-8 w-full flex-1">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
