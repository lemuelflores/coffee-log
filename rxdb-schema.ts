/**
 * RxDB JSON Schema definitions for the coffee log
 * Each schema includes:
 * - id: string UUID for primary key
 * - updatedAt: ISO timestamp for replication conflict resolution
 * - _deleted: boolean for soft-delete support (RxDB convention)
 */

export const beanSchema = {
  version: 1,
  primaryKey: "id",
  type: "object",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    name: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    roaster: {
      type: ["string", "null"],
      maxLength: 200,
    },
    origin: {
      type: ["string", "null"],
      maxLength: 200,
    },
    process: {
      type: ["string", "null"],
      maxLength: 100,
    },
    roastDate: {
      type: ["string", "null"],
      format: "date-time",
    },
    roastLevel: {
      type: ["string", "null"],
      maxLength: 50,
    },
    flavor: {
      type: ["string", "null"],
      maxLength: 500,
    },
    notes: {
      type: ["string", "null"],
      maxLength: 2000,
    },
    rating: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    // RxDB replication fields
    updatedAt: {
      type: "string",
      format: "date-time",
    },
    _deleted: {
      type: "boolean",
      default: false,
    },
  },
  required: ["name", "updatedAt"],
  indexes: ["name"],
};

export const grinderSchema = {
  version: 0,
  primaryKey: "id",
  type: "object",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    name: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    brand: {
      type: ["string", "null"],
      maxLength: 200,
    },
    type: {
      type: "string",
      maxLength: 50,
    },
    burr: {
      type: "string",
      enum: ["conical", "flat", "blade", "other"],
    },
    // RxDB replication fields
    updatedAt: {
      type: "string",
      format: "date-time",
    },
    _deleted: {
      type: "boolean",
      default: false,
    },
  },
  required: ["name", "type", "burr", "updatedAt"],
  indexes: ["name"],
};

export const brewMethodSchema = {
  version: 0,
  primaryKey: "id",
  type: "object",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    name: {
      type: "string",
      minLength: 1,
      maxLength: 200,
    },
    description: {
      type: ["string", "null"],
      maxLength: 1000,
    },
    isDefault: {
      type: "boolean",
      default: false,
    },
    // RxDB replication fields
    updatedAt: {
      type: "string",
      format: "date-time",
    },
    _deleted: {
      type: "boolean",
      default: false,
    },
  },
  required: ["name", "updatedAt"],
  indexes: ["name"],
};

export const brewSchema = {
  version: 0,
  primaryKey: "id",
  type: "object",
  properties: {
    id: {
      type: "string",
      maxLength: 100,
    },
    date: {
      type: "string",
      format: "date-time",
    },
    beanId: {
      type: "string",
    },
    methodId: {
      type: "string",
    },
    dose: {
      type: "number",
      minimum: 0,
    },
    yield: {
      type: "number",
      minimum: 0,
    },
    time: {
      type: "number",
      minimum: 0,
    },
    grinderId: {
      type: ["string", "null"],
    },
    grindSetting: {
      type: ["string", "null"],
      maxLength: 50,
    },
    temperature: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 100,
    },
    bloomTime: {
      type: ["number", "null"],
      minimum: 0,
    },
    notes: {
      type: ["string", "null"],
      maxLength: 2000,
    },
    rating: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    sweetness: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    bitterness: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    acidity: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    body: {
      type: ["number", "null"],
      minimum: 0,
      maximum: 5,
    },
    // RxDB replication fields
    updatedAt: {
      type: "string",
      format: "date-time",
    },
    _deleted: {
      type: "boolean",
      default: false,
    },
  },
  required: [
    "date",
    "beanId",
    "methodId",
    "dose",
    "yield",
    "time",
    "updatedAt",
  ],
  indexes: ["date", "beanId", "methodId"],
};

// Collection names for type-safe access
export const COLLECTION_NAMES = {
  BEANS: "beans",
  GRINDERS: "grinders",
  BREW_METHODS: "brew_methods",
  BREWS: "brews",
} as const;
