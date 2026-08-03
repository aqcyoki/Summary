import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Calendar, MapPin, Briefcase, UserCheck, DollarSign, FileText, CheckCircle } from 'lucide-react';
import { JobOrder, Barangay } from '../../types';
import { BARANGAYS } from '../../data/initialData';
import { getChargings, getWitnesses, updateJobOrder, archiveJobOrder } from '../../utils/storage';
import { formatPesos } from '../../utils/formatters';

interface JobOrderEditModalProps {
  jobOrder: JobOrder | null;
  onClose: () => void;
  onSaved: () => void;
}

export const JobOrderEditModal: React.FC<JobOrderEditModalProps> = ({
  jobOrder,
  onClose,
  onSaved
}) => {
  if (!jobOrder) return null;

  const [formData, setFormData] = useState<JobOrder>({ ...jobOrder });
  const [isSaved, setIsSaved] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  const chargings = getChargings();
  const witnesses = getWitnesses();

  useEffect(() => {
    setFormData({ ...jobOrder });
    setIsSaved(false);
  }, [jobOrder]);

  const handleWitnessChange = (witnessName: string) => {
    const found = witnesses.find(w => w.name.toUpperCase() === witnessName.toUpperCase());
    setFormData(prev => ({
      ...prev,
      witness: witnessName,
      witnessPosition: found ? found.position : prev.witnessPosition
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateJobOrder(formData);
    setIsSaved(true);
    setTimeout(() => {
      onSaved();
      onClose();
    }, 600);
  };

  const handleArchive = () => {
    archiveJobOrder(formData.id, 'Archived via Record Details Modal');
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 leading-tight">
                Job Order Details & Edit
              </h2>
              <p className="text-xs text-slate-500">
                Semester: <span className="text-blue-600 font-semibold">{formData.semesterName}</span> • ID: {formData.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSaved ? (
          <div className="p-12 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold text-slate-900">Record Saved Successfully!</h3>
            <p className="text-xs text-slate-500">Updating dashboard summary records...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-5">
            {/* Full Name & Contract Type */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name (LASTNAME, FIRSTNAME MIDDLE)
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contract Classification
                </label>
                <select
                  value={formData.contractType}
                  onChange={(e) => setFormData({ ...formData, contractType: e.target.value as any })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="Renewal">Renewal Contract</option>
                  <option value="Active">Active Contract</option>
                  <option value="New">New Contract</option>
                </select>
              </div>
            </div>

            {/* Address */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Barangay</label>
                <select
                  value={formData.barangay}
                  onChange={(e) => setFormData({ ...formData, barangay: e.target.value as Barangay })}
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-900 text-sm"
                >
                  {BARANGAYS.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Municipality</label>
                <input
                  type="text"
                  disabled
                  value="Dingalan"
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Province</label>
                <input
                  type="text"
                  disabled
                  value="Aurora"
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
                />
              </div>
            </div>

            {/* Charging & Scope of Work & Rate */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Charging Office</label>
                <select
                  value={formData.charging}
                  onChange={(e) => setFormData({ ...formData, charging: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
                >
                  {chargings.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Scope of Work</label>
                <input
                  type="text"
                  value={formData.scopeOfWork}
                  onChange={(e) => setFormData({ ...formData, scopeOfWork: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
                  placeholder="e.g. Support Staff, Watchman"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rate (₱ per day)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 font-bold">₱</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.rate}
                    onChange={(e) => setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })}
                    className="w-full pl-8 pr-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date of Contract</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date of Contract</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm"
                />
              </div>
            </div>

            {/* Task */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Task Assignment</label>
              <textarea
                rows={3}
                value={formData.task}
                onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm leading-relaxed"
                placeholder="Describe specific duties and tasks assigned..."
              />
            </div>

            {/* Witness & Position */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Witness (Supervisor)</label>
                <select
                  value={formData.witness}
                  onChange={(e) => handleWitnessChange(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 text-sm"
                >
                  {witnesses.map(w => (
                    <option key={w.id} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Witness Position (Auto)</label>
                <input
                  type="text"
                  value={formData.witnessPosition}
                  onChange={(e) => setFormData({ ...formData, witnessPosition: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-amber-800 font-semibold text-sm"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              {!showArchiveConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowArchiveConfirm(true)}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Archive Record</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2 bg-red-50 p-2 rounded-xl border border-red-200">
                  <span className="text-xs text-red-700 font-medium">Confirm move to Archive?</span>
                  <button
                    type="button"
                    onClick={handleArchive}
                    className="px-2.5 py-1 bg-red-600 text-white rounded-lg text-xs font-bold"
                  >
                    Yes, Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowArchiveConfirm(false)}
                    className="px-2 py-1 bg-slate-200 text-slate-700 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-600/20 flex items-center space-x-2 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
