import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { Pool } from "jsr:@bartlomieju/postgres";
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
 * Maps database column names to frontend field names.
 */
const FIELD_MAPPINGS: Record<string, Record<string, string>> = {
  brews: {
    created_at: "date",
  },
};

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
  const tableMappings = FIELD_MAPPINGS[table] || {};

  for (const [key, value] of Object.entries(obj)) {
    if (key === "deleted") {
      result._deleted = Boolean(value);
      continue;
    }

    // Check if there's a specific mapping for this field in this table
    const targetKey = tableMappings[key] || key;

    // Convert to camelCase if the target key has underscores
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

    const { table, checkpoint, batchSize } = await req.json();

    if (typeof table !== "string" || !ALLOWED_TABLES.includes(table)) {
      return new Response(JSON.stringify({ error: "Invalid table name" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const limit =
      typeof batchSize === "number" && Number.isFinite(batchSize)
        ? Math.min(500, Math.max(1, Math.trunc(batchSize)))
        : 100;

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
    try {
      const connection = await pool.connect();
      try {
        // Keep sub-millisecond precision so the cursor advances past this row.
        const select = `
          SELECT *, to_json(updated_at) #>> '{}' AS precise_updated_at
          FROM ${table}
          WHERE user_id = $1
        `;
        const result =
          typeof checkpoint?.updatedAt === "string" &&
          checkpoint.updatedAt &&
          typeof checkpoint?.id === "string" &&
          checkpoint.id
            ? await connection.queryObject<Record<string, unknown>>(
                `${select}
                  AND (updated_at > $2::timestamptz OR (updated_at = $2::timestamptz AND id > $3))
                  ORDER BY updated_at ASC, id ASC LIMIT $4`,
                [userId, checkpoint.updatedAt, checkpoint.id, limit],
              )
            : await connection.queryObject<Record<string, unknown>>(
                `${select} ORDER BY updated_at ASC, id ASC LIMIT $2`,
                [userId, limit],
              );
        const documents = result.rows.map(
          ({ precise_updated_at, ...row }: Record<string, unknown>) =>
            toCamelCase({ ...row, updated_at: precise_updated_at }, table),
        );

        return new Response(JSON.stringify(documents), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } finally {
        connection.release();
      }
    } finally {
      await pool.end();
    }
  } catch (error) {
    return new Response(JSON.stringify({ msg: error?.toString() }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
