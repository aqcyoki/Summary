import { INITIAL_CHARGINGS, INITIAL_JOB_ORDERS, INITIAL_SEMESTERS, INITIAL_WITNESSES } from '../data/initialData';
import { ActivityLogItem, ChargingOffice, JobOrder, Semester, SystemArchiveItem, UserSession, Witness } from '../types';

const STORAGE_KEYS = {
  JOB_ORDERS: 'dingalan_jo_job_orders_v2',
  SEMESTERS: 'dingalan_jo_semesters_v2',
  CHARGINGS: 'dingalan_jo_chargings_v2',
  WITNESSES: 'dingalan_jo_witnesses_v2',
  ARCHIVE: 'dingalan_jo_archive_v2',
  ACTIVITY_LOGS: 'dingalan_jo_activity_logs_v2',
  USER_SESSION: 'dingalan_jo_user_session_v2',
  RECENT_TASKS: 'dingalan_jo_recent_tasks_v2',
  UPLOADED_TASKS: 'dingalan_jo_uploaded_tasks_v2'
};

export const STORAGE_EVENT = 'dingalan_storage_updated';

function notifyStorageChange() {
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

// Job Orders
export function getJobOrders(): JobOrder[] {
  const data = localStorage.getItem(STORAGE_KEYS.JOB_ORDERS);
  if (!data) {
    saveJobOrders(INITIAL_JOB_ORDERS);
    return INITIAL_JOB_ORDERS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_JOB_ORDERS;
  }
}

export function saveJobOrders(orders: JobOrder[]) {
  localStorage.setItem(STORAGE_KEYS.JOB_ORDERS, JSON.stringify(orders));
  notifyStorageChange();
}

export function addJobOrder(order: Omit<JobOrder, 'id' | 'createdAt' | 'updatedAt'>): JobOrder {
  const orders = getJobOrders();
  const newOrder: JobOrder = {
    ...order,
    id: 'jo-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  orders.unshift(newOrder);
  saveJobOrders(orders);
  
  // Track recent task for auto-suggestion
  if (order.task) {
    addRecentTask(order.task);
  }

  // Log activity
  addActivityLog('REGISTER_JOB_ORDER', `Registered Job Order: ${order.fullName} (${order.charging})`, 'Job Order');

  return newOrder;
}

export function updateJobOrder(updated: JobOrder) {
  const orders = getJobOrders();
  const idx = orders.findIndex(o => o.id === updated.id);
  if (idx !== -1) {
    orders[idx] = {
      ...updated,
      updatedAt: new Date().toISOString()
    };
    saveJobOrders(orders);
    addActivityLog('UPDATE_JOB_ORDER', `Updated Job Order record for ${updated.fullName}`, 'Job Order');
  }
}

export function archiveJobOrder(id: string, reason: string): boolean {
  const orders = getJobOrders();
  const order = orders.find(o => o.id === id);
  if (!order) return false;

  // Remove from active job orders
  const filtered = orders.filter(o => o.id !== id);
  saveJobOrders(filtered);

  // Add to system archive
  const archive = getSystemArchive();
  const archiveItem: SystemArchiveItem = {
    id: 'arch-' + Date.now(),
    jobOrderId: order.id,
    fullName: order.fullName,
    charging: order.charging,
    barangay: order.barangay,
    semesterName: order.semesterName,
    archivedAt: new Date().toISOString(),
    reason,
    originalData: order
  };
  archive.unshift(archiveItem);
  localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(archive));

  addActivityLog('ARCHIVE_JOB_ORDER', `Archived Job Order: ${order.fullName} (Reason: ${reason})`, 'Archive');
  notifyStorageChange();
  return true;
}

// Semesters
export function getSemesters(): Semester[] {
  const data = localStorage.getItem(STORAGE_KEYS.SEMESTERS);
  if (!data) {
    saveSemesters(INITIAL_SEMESTERS);
    return INITIAL_SEMESTERS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_SEMESTERS;
  }
}

export function saveSemesters(semesters: Semester[]) {
  localStorage.setItem(STORAGE_KEYS.SEMESTERS, JSON.stringify(semesters));
  notifyStorageChange();
}

export function addSemester(sem: Omit<Semester, 'id' | 'createdAt'>): Semester {
  const semesters = getSemesters();
  const newSem: Semester = {
    ...sem,
    id: 'sem-' + Date.now(),
    createdAt: new Date().toISOString()
  };
  
  // If set to active, deactivate other semesters
  if (newSem.isActive) {
    semesters.forEach(s => s.isActive = false);
  }

  semesters.unshift(newSem);
  saveSemesters(semesters);

  addActivityLog('ADD_SEMESTER', `Created new semester: ${newSem.name}`, 'Semester');
  return newSem;
}

export function getActiveSemester(): Semester | undefined {
  const semesters = getSemesters();
  return semesters.find(s => s.isActive) || semesters[0];
}

// Chargings
export function getChargings(): ChargingOffice[] {
  const data = localStorage.getItem(STORAGE_KEYS.CHARGINGS);
  if (!data) {
    saveChargings(INITIAL_CHARGINGS);
    return INITIAL_CHARGINGS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_CHARGINGS;
  }
}

export function saveChargings(chargings: ChargingOffice[]) {
  localStorage.setItem(STORAGE_KEYS.CHARGINGS, JSON.stringify(chargings));
  notifyStorageChange();
}

export function addCharging(name: string, defaultScopes: string[] = []): ChargingOffice {
  const chargings = getChargings();
  const newCharging: ChargingOffice = {
    id: 'c-' + Date.now(),
    name,
    defaultScopes
  };
  chargings.push(newCharging);
  saveChargings(chargings);
  addActivityLog('ADD_CHARGING', `Added new charging office: ${name}`, 'Charging');
  return newCharging;
}

export function deleteCharging(id: string) {
  const chargings = getChargings();
  const item = chargings.find(c => c.id === id);
  const filtered = chargings.filter(c => c.id !== id);
  saveChargings(filtered);
  if (item) {
    addActivityLog('DELETE_CHARGING', `Deleted charging office: ${item.name}`, 'Charging');
  }
}

// Witnesses
export function getWitnesses(): Witness[] {
  const data = localStorage.getItem(STORAGE_KEYS.WITNESSES);
  if (!data) {
    saveWitnesses(INITIAL_WITNESSES);
    return INITIAL_WITNESSES;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_WITNESSES;
  }
}

export function saveWitnesses(witnesses: Witness[]) {
  localStorage.setItem(STORAGE_KEYS.WITNESSES, JSON.stringify(witnesses));
  notifyStorageChange();
}

export function addWitness(name: string, position: string): Witness {
  const list = getWitnesses();
  const newWitness: Witness = {
    id: 'w-' + Date.now(),
    name: name.toUpperCase(),
    position
  };
  list.push(newWitness);
  saveWitnesses(list);
  addActivityLog('ADD_WITNESS', `Added witness: ${newWitness.name} (${position})`, 'Witness');
  return newWitness;
}

export function deleteWitness(id: string) {
  const list = getWitnesses();
  const item = list.find(w => w.id === id);
  const filtered = list.filter(w => w.id !== id);
  saveWitnesses(filtered);
  if (item) {
    addActivityLog('DELETE_WITNESS', `Deleted witness: ${item.name}`, 'Witness');
  }
}

// Archive
export function getSystemArchive(): SystemArchiveItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.ARCHIVE);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function restoreArchivedItem(archiveId: string): boolean {
  const archive = getSystemArchive();
  const item = archive.find(a => a.id === archiveId);
  if (!item) return false;

  // Restore to job orders
  const orders = getJobOrders();
  orders.unshift(item.originalData);
  saveJobOrders(orders);

  // Remove from archive
  const newArchive = archive.filter(a => a.id !== archiveId);
  localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(newArchive));

  addActivityLog('RESTORE_ARCHIVE', `Restored Job Order: ${item.fullName} to active contracts`, 'Archive');
  notifyStorageChange();
  return true;
}

