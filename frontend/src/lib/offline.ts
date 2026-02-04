import { openDB, DBSchema, IDBPDatabase } from 'idb';

const DB_NAME = 'foodscope-offline';
const STORE_SCANS = 'scans';
const DB_VERSION = 1;

export interface CachedScan {
  id: string;
  product_name?: string;
  ingredients: string[];
  result: {
    health_label: string;
    confidence: number;
    health_score: number;
    allergens: string[];
    harmful: string[];
    alternatives?: string[];
  };
  created_at: number;
  synced?: boolean;
  user_id?: string;
}

interface FoodScopeDB extends DBSchema {
  [STORE_SCANS]: {
    key: string;
    value: CachedScan;
    indexes: { 'by-date': number; 'by-synced': number };
  };
}

let dbPromise: Promise<IDBPDatabase<FoodScopeDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<FoodScopeDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        const store = database.createObjectStore(STORE_SCANS, { keyPath: 'id' });
        store.createIndex('by-date', 'created_at');
        store.createIndex('by-synced', 'synced');
      },
    });
  }
  return dbPromise;
}

export async function saveScanOffline(scan: CachedScan): Promise<void> {
  const db = await getDB();
  await db.put(STORE_SCANS, { ...scan, synced: false });
}

export async function getRecentScans(limit = 20): Promise<CachedScan[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex(STORE_SCANS, 'by-date');
  return all.sort((a, b) => b.created_at - a.created_at).slice(0, limit);
}

export async function getScanById(id: string): Promise<CachedScan | undefined> {
  const db = await getDB();
  return db.get(STORE_SCANS, id);
}

export async function markScanSynced(id: string): Promise<void> {
  const db = await getDB();
  const scan = await db.get(STORE_SCANS, id);
  if (scan) await db.put(STORE_SCANS, { ...scan, synced: true });
}

export async function getUnsyncedScans(): Promise<CachedScan[]> {
  const db = await getDB();
  return db.getAllFromIndex(STORE_SCANS, 'by-synced', false);
}

export function generateOfflineId(): string {
  return `offline_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
