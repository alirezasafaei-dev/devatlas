# Live Workspace Promotion

Date: 2026-06-30

## Summary
- Repository workspace path was promoted from `sites/hold/devatlas` to `sites/live/devatlas`
- Project-local VPS helper added: `scripts/vps-deploy.sh`
- Package scripts added:
  - `pnpm vps:prepare`
  - `pnpm vps:sync-env`
  - `pnpm vps:status`

## VPS Reservation
- Reserved base dir: `/var/www/devatlas`
- Reserved production ports: `127.0.0.1:3020` (web), `127.0.0.1:3021` (api planned)
- Reserved staging tree exists under `/var/www/devatlas/releases/staging`

## Notes
- No production deploy was executed in this step.
- Next action is to finalize production domain, env files, and deploy contract from this repository.
