import { JobOrder } from '../types';

export function formatPesos(amount: number | string): string {
  const num = typeof amount === 'number' ? amount : parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}

export function parsePesos(value: string): number {
  if (!value) return 0;
  // Strip non-digit and non-decimal characters
  const clean = value.replace(/[^0-9.]/g, '');
  return parseFloat(clean) || 0;
}

export function formatDateReadable(dateStr: string): string {
  if (!dateStr) return '';
  // Handle ISO date or YYYY-MM-DD
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

export function exportToCSV(orders: JobOrder[], filename: string = 'Dingalan_Job_Orders_Summary.csv') {
  const headers = [
    'FULL NAME',
    'ADDRESS (BARANGAY)',
    'MUNICIPALITY',
    'PROVINCE',
    'CHARGING',
    'SCOPE OF WORK',
    'RATE (PHP)',
    'TASK',
    'START DATE',
    'END DATE',
    'WITNESS',
    'WITNESS POSITION',
    'SEMESTER',
    'CONTRACT TYPE',
    'STATUS'
  ];

  const rows = orders.map(jo => [
    `"${(jo.fullName || '').replace(/"/g, '""')}"`,
    `"${(jo.barangay || '').replace(/"/g, '""')}"`,
    `"${(jo.municipality || 'Dingalan').replace(/"/g, '""')}"`,
    `"${(jo.province || 'Aurora').replace(/"/g, '""')}"`,
    `"${(jo.charging || '').replace(/"/g, '""')}"`,
    `"${(jo.scopeOfWork || '').replace(/"/g, '""')}"`,
    `"${jo.rate ? jo.rate.toFixed(2) : '0.00'}"`,
    `"${(jo.task || '').replace(/"/g, '""')}"`,
    `"${formatDateReadable(jo.startDate)}"`,
    `"${formatDateReadable(jo.endDate)}"`,
    `"${(jo.witness || '').replace(/"/g, '""')}"`,
    `"${(jo.witnessPosition || '').replace(/"/g, '""')}"`,
    `"${(jo.semesterName || '').replace(/"/g, '""')}"`,
    `"${(jo.contractType || '').replace(/"/g, '""')}"`,
    `"${(jo.status || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToExcelHTML(
  orders: JobOrder[],
  title: string = 'SUMMARY OF CONTRACT / JOB ORDERS',
  filename: string = 'Dingalan_Job_Orders_Summary.xls'
) {
  const tableRows = orders.map((jo, idx) => `
    <tr>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${idx + 1}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; font-weight: bold;">${jo.fullName}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.barangay}, Dingalan, Aurora</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.charging}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.scopeOfWork}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: right; font-weight: bold;">₱${(jo.rate || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.task}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${formatDateReadable(jo.startDate)}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${formatDateReadable(jo.endDate)}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.witness}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px;">${jo.witnessPosition}</td>
      <td style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">${jo.contractType}</td>
    </tr>
  `).join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Contract Summary</x:Name>
              <x:WorksheetOptions>
                <x:DisplayGridlines/>
              </x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        body { font-family: Arial, sans-serif; }
        .header { text-align: center; margin-bottom: 20px; }
        .title { font-size: 16pt; font-weight: bold; }
        .subtitle { font-size: 12pt; color: #475569; }
        table { border-collapse: collapse; width: 100%; font-size: 10pt; }
        th { background-color: #1e3a8a; color: white; border: 1px solid #1e3a8a; padding: 8px; text-align: center; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="subtitle">REPUBLIC OF THE PHILIPPINES</div>
        <div class="subtitle">PROVINCE OF AURORA</div>
        <div class="title">MUNICIPALITY OF DINGALAN</div>
        <div style="font-size: 14pt; font-weight: bold; margin-top: 10px; color: #1e3a8a;">${title}</div>
        <div style="font-size: 10pt; color: #64748b;">Generated Date: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
      </div>
      <table>
        <thead>
          <tr>
            <th>NO.</th>
            <th>FULL NAME</th>
            <th>ADDRESS</th>
            <th>CHARGING</th>
            <th>SCOPE</th>
            <th>RATE</th>
            <th>TASK</th>
            <th>START DATE</th>
            <th>END DATE</th>
            <th>WITNESS</th>
            <th>WITNESS POSITION</th>
            <th>TYPE</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
