# Deployment guide

This project is a Next.js 15 App Router app with Prisma. Deployment needs a
Node.js 20.9+ runtime, an environment file, and a Postgres database for any
enquiries you intend to keep. `package.json` pins `engines.node` to `24.x` and
`.nvmrc` selects Node 24, so Vercel and GitHub Actions use the same major
version (and npm 11) as local development. Keep this in sync with the lockfile:
`npm ci` on a different npm major can reject it.

## Pre-flight checklist

Run locally before deploying:

```bash
npm ci
npm run check:env
npx tsc --noEmit
npm run lint
npm test
```

`npm run check:env` reads `.env` and `.env.local` and reports invalid values and
production warnings. It exits non-zero only for invalid values; warnings are
intentional because business contact details and optional integrations are
empty by design.

## Environment variables

Copy `.env.example` to `.env.local`. Set real values in the hosting provider,
not in the repository.

| Variable | Required in production | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | `postgresql://` connection string. Without it enquiries use `.data/enquiries.json`, which is not durable on serverless hosts. |
| `ADMIN_TOKEN` | Yes for `/admin` | Long random password (32+ characters). Rotating it invalidates the password, not existing sessions. |
| `ADMIN_SESSION_SECRET` | No | Derived from `ADMIN_TOKEN` when empty. Set it explicitly to invalidate all sessions by rotating only the secret. |
| `ADMIN_COOKIE_SECURE` | No | Defaults to `true` in production. Only set `false` for local HTTP testing. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Full origin such as `https://example.com`. Used for canonical URLs, sitemap and robots. |
| `ENQUIRY_WEBHOOK_URL` | No | HTTPS endpoint notified after each stored enquiry. |
| `ENQUIRY_WEBHOOK_SECRET` | Recommended with webhook | Receivers verify `x-mtt-signature`. |
| `ENQUIRY_DATA_FILE` | No | Overrides the JSON fallback path. Use only for local development. |
| `AVAILABILITY_DATA_FILE` | No | Overrides the availability JSON fallback path. Use only for local development. |
| `NEXT_PUBLIC_HERO_IMAGE` | No | Root-relative path or absolute image URL. Empty uses the branded SVG fallback. |
| `NEXT_PUBLIC_BUSINESS_*` | No | Owner-verified contact details. Empty values are hidden in the UI by design. |
| `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL`, `NEXT_PUBLIC_LINKEDIN_URL` | No | Social links; empty values are hidden. |

`NEXT_PUBLIC_*` values are compiled into the client bundle, so changing them
requires a rebuild. Server-only values are read at process start.

## Vercel + Neon

The repo is preconfigured for Vercel: `vercel.json` declares the Next.js
framework, `npm ci` as the install command (keeps the lockfile authoritative)
and `npm run build` as the build command. `postinstall` runs `prisma generate`
on Vercel's Linux build machine, so the correct native query engine is bundled
without committing generated files. Serverless functions use the Node.js
runtime selected from `engines.node`.

1. Create a Neon Postgres database and copy its pooled connection string.
2. Import the repository into Vercel. The preset is detected automatically; no
   build settings need changing.
3. Add every variable from the table above under **Project Settings → Environment Variables** for the environments you deploy (Production, and Preview if you want preview enquiries to persist). Use the pooled Neon URL for `DATABASE_URL`.
4. Push the Prisma schema once against the database.

   ```bash
   # Use Neon's DIRECT connection string, not the pooled one.
   set DATABASE_URL="postgresql://user:password@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
   npm run db:push
   ```

   `db:push` is a one-time schema setup, not a build step. Re-run it only after
   schema changes.

   **If `DATABASE_URL` is marked *Sensitive* in Vercel**, `vercel env pull`
   cannot read it back — the CLI writes the literal placeholder
   `[SENSITIVE]` into the file and the push fails with a confusing connection
   error. This is expected, not a bug. Get the connection string from the Neon
   dashboard instead (**Connection Details → Direct connection**) and set it in
   your shell for the duration of the command, as above.

   Neon exposes two connection strings. Use the **pooled** URL for the running
   app (`ep-…-pooler.…`) and the **direct** URL for migrations and `db:push`
   (`ep-….neon.tech`). Migrations should not go through the pooler.

   Verify the schema actually landed. `/api/health` only runs `SELECT 1`, so a
   healthy response does **not** prove the tables exist:

   ```bash
   curl -s https://your-site.vercel.app/api/availability | head -c 200
   # {"revision":"0","resources":[...]}   <- tables exist
   # {"error":{"code":"UNAVAILABLE",...}} <- schema was never pushed
   ```
