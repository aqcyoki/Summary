import React, { useState } from 'react';
import { X, Plus, Trash2, Building, CheckCircle, Tag } from 'lucide-react';
import { getChargings, addCharging, deleteCharging, saveChargings } from '../../utils/storage';
import { ChargingOffice } from '../../types';

interface ManageChargingsModalProps {
  onClose: () => void;
  onUpdated: () => void;
}

export const ManageChargingsModal: React.FC<ManageChargingsModalProps> = ({
  onClose,
  onUpdated
}) => {
  const [chargings, setChargings] = useState<ChargingOffice[]>(getChargings());
  const [newChargingName, setNewChargingName] = useState('');
  const [newScopeText, setNewScopeText] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Active office selected for editing scopes directly
  const [editingOfficeId, setEditingOfficeId] = useState<string | null>(null);
  const [scopeToAdd, setScopeToAdd] = useState('');

  const handleAddCharging = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChargingName.trim()) return;

    const scopes = newScopeText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    addCharging(newChargingName.trim(), scopes.length ? scopes : ['Support Staff', 'Utility']);
    setChargings(getChargings());
    setNewChargingName('');
    setNewScopeText('');
    setSuccessMsg('Charging office added successfully!');
    onUpdated();
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const handleDeleteCharging = (id: string) => {
    deleteCharging(id);
    setChargings(getChargings());
    onUpdated();
  };

  const handleAddScopeToOffice = (officeId: string) => {
    if (!scopeToAdd.trim()) return;
    const list = getChargings();
    const office = list.find(c => c.id === officeId);
    if (office) {
      if (!office.defaultScopes) office.defaultScopes = [];
      if (!office.defaultScopes.includes(scopeToAdd.trim())) {
        office.defaultScopes.push(scopeToAdd.trim());
      }
      saveChargings(list);
      setChargings(getChargings());
      setScopeToAdd('');
      onUpdated();
    }
  };

  const handleDeleteScopeFromOffice = (officeId: string, scopeToDelete: string) => {
    const list = getChargings();
    const office = list.find(c => c.id === officeId);
    if (office && office.defaultScopes) {
      office.defaultScopes = office.defaultScopes.filter(s => s !== scopeToDelete);
      saveChargings(list);
      setChargings(getChargings());
      onUpdated();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">Manage Charging Offices & Scopes of Work</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Add New Charging Form */}
          <form onSubmit={handleAddCharging} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700">Add New Charging Office</h4>
            
            {successMsg && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center space-x-1.5 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-700 mb-1 font-semibold">Office / Department Name</label>
              <input
                type="text"
                required
                value={newChargingName}
                onChange={(e) => setNewChargingName(e.target.value)}
                placeholder="e.g. Municipal Tourism Office"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-700 mb-1 font-semibold">Default Scopes of Work (comma-separated)</label>
              <input
                type="text"
                value={newScopeText}
                onChange={(e) => setNewScopeText(e.target.value)}
                placeholder="e.g. Support Staff, Tour Guide, Utility"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Charging</span>
            </button>
          </form>

          {/* List of Existing Chargings & Scope Management */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Existing Charging Offices ({chargings.length})
            </h4>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {chargings.map((item) => (
                <div key={item.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900">{item.name}</p>
                    <button
                      onClick={() => handleDeleteCharging(item.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Charging Office"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Scopes Badges with Delete Ability */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Scopes of Work Options:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(item.defaultScopes || []).map((sc, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center space-x-1 bg-white border border-slate-300 px-2 py-0.5 rounded-md text-[11px] text-slate-700 font-medium shadow-2xs"
                        >
                          <span>{sc}</span>
                          <button
                            onClick={() => handleDeleteScopeFromOffice(item.id, sc)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer ml-1"
                            title="Delete this Scope"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Add Scope to this Office Inline */}
                  <div className="flex items-center space-x-2 pt-1">
                    <input
                      type="text"
                      placeholder="Add scope option..."
                      className="flex-1 px-2.5 py-1 text-[11px] bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500"
                      value={editingOfficeId === item.id ? scopeToAdd : ''}
                      onFocus={() => setEditingOfficeId(item.id)}
                      onChange={(e) => setScopeToAdd(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => handleAddScopeToOffice(item.id)}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold rounded-lg cursor-pointer"
                    >
                      + Add Scope
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl text-xs font-bold hover:bg-slate-300 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
