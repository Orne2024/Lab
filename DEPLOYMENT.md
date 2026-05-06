# CircleTrust Deployment Notes

CircleTrust includes a Docker-ready Node.js backend and a Drizzle-managed relational schema for the privacy-first community MVP. The initialized scaffold is configured for the managed database driver used by this project template, so the generated migration under `drizzle/0001_yielding_cassandra_nova.sql` is MySQL-compatible. If a PostgreSQL VPS is mandatory, the schema names and product model remain valid, but the Drizzle driver and column imports should be migrated from `mysql-core` to `pg-core` before production launch.

## Deployment Model

| Layer | Implementation | Production Note |
|---|---|---|
| Mobile client | Expo React Native | Publish from the platform UI after a checkpoint rather than building APKs manually in the sandbox. |
| API server | Node.js, Express, tRPC | Exposes feature routes for onboarding, verification, matching, circles, messages, events, RSVP, safety, and membership. |
| Database | Relational schema through Drizzle | Stores exact coordinates only as private matching signals and never exposes them through user-facing routes. |
| Container runtime | Docker and Compose | Compose starts the app and a relational database service for VPS-style deployment testing. |

## Required Environment

Set `DATABASE_URL` in production to point at the managed relational database. The included Compose file uses a local database service for VPS deployment testing. Credentials in the sample Compose file must be changed before any real production deployment.

## Migration Review

The generated schema creates product tables for profiles, verification records, location signals, circles, circle memberships, messages, events, RSVPs, reports, blocks, subscriptions, and the scaffolded auth users table. The location table is intentionally not joined into user-facing member list responses. The API returns only derived approximate distance ranges such as `within 1–3 miles`.

## Privacy Requirements Preserved

The backend contract avoids returning exact latitude, longitude, city, neighborhood, or map data from CircleTrust feature routes. Events require a manually entered general meeting point rather than automatic location sharing. Circle members are represented by first name, verified badge state, role, and approximate distance range only.

## Operational Steps

Run `pnpm drizzle-kit generate` after schema changes and review the generated SQL before applying migrations. Start the service locally with `docker compose up --build`, then configure TLS and a reverse proxy at the VPS level. For Expo mobile releases, create a checkpoint and use the platform Publish action so APK generation occurs in the intended managed build environment.
