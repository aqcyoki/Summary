export type ContractType = 'New' | 'Renew' | 'Overlap Contract' | 'Active' | 'Renewal';

export type ContractStatus = 'Active' | 'Resigned' | 'Ended' | 'Pending Renewal';

export type Barangay = 
  | 'Aplaya'
  | 'Butas na Bato'
  | 'Caragsacan'
  | 'Davil-davilan'
  | 'Dikapanikian'
  | 'Ibona'
  | 'Matawe'
  | 'Paltic'
  | 'Poblacion'
  | 'Tanawan'
  | 'Umiray';

export interface Witness {
  id: string;
  name: string;
  position: string;
}

export interface ScopeOfWork {
  id: string;
  chargingId: string;
  title: string;
}

export interface ChargingOffice {
  id: string;
  name: string;
  defaultScopes: string[];
}

export interface Semester {
  id: string;
  name: string; // e.g., "2026 (1st Semester)", "2026 (2nd Semester)"
  year: number;
  term: '1st Semester' | '2nd Semester';
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  isActive: boolean;
  createdAt: string;
}

export interface JobOrder {
  id: string;
  semesterId: string;
  semesterName: string;
  fullName: string;
  municipality: string; // Default: Dingalan
  province: string;     // Default: Aurora
  barangay: Barangay;
  charging: string;
  scopeOfWork: string;
  rate: number;          // e.g. 350.00
  task: string;
  startDate: string;    // YYYY-MM-DD or formatted text
  endDate: string;      // YYYY-MM-DD or formatted text
  witness: string;
  witnessPosition: string;
  contractType: ContractType;
  status: ContractStatus;
  createdAt: string;
  updatedAt: string;
  previousJobOrderId?: string; // Links to renewed contract
}

export interface SystemArchiveItem {
  id: string;
  jobOrderId: string;
  fullName: string;
  charging: string;
  barangay: Barangay;
  semesterName: string;
  archivedAt: string;
  reason: string; // e.g. "Resigned", "Deleted"
  originalData: JobOrder;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  user: string;
  action: string;      // e.g. "REGISTER_JOB_ORDER", "RENEW_JOB_ORDER", "RESIGN_JOB_ORDER", "ADD_SEMESTER"
  details: string;
  category: 'Job Order' | 'Semester' | 'Witness' | 'Charging' | 'Archive' | 'Auth';
}

export interface UserSession {
  username: string;
  name: string;
  role: string;
  loggedInAt: string;
}
