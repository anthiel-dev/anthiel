# Anthiel

Monorepo for Anthiel — Bun workspaces, Turborepo.

| App                            | Path             | Dev port |
| ------------------------------ | ---------------- | -------- |
| Backend (Elysia + Better Auth) | `apps/backend`   | `3002`   |
| Dashboard                      | `apps/dashboard` | `3001`   |
| Landing                        | `apps/landing`   | —        |
| Shared UI                      | `packages/ui`    | —        |

## Local development

```sh
bun install
bun run dev
```

Copy env examples:

```sh
cp apps/backend/.env.example apps/backend/.env
cp apps/dashboard/.env.example apps/dashboard/.env
```

Useful scripts: `bun run lint`, `bun run format`, `bun run typecheck`.

---

## Deployment

| App       | Runs on                                       | Address                | Deploy                  |
| --------- | --------------------------------------------- | ---------------------- | ----------------------- |
| Backend   | Hibi's VPS, under systemd (`anthiel-backend`) | `dash-be.an-thiel.com` | `./deploy/backend.sh`   |
| Dashboard | Cloudflare Workers, static (`apps/dashboard`) | `dash.an-thiel.com`    | `./deploy/dashboard.sh` |
| Landing   | Cloudflare Workers, static (`apps/landing`)   | `an-thiel.com`         | See its `README.md`     |
| Blog      | Cloudflare Workers, static (`apps/blog`)      | —                      | `./deploy/blog.sh`      |

The database is Neon's. Both scripts run from your machine: the backend needs `ssh hibi-sumopod`, the dashboard `bunx wrangler login`.

### Backend

`./deploy/backend.sh` builds the current commit into one file, sends it over, runs the migrations and restarts the service. If the new release doesn't answer, the server goes back to the one before. It refuses uncommitted changes in `apps/backend`.

```sh
./deploy/backend.sh
./deploy/backend.sh rollback <full sha>              # one of the five newest releases; no migration
ssh hibi-sumopod sudo journalctl -u anthiel-backend -f
```

The box is shared with Hibi. Anthiel keeps to `/srv/anthiel`, `/etc/anthiel` and its own unit, listens on `127.0.0.1:3005` only, and is capped at 384 MB.

Setting the box up, once:

1. Copy `deploy/server/` over and run `sudo bash setup.sh`. It makes the folders, the unit and `/etc/anthiel/backend.env`, with a new `BETTER_AUTH_SECRET`.
2. Fill `DATABASE_URL` and `RESEND_API_KEY` in that file, on the box. Keep a copy of the whole file in a password manager: it's in no backup.
3. Run `./deploy/backend.sh`.
4. In Cloudflare, route `dash-be.an-thiel.com` on the `hibi-sumopod` Tunnel to `http://127.0.0.1:3005`. A hostname can be on one Tunnel only, so take it off the old one first.

Never run `db:seed` against production: it makes an admin with a known password.

### Dashboard

Every page renders in the browser, so the build is a static shell with no server. The API's address is baked in at build time; `./deploy/dashboard.sh` sets it to `https://dash-be.an-thiel.com`. `dash.an-thiel.com` must have no other DNS record when it's first deployed. Allowed origins are in `apps/backend/src/constants.ts` (`CORS_ORIGINS`).
