# Coffee Log

Coffee Log is an offline-first journal for coffee beans, equipment, and brews. Sign in to back up your log and sync it across devices.

## Local development

Install [Bun](https://bun.sh), then run:

```sh
bun install
cp .dev.vars.example .dev.vars
cp .env.example .env
bun run db:migrate:local
bun run generate
bun run dev
```

Open http://localhost:3000. Email and password authentication is available through the auth API for local testing. To use Google sign-in, configure a Google OAuth client with `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Add its client ID and secret to `.dev.vars` and its client ID to `.env`.

## Deploy to Cloudflare

Create a D1 database with `bunx wrangler d1 create coffee-log`, and replace `database_id` in `wrangler.jsonc` with the returned ID. Set `BETTER_AUTH_URL` to the public origin and configure `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` as Worker secrets using `bunx wrangler secret put`. Configure the public Google client ID in the build environment as `NUXT_PUBLIC_GOOGLE_CLIENT_ID`. Add the public origin and `/api/auth/callback/google` redirect URI to the Google OAuth client.

Run `bun run db:migrate:remote`, then `bun run deploy`.

## Checks

```sh
bun run typecheck:worker
bun run build
bunx biome check
```
