import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import * as jose from "jsr:@panva/jose@6";
import { Pool } from "jsr:@bartlomieju/postgres";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_JWT_ISSUER =
  Deno.env.get("SB_JWT_ISSUER") ?? Deno.env.get("SUPABASE_URL") + "/auth/v1";

const SUPABASE_JWT_KEYS = jose.createRemoteJWKSet(
  new URL(Deno.env.get("SUPABASE_URL")! + "/auth/v1/.well-known/jwks.json"),
);

const ALLOWED_TABLES = ["beans", "grinders", "brew_methods", "brews"];

function getAuthToken(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) {
    throw new Error("Missing authorization header");
  }
  const [bearer, token] = authHeader.split(" ");
  if (bearer !== "Bearer") {
    throw new Error(`Auth header is not 'Bearer {token}'`);
  }
  return token;
}

// Convert camelCase to snake_case
function toSnakeCase(obj: any): any {
  if (obj === null || typeof obj !== "object") return obj;

  if (Array.isArray(obj)) {
    return obj.map(toSnakeCase);
  }

  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = key.replace(
      /[A-Z]/g,
      (letter) => `_${letter.toLowerCase()}`,
    );
    result[snakeKey] = toSnakeCase(value);
  }
  return result;
}

// Convert snake_case to camelCase
function toCamelCase(obj: any): any {
  if (obj === null || typeof obj !== "object") return obj;

  if (Array.isArray(obj)) {
    return obj.map(toCamelCase);
  }

  const result: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) =>
      letter.toUpperCase(),
    );
    result[camelKey] = toCamelCase(value);
  }
  return result;
}

Deno.serve(async (req) => {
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

    if (!ALLOWED_TABLES.includes(table)) {
      return new Response(JSON.stringify({ error: "Invalid table name" }), {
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

    // Create connection pool
    const pool = new Pool(dbUrl, 3, true);
    const connection = await pool.connect();

    const results = [];

    try {
      // Upsert each document
      for (const doc of documents) {
        // Convert camelCase to snake_case for database
        const snakeDoc = toSnakeCase(doc);

        // Add user_id from verified JWT - ensures user can only modify their own data
        snakeDoc.user_id = userId;

        // Map RxDB's _deleted to database's deleted column (soft delete)
        if (snakeDoc._deleted) {
          snakeDoc.deleted = true;
        }

        // Remove RxDB metadata fields (not database columns)
        delete snakeDoc._deleted;
        delete snakeDoc._attachments;

        // Get columns and values
        const columns = Object.keys(snakeDoc);

        // Validate column names to prevent SQL injection
        if (!columns.every((col) => /^[a-z0-9_]+$/.test(col))) {
          throw new Error("Invalid column name detected");
        }

        const values = Object.values(snakeDoc);
        const placeholders = columns.map((_, i) => `$${i + 1}`).join(", ");
        const updates = columns
          .filter((col) => col !== "updated_at")
          .map((col) => `${col} = EXCLUDED.${col}`)
          .join(", ");

        // Upsert document with type-safe query
        // We validated 'table' so it's safe to interpolate
        const query = `
          INSERT INTO ${table} (${columns.join(", ")})
          VALUES (${placeholders})
          ON CONFLICT (id) DO UPDATE
          SET ${updates}, updated_at = NOW()
          WHERE ${table}.updated_at IS NULL OR ${table}.updated_at < EXCLUDED.updated_at
          RETURNING *
        `;

        const upsertedData = await connection.queryObject(query, values);

        // Convert back to camelCase
        if (upsertedData.rows.length > 0) {
          results.push(toCamelCase(upsertedData.rows[0]));
        }
      }
    } finally {
      connection.release();
    }

    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ msg: error?.toString() }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
