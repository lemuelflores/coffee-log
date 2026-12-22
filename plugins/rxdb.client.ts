/**
 * RxDB Plugin
 *
 * Orchestrates RxDB initialization, live queries, and default data seeding.
 * Serves as the single point of coupling between RxDB and Pinia stores.
 */
import type { RxCollection } from "rxdb";
import { initRxDB } from "~/composables/useRxDB";
import type { BrewMethod } from "~/types/index";

const HAS_SEEDED_KEY = "coffee-log:brew-methods-seed-version";
const CURRENT_SEED_VERSION = "2";

let isSeeding = false;
let seedingPromise: Promise<void> | null = null;

const DEFAULT_METHOD_UUIDS: Record<string, string> = {
  "Pour Over": "00000000-0000-4000-8000-000000000001",
  Espresso: "00000000-0000-4000-8000-000000000002",
  "French Press": "00000000-0000-4000-8000-000000000003",
  AeroPress: "00000000-0000-4000-8000-000000000004",
  "Cold Brew": "00000000-0000-4000-8000-000000000005",
  V60: "00000000-0000-4000-8000-000000000006",
  "Flat Bed": "00000000-0000-4000-8000-000000000007",
  "Kalita Wave": "00000000-0000-4000-8000-000000000008",
  "Kalita Tsubame": "00000000-0000-4000-8000-000000000009",
  "Clever Dripper": "00000000-0000-4000-8000-00000000000a",
  Hoop: "00000000-0000-4000-8000-00000000000b",
  "Kalita Wedge": "00000000-0000-4000-8000-00000000000c",
  Chemex: "00000000-0000-4000-8000-00000000000d",
  Switch: "00000000-0000-4000-8000-00000000000e",
};

function hasSeededBefore(): boolean {
  if (import.meta.client) {
    const version = localStorage.getItem(HAS_SEEDED_KEY);
    if (version === CURRENT_SEED_VERSION) {
      return true;
    }
    const oldFlag = localStorage.getItem("coffee-log:brew-methods-seeded");
    if (oldFlag === "true") {
      localStorage.setItem(HAS_SEEDED_KEY, "1");
      localStorage.removeItem("coffee-log:brew-methods-seeded");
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

async function performSeeding() {
  isSeeding = true;
  try {
    const db = await initRxDB();
    const brewMethods: RxCollection<BrewMethod> = db.brew_methods;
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

    const existingDocs = await brewMethods
      .find({
        selector: {
          name: { $in: defaults.map((m) => m.name) },
        },
      })
      .exec();

    const existingNames = new Set(existingDocs.map((doc) => doc.name));

    const toInsert = defaults
      .filter((method) => !existingNames.has(method.name))
      .map((method) => ({
        ...method,
        id: DEFAULT_METHOD_UUIDS[method.name],
        updatedAt: new Date().toISOString(),
        _deleted: false,
      }));

    if (toInsert.length > 0) {
      await brewMethods.bulkInsert(toInsert);
    }

    markAsSeeded();
  } finally {
    isSeeding = false;
  }
}

async function seedDefaultBrewMethodsIfNecessary() {
  if (seedingPromise) {
    await seedingPromise;
  }

  if (hasSeededBefore() || isSeeding) {
    return;
  }

  seedingPromise = performSeeding();
  await seedingPromise;
  seedingPromise = null;
}

export default defineNuxtPlugin(async () => {
  const db = await initRxDB();

  // Set up live queries (RxDB → Pinia, unidirectional)
  const beanStore = useBeanStore();
  const grinderStore = useGrinderStore();
  const brewMethodStore = useBrewMethodStore();
  const brewStore = useBrewStore();

  // Set initial loading state
  beanStore.loading = true;
  grinderStore.loading = true;
  brewMethodStore.loading = true;
  brewStore.loading = true;

  db.beans.find({ selector: { _deleted: false } }).$.subscribe((results) => {
    beanStore.beans = results.map((doc) => doc.toJSON());
    beanStore.loading = false;
  });

  db.grinders.find({ selector: { _deleted: false } }).$.subscribe((results) => {
    grinderStore.grinders = results.map((doc) => doc.toJSON());
    grinderStore.loading = false;
  });

  db.brew_methods
    .find({ selector: { _deleted: false } })
    .$.subscribe((results) => {
      brewMethodStore.brewMethods = results.map((doc) => doc.toJSON());
      brewMethodStore.loading = false;
    });

  db.brews
    .find({
      selector: { _deleted: false },
      sort: [{ date: "desc" as const }],
    })
    .$.subscribe((results) => {
      brewStore.brews = results.map((doc) => doc.toJSON());
      brewStore.loading = false;
    });

  // Seed default brew methods
  await seedDefaultBrewMethodsIfNecessary();
});
