export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
}

export type FormValues<T> = {
  [K in keyof T]: T[K] | null;
};

/**
 * Database interfaces for RxDB
 * All IDs are now strings (UUIDs) instead of numbers
 * All entities have updatedAt and deleted fields for replication
 */

export interface Bean {
  id: string;
  name: string;
  roaster: string | null;
  origin: string | null;
  process: string | null;
  roastDate: string | null; // ISO 8601 date string
  roastLevel: string | null;
  flavor: string | null;
  notes: string | null;
  rating: number | null;
  updatedAt: string; // ISO 8601 timestamp for replication
  _deleted: boolean; // Soft-delete flag for replication (RxDB convention)
}

export interface Grinder {
  id: string;
  name: string;
  brand: string | null;
  type: string;
  burr: "conical" | "flat" | "blade" | "other";
  updatedAt: string;
  _deleted: boolean;
}

export interface BrewMethod {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean; // Marks default seeded methods
  updatedAt: string;
  _deleted: boolean;
}

export interface Brew {
  id: string;
  date: string; // ISO 8601 date string
  beanId: string;
  methodId: string;
  dose: number;
  yield: number;
  time: number;
  grinderId: string | null;
  grindSetting: string | null;
  temperature: number | null;
  bloomTime: number | null;
  notes: string | null;
  rating: number | null;
  sweetness: number | null;
  bitterness: number | null;
  acidity: number | null;
  body: number | null;
  updatedAt: string;
  _deleted: boolean;
}

/**
 * Sync state type for authentication and sync status
 */
export interface SyncState {
  isAuthenticated: boolean;
  userId: string | null;
  lastSyncTime: number | null;
  syncInProgress: boolean;
  hasPendingSync: boolean;
  syncError: string | null;
}
