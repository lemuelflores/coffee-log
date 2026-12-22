import { createAuth } from "./auth";
import type { Env } from "./env";
import { handlePull, handlePush } from "./sync";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === "/api/auth" || path.startsWith("/api/auth/")) {
      return createAuth(env, request.url).handler(request);
    }
    if (request.method === "GET" && path === "/api/health") {
      return Response.json({ ok: true });
    }
    if (
      request.method === "POST" &&
      (path === "/api/sync/pull" || path === "/api/sync/push")
    ) {
      const session = await createAuth(env, request.url).api.getSession({
        headers: request.headers,
      });
      if (!session)
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      const expectedUser = request.headers.get("X-Sync-User-Id");
      if (expectedUser && expectedUser !== session.user.id)
        return Response.json({ error: "Session changed" }, { status: 403 });
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400 });
      }
      return path.endsWith("/pull")
        ? handlePull(env.DB, session.user.id, body)
        : handlePush(env.DB, session.user.id, body);
    }
    if (path.startsWith("/api/"))
      return new Response("Not Found", { status: 404 });
    return env.ASSETS
      ? env.ASSETS.fetch(request)
      : new Response("Not Found", { status: 404 });
  },
};
