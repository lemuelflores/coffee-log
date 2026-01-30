import { getRxDB, generateUUID, withTimestamp } from "./useRxDB";
import type { Bean, Grinder, BrewMethod, Brew } from "~/types/index";

/**
 * Coffee Journal Pinia Stores with RxDB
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

        // Check if seeding is needed by querying the database directly
        // This prevents race conditions when multiple components call fetchAll concurrently
        const existingCount = await db.brew_methods
          .find({
            selector: {
              _deleted: false,
            },
          })
          .exec();

        // Seed with default methods if collection is empty
        if (existingCount.length === 0) {
          await this.seedDefaultMethods();
        }

        const query = db.brew_methods.find({
          selector: {
            _deleted: false,
          },
        });

        const results = await query.exec();
        this.brewMethods = results.map((doc: any) =>
          toPlainObject<BrewMethod>(doc),
        );
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async seedDefaultMethods() {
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
      ];

      for (const method of defaults) {
        // Check if a method with this name already exists to prevent duplicates
        const existing = await db.brew_methods
          .findOne({
            selector: {
              name: method.name,
              _deleted: false,
            },
          })
          .exec();

        // Only insert if not already exists
        if (!existing) {
          await db.brew_methods.insert({
            ...method,
            id: generateUUID(),
            updatedAt: new Date().toISOString(),
            _deleted: false,
          });
        }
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
