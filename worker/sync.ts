type SyncTableName = "beans" | "grinders" | "brew_methods" | "brews";
type Value = string | number | boolean | null;
type Document = Record<string, Value>;
type Row = Record<string, string | number | null>;

interface TableSpec {
  fields: Record<string, string>;
  booleans: string[];
}

const common = { id: "id", updatedAt: "updated_at", _deleted: "deleted" };
const SYNC_TABLES: Record<SyncTableName, TableSpec> = {
  beans: {
    fields: {
      ...common,
      name: "name",
      roaster: "roaster",
      origin: "origin",
      process: "process",
      roastDate: "roast_date",
      roastLevel: "roast_level",
      flavor: "flavor",
      notes: "notes",
      rating: "rating",
    },
    booleans: ["_deleted"],
  },
  grinders: {
    fields: {
      ...common,
      name: "name",
      brand: "brand",
      type: "type",
      burr: "burr",
    },
    booleans: ["_deleted"],
  },
  brew_methods: {
    fields: {
      ...common,
      name: "name",
      description: "description",
      isDefault: "is_default",
    },
    booleans: ["_deleted", "isDefault"],
  },
  brews: {
    fields: {
      ...common,
      date: "created_at",
      beanId: "bean_id",
      methodId: "method_id",
      dose: "dose",
      yield: "yield",
      time: "time",
      grinderId: "grinder_id",
      grindSetting: "grind_setting",
      temperature: "temperature",
      bloomTime: "bloom_time",
      notes: "notes",
      rating: "rating",
      sweetness: "sweetness",
      bitterness: "bitterness",
      acidity: "acidity",
      body: "body",
    },
    booleans: ["_deleted"],
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTable(value: unknown): value is SyncTableName {
  return typeof value === "string" && Object.hasOwn(SYNC_TABLES, value);
}

export function documentToRow(
  table: SyncTableName,
  doc: Document,
  userId: string,
): Row {
  const row: Row = { user_id: userId };
  const spec = SYNC_TABLES[table];
  for (const [field, column] of Object.entries(spec.fields)) {
    const value = doc[field];
    row[column] =
      typeof value === "boolean"
        ? value
          ? 1
          : 0
        : (value ?? (spec.booleans.includes(field) ? 0 : null));
  }
  return row;
}

export function rowToDocument(table: SyncTableName, row: Row): Document {
  const doc: Document = {};
  const spec = SYNC_TABLES[table];
  for (const [field, column] of Object.entries(spec.fields)) {
    doc[field] = spec.booleans.includes(field)
      ? row[column] === 1
      : (row[column] ?? null);
  }
  return doc;
}

const badRequest = () =>
  Response.json({ error: "Invalid request" }, { status: 400 });

export async function handlePull(
  db: D1Database,
  userId: string,
  body: unknown,
): Promise<Response> {
  if (!isRecord(body) || !isTable(body.table)) return badRequest();
  const table = body.table;
  const batchSize = body.batchSize ?? 100;
  if (
    typeof batchSize !== "number" ||
    !Number.isInteger(batchSize) ||
    batchSize < 1 ||
    batchSize > 500
  )
    return badRequest();
  const checkpoint = body.checkpoint;
  if (
    checkpoint != null &&
    (!isRecord(checkpoint) ||
      typeof checkpoint.updatedAt !== "string" ||
      typeof checkpoint.id !== "string")
  )
    return badRequest();
  const result = checkpoint
    ? await db
        .prepare(
          `SELECT * FROM ${table} WHERE user_id = ? AND (updated_at > ? OR (updated_at = ? AND id > ?)) ORDER BY updated_at ASC, id ASC LIMIT ?`,
        )
        .bind(
          userId,
          checkpoint.updatedAt,
          checkpoint.updatedAt,
          checkpoint.id,
          batchSize,
        )
        .all<Row>()
    : await db
        .prepare(
          `SELECT * FROM ${table} WHERE user_id = ? ORDER BY updated_at ASC, id ASC LIMIT ?`,
        )
        .bind(userId, batchSize)
        .all<Row>();
  return Response.json(result.results.map((row) => rowToDocument(table, row)));
}

function isDocumentForTable(
  table: SyncTableName,
  value: unknown,
): value is Document {
  if (!isRecord(value)) return false;
  if (typeof value.id !== "string" || typeof value.updatedAt !== "string") {
    return false;
  }
  const spec = SYNC_TABLES[table];
  for (const field of Object.keys(spec.fields)) {
    const fieldValue = value[field];
    if (
      fieldValue !== undefined &&
      fieldValue !== null &&
      !["string", "number", "boolean"].includes(typeof fieldValue)
    ) {
      return false;
    }
  }
  return true;
}

export async function handlePush(
  db: D1Database,
  userId: string,
  body: unknown,
): Promise<Response> {
  if (!isRecord(body) || !isTable(body.table)) return badRequest();
  const table = body.table;
  if (
    !Array.isArray(body.documents) ||
    !body.documents.every((doc) => isDocumentForTable(table, doc))
  )
    return badRequest();
  const conflicts: Document[] = [];
  for (const doc of body.documents) {
    const row = documentToRow(table, doc, userId);
    const columns = Object.keys(row);
    const updates = columns
      .filter((column) => column !== "id" && column !== "user_id")
      .map((column) => `${column} = excluded.${column}`)
      .join(", ");
    const result = await db
      .prepare(
        `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")}) ON CONFLICT (id) DO UPDATE SET ${updates} WHERE ${table}.user_id = excluded.user_id AND ${table}.updated_at < excluded.updated_at RETURNING *`,
      )
      .bind(...Object.values(row))
      .first<Row>();
    if (result) continue;
    const existing = await db
      .prepare(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`)
      .bind(doc.id, userId)
      .first<Row>();
    if (!existing)
      return Response.json(
        { error: "Forbidden: document ID belongs to another account" },
        { status: 403 },
      );
    conflicts.push(rowToDocument(table, existing));
  }
  return Response.json(conflicts);
}
