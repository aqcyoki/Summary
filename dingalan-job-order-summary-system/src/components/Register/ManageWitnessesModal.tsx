import React, { useState } from 'react';
import { X, Plus, Trash2, UserCheck, CheckCircle } from 'lucide-react';
import { getWitnesses, addWitness, deleteWitness } from '../../utils/storage';
import { Witness } from '../../types';

interface ManageWitnessesModalProps {
  onClose: () => void;
  onUpdated: () => void;
}

export const ManageWitnessesModal: React.FC<ManageWitnessesModalProps> = ({
  onClose,
  onUpdated
}) => {
  const [witnesses, setWitnesses] = useState<Witness[]>(getWitnesses());
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !position.trim()) return;

    addWitness(name.trim(), position.trim());
    setWitnesses(getWitnesses());
    setName('');
    setPosition('');
    setSuccessMsg('Witness & Position added successfully!');
    onUpdated();
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const handleDelete = (id: string) => {
    deleteWitness(id);
    setWitnesses(getWitnesses());
    onUpdated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Manage Witnesses & Positions</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Add Form */}
          <form onSubmit={handleAdd} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">Add Witness Supervisor</h4>

            {successMsg && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center space-x-1.5 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-700 mb-1 font-semibold">Witness Name (Supervisor)</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                placeholder="e.g. SHIELA H. TAAY"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-700 mb-1 font-semibold">Witness Official Position</label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g. Municipal Administrator"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Witness & Position</span>
            </button>
          </form>

          {/* List of Witnesses */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Configured Witnesses ({witnesses.length})
            </h4>

            <div className="space-y-1.5 max-h-56 overflow-y-auto divide-y divide-slate-100">
              {witnesses.map((item) => (
                <div key={item.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-amber-700 font-semibold">{item.position}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Witness"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
