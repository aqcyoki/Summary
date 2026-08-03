import React, { useState, useMemo } from 'react';
import {
  Search,
  Printer,
  FileSpreadsheet,
  Download,
  Filter,
  Users,
  RefreshCw,
  CheckCircle2,
  UserPlus,
  Calendar,
  Building,
  Edit3,
  DollarSign,
  ChevronRight,
  Eye
} from 'lucide-react';
import { JobOrder, Semester } from '../../types';
import { formatPesos, formatDateReadable, exportToExcelHTML, exportToCSV } from '../../utils/formatters';
import { JobOrderEditModal } from './JobOrderEditModal';
import { PrintSummaryModal } from './PrintSummaryModal';

interface DashboardViewProps {
  jobOrders: JobOrder[];
  semesters: Semester[];
  activeSemester?: Semester;
  onNavigateRegister: () => void;
  onRefreshData: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  jobOrders,
  semesters,
  activeSemester,
  onNavigateRegister,
  onRefreshData
}) => {
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJobOrder, setSelectedJobOrder] = useState<JobOrder | null>(null);

  // Filters state
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>(
    activeSemester?.id || (semesters[0]?.id || '')
  );
  const [reportType, setReportType] = useState<'semi' | 'annual'>('semi');
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterCharging, setFilterCharging] = useState<string>('ALL');
  const [contractTab, setContractTab] = useState<'ALL' | 'Renewal' | 'Active' | 'New'>('ALL');

  // Print modal state
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Get distinct charging offices for filter dropdown
  const chargingOptions = useMemo(() => {
    const set = new Set<string>();
    jobOrders.forEach(j => {
      if (j.charging) set.add(j.charging);
    });
    return Array.from(set).sort();
  }, [jobOrders]);

  // Selected Semester object
  const currentSemesterObj = useMemo(() => {
    return semesters.find(s => s.id === selectedSemesterId) || activeSemester || semesters[0];
  }, [semesters, selectedSemesterId, activeSemester]);

  // Search Results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return jobOrders.filter(jo =>
      jo.fullName.toLowerCase().includes(query) ||
      jo.charging.toLowerCase().includes(query) ||
      jo.barangay.toLowerCase().includes(query) ||
      jo.scopeOfWork.toLowerCase().includes(query)
    );
  }, [searchQuery, jobOrders]);

  // Summary Orders (Filtered by Report Type: Semi-Annual vs Annual)
  const summaryOrders = useMemo(() => {
    return jobOrders.filter(jo => {
      // Charging Filter
      if (filterCharging !== 'ALL' && jo.charging !== filterCharging) {
        return false;
      }

      if (reportType === 'semi') {
        // Semi-Annual: match selected semester
        if (selectedSemesterId && jo.semesterId !== selectedSemesterId) {
          return false;
        }
      } else {
        // Annual: match selected year across both 1st and 2nd sems
        const sem = semesters.find(s => s.id === jo.semesterId);
        if (sem && sem.year !== filterYear) {
          return false;
        }
      }

      return true;
    });
  }, [jobOrders, reportType, selectedSemesterId, filterYear, filterCharging, semesters]);

  // Filtered Contract Lists for current Semester (or overall if Annual)
  const tabFilteredOrders = useMemo(() => {
    return summaryOrders.filter(jo => {
      if (contractTab === 'ALL') return true;
      return jo.contractType === contractTab;
    });
  }, [summaryOrders, contractTab]);

  // Stats Counters
  const counts = useMemo(() => {
    const list = summaryOrders;
    return {
      total: list.length,
      renewals: list.filter(j => j.contractType === 'Renewal').length,
      active: list.filter(j => j.contractType === 'Active').length,
      newContracts: list.filter(j => j.contractType === 'New').length,
      totalBudget: list.reduce((acc, j) => acc + (j.rate || 0), 0)
    };
  }, [summaryOrders]);

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-blue-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 bg-blue-500/20 px-3 py-1 rounded-full text-blue-300 text-xs font-semibold border border-blue-500/30">
            <Search className="w-3.5 h-3.5 text-blue-400" />
            <span>Job Order Record Search</span>
          </div>

          <h1 className="text-2xl font-black text-white tracking-tight">
            Job Order Contract Summary System
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Search for any Job Order personnel by full name, barangay, or charging office. Click a result to view and edit record details immediately.
          </p>

          {/* Search Input Box */}
          <div className="relative pt-2">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Job Order Name (e.g. DELA CRUZ, JUANITO REYES, ALCANTARA...)"
                className="w-full pl-12 pr-10 py-3.5 bg-slate-900/90 border-2 border-blue-500/40 focus:border-blue-400 rounded-xl text-white text-sm shadow-inner placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs bg-slate-800 px-2 py-1 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Instant Search Results Dropdown */}
            {searchQuery.trim() !== '' && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-40 max-h-80 overflow-y-auto divide-y divide-slate-800 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-2 bg-slate-800/80 text-[11px] font-bold uppercase text-slate-400 flex justify-between">
                  <span>Found {searchResults.length} matching records</span>
                  <span>Click record to edit</span>
                </div>

                {searchResults.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-sm italic">
                    No Job Order personnel found matching "{searchQuery}"
                  </div>
                ) : (
                  searchResults.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedJobOrder(item);
                        setSearchQuery('');
                      }}
                      className="w-full text-left p-3.5 hover:bg-blue-600/20 flex items-center justify-between transition-colors cursor-pointer group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white group-hover:text-blue-300">
                            {item.fullName}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                            {item.contractType}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 flex items-center space-x-3">
                          <span>📍 Brgy. {item.barangay}</span>
                          <span>🏢 {item.charging}</span>
                          <span className="text-emerald-400 font-semibold">₱{item.rate.toFixed(2)}/day</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 text-xs text-blue-400 font-medium group-hover:translate-x-1 transition-transform">
                        <span>Edit Record</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report Controls & Summary Filtering Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Semester & Type Selection */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setReportType('semi')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  reportType === 'semi'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semi-Annual Summary
              </button>
              <button
                onClick={() => setReportType('annual')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  reportType === 'annual'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Annual Summary (1st & 2nd Sem)
              </button>
            </div>

            {reportType === 'semi' ? (
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <select
                  value={selectedSemesterId}
                  onChange={(e) => setSelectedSemesterId(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 text-xs font-semibold focus:border-blue-500 focus:outline-none"
                >
                  {semesters.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.isActive ? '(Active)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span className="text-xs font-semibold text-slate-700">Year:</span>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(parseInt(e.target.value))}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 text-xs font-semibold focus:border-blue-500 focus:outline-none"
                >
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            )}

            {/* Charging Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <select
                value={filterCharging}
                onChange={(e) => setFilterCharging(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 text-xs font-medium focus:border-blue-500 focus:outline-none max-w-xs"
              >
                <option value="ALL">All Charging Offices ({chargingOptions.length})</option>
                {chargingOptions.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Export Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => exportToExcelHTML(summaryOrders, reportType === 'annual' ? `ANNUAL SUMMARY (${filterYear})` : `SEMI-ANNUAL SUMMARY (${currentSemesterObj?.name || 'DINGALAN'})`)}
              className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
              title="Export to formatted Excel file (.xls)"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel</span>
            </button>

            <button
              onClick={() => exportToCSV(summaryOrders)}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
              title="Export as CSV spreadsheet"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setShowPrintModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Printable Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Job Orders</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{counts.total}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {reportType === 'semi' ? currentSemesterObj?.name : `Full Year ${filterYear}`}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Renewal Contracts</p>
            <h3 className="text-3xl font-black text-amber-600 mt-1">{counts.renewals}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Renewed from last sem</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <RefreshCw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Contracts</p>
            <h3 className="text-3xl font-black text-emerald-600 mt-1">{counts.active}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Currently active contract span</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">New Contracts</p>
            <h3 className="text-3xl font-black text-indigo-600 mt-1">{counts.newContracts}</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Newly registered JOs</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <UserPlus className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabbed Contract List Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        {/* Tab Headers */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0">
            {(['ALL', 'Renewal', 'Active', 'New'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setContractTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  contractTab === tab
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL' ? 'All Contracts' : `${tab} Contracts`} (
                {tab === 'ALL'
                  ? summaryOrders.length
                  : summaryOrders.filter(j => j.contractType === tab).length}
                )
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onNavigateRegister}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Register Job Order</span>
            </button>
          </div>
        </div>

        {/* Contract Summary Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
              <tr>
                <th className="py-3 px-3 text-center">#</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-3">Barangay</th>
                <th className="py-3 px-4">Charging</th>
                <th className="py-3 px-3">Scope</th>
                <th className="py-3 px-3 text-right">Rate</th>
                <th className="py-3 px-4">Task</th>
                <th className="py-3 px-3 text-center">Contract Period</th>
                <th className="py-3 px-3">Witness</th>
                <th className="py-3 px-3 text-center">Type</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {tabFilteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 italic">
                    No Job Order records found for the selected filter criteria.
                  </td>
                </tr>
              ) : (
                tabFilteredOrders.map((jo, idx) => (
                  <tr
                    key={jo.id}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="py-3 px-3 text-center font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 group-hover:text-blue-600">
                      {jo.fullName}
                    </td>
                    <td className="py-3 px-3">{jo.barangay}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{jo.charging}</td>
                    <td className="py-3 px-3">{jo.scopeOfWork}</td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                      ₱{(jo.rate || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-500" title={jo.task}>
                      {jo.task}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap text-[11px] text-slate-500">
                      {formatDateReadable(jo.startDate)} - {formatDateReadable(jo.endDate)}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700">
                      <div>{jo.witness}</div>
                      <div className="text-[10px] text-amber-700 font-semibold">{jo.witnessPosition}</div>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          jo.contractType === 'Renew' || jo.contractType === 'Renewal'
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : jo.contractType === 'Overlap Contract'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : jo.contractType === 'New'
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {jo.contractType}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => setSelectedJobOrder(jo)}
                        className="p-1.5 bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-200 rounded-lg transition-all cursor-pointer"
                        title="View / Edit Record"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 text-slate-500 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200">
          <span>
            Showing <strong className="text-slate-800">{tabFilteredOrders.length}</strong> of{' '}
            <strong className="text-slate-800">{summaryOrders.length}</strong> records in summary
          </span>
          <span className="text-[11px]">
            Official Record Format • LGU Dingalan, Aurora
          </span>
        </div>
      </div>

      {/* Edit Job Order Modal */}
      {selectedJobOrder && (
        <JobOrderEditModal
          jobOrder={selectedJobOrder}
          onClose={() => setSelectedJobOrder(null)}
          onSaved={() => {
            onRefreshData();
          }}
        />
      )}

      {/* Print Summary Report Modal */}
      {showPrintModal && (
        <PrintSummaryModal
          orders={summaryOrders}
          selectedSemester={currentSemesterObj}
          reportType={reportType}
          filterYear={filterYear}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
