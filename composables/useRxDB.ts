import {
  type MigrationStrategy,
  type RxCollection,
  type RxDatabase,
  addRxPlugin,
  createRxDatabase,
} from "rxdb";
import { RxDBMigrationSchemaPlugin } from "rxdb/plugins/migration-schema";
import { getRxStorageDexie } from "rxdb/plugins/storage-dexie";
import {
  beanSchema,
  brewMethodSchema,
  brewSchema,
  grinderSchema,
} from "~/rxdb-schema";
import type { Bean } from "~/types/index";

type LegacyBean = Omit<Bean, "rating"> & {
  rating?: Bean["rating"];
  _rev?: unknown;
  _meta?: unknown;
};

// Enable migration schema plugin
addRxPlugin(RxDBMigrationSchemaPlugin);

// Database promise for singleton pattern (prevents race conditions)
let dbPromise: Promise<RxDatabase> | null = null;
const DB_NAME = "coffee-journal-rxdb";

/**
 * Clear the database (useful for development/fresh start)
 * Removes the database from IndexedDB
 */
export async function clearDatabase(): Promise<void> {
  // Close existing connection if open
  if (dbPromise) {
    const db = await dbPromise;
    await db.close();
    dbPromise = null;
  }

  // Delete the database from IndexedDB
  await new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve(undefined);
    request.onerror = () => reject(request.error);
  });

  console.log(`Database ${DB_NAME} cleared`);
}

/**
 * Initialize RxDB database with all collections
 * Uses promise-based singleton pattern to ensure only one database instance
 */
async function createDatabase(): Promise<RxDatabase> {
  console.log("Creating RxDB database...");
  const db = await createRxDatabase({
    name: DB_NAME,
    storage: getRxStorageDexie(),
    multiInstance: true,
  });

  console.log("Adding collections to database...");
  // Add collections with schemas
  await db.addCollections({
    beans: {
      schema: beanSchema,
      migrationStrategies: {
        0: <Doc>(doc: Doc) => doc,
        1: ((doc) => {
          // Migration from version 0 to 1
          // Remove old RxDB replication fields that are no longer in the schema
          const { _rev, _meta, _attachments, ...rest } = doc;
          return {
            ...rest,
            // Ensure rating field exists (set to null if not present)
            rating: rest.rating ?? null,
          };
        }) satisfies MigrationStrategy<LegacyBean>,
      },
    },
    grinders: {
      schema: grinderSchema,
      migrationStrategies: {
        0: <Doc>(doc: Doc) => doc,
      },
    },
    brew_methods: {
      schema: brewMethodSchema,
      migrationStrategies: {
        0: <Doc>(doc: Doc) => doc,
      },
    },
    brews: {
      schema: brewSchema,
      migrationStrategies: {
        0: <Doc>(doc: Doc) => doc,
      },
    },
  });

  console.log("Collections added:", Object.keys(db));
  console.log("Database created successfully");
  return db;
}

/**
 * Initialize RxDB database with all collections
 * Uses singleton pattern to ensure only one database instance
 */
export async function initRxDB(): Promise<RxDatabase> {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = createDatabase();
  return dbPromise;
}

/**
 * Get the RxDB database instance
 * Initializes the database if it doesn't exist
 */
export async function getRxDB(): Promise<RxDatabase> {
  return initRxDB();
}

/**
 * Generate a UUID v4 for document IDs
 * Compatible with RxDB and Supabase
 */
export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Add updatedAt timestamp to a document
 * Used for replication conflict resolution (last write wins)
 */
export function withTimestamp<T>(doc: T): T & { updatedAt: string } {
  return {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Get a specific collection from the database
 */
export async function getCollection(
  name: "beans" | "grinders" | "brew_methods" | "brews",
): Promise<RxCollection> {
  const db = await getRxDB();
  return db[name];
}
