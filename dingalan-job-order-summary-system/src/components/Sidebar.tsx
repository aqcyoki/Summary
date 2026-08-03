import React from 'react';
import {
  LayoutDashboard,
  UserPlus,
  RefreshCw,
  Settings,
  History,
  Building2,
  ChevronRight
} from 'lucide-react';
import { PesoLogo } from './PesoLogo';

export type NavModule = 'dashboard' | 'register' | 'renewal' | 'settings' | 'activity_log';

interface SidebarProps {
  activeModule: NavModule;
  onSelectModule: (module: NavModule) => void;
  counts?: {
    totalActive: number;
    pendingRenewal: number;
    totalSemesters: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  counts
}) => {
  const menuItems: { id: NavModule; label: string; icon: React.FC<{ className?: string }>; badge?: number; description: string }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: counts?.totalActive,
      description: 'Search & Summaries'
    },
    {
      id: 'register',
      label: 'Register Job Order',
      icon: UserPlus,
      description: 'Add New Record'
    },
    {
      id: 'renewal',
      label: 'Renewal',
      icon: RefreshCw,
      badge: counts?.pendingRenewal,
      description: 'Contract Renewal'
    },
    {
      id: 'settings',
      label: 'System Settings',
      icon: Settings,
      badge: counts?.totalSemesters,
      description: 'Semesters & Archive'
    },
    {
      id: 'activity_log',
      label: 'Activity Log',
      icon: History,
      description: 'Audit & System Logs'
    }
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto z-20">
      <div className="p-4 flex flex-col h-full justify-between">
        <div>
          {/* Navigation Section Label */}
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Main Navigation</span>
            <span className="text-[10px] bg-blue-900/60 text-blue-300 px-1.5 py-0.5 rounded font-mono border border-blue-700/50">PESO v2.5</span>
          </div>

          {/* Menu Items */}
          <nav className="mt-2 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectModule(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-1.5 rounded-lg ${
                        isActive ? 'bg-white/10 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <div className="leading-snug">{item.label}</div>
                      <div className={`text-[11px] ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                        {item.description}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-white text-blue-700'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight
                      className={`w-3.5 h-3.5 transition-transform ${
                        isActive ? 'text-white translate-x-0.5' : 'text-slate-600 opacity-0 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Info Box / PESO Municipal Badge */}
        <div className="mt-6 p-4 rounded-xl bg-slate-800/60 border border-slate-800 text-slate-400 text-xs space-y-2">
          <div className="flex items-center space-x-2.5 text-slate-200 font-semibold">
            <PesoLogo size="sm" />
            <div>
              <p className="text-xs font-bold leading-tight text-white">PESO Dingalan</p>
              <p className="text-[10px] text-slate-400">Province of Aurora</p>
            </div>
          </div>
          <p className="text-[10px] leading-relaxed text-slate-400">
            Public Employment Service Office — Official Contract Summary System.
          </p>
          <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-500">
            <span>PESO Admin Session</span>
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Active
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
