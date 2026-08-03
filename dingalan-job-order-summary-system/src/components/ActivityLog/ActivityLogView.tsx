import React, { useState, useMemo } from 'react';
import { History, Search, Filter, Calendar, Clock, ShieldAlert, User } from 'lucide-react';
import { ActivityLogItem } from '../../types';
import { getActivityLogs } from '../../utils/storage';
import { formatDateReadable } from '../../utils/formatters';

export const ActivityLogView: React.FC = () => {
  const [logs] = useState<ActivityLogItem[]>(getActivityLogs());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (selectedCategory !== 'ALL' && log.category !== selectedCategory) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          log.details.toLowerCase().includes(q) ||
          log.action.toLowerCase().includes(q) ||
          log.user.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [logs, searchTerm, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full text-blue-700 text-xs font-bold border border-blue-200">
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail & Activity Logs</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            System Activity Log
          </h1>
          <p className="text-xs text-slate-500">
            Real-time audit log tracking all actions executed within the system with timestamps.
          </p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter logs..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-blue-600" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="Job Order">Job Order</option>
              <option value="Semester">Semester</option>
              <option value="Witness">Witness</option>
              <option value="Charging">Charging</option>
              <option value="Archive">Archive</option>
              <option value="Auth">Auth</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Total Logs Recorded: <strong className="text-slate-900">{filteredLogs.length}</strong>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3 px-3 text-center">#</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-3">User</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 italic">
                    No activity logs recorded matching current criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, idx) => {
                  const dateObj = new Date(log.timestamp);
                  const timeFormatted = isNaN(dateObj.getTime())
                    ? log.timestamp
                    : dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
                      ' ' +
                      dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5 text-blue-600 inline mr-1.5" />
                        {timeFormatted}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        <User className="w-3.5 h-3.5 text-slate-400 inline mr-1" />
                        {log.user}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {log.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-emerald-700 font-bold text-[11px]">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