export function purgeArchivedItem(archiveId: string): boolean {
  const archive = getSystemArchive();
  const item = archive.find(a => a.id === archiveId);
  if (!item) return false;

  const newArchive = archive.filter(a => a.id !== archiveId);
  localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(newArchive));

  addActivityLog('PURGE_ARCHIVE', `Permanently purged Job Order: ${item.fullName} from Archive`, 'Archive');
  notifyStorageChange();
  return true;
}

// Activity Logs
export function getActivityLogs(): ActivityLogItem[] {
  const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS);
  if (!data) {
    const defaultLog: ActivityLogItem[] = [
      {
        id: 'log-1',
        timestamp: new Date().toISOString(),
        user: 'Administrator',
        action: 'SYSTEM_INITIALIZED',
        details: 'System initialized with LGU Dingalan Job Order default configuration.',
        category: 'Auth'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(defaultLog));
    return defaultLog;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function addActivityLog(
  action: string,
  details: string,
  category: ActivityLogItem['category']
) {
  const user = getUserSession()?.name || 'Administrator';
  const logs = getActivityLogs();
  const newLog: ActivityLogItem = {
    id: 'log-' + Date.now(),
    timestamp: new Date().toISOString(),
    user,
    action,
    details,
    category
  };
  logs.unshift(newLog);
  // Keep last 500 logs
  localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(logs.slice(0, 500)));
  notifyStorageChange();
}

// Recent Tasks
export function getRecentTasks(): string[] {
  const data = localStorage.getItem(STORAGE_KEYS.RECENT_TASKS);
  if (!data) {
    const defaults = [
      'Assigned in Municipal Extension Office for clerical and encoding duties',
      'Assigned as Watchman in Feeder Port',
      'Assigned as Plumber in Local Water System',
      'To maintain the cleanliness of the Public Market and vicinity',
      'Assigned to assist clients in processing clerical inquiries and registrations'
    ];
    localStorage.setItem(STORAGE_KEYS.RECENT_TASKS, JSON.stringify(defaults));
    return defaults;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function addRecentTask(task: string) {
  if (!task.trim()) return;
  const tasks = getRecentTasks();
  const trimmed = task.trim();
  const filtered = tasks.filter(t => t.toLowerCase() !== trimmed.toLowerCase());
  filtered.unshift(trimmed);
  localStorage.setItem(STORAGE_KEYS.RECENT_TASKS, JSON.stringify(filtered.slice(0, 20)));
}

// Uploaded Tasks from System Setting Excel Upload
export function getUploadedTasks(): string[] {
  const data = localStorage.getItem(STORAGE_KEYS.UPLOADED_TASKS);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export function saveUploadedTasks(tasks: string[]) {
  const existing = getUploadedTasks();
  const merged = Array.from(new Set([...tasks, ...existing]));
  localStorage.setItem(STORAGE_KEYS.UPLOADED_TASKS, JSON.stringify(merged));
  notifyStorageChange();
}

// Helper to determine contract type: New, Renew, or Overlap Contract
export function determineContractType(
  order: { startDate: string; endDate: string; fullName: string; previousJobOrderId?: string },
  activeSemester?: Semester
): 'New' | 'Renew' | 'Overlap Contract' {
  if (activeSemester) {
    // Check if dates fall outside active semester start/end
    if (order.startDate < activeSemester.startDate || order.endDate > activeSemester.endDate) {
      return 'Overlap Contract';
    }
  }

  // Check if personnel has previous job order
  if (order.previousJobOrderId) {
    return 'Renew';
  }

  const allOrders = getJobOrders();
  const hasHistory = allOrders.some(
    o => o.fullName.toUpperCase().trim() === order.fullName.toUpperCase().trim()
  );

  return hasHistory ? 'Renew' : 'New';
}

// Auth & Session
export function getUserSession(): UserSession | null {
  const data = localStorage.getItem(STORAGE_KEYS.USER_SESSION);
  if (!data) {
    // Default logged in admin session
    const session: UserSession = {
      username: 'peso_admin',
      name: "Public Employment Services Office's Admin",
      role: 'PESO Administrator',
      loggedInAt: new Date().toISOString()
    };
    setUserSession(session);
    return session;
  }
  try {
    const parsed = JSON.parse(data);
    // Auto migration if old user name
    if (parsed.name === 'Municipal Admin' || parsed.name === 'Municipal Administrator') {
      parsed.name = "Public Employment Services Office's Admin";
      parsed.role = 'PESO Administrator';
      setUserSession(parsed);
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

export function setUserSession(session: UserSession | null) {
  if (session) {
    localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(session));
    addActivityLog('LOGIN', `User ${session.name} logged in.`, 'Auth');
  } else {
    const current = getUserSession();
    if (current) {
      addActivityLog('LOGOUT', `User ${current.name} logged out.`, 'Auth');
    }
    localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
  }
  notifyStorageChange();
}
