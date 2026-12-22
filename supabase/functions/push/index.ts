import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { Client } from "jsr:@bartlomieju/postgres";
import * as jose from "jsr:@panva/jose@6";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL");
if (!supabaseUrl) throw new Error("SUPABASE_URL is not configured");
const SUPABASE_JWT_ISSUER =
  Deno.env.get("SB_JWT_ISSUER") ?? `${supabaseUrl}/auth/v1`;

const SUPABASE_JWT_KEYS = jose.createRemoteJWKSet(
  new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`),
);

const ALLOWED_TABLES = ["beans", "grinders", "brew_methods", "brews"];

function getAuthToken(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    throw new Error("Missing authorization header");
  }
  const [bearer, token] = authHeader.split(" ");
  if (bearer !== "Bearer" || !token) {
    throw new Error("Auth header is not 'Bearer {token}'");
  }
  return token;
}

/**
 * Field mapping configuration for each table.
 * Maps frontend field names to database column names.
 */
const FIELD_MAPPINGS: Record<string, Record<string, string>> = {
  brews: {
    date: "created_at",
  },
};

// Convert camelCase to snake_case with optional field remapping
function toSnakeCase(obj: object, table: string): Record<string, unknown> {
  const tableMappings = FIELD_MAPPINGS[table] || {};

  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => {
      const targetKey = tableMappings[key] || key;
      const snakeKey = targetKey.replace(
        /[A-Z]/g,
        (letter) => `_${letter.toLowerCase()}`,
      );
      return [snakeKey, value];
    }),
  );
}

// Convert snake_case to camelCase with optional field remapping
function toCamelCase(obj: unknown, table: string): unknown {
  if (obj === null || typeof obj !== "object") return obj;

  if (obj instanceof Date) {
    return obj.toISOString();
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => toCamelCase(item, table));
  }

  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (key === "deleted") {
      result._deleted = Boolean(value);
      continue;
    }

    const targetKey = table === "brews" && key === "created_at" ? "date" : key;
    const camelKey = targetKey.replace(/_([a-z])/g, (_, letter) =>
      letter.toUpperCase(),
    );

    result[camelKey] = toCamelCase(value, table);
  }
  return result;
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verify JWT
    const token = getAuthToken(req);
    const { payload } = await jose.jwtVerify(token, SUPABASE_JWT_KEYS, {
      issuer: SUPABASE_JWT_ISSUER,
    });
    const userId = payload.sub;

    if (!userId) {
      return new Response(JSON.stringify({ msg: "Invalid JWT - no subject" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { table, documents } = await req.json();

    if (typeof table !== "string" || !ALLOWED_TABLES.includes(table)) {
      return new Response(JSON.stringify({ error: "Invalid table name" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (
      !Array.isArray(documents) ||
      !documents.every(
        (doc: unknown) =>
          typeof doc === "object" &&
          doc !== null &&
          "id" in doc &&
          typeof doc.id === "string" &&
          "updatedAt" in doc &&
          typeof doc.updatedAt === "string",
      )
    ) {
      return new Response(JSON.stringify({ error: "Invalid documents" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get database connection string
    const dbUrl = Deno.env.get("SUPABASE_DB_URL");

    if (!dbUrl) {
      return new Response(
        JSON.stringify({ error: "Database URL not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const connection = new Client(dbUrl);
    const conflicts: unknown[] = [];

    await connection.connect();
    try {
      for (const doc of documents) {
        const snakeDoc = toSnakeCase(doc, table);
        snakeDoc.user_id = userId;
        snakeDoc.deleted = Boolean(snakeDoc._deleted);
        const { _deleted, _attachments, ...columnsToWrite } = snakeDoc;

        const columns = Object.keys(columnsToWrite);
        if (!columns.every((col) => /^[a-z0-9_]+$/.test(col))) {
          throw new Error("Invalid column name detected");
        }

        const values = Object.values(columnsToWrite);
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
        const updates = columns
          .filter((col) => col !== "updated_at")
          .map((col) => `${col} = EXCLUDED.${col}`)
          .join(", ");

        const query = `
            INSERT INTO ${table} (${columns.join(", ")})
            VALUES (${placeholders})
            ON CONFLICT (id) DO UPDATE
            SET ${updates}, updated_at = EXCLUDED.updated_at
            WHERE ${table}.user_id = EXCLUDED.user_id
              AND (${table}.updated_at IS NULL OR ${table}.updated_at < EXCLUDED.updated_at)
            RETURNING *
          `;

        const upsertedData = await connection.queryObject(query, values);
        if (upsertedData.rows.length > 0) continue;

        const {
          rows: [serverRow],
        } = await connection.queryObject(
          `SELECT * FROM ${table} WHERE id = $1 AND user_id = $2`,
          [doc.id, userId],
        );
        if (!serverRow) {
          return new Response(
            JSON.stringify({
              error: "Forbidden: document ID belongs to another account",
            }),
            {
              status: 403,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            },
          );
        }
        conflicts.push(toCamelCase(serverRow, table));
      }
    } finally {
      await connection.end();
    }

    return new Response(JSON.stringify(conflicts), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ msg: error?.toString() }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
