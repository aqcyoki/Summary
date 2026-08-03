import React, { useRef } from 'react';
import { X, Printer, Download, FileSpreadsheet } from 'lucide-react';
import { JobOrder, Semester } from '../../types';
import { formatDateReadable, formatPesos, exportToExcelHTML, exportToCSV } from '../../utils/formatters';

interface PrintSummaryModalProps {
  orders: JobOrder[];
  selectedSemester?: Semester;
  reportType: 'semi' | 'annual';
  filterYear: number;
  onClose: () => void;
}

export const PrintSummaryModal: React.FC<PrintSummaryModalProps> = ({
  orders,
  selectedSemester,
  reportType,
  filterYear,
  onClose
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const titleText = reportType === 'annual'
    ? `ANNUAL SUMMARY OF CONTRACT / JOB ORDERS (${filterYear})`
    : `SEMI-ANNUAL SUMMARY OF CONTRACT / JOB ORDERS (${selectedSemester?.name || `${filterYear} Semester`})`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="w-full max-w-6xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-6 print:m-0 print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Control Bar (Hidden on Print) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between print:hidden">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Printable Document Preview</h3>
            <p className="text-xs text-slate-500">Official Municipal Format ({orders.length} Records)</p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => exportToExcelHTML(orders, titleText)}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export Excel</span>
            </button>

            <button
              onClick={() => exportToCSV(orders)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-blue-600/20 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Content View */}
        <div ref={printRef} className="p-8 bg-white text-slate-900 font-sans print:p-0">
          {/* Official Document Letterhead */}
          <div className="text-center mb-6 space-y-1 border-b-2 border-slate-900 pb-4">
            <p className="text-xs font-semibold tracking-widest text-slate-600 uppercase">
              Republic of the Philippines
            </p>
            <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
              Province of Aurora
            </p>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              MUNICIPALITY OF DINGALAN
            </h1>
            <p className="text-xs font-bold text-slate-700 uppercase tracking-widest">
              Office of the Municipal Mayor
            </p>
            <div className="pt-2">
              <h2 className="text-base font-black text-blue-900 uppercase tracking-wide">
                {titleText}
              </h2>
              <p className="text-[11px] text-slate-500 italic mt-0.5">
                Period: {selectedSemester ? `${formatDateReadable(selectedSemester.startDate)} to ${formatDateReadable(selectedSemester.endDate)}` : `Calendar Year ${filterYear}`}
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[10px]">
              <thead>
                <tr className="bg-slate-100 border-y-2 border-slate-900 uppercase tracking-wider text-slate-800 font-bold">
                  <th className="py-2 px-1.5 text-center border-r border-slate-300 w-8">NO.</th>
                  <th className="py-2 px-2 border-r border-slate-300">FULL NAME</th>
                  <th className="py-2 px-2 border-r border-slate-300">ADDRESS</th>
                  <th className="py-2 px-2 border-r border-slate-300">CHARGING</th>
                  <th className="py-2 px-2 border-r border-slate-300">SCOPE</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-right">RATE</th>
                  <th className="py-2 px-2 border-r border-slate-300">TASK</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">START DATE</th>
                  <th className="py-2 px-2 border-r border-slate-300 text-center">END DATE</th>
                  <th className="py-2 px-2 border-r border-slate-300">WITNESS</th>
                  <th className="py-2 px-2">WITNESS POSITION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-slate-500 text-xs italic">
                      No Job Order records found for this summary period.
                    </td>
                  </tr>
                ) : (
                  orders.map((jo, index) => (
                    <tr key={jo.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                      <td className="py-1.5 px-1.5 text-center border-r border-slate-300 font-medium">{index + 1}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 font-bold text-slate-900">{jo.fullName}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300">{jo.barangay}, Dingalan</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 font-medium">{jo.charging}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300">{jo.scopeOfWork}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 text-right font-bold text-slate-900 whitespace-nowrap">
                        ₱{(jo.rate || 0).toFixed(2)}
                      </td>
                      <td className="py-1.5 px-2 border-r border-slate-300 leading-tight max-w-xs">{jo.task}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 text-center whitespace-nowrap">{formatDateReadable(jo.startDate)}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 text-center whitespace-nowrap">{formatDateReadable(jo.endDate)}</td>
                      <td className="py-1.5 px-2 border-r border-slate-300 font-medium">{jo.witness}</td>
                      <td className="py-1.5 px-2 font-medium">{jo.witnessPosition}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Signatures Section */}
          <div className="mt-12 pt-6 grid grid-cols-2 gap-12 text-xs text-slate-800 break-inside-avoid">
            <div>
              <p className="text-slate-500 mb-8 font-medium">Prepared By:</p>
              <div className="border-b border-slate-800 w-64 pb-1 font-bold uppercase text-slate-900">
                HRMO STAFF / JO RECORDS OFFICER
              </div>
              <p className="text-[11px] text-slate-600 mt-1">Human Resource Management Office</p>
            </div>

            <div>
              <p className="text-slate-500 mb-8 font-medium">Approved & Certified Correct:</p>
              <div className="border-b border-slate-800 w-64 pb-1 font-bold uppercase text-slate-900">
                SHIELA H. TAAY
              </div>
              <p className="text-[11px] text-slate-600 mt-1">Municipal Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
