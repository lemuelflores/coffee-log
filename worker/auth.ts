import { betterAuth } from "better-auth";
import { oneTap } from "better-auth/plugins";
import type { Env } from "./env";

export function createAuth(env: Env, requestUrl?: string) {
  const baseURL =
    env.BETTER_AUTH_URL ||
    (requestUrl ? new URL(requestUrl).origin : "http://localhost:3000");
  const hostname = new URL(baseURL).hostname;
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  if (!env.BETTER_AUTH_SECRET && !local) {
    throw new Error("BETTER_AUTH_SECRET must be set outside local development");
  }
  return betterAuth({
    database: env.DB,
    basePath: "/api/auth",
    baseURL,
    secret:
      env.BETTER_AUTH_SECRET || "local-dev-secret-change-in-production-32chars",
    trustedOrigins: local
      ? [
          baseURL,
          "http://localhost:3000",
          "http://127.0.0.1:3000",
          "http://localhost:8787",
          "http://127.0.0.1:8787",
        ]
      : [baseURL],
    emailAndPassword: { enabled: true },
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {},
    plugins: env.GOOGLE_CLIENT_ID
      ? [oneTap({ clientId: env.GOOGLE_CLIENT_ID })]
      : [],
  });
}
