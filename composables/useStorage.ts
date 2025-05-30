import Dexie from "dexie";

class CoffeeJournalDB extends Dexie {
  beans: Dexie.Table<Bean, number>;
  grinders: Dexie.Table<Grinder, number>;
  brewMethods: Dexie.Table<BrewMethod, number>;
  brews: Dexie.Table<Brew, number>;

  constructor() {
    super("CoffeeJournalDB");

    this.version(5).stores({
      beans:
        "++id, name, roaster, origin, process, roastDate, roastLevel, flavor",
      grinders: "++id, name, brand, type, burr",
      brewMethods: "++id, name, description",
      brews:
        "++id, date, beanId, methodId, dose, yield, time, grinderId, grindSetting, temperature, bloomTime, notes, rating, sweetness, bitterness, acidity, body",
    });

    this.beans = this.table("beans");
    this.grinders = this.table("grinders");
    this.brewMethods = this.table("brewMethods");
    this.brews = this.table("brews");
  }
}

const db = new CoffeeJournalDB();

export interface Bean {
  id?: number;
  name: string;
  roaster: string | null;
  origin: string | null;
  process: string | null;
  roastDate: Date | null;
  roastLevel: string | null;
  flavor: string | null;
  notes?: string; // Add missing notes property
}

export interface Grinder {
  id?: number;
  name: string;
  brand: string | null;
  type: string; // e.g., "automatic", "hand grinder
  burr: "conical" | "flat" | "blade" | "other" | string;
}

export interface BrewMethod {
  id?: number;
  name: string;
  description: string | null;
}

export interface Brew {
  id?: number;
  date: Date; // Required: entry date/time
  beanId: number; // Required: bean
  methodId: number; // Required: brew method
  dose: number; // Required: dose
  yield: number; // Required: yield
  time: number; // Required: brew time

  grinderId?: number; // Optional: grinder
  grindSetting?: string; // Optional: grinder setting (text input)
  temperature?: number; // Optional: water temp
  bloomTime?: number; // Optional: bloom/pre-infusion time
  notes?: string; // Optional: notes
  rating?: number; // Optional: ratings

  // New flavor profile fields
  sweetness?: number; // Optional: sweetness level
  bitterness?: number; // Optional: bitterness level
  acidity?: number; // Optional: acidity level
  body?: number; // Optional: body level
}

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
        this.beans = await db.beans.toArray();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async addBean(bean: Bean) {
      try {
        const id = await db.beans.add(bean);
        await this.fetchAll();
        return id;
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBean(bean: Bean) {
      if (typeof bean.id !== "number") {
        const errMessage = "Cannot update bean without a valid ID.";
        this.error = errMessage;
        throw new Error(errMessage);
      }
      try {
        await db.beans.update(bean.id, bean);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBean(id: number) {
      try {
        await db.beans.delete(id);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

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
        this.grinders = await db.grinders.toArray();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async addGrinder(grinder: Grinder) {
      try {
        const id = await db.grinders.add(grinder);
        await this.fetchAll();
        return id;
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateGrinder(grinder: Grinder) {
      if (typeof grinder.id !== "number") {
        const errMessage = "Cannot update grinder without a valid ID.";
        this.error = errMessage;
        throw new Error(errMessage);
      }
      try {
        await db.grinders.update(grinder.id, grinder);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteGrinder(id: number) {
      try {
        await db.grinders.delete(id);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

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
        this.brewMethods = await db.brewMethods.toArray();

        // Seed with default methods if empty
        if (this.brewMethods.length === 0) {
          await this.seedDefaultMethods();
          this.brewMethods = await db.brewMethods.toArray();
        }
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async seedDefaultMethods() {
      const defaults: Omit<BrewMethod, "id">[] = [
        {
          name: "Pour Over",
          description: "Drip brewing method with manual pouring",
        },
        {
          name: "Espresso",
          description: "Pressurized extraction brewing method",
        },
        {
          name: "French Press",
          description: "Immersion brewing method with plunger filter",
        },
        {
          name: "AeroPress",
          description: "Pressure and immersion hybrid method",
        },
        {
          name: "Cold Brew",
          description: "Long extraction at cold temperature",
        },
      ];

      for (const method of defaults) {
        await db.brewMethods.add(method as BrewMethod);
      }
    },

    async addBrewMethod(method: Omit<BrewMethod, "id">) {
      try {
        const id = await db.brewMethods.add(method as BrewMethod);
        await this.fetchAll();
        return id;
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBrewMethod(method: BrewMethod) {
      if (typeof method.id !== "number") {
        // Ensure id is a number
        const errMessage = "Cannot update method without a valid ID.";
        this.error = errMessage;
        throw new Error(errMessage);
      }
      try {
        await db.brewMethods.update(method.id, method);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrewMethod(id: number) {
      try {
        await db.brewMethods.delete(id);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});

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
        this.brews = await db.brews.toArray();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
      } finally {
        this.loading = false;
      }
    },

    async fetchById(id: number) {
      try {
        return await db.brews.get(id);
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async addBrew(brew: Brew) {
      try {
        const id = await db.brews.add(brew);
        await this.fetchAll();
        return id;
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async updateBrew(brew: Brew) {
      if (typeof brew.id !== "number") {
        // Ensure id is a number
        const errMessage = "Cannot update brew without a valid ID.";
        this.error = errMessage;
        throw new Error(errMessage);
      }
      try {
        await db.brews.update(brew.id, brew);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },

    async deleteBrew(id: number) {
      try {
        await db.brews.delete(id);
        await this.fetchAll();
      } catch (error: unknown) {
        // Typed error
        this.error = error instanceof Error ? error.message : String(error);
        throw error;
      }
    },
  },
});
