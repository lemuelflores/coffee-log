import { getRxDB, generateUUID, withTimestamp } from "./useRxDB";
import type { Bean, Grinder, BrewMethod, Brew } from "~/types/index";

/**
 * Coffee Log Pinia Stores with RxDB
 *
 * Replaces Dexie with RxDB for local storage with optional cloud sync.
 * All IDs are now strings (UUIDs) instead of numbers.
 * All entities have updatedAt and deleted fields for replication.
 *
 * Key changes from Dexie version:
 * - ID type: number → string (UUID)
 * - Added updatedAt timestamp for conflict resolution
 * - Added deleted flag for soft-delete support
 * - Uses RxDB collections instead of Dexie tables
 */

/**
 * Safely extract plain data from RxDB documents.
 * Uses JSON serialization to fully strip all internal properties,
 * observables ($, deleted$, etc.), and Vue/RxDB proxies.
 */
function toPlainObject<T>(doc: any): T {
  return JSON.parse(JSON.stringify(doc.toJSON ? doc.toJSON() : doc));
}

// ============================================================================
// BEAN STORE
// ============================================================================

export const useBeanStore = defineStore("beans", {
  state: () => ({
    beans: [] as Bean[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const db = await getRxDB();
        const query = db.beans.find({
          selector: {
            _deleted: false,
          },
        });

        const results = await query.exec();
        this.beans = results.map((doc: any) => toPlainObject<Bean>(doc));
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async addBean(bean: Omit<Bean, "id" | "updatedAt" | "_deleted">) {
      try {
        const db = await getRxDB();
        const newBean: Bean = {
          ...bean,
          id: generateUUID(),
          updatedAt: new Date().toISOString(),
          _deleted: false,
        };

        await db.beans.insert(newBean);
        await this.fetchAll();
        return newBean.id;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBean(bean: Bean) {
      try {
        const db = await getRxDB();
        // Extract only schema properties to prevent RxDB internal properties
        // (like deleted$, $, etc.) from being passed to upsert
        const updatedBean = {
          id: bean.id,
          name: bean.name,
          roaster: bean.roaster,
          origin: bean.origin,
          process: bean.process,
          roastDate: bean.roastDate,
          roastLevel: bean.roastLevel,
          flavor: bean.flavor,
          notes: bean.notes,
          _deleted: bean._deleted ?? false,
          updatedAt: new Date().toISOString(),
        };

        await db.beans.upsert(updatedBean);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBean(id: string) {
      try {
        const db = await getRxDB();
        // Soft delete for replication support
        await db.beans.upsert({
          id,
          _deleted: true,
          updatedAt: new Date().toISOString(),
        } as Bean);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

// ============================================================================
// GRINDER STORE
// ============================================================================

export const useGrinderStore = defineStore("grinders", {
  state: () => ({
    grinders: [] as Grinder[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const db = await getRxDB();
        const query = db.grinders.find({
          selector: {
            _deleted: false,
          },
        });

        const results = await query.exec();
        this.grinders = results.map((doc: any) => toPlainObject<Grinder>(doc));
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async addGrinder(grinder: Omit<Grinder, "id" | "updatedAt" | "_deleted">) {
      try {
        const db = await getRxDB();
        const newGrinder: Grinder = {
          ...grinder,
          id: generateUUID(),
          updatedAt: new Date().toISOString(),
          _deleted: false,
        };

        await db.grinders.insert(newGrinder);
        await this.fetchAll();
        return newGrinder.id;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateGrinder(grinder: Grinder) {
      try {
        const db = await getRxDB();
        // Extract only schema properties to prevent RxDB internal properties
        const updatedGrinder = {
          id: grinder.id,
          name: grinder.name,
          brand: grinder.brand,
          type: grinder.type,
          burr: grinder.burr,
          _deleted: grinder._deleted ?? false,
          updatedAt: new Date().toISOString(),
        };

        await db.grinders.upsert(updatedGrinder);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteGrinder(id: string) {
      try {
        const db = await getRxDB();
        // Soft delete for replication support
        await db.grinders.upsert({
          id,
          _deleted: true,
          updatedAt: new Date().toISOString(),
        } as Grinder);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

// ============================================================================
// BREW METHOD STORE
// ============================================================================

const HAS_SEEDED_KEY = "coffee-log:brew-methods-seed-version";
const CURRENT_SEED_VERSION = "2";

// Seeding mutex to prevent race conditions
let isSeeding = false;
let seedingPromise: Promise<void> | null = null;

function hasSeededBefore(): boolean {
  if (import.meta.client) {
    const version = localStorage.getItem(HAS_SEEDED_KEY);
    // Backwards compatible: check if we have the current version OR the old boolean flag
    if (version === CURRENT_SEED_VERSION) {
      return true;
    }
    // Handle old boolean flag - treat "true" as version 1
    const oldFlag = localStorage.getItem("coffee-log:brew-methods-seeded");
    if (oldFlag === "true") {
      // Migrate old flag to new versioned system (version 1)
      localStorage.setItem(HAS_SEEDED_KEY, "1");
      // Remove old flag to clean up
      localStorage.removeItem("coffee-log:brew-methods-seeded");
      // Since we're now at version 1, and current is 2, we need to re-seed
      return false;
    }
    return false;
  }
  return false;
}

function markAsSeeded() {
  if (import.meta.client) {
    localStorage.setItem(HAS_SEEDED_KEY, CURRENT_SEED_VERSION);
  }
}

// Hardcoded UUIDs for default brew methods
// These ensure the same method has the same UUID on all devices
const DEFAULT_METHOD_UUIDS: Record<string, string> = {
  "Pour Over": "00000000-0000-4000-8000-000000000001",
  "Espresso": "00000000-0000-4000-8000-000000000002",
  "French Press": "00000000-0000-4000-8000-000000000003",
  "AeroPress": "00000000-0000-4000-8000-000000000004",
  "Cold Brew": "00000000-0000-4000-8000-000000000005",
  "V60": "00000000-0000-4000-8000-000000000006",
  "Flat Bed": "00000000-0000-4000-8000-000000000007",
  "Kalita Wave": "00000000-0000-4000-8000-000000000008",
  "Kalita Tsubame": "00000000-0000-4000-8000-000000000009",
  "Clever Dripper": "00000000-0000-4000-8000-00000000000a",
  "Hoop": "00000000-0000-4000-8000-00000000000b",
  "Kalita Wedge": "00000000-0000-4000-8000-00000000000c",
  "Chemex": "00000000-0000-4000-8000-00000000000d",
  "Switch": "00000000-0000-4000-8000-00000000000e",
};

function getDefaultMethodUUID(methodName: string): string {
  return DEFAULT_METHOD_UUIDS[methodName];
}

/**
 * Check if replication is currently active for brew_methods.
 * Returns true if sync is running and has not been stopped.
 */
function isSyncActive(): boolean {
  try {
    // Dynamic import to avoid circular dependencies
    const replicationModule = require("./useReplication");
    const states = replicationModule.getReplicationStates();
    const brewMethodsState = states.brew_methods;
    return brewMethodsState?.isStopped() === false;
  } catch {
    return false;
  }
}

/**
 * Wait for the initial sync pull to complete before proceeding.
 * This helps avoid race conditions between seeding and sync.
 */
async function waitForInitialSync(): Promise<void> {
  const maxWait = 5000; // 5 seconds max
  const startTime = Date.now();

  while (isSyncActive()) {
    if (Date.now() - startTime > maxWait) {
      console.warn("Sync wait timeout, proceeding with seeding check");
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

export const useBrewMethodStore = defineStore("brewMethods", {
  state: () => ({
    brewMethods: [] as BrewMethod[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const db = await getRxDB();

        // Wait for any ongoing seeding to complete
        if (seedingPromise) {
          await seedingPromise;
        }

        // If sync is active, wait for initial pull to complete before checking if we need to seed
        if (isSyncActive()) {
          await waitForInitialSync();
        }

        const query = db.brew_methods.find({
          selector: {
            _deleted: false,
          },
        });

        const results = await query.exec();

        // Only seed on first run ever: DB is empty AND we've never seeded before
        if (results.length === 0 && !hasSeededBefore() && !isSeeding) {
          seedingPromise = this.seedDefaultMethods();
          await seedingPromise;
          seedingPromise = null;

          // Fetch again after seeding to get the seeded data
          const seededResults = await query.exec();
          this.brewMethods = seededResults.map((doc: any) =>
            toPlainObject<BrewMethod>(doc),
          );
        } else {
          this.brewMethods = results.map((doc: any) =>
            toPlainObject<BrewMethod>(doc),
          );
        }
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async seedDefaultMethods() {
      isSeeding = true;
      try {
        const db = await getRxDB();
        const defaults: Omit<BrewMethod, "id" | "updatedAt" | "_deleted">[] = [
          {
            name: "Pour Over",
            description: "Drip brewing method with manual pouring",
            isDefault: true,
          },
          {
            name: "Espresso",
            description: "Pressurized extraction brewing method",
            isDefault: true,
          },
          {
            name: "French Press",
            description: "Immersion brewing method with plunger filter",
            isDefault: true,
          },
          {
            name: "AeroPress",
            description: "Pressure and immersion hybrid method",
            isDefault: true,
          },
          {
            name: "Cold Brew",
            description: "Long extraction at cold temperature",
            isDefault: true,
          },
          {
            name: "V60",
            description: "Cone-shaped pour-over with spiral ridges",
            isDefault: true,
          },
          {
            name: "Flat Bed",
            description: "Flat-bottom pour-over dripper",
            isDefault: true,
          },
          {
            name: "Kalita Wave",
            description: "Flat-bottom pour-over with wave filters",
            isDefault: true,
          },
          {
            name: "Kalita Tsubame",
            description: "Flat-bottom ceramic dripper from Kalita",
            isDefault: true,
          },
          {
            name: "Clever Dripper",
            description: "Immersion dripper with valve release",
            isDefault: true,
          },
          {
            name: "Hoop",
            description: "Circular flat-bottom dripper",
            isDefault: true,
          },
          {
            name: "Kalita Wedge",
            description: "Wedge-shaped pour-over dripper",
            isDefault: true,
          },
          {
            name: "Chemex",
            description: "Glass pour-over with thick paper filter",
            isDefault: true,
          },
          {
            name: "Switch",
            description: "Immersion pour-over hybrid glass brewer",
            isDefault: true,
          },
        ];

        // Use bulk insert with error handling for atomicity
        // Check which default methods are missing
        const existingDocs = await db.brew_methods
          .find({
            selector: {
              name: { $in: defaults.map((m) => m.name) },
              _deleted: false,
            },
          })
          .exec();

        const existingNames = new Set(
          existingDocs.map((doc: any) => doc.name),
        );

        // Only insert methods that don't exist, using HARDCODED IDs
        // This ensures the same method has the same UUID on all devices
        const toInsert = defaults
          .filter((method) => !existingNames.has(method.name))
          .map((method) => ({
            ...method,
            id: getDefaultMethodUUID(method.name),
            updatedAt: new Date().toISOString(),
            _deleted: false,
          }));

        if (toInsert.length > 0) {
          await db.brew_methods.bulkInsert(toInsert);
        }

        markAsSeeded();
      } finally {
        isSeeding = false;
      }
    },

    async addBrewMethod(
      method: Omit<BrewMethod, "id" | "updatedAt" | "_deleted">,
    ) {
      try {
        const db = await getRxDB();
        const newMethod: BrewMethod = {
          ...method,
          id: generateUUID(),
          updatedAt: new Date().toISOString(),
          _deleted: false,
        };

        await db.brew_methods.insert(newMethod);
        await this.fetchAll();
        return newMethod.id;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBrewMethod(method: BrewMethod) {
      try {
        const db = await getRxDB();
        // Extract only schema properties to prevent RxDB internal properties
        const updatedMethod = {
          id: method.id,
          name: method.name,
          description: method.description,
          isDefault: method.isDefault ?? false,
          _deleted: method._deleted ?? false,
          updatedAt: new Date().toISOString(),
        };

        await db.brew_methods.upsert(updatedMethod);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrewMethod(id: string) {
      try {
        const db = await getRxDB();
        // Soft delete for replication support
        await db.brew_methods.upsert({
          id,
          _deleted: true,
          updatedAt: new Date().toISOString(),
        } as BrewMethod);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

// ============================================================================
// BREW STORE
// ============================================================================

export const useBrewStore = defineStore("brews", {
  state: () => ({
    brews: [] as Brew[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAll() {
      this.loading = true;
      try {
        const db = await getRxDB();
        const query = db.brews.find({
          selector: {
            _deleted: false,
          },
          sort: [{ date: "desc" } as any],
        });

        const results = await query.exec();
        this.brews = results.map((doc: any) => toPlainObject<Brew>(doc));
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async fetchById(id: string) {
      try {
        const db = await getRxDB();
        const doc = await db.brews.findOne(id).exec();
        return doc ? toPlainObject<Brew>(doc) : null;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async addBrew(brew: Omit<Brew, "id" | "updatedAt" | "_deleted">) {
      try {
        const db = await getRxDB();
        const newBrew: Brew = {
          ...brew,
          id: generateUUID(),
          updatedAt: new Date().toISOString(),
          _deleted: false,
        };

        await db.brews.insert(newBrew);
        await this.fetchAll();
        return newBrew.id;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBrew(brew: Brew) {
      try {
        const db = await getRxDB();
        // Extract only schema properties to prevent RxDB internal properties
        const updatedBrew = {
          id: brew.id,
          date: brew.date,
          beanId: brew.beanId,
          methodId: brew.methodId,
          dose: brew.dose,
          yield: brew.yield,
          time: brew.time,
          grinderId: brew.grinderId,
          grindSetting: brew.grindSetting,
          temperature: brew.temperature,
          bloomTime: brew.bloomTime,
          notes: brew.notes,
          rating: brew.rating,
          sweetness: brew.sweetness,
          bitterness: brew.bitterness,
          acidity: brew.acidity,
          body: brew.body,
          _deleted: brew._deleted ?? false,
          updatedAt: new Date().toISOString(),
        };

        await db.brews.upsert(updatedBrew);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrew(id: string) {
      try {
        const db = await getRxDB();
        // Soft delete for replication support
        await db.brews.upsert({
          id,
          _deleted: true,
          updatedAt: new Date().toISOString(),
        } as Brew);
        await this.fetchAll();
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});
