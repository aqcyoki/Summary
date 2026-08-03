import React from 'react';
import { LogOut, Calendar, User, ShieldCheck } from 'lucide-react';
import { Semester, UserSession } from '../types';
import { PesoLogo } from './PesoLogo';

interface NavbarProps {
  userSession: UserSession | null;
  activeSemester?: Semester;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userSession,
  activeSemester,
  onLogout
}) => {
  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand Header */}
          <div className="flex items-center space-x-3">
            <PesoLogo size="md" />
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight leading-none">
                  PUBLIC EMPLOYMENT SERVICE OFFICE (PESO)
                </h1>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                  Dingalan, Aurora
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Job Order Contract Summary System
              </p>
            </div>
          </div>

          {/* Active Semester Badge */}
          <div className="hidden md:flex items-center space-x-4">
            {activeSemester && (
              <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-500 font-medium">Active Semester:</span>
                <span className="font-bold text-emerald-700">{activeSemester.name}</span>
              </div>
            )}
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center space-x-3">
            {userSession ? (
              <div className="flex items-center space-x-3 bg-slate-50 pl-3 pr-1.5 py-1 rounded-full border border-slate-200">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-600">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">
                      {userSession.name}
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {userSession.role}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1.5 bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded-full border border-red-200 transition-all text-xs font-medium cursor-pointer"
                  title="Log out of system"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500 flex items-center space-x-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>LGU Auth System</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