5. Deploy with `git push` to the connected branch (or the Vercel **Deploy**
   button). Every push gets a preview deployment when GitHub is connected.
6. Open `/api/health` on the deployment. It must return `200` and `"status": "ok"`.
   A `503` with a `DATABASE_URL` warning means the variable was not applied to
   that environment.

### Live availability on Vercel

The availability feature uses Server-Sent Events rather than WebSockets,
because Vercel serverless functions cannot hold a WebSocket upgrade. The
stream route is configured with `maxDuration = 60`; the browser's
`EventSource` reconnects automatically when the function ends, and the client
falls back to polling `/api/availability` if the stream cannot be established.

No extra Vercel configuration is needed. The only requirement is that
`DATABASE_URL` points at the same Neon database the schema was pushed to.

If the availability snapshot endpoint returns `503`, the database is not
reachable from the deployed function **or the schema was never pushed to it**.
Check both: `DATABASE_URL` must be set for the environment you are testing, the
Neon branch must not be suspended, and `npm run db:push` must have been run
against that same database. The admin dashboard shows *"The dashboard could not
be loaded"* when the `Enquiry` table is missing, for the same reason.

### Continuous integration

`.github/workflows/ci.yml` runs on pushes and pull requests to `master`/`main`:
lint, type check, env validation, security audit, production build and the
regression suite. The build and tests run on Ubuntu, catching Linux-only issues
before Vercel does. Enable branch protection in GitHub and require the `CI`
check before merging so a broken build cannot auto-deploy.

## Self-hosted Node

```bash
npm ci
npm run db:push        # with DATABASE_URL set
npm run build
npm run start          # or run behind a reverse proxy that terminates TLS
```

Ensure the process can write to the working directory only if you are using the
JSON fallback. With Postgres configured no local write access is needed.

## Health and monitoring

`GET /api/health` returns:

```json
{
  "status": "ok",
  "checkedAt": "...",
  "store": "ok",
  "config": {
    "nodeEnv": "production",
    "admin": true,
    "database": true,
    "fileFallback": false,
    "webhook": true,
    "webhookSigned": true,
    "siteUrl": "https://example.com"
  },
  "errors": [],
  "warnings": []
}
```

A `503` means configuration is invalid or the enquiry store is unreachable.
Point an uptime monitor at this endpoint. The response never includes secret
values, customer data or webhook payloads.

Server errors are written to stdout/stderr as one JSON object per line with
`level`, `scope`, `at`, `error` and an allowlisted `context` object. Ingest these
lines in your log platform and alert on `level:"error"`. In development the
message is included as `developmentMessage`; it is omitted in production.

`POST /api/enquiries` echoes an `x-request-id` header. Pass it to support when
tracing a failed enquiry; the same id appears in server logs.

Admin pages include an error boundary with a reset action. Public pages and the
admin shell each have localized/generic fallbacks so a single broken component
does not blank the whole site.

## Webhook receiver contract

- Header `x-mtt-signature: sha256=<hex>` is `HMAC-SHA256(rawBody, ENQUIRY_WEBHOOK_SECRET)`.
- Verify with a constant-time comparison before trusting the payload.
- Delivery is best-effort, with a five-second timeout. A failing receiver never
  rolls back an enquiry; monitor the `enquiry.webhook` warning logs.

## Post-deploy smoke test

1. `GET /api/health` → `200`, `status: "ok"`.
2. `GET /robots.txt` → disallows `/api/` and `/admin/`.
3. `GET /sitemap.xml` → URLs use the production origin.
4. Submit a test enquiry from `/en/taxi-services`; confirm a `MTT-XXXXXX` reference.
5. Confirm the enquiry appears in `/admin` and in Neon.
6. Sign in to `/admin`, update status and add a payment link; verify it persists.
7. Sign in to `/admin/availability`, publish `Available` for one fleet
   category, and confirm the badge appears on `/en/our-fleet` without a
   reload.
8. Check `/hi` pages for translated headings and no raw `pages.*` keys.
9. Check browser console for errors and both locales for horizontal overflow.

## Rollback

Redeploy the previous known-good build. Schema changes are additive so far;
 do not delete `Enquiry` or `EnquiryEvent` data when rolling back. Keep
 `ADMIN_SESSION_SECRET` stable unless you intend to sign everyone out.
