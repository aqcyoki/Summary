import React, { useState } from 'react';
import {
  Settings,
  Calendar,
  Plus,
  Archive,
  RotateCcw,
  Trash2,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
  Upload,
  Check,
  FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Semester, SystemArchiveItem } from '../../types';
import {
  getSemesters,
  addSemester,
  saveSemesters,
  getSystemArchive,
  restoreArchivedItem,
  purgeArchivedItem,
  saveUploadedTasks,
  getUploadedTasks
} from '../../utils/storage';
import { formatDateReadable } from '../../utils/formatters';

interface SettingsViewProps {
  semesters: Semester[];
  onRefreshData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  semesters,
  onRefreshData
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'semester' | 'upload' | 'archive'>('semester');

  // Add Semester Form State
  const [semName, setSemName] = useState('2027 (1st Semester)');
  const [semYear, setSemYear] = useState<number>(2027);
  const [semTerm, setSemTerm] = useState<'1st Semester' | '2nd Semester'>('1st Semester');
  const [startDate, setStartDate] = useState('2027-01-01');
  const [endDate, setEndDate] = useState('2027-06-30');
  const [setAsActive, setSetAsActive] = useState(true);

  const [semSuccessMsg, setSemSuccessMsg] = useState('');

  // Upload File Tab State
  const [uploadedTasksList, setUploadedTasksList] = useState<string[]>(getUploadedTasks());
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [parsedPreviewRows, setParsedPreviewRows] = useState<any[]>([]);

  // System Archive State
  const [archiveItems, setArchiveItems] = useState<SystemArchiveItem[]>(getSystemArchive());
  const [archiveMsg, setArchiveMsg] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleAddSemester = (e: React.FormEvent) => {
    e.preventDefault();
    if (!semName.trim()) return;

    addSemester({
      name: semName.trim(),
      year: semYear,
      term: semTerm,
      startDate,
      endDate,
      isActive: setAsActive
    });

    setSemSuccessMsg(`Semester "${semName}" added and deployed to system!`);
    onRefreshData();
    setTimeout(() => setSemSuccessMsg(''), 3000);
  };

  const handleToggleActiveSemester = (id: string) => {
    const list = getSemesters();
    list.forEach(s => {
      s.isActive = s.id === id;
    });
    saveSemesters(list);
    onRefreshData();
  };

  // Handle Excel File Upload & Parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];

        // Extract tasks & strings from sheet columns
        const extractedTasks: string[] = [];
        const preview: any[] = [];

        data.forEach((row, idx) => {
          if (idx === 0) return; // skip header row
          if (!row || row.length === 0) return;

          // Collect cells with descriptive text (e.g. task descriptions)
          row.forEach(cell => {
            if (typeof cell === 'string' && cell.trim().length > 10) {
              extractedTasks.push(cell.trim());
            }
          });

          if (idx <= 10) {
            preview.push(row);
          }
        });

        if (extractedTasks.length > 0) {
          saveUploadedTasks(extractedTasks);
          setUploadedTasksList(getUploadedTasks());
          setUploadSuccessMsg(`Successfully parsed ${extractedTasks.length} task suggestions from "${file.name}"!`);
        } else {
          setUploadSuccessMsg(`File "${file.name}" loaded successfully. Found ${data.length} rows.`);
        }

