import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Building,
  UserCheck,
  Calendar,
  DollarSign,
  Plus,
  AlertTriangle,
  CheckCircle,
  Sparkles,
  MapPin,
  Settings
} from 'lucide-react';
import { Barangay, ChargingOffice, Semester, Witness } from '../../types';
import { BARANGAYS } from '../../data/initialData';
import {
  getChargings,
  getWitnesses,
  getSemesters,
  addJobOrder,
  getRecentTasks,
  getUploadedTasks,
  getActiveSemester,
  determineContractType
} from '../../utils/storage';
import { ManageChargingsModal } from './ManageChargingsModal';
import { ManageWitnessesModal } from './ManageWitnessesModal';

interface RegisterViewProps {
  onSuccess: () => void;
  onNavigateSettings: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  onSuccess,
  onNavigateSettings
}) => {
  const semesters = getSemesters();
  const activeSem = getActiveSemester();

  // Modals state
  const [showManageChargings, setShowManageChargings] = useState(false);
  const [showManageWitnesses, setShowManageWitnesses] = useState(false);

  // Lists state
  const [chargings, setChargings] = useState<ChargingOffice[]>(getChargings());
  const [witnesses, setWitnesses] = useState<Witness[]>(getWitnesses());
  const [recentTasks, setRecentTasks] = useState<string[]>(getRecentTasks());
  const [uploadedTasks, setUploadedTasks] = useState<string[]>(getUploadedTasks());

  // Form state
  const [fullName, setFullName] = useState('');
  const [barangay, setBarangay] = useState<Barangay>('Aplaya');
  const [municipality, setMunicipality] = useState('Dingalan');
  const [province, setProvince] = useState('Aurora');
  const [charging, setCharging] = useState<string>(chargings[0]?.name || 'Office of the Municipal Mayor');
  const [scopeOfWork, setScopeOfWork] = useState<string>('Support Staff');
  const [customScope, setCustomScope] = useState<string>('');
  const [isCustomScopeMode, setIsCustomScopeMode] = useState<boolean>(false);
  const [rateInput, setRateInput] = useState<string>('350.00');
  const [task, setTask] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(
    activeSem?.startDate || new Date().toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    activeSem?.endDate || '2026-12-18'
  );
  const [witness, setWitness] = useState<string>(witnesses[0]?.name || 'SHIELA H. TAAY');
  const [witnessPosition, setWitnessPosition] = useState<string>(
    witnesses[0]?.position || 'Municipal Administrator'
  );

  const [formSubmitted, setFormSubmitted] = useState(false);

  // Update scope dropdown options when charging changes
  useEffect(() => {
    const found = chargings.find(c => c.name === charging);
    if (found && found.defaultScopes && found.defaultScopes.length > 0) {
      setScopeOfWork(found.defaultScopes[0]);
      setIsCustomScopeMode(false);
    } else {
      setIsCustomScopeMode(true);
    }
  }, [charging, chargings]);

  // Update witness position automatically when witness changes
  useEffect(() => {
    const found = witnesses.find(w => w.name.toUpperCase() === witness.toUpperCase());
    if (found) {
      setWitnessPosition(found.position);
    }
  }, [witness, witnesses]);

  const handleRefreshLists = () => {
    setChargings(getChargings());
    setWitnesses(getWitnesses());
    setRecentTasks(getRecentTasks());
    setUploadedTasks(getUploadedTasks());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!activeSem) {
      alert('Please select or create an Active Semester first in System Settings!');
      return;
    }

    const finalScope = isCustomScopeMode ? customScope.trim() : scopeOfWork.trim();
    const parsedRate = parseFloat(rateInput) || 0;

    const contractType = determineContractType(
      { startDate, endDate, fullName },
      activeSem
    );

    addJobOrder({
      semesterId: activeSem.id,
      semesterName: activeSem.name,
      fullName: fullName.trim().toUpperCase(),
      municipality: municipality.trim() || 'Dingalan',
      province: province.trim() || 'Aurora',
      barangay,
      charging,
      scopeOfWork: finalScope || 'Support Staff',
      rate: parsedRate,
      task: task.trim(),
      startDate,
      endDate,
      witness,
      witnessPosition,
      contractType,
      status: 'Active'
    });

    setFormSubmitted(true);
    setTimeout(() => {
      onSuccess();
    }, 1200);
  };

  // Combine task suggestions
  const allSuggestedTasks = Array.from(new Set([...uploadedTasks, ...recentTasks]));

  const currentOfficeObj = chargings.find(c => c.name === charging);
  const availableScopes = currentOfficeObj?.defaultScopes || ['Support Staff', 'Utility', 'Clerical Assistant'];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full text-blue-700 text-xs font-bold border border-blue-200">
            <UserPlus className="w-3.5 h-3.5" />
            <span>Job Order Registration</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Register New Job Order Contract
          </h1>
          <p className="text-xs text-slate-500">
            Add a new Job Order record to LGU Dingalan. Automatically assigns to current Active Semester.
          </p>
        </div>
      </div>

      {/* Semester Guard Check */}
      {!activeSem ? (
        <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-2xl text-amber-900 space-y-3">
          <div className="flex items-center space-x-2 font-bold text-amber-900 text-base">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>No Active Semester Configured!</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            You must set an Active Semester in <strong>System Settings</strong> before registering Job Orders.
          </p>
          <button
            onClick={onNavigateSettings}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-xs transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Go to System Settings (Set Active Semester)</span>
          </button>
        </div>
      ) : formSubmitted ? (
        <div className="bg-white border border-slate-200 p-12 rounded-2xl text-center space-y-4 shadow-xs">
          <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
          <h2 className="text-xl font-extrabold text-slate-900">Job Order Registered Successfully!</h2>
          <p className="text-xs text-slate-500">
            Record added for <strong className="text-slate-900">{fullName}</strong> under {charging} ({activeSem.name}). Returning to Dashboard...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          {/* Automatic Active Semester Banner */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 text-white rounded-lg shadow-xs">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Automatic Active Semester</span>
                <h3 className="text-sm font-extrabold text-slate-900">{activeSem.name}</h3>
                <p className="text-[11px] text-slate-500">
                  Term Period: {activeSem.startDate} to {activeSem.endDate}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
              Active Term
            </span>
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Full Name (LASTNAME, FIRSTNAME MIDDLE)
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value.toUpperCase())}
              placeholder="e.g. DELA CRUZ, JUANITO REYES"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold text-sm focus:bg-white focus:border-blue-500 focus:outline-none placeholder-slate-400 uppercase"
            />
          </div>

          {/* Address Block */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              <MapPin className="w-4 h-4 text-red-500" />
              <span>Address Details (Municipality & Province Defaults Editable)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Barangay (Select)
                </label>
                <select
                  value={barangay}
                  onChange={(e) => setBarangay(e.target.value as Barangay)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:border-blue-500 focus:outline-none"
                >
                  {BARANGAYS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Municipality
                </label>
                <input
                  type="text"
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                  placeholder="Dingalan"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Province
                </label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Aurora"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 font-semibold text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Charging & Scope of Work Dropdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Charging Office
                </label>
                <button
                  type="button"
                  onClick={() => setShowManageChargings(true)}
                  className="text-[11px] text-blue-600 hover:text-blue-700 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add / Manage Charging</span>
                </button>
              </div>

              <select
                value={charging}
                onChange={(e) => setCharging(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
              >
                {chargings.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Scope of Work (Select or Enter Custom)
              </label>

              {!isCustomScopeMode ? (
                <div className="space-y-1">
                  <select
                    value={scopeOfWork}
                    onChange={(e) => {
                      if (e.target.value === '__CUSTOM__') {
                        setIsCustomScopeMode(true);
                      } else {
                        setScopeOfWork(e.target.value);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
                  >
                    {availableScopes.map((sc, idx) => (
                      <option key={idx} value={sc}>{sc}</option>
                    ))}
                    <option value="__CUSTOM__">+ Specify Other Custom Scope...</option>
                  </select>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    required
                    value={customScope}
                    onChange={(e) => setCustomScope(e.target.value)}
                    placeholder="Type custom scope of work..."
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-medium focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setIsCustomScopeMode(false)}
                    className="px-3 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300 cursor-pointer"
                  >
                    Use List
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Rate & Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Daily Rate (₱)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-600 font-extrabold text-sm">₱</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  placeholder="350.00"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-extrabold text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Start Date of Contract
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                End Date of Contract
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Task Description & Excel Uploaded Task Suggestions */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Task Description
              </label>
              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Auto-suggests from Excel uploads & recent entries
              </span>
            </div>

            <textarea
              rows={3}
              required
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Enter specific tasks and assignment details for this Job Order..."
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs leading-relaxed focus:bg-white focus:border-blue-500 focus:outline-none"
            />

            {/* Suggestions Chips */}
            {allSuggestedTasks.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Suggested Tasks (Uploaded Excel / System Reference):</p>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pt-1">
                  {allSuggestedTasks.slice(0, 8).map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTask(t)}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-lg text-[11px] transition-colors text-left truncate max-w-md cursor-pointer"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Witness & Position */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>Witness & Official Position</span>
              </span>
              <button
                type="button"
                onClick={() => setShowManageWitnesses(true)}
                className="text-[11px] text-emerald-600 hover:text-emerald-700 font-bold flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add / Manage Witness</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Witness Supervisor (Select)
                </label>
                <select
                  value={witness}
                  onChange={(e) => setWitness(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-blue-500 focus:outline-none"
                >
                  {witnesses.map(w => (
                    <option key={w.id} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Witness Position (Auto-filled)
                </label>
                <input
                  type="text"
                  readOnly
                  value={witnessPosition}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-amber-800 font-bold text-xs cursor-default"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-sm shadow-xs flex items-center space-x-2 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Save & Register Job Order</span>
            </button>
          </div>
        </form>
      )}

      {/* Modals */}
      {showManageChargings && (
        <ManageChargingsModal
          onClose={() => setShowManageChargings(false)}
          onUpdated={handleRefreshLists}
        />
      )}

      {showManageWitnesses && (
        <ManageWitnessesModal
          onClose={() => setShowManageWitnesses(false)}
          onUpdated={handleRefreshLists}
        />
      )}
    </div>
  );
};
