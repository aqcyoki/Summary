import React, { useState, useMemo } from 'react';
import {
  RefreshCw,
  CheckSquare,
  Square,
  UserX,
  CheckCircle,
  Calendar,
  Users,
  Search,
  Edit2,
  X,
  Save,
  Check
} from 'lucide-react';
import { JobOrder, Semester } from '../../types';
import {
  addJobOrder,
  archiveJobOrder,
  updateJobOrder,
  getActiveSemester
} from '../../utils/storage';
import { formatDateReadable } from '../../utils/formatters';

interface RenewalViewProps {
  jobOrders: JobOrder[];
  semesters: Semester[];
  onRefreshData: () => void;
  onNavigateSettings: () => void;
}

export const RenewalView: React.FC<RenewalViewProps> = ({
  jobOrders,
  semesters,
  onRefreshData,
  onNavigateSettings
}) => {
  const activeSem = getActiveSemester();

  // Source Semester for Left Table (default: second semester or first non-active)
  const [sourceSemesterId, setSourceSemesterId] = useState<string>(() => {
    const nonActive = semesters.filter(s => !s.isActive);
    return nonActive.length > 0 ? nonActive[0].id : (semesters[0]?.id || '');
  });

  // Search filter
  const [leftSearchTerm, setLeftSearchTerm] = useState('');
  const [rightSearchTerm, setRightSearchTerm] = useState('');

  // Selected JO IDs from Left Table
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Resign Target Modal
  const [resignTarget, setResignTarget] = useState<JobOrder | null>(null);

  // Edit Renewed Contract Modal
  const [editTarget, setEditTarget] = useState<JobOrder | null>(null);

  // Notification Message
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Active Semester contracts (Right Table)
  const activeSemesterContracts = useMemo(() => {
    if (!activeSem) return [];
    return jobOrders.filter(jo => jo.semesterId === activeSem.id && jo.status === 'Active');
  }, [jobOrders, activeSem]);

  // Source Semester contracts (Left Table) - excludes personnel who are ALREADY renewed in Active Semester
  const sourceContracts = useMemo(() => {
    if (!sourceSemesterId) return [];
    const rawSource = jobOrders.filter(jo => jo.semesterId === sourceSemesterId && jo.status === 'Active');
    if (!activeSem) return rawSource;

    const activeNames = new Set(activeSemesterContracts.map(a => a.fullName.toUpperCase().trim()));
    // Return items from source that are NOT yet in Active Semester
    return rawSource.filter(jo => !activeNames.has(jo.fullName.toUpperCase().trim()));
  }, [jobOrders, sourceSemesterId, activeSem, activeSemesterContracts]);

  // Left Table search filtered
  const filteredLeftContracts = useMemo(() => {
    if (!leftSearchTerm.trim()) return sourceContracts;
    const q = leftSearchTerm.toLowerCase();
    return sourceContracts.filter(j =>
      j.fullName.toLowerCase().includes(q) ||
      j.charging.toLowerCase().includes(q) ||
      j.barangay.toLowerCase().includes(q)
    );
  }, [sourceContracts, leftSearchTerm]);

  // Right Table search filtered
  const filteredRightContracts = useMemo(() => {
    if (!rightSearchTerm.trim()) return activeSemesterContracts;
    const q = rightSearchTerm.toLowerCase();
    return activeSemesterContracts.filter(j =>
      j.fullName.toLowerCase().includes(q) ||
      j.charging.toLowerCase().includes(q) ||
      j.barangay.toLowerCase().includes(q)
    );
  }, [activeSemesterContracts, rightSearchTerm]);

  // Select all logic
  const isAllSelected = filteredLeftContracts.length > 0 && selectedIds.length === filteredLeftContracts.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeftContracts.map(c => c.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Perform Renewal Action (Moves checked left items -> Right Table under Active Semester)
  const handleBatchRenew = () => {
    if (!activeSem) {
      alert('No Active Semester set! Please configure an Active Semester in System Settings.');
      return;
    }
    if (selectedIds.length === 0) {
      alert('Please check at least one Job Order in the Last Semester Contract List.');
      return;
    }

    const selectedJobs = jobOrders.filter(j => selectedIds.includes(j.id));
    let count = 0;

    selectedJobs.forEach(jo => {
      addJobOrder({
        semesterId: activeSem.id,
        semesterName: activeSem.name,
        fullName: jo.fullName,
        municipality: jo.municipality || 'Dingalan',
        province: jo.province || 'Aurora',
        barangay: jo.barangay,
        charging: jo.charging,
        scopeOfWork: jo.scopeOfWork,
        rate: jo.rate,
        task: jo.task,
        startDate: activeSem.startDate,
        endDate: activeSem.endDate,
        witness: jo.witness,
        witnessPosition: jo.witnessPosition,
        contractType: 'Renew',
        status: 'Active',
        previousJobOrderId: jo.id
      });
      count++;
    });

    setSelectedIds([]);
    setActionSuccessMsg(`Successfully renewed ${count} personnel contract(s) into ${activeSem.name}!`);
    onRefreshData();
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  // Perform Resign
  const handleConfirmResign = () => {
    if (!resignTarget) return;
    archiveJobOrder(resignTarget.id, 'Resigned / Terminated in Renewal Module');
    setResignTarget(null);
    setActionSuccessMsg(`Job Order contract for ${resignTarget.fullName} moved to System Archive.`);
    onRefreshData();
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  // Save Edit Renewed Contract
  const handleSaveEditTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    updateJobOrder(editTarget);
    setEditTarget(null);
    setActionSuccessMsg(`Updated contract details for ${editTarget.fullName}.`);
    onRefreshData();
    setTimeout(() => setActionSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full text-blue-700 text-xs font-bold border border-blue-200">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Dual-Table Renewal Module</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Job Order Contract Renewal Management
          </h1>
          <p className="text-xs text-slate-500">
            Select contracts from previous terms to renew into the Active Semester, and modify renewed details inline.
          </p>
        </div>

        {activeSem && (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center space-x-3 text-xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-emerald-800">Target Active Term</p>
              <p className="font-extrabold text-slate-900">{activeSem.name}</p>
            </div>
          </div>
        )}
      </div>

      {actionSuccessMsg && (
        <div className="p-4 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center space-x-2 shadow-xs animate-in fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* Dual Tables Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT TABLE: Last Semester Contract List */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                  Last Semester Contract List ({filteredLeftContracts.length})
                </h3>
              </div>

              <button
                onClick={toggleSelectAll}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1 cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs"
              >
                {isAllSelected ? <CheckSquare className="w-3.5 h-3.5 text-blue-600" /> : <Square className="w-3.5 h-3.5 text-slate-400" />}
                <span>{isAllSelected ? 'Deselect' : 'Select All'}</span>
              </button>
            </div>

            {/* Source Semester Dropdown */}
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="flex-1 w-full flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-slate-300">
                <span className="text-[10px] font-bold text-slate-500 uppercase shrink-0">Source Sem:</span>
                <select
                  value={sourceSemesterId}
                  onChange={(e) => {
                    setSourceSemesterId(e.target.value);
                    setSelectedIds([]);
                  }}
                  className="w-full bg-transparent text-slate-900 text-xs font-bold focus:outline-none"
                >
                  {semesters.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.isActive ? '(Active)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative w-full sm:w-44">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leftSearchTerm}
                  onChange={(e) => setLeftSearchTerm(e.target.value)}
                  placeholder="Filter name..."
                  className="w-full pl-8 pr-2 py-1.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Left Table Rows */}
          <div className="overflow-x-auto flex-1 max-h-[500px]">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-600 uppercase font-bold text-[10px]">
                <tr>
                  <th className="py-2.5 px-3 text-center w-8">Select</th>
                  <th className="py-2.5 px-3">Full Name</th>
                  <th className="py-2.5 px-3">Charging</th>
                  <th className="py-2.5 px-2 text-right">Rate</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredLeftContracts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 italic">
                      No unrenewed contracts in selected source semester.
                    </td>
                  </tr>
                ) : (
                  filteredLeftContracts.map((jo) => {
                    const isChecked = selectedIds.includes(jo.id);
                    return (
                      <tr
                        key={jo.id}
                        className={`hover:bg-slate-50 transition-colors ${isChecked ? 'bg-blue-50/70' : ''}`}
                      >
                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(jo.id)}
                            className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{jo.fullName}</td>
                        <td className="py-2.5 px-3 text-slate-600">{jo.charging}</td>
                        <td className="py-2.5 px-2 text-right font-bold text-emerald-700">₱{jo.rate}</td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => setResignTarget(jo)}
                            className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[10px] font-bold border border-red-200 cursor-pointer"
                          >
                            Resign
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Left Table Footer Single Renew Action Button */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Selected: <strong className="text-blue-700 font-bold">{selectedIds.length}</strong> personnel
            </span>

            <button
              onClick={handleBatchRenew}
              disabled={selectedIds.length === 0}
              className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all shadow-xs cursor-pointer ${
                selectedIds.length > 0
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Renew Selected ({selectedIds.length})</span>
            </button>
          </div>
        </div>

        {/* RIGHT TABLE: Renewed Contract List (Active Semester) */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-4 bg-emerald-50/50 border-b border-emerald-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-emerald-900">
                  Renewed Contract List ({activeSem?.name || 'Active Term'}) — ({filteredRightContracts.length})
                </h3>
              </div>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rightSearchTerm}
                onChange={(e) => setRightSearchTerm(e.target.value)}
                placeholder="Search active renewed list..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-emerald-200 rounded-xl text-slate-900 text-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Right Table Rows */}
          <div className="overflow-x-auto flex-1 max-h-[500px]">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-emerald-50 text-emerald-900 uppercase font-bold text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Full Name</th>
                  <th className="py-2.5 px-3">Charging / Scope</th>
                  <th className="py-2.5 px-2 text-right">Rate</th>
                  <th className="py-2.5 px-3">Witness</th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredRightContracts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 italic">
                      No active renewed contracts found for this active semester.
                    </td>
                  </tr>
                ) : (
                  filteredRightContracts.map((jo) => (
                    <tr key={jo.id} className="hover:bg-emerald-50/30 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {jo.fullName}
                        <div className="text-[10px] text-slate-400 font-normal">
                          {jo.startDate} to {jo.endDate}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-800">{jo.charging}</div>
                        <div className="text-[10px] text-slate-500">{jo.scopeOfWork}</div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-extrabold text-emerald-700">₱{jo.rate}</td>
                      <td className="py-2.5 px-3 text-slate-600">
                        <div>{jo.witness}</div>
                        <div className="text-[10px] text-slate-400">{jo.witnessPosition}</div>
                      </td>
                      <td className="py-2.5 px-3 text-center space-x-1.5">
                        <button
                          onClick={() => setEditTarget({ ...jo })}
                          className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold border border-blue-200 cursor-pointer"
                          title="Edit Contract Fields"
                        >
                          <Edit2 className="w-3 h-3 inline mr-0.5" /> Edit
                        </button>
                        <button
                          onClick={() => setResignTarget(jo)}
                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[10px] font-bold border border-red-200 cursor-pointer"
                          title="Mark as Resigned"
                        >
                          Resign
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
            Click <strong>Edit</strong> on any row to adjust Charging, Scope of Work, Rate, Task, or Witness.
          </div>
        </div>
      </div>

      {/* Edit Renewed Contract Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto animate-in fade-in zoom-in-95">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Edit2 className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Edit Renewed Contract Record</h3>
              </div>
              <button onClick={() => setEditTarget(null)} className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTarget} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Personnel Full Name</label>
                <input
                  type="text"
                  disabled
                  value={editTarget.fullName}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-bold text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Charging Office</label>
                  <input
                    type="text"
                    required
                    value={editTarget.charging}
                    onChange={(e) => setEditTarget({ ...editTarget, charging: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Scope of Work</label>
                  <input
                    type="text"
                    required
                    value={editTarget.scopeOfWork}
                    onChange={(e) => setEditTarget({ ...editTarget, scopeOfWork: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Daily Rate (₱)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editTarget.rate}
                    onChange={(e) => setEditTarget({ ...editTarget, rate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Witness Supervisor</label>
                  <input
                    type="text"
                    required
                    value={editTarget.witness}
                    onChange={(e) => setEditTarget({ ...editTarget, witness: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Witness Position</label>
                <input
                  type="text"
                  required
                  value={editTarget.witnessPosition}
                  onChange={(e) => setEditTarget({ ...editTarget, witnessPosition: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Task Description</label>
                <textarea
                  rows={3}
                  required
                  value={editTarget.task}
                  onChange={(e) => setEditTarget({ ...editTarget, task: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs leading-relaxed"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resign Modal */}
      {resignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-red-600">Confirm Resign / Contract Termination</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to mark <strong className="text-slate-900">{resignTarget.fullName}</strong> as <strong>RESIGNED</strong>? This contract will be archived in System Settings.
            </p>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setResignTarget(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResign}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-xs cursor-pointer"
              >
                Yes, Resign & Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