        setParsedPreviewRows(preview);
      } catch (err) {
        alert('Error parsing Excel file. Please ensure it is a valid .xlsx or .xls spreadsheet.');
      } finally {
        setIsUploading(false);
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleRestore = (id: string) => {
    restoreArchivedItem(id);
    setArchiveItems(getSystemArchive());
    setArchiveMsg('Job Order record restored back to active system lists!');
    onRefreshData();
    setTimeout(() => setArchiveMsg(''), 3000);
  };

  const handleConfirmPermanentPurge = () => {
    if (!deleteTargetId) return;
    purgeArchivedItem(deleteTargetId);
    setDeleteTargetId(null);
    setArchiveItems(getSystemArchive());
    setArchiveMsg('Record permanently deleted from System Archive.');
    onRefreshData();
    setTimeout(() => setArchiveMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full text-blue-700 text-xs font-bold border border-blue-200">
            <Settings className="w-3.5 h-3.5" />
            <span>System Configuration</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            System Settings & Reference Module
          </h1>
          <p className="text-xs text-slate-500">
            Configure active system semesters, upload reference Excel files for auto-suggestions, and manage archived records.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 space-x-2 max-w-xl shadow-2xs">
        <button
          onClick={() => setActiveSubTab('semester')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeSubTab === 'semester'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>1. Semesters ({semesters.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('upload')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeSubTab === 'upload'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>2. Upload File ({uploadedTasksList.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('archive')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeSubTab === 'archive'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Archive className="w-4 h-4" />
          <span>3. System Archive ({archiveItems.length})</span>
        </button>
      </div>

      {/* Part 1: Semesters Module */}
      {activeSubTab === 'semester' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Semester Form */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-bold text-slate-900">Create New Semester</h3>
            </div>

            {semSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{semSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddSemester} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Semester Name
                </label>
                <input
                  type="text"
                  required
                  value={semName}
                  onChange={(e) => setSemName(e.target.value)}
                  placeholder="e.g. 2027 (1st Semester)"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    required
                    value={semYear}
                    onChange={(e) => setSemYear(parseInt(e.target.value))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Term
                  </label>
                  <select
                    value={semTerm}
                    onChange={(e) => setSemTerm(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-bold"
                  >
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="setActiveCheck"
                  checked={setAsActive}
                  onChange={(e) => setSetAsActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
                <label htmlFor="setActiveCheck" className="text-xs text-slate-700 cursor-pointer font-semibold">
                  Set as Active System Semester immediately
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs shadow-xs flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Deploy New Semester</span>
              </button>
            </form>
          </div>

          {/* Semesters List */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <span>System Configured Semesters</span>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full border border-slate-200">
                  {semesters.length} Total
                </span>
              </h3>
            </div>

            <div className="space-y-3">
              {semesters.map((sem) => (
                <div
                  key={sem.id}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
                    sem.isActive
                      ? 'bg-blue-50/80 border-blue-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-extrabold text-sm text-slate-900">{sem.name}</span>
                      {sem.isActive ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" /> Active System Term
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium">Inactive</span>
                      )}
                    </div>

                    <p className="text-xs text-slate-500">
                      Period: {formatDateReadable(sem.startDate)} - {formatDateReadable(sem.endDate)}
                    </p>
                  </div>

                  {!sem.isActive && (
                    <button
                      onClick={() => handleToggleActiveSemester(sem.id)}
                      className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Set as Active Term
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Part 2: Upload File Tab */}
      {activeSubTab === 'upload' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                <span>Upload Reference Excel / CSV File</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload Excel spreadsheet files (.xlsx, .xls, .csv) to auto-extract task descriptions and reference data for registration suggestions.
              </p>
            </div>
          </div>

          {uploadSuccessMsg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{uploadSuccessMsg}</span>
            </div>
          )}

          {/* Upload Dropzone */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-4 hover:border-blue-500 transition-colors bg-slate-50/50">
            <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mx-auto">
              <Upload className="w-6 h-6" />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800">Select or Drag Excel File Here</p>
              <p className="text-xs text-slate-500 mt-1">Supports .xlsx, .xls, and .csv files containing Job Order tasks & records</p>
            </div>

            <div>
              <input
                type="file"
                id="excelFileInput"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="excelFileInput"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs inline-flex items-center space-x-2 shadow-xs cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{isUploading ? 'Parsing Spreadsheet...' : 'Browse Computer Files'}</span>
              </label>
            </div>
          </div>

          {/* Extracted Tasks Suggestions Panel */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center justify-between">
              <span>Saved Task Suggestions Pool ({uploadedTasksList.length})</span>
              {uploadedTasksList.length > 0 && (
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Ready for Register Job Order Auto-Suggest
                </span>
              )}
            </h4>

            {uploadedTasksList.length === 0 ? (
              <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl border border-slate-200">
                No uploaded task suggestions yet. Upload an Excel file above to automatically populate task options.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-60 overflow-y-auto bg-slate-50 p-3 rounded-xl border border-slate-200 divide-y divide-slate-200/60">
                {uploadedTasksList.map((t, idx) => (
                  <div key={idx} className="pt-1.5 text-xs text-slate-700 flex items-start space-x-2">
                    <span className="font-mono text-[10px] text-slate-400">{idx + 1}.</span>
                    <span className="leading-relaxed">{t}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Part 3: System Archive Module */}
      {activeSubTab === 'archive' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <Archive className="w-4 h-4 text-amber-600" />
                <span>System Archive (Resigned & Deleted Contracts)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                All resigned or terminated Job Order contracts are stored here.
              </p>
            </div>

            <span className="text-xs font-bold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
              {archiveItems.length} Archived Items
            </span>
          </div>

          {archiveMsg && (
            <div className="p-3 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{archiveMsg}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-200">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold text-[10px]">
                <tr>
                  <th className="py-3 px-3 text-center">#</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-3">Barangay</th>
                  <th className="py-3 px-4">Charging</th>
                  <th className="py-3 px-3">Semester</th>
                  <th className="py-3 px-3">Archived Date</th>
                  <th className="py-3 px-3">Reason</th>
                  <th className="py-3 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {archiveItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 italic">
                      System Archive is currently empty. No resigned or deleted records.
                    </td>
                  </tr>
                ) : (
                  archiveItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{item.fullName}</td>
                      <td className="py-3 px-3">{item.barangay}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{item.charging}</td>
                      <td className="py-3 px-3 text-slate-500">{item.semesterName}</td>
                      <td className="py-3 px-3 text-slate-500">{formatDateReadable(item.archivedAt)}</td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200">
                          {item.reason}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center space-x-2">
                        <button
                          onClick={() => handleRestore(item.id)}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-emerald-200"
                          title="Restore back to active system"
                        >
                          <RotateCcw className="w-3.5 h-3.5 inline mr-1" />
                          Restore
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(item.id)}
                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-red-200"
                          title="Permanently Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Prompt Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-red-600">Confirm Permanent Deletion</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete this record from the System Archive? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmPermanentPurge}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-xs cursor-pointer"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
