import type { RxCollection } from "rxdb";
import type { Bean, Brew, BrewMethod, Grinder } from "~/types/index";
import { generateUUID, getRxDB } from "./useRxDB";

/**
 * Coffee Log Pinia Stores with RxDB
 *
 * Replaces Dexie with RxDB for local storage with optional cloud sync.
 * All IDs are now strings (UUIDs) instead of numbers.
 * All entities have updatedAt and deleted fields for replication.
 *
 * Live reactivity is handled in plugins/rxdb.client.ts:
 * - Live queries are set up once during app initialization
 * - Store state updates automatically when data changes in RxDB
 * - Works for both guests and authenticated users
 */

async function softDeleteDoc<T extends Pick<Bean, "updatedAt">>(
  collection: RxCollection<T>,
  id: string,
) {
  const doc = await collection.findOne(id).exec();
  if (!doc) return;

  await doc.incrementalModify((docData) => {
    docData._deleted = true;
    docData.updatedAt = new Date().toISOString();
    return docData;
  });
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
        return newBean.id;
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBean(bean: Bean) {
      try {
        const db = await getRxDB();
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
          rating: bean.rating ?? null,
          _deleted: bean._deleted ?? false,
          updatedAt: new Date().toISOString(),
        };

        await db.beans.upsert(updatedBean);
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBean(id: string) {
      try {
        const db = await getRxDB();
        await softDeleteDoc(db.beans, id);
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
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteGrinder(id: string) {
      try {
        const db = await getRxDB();
        await softDeleteDoc(db.grinders, id);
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
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrewMethod(id: string) {
      try {
        const db = await getRxDB();
        await softDeleteDoc(db.brew_methods, id);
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
    async fetchById(id: string) {
      try {
        const db = await getRxDB();
        const doc = await db.brews.findOne(id).exec();
        return doc ? doc.toJSON() : null;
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
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrew(id: string) {
      try {
        const db = await getRxDB();
        await softDeleteDoc(db.brews, id);
      } catch (error: unknown) {
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});
