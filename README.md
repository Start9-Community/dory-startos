<p align="center">
  <img src="icon.png" alt="Dory Logo" width="21%">
</p>

# Dory on StartOS

> Everything not listed in this document should behave the same as upstream
> Dory. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Dory](https://github.com/dorylab/dory) is a browser-based SQL client and data workspace. It connects to databases you choose, runs queries, and charts or exports the results.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package runs the unmodified upstream `dorylab/dory` image on x86_64 and aarch64, with its default entrypoint and `node` user.

Everything runs in one subcontainer, `dory`. A `prepare-data` step gives `node` the data directory. The `dory` daemon migrates its embedded database and starts the web server.

## Volume and Data Layout

Application data and package state are kept on separate volumes.

| Volume    | Mount            | Contents                                                                                                                                                                                                                                                    |
| --------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`    | `/app/localdata` | `pglite` (embedded PostgreSQL-compatible database), `local-files` (per-team DuckDB databases and imported tables), `artifacts` (query results, including those reports cite), `apps` (App Center apps), `Dory/databases` (SQLite databases created in Dory) |
| `startos` | Not mounted      | `store.json`                                                                                                                                                                                                                                                |

Accounts, saved connections, queries and reports are in `pglite`. Passwords of saved connections are encrypted there with a key held in `store.json`.

## File Models

`store.json` on the `startos` volume is the package's only file. Dory has no configuration file: the package passes settings as environment variables, which Dory reads on every start.

- `authSecret` signs sessions and `connectionKey` encrypts saved connection credentials. Both are generated once, at install. If either is missing later, Dory does not start and its log says to restore a complete backup, because a new `connectionKey` could not read the saved credentials.
- `accessPassword`, `primaryUrl` and `smtp` hold the results of the three actions.

## Dependencies

None. Dory connects to databases by the address the user enters.

## Network Access and Interfaces

One interface, `ui`, serves the web application over HTTP on port 3000. StartOS asks for HTTP Basic credentials (username `dory`) before passing any request on, and admits nobody until a password is set. That check covers published addresses only: other services on the server can reach port 3000 on the container directly.

Dory accepts sign-ins from every `https://` address of the interface, but its App Center rejects requests from any address other than the primary URL. Plain `http://` addresses are not offered as the primary URL and are refused at sign-in, and pages such as Work crash in the browser over them.

Dory trusts this server's root CA, so it can verify HTTPS addresses of other services on the server.

Outbound connections go to:

- the databases the user connects;
- the mail server, once configured;
- GitHub, for the App Center catalog and the apps installed from it.

Upstream's analytics (PostHog) stay off because the package sets no key for them.

## Installation and First-Run Flow

Installation generates both keys and asks for an access password and a primary URL. Dory has no initial administrator: each person signs up in the web interface and gets their own team. The first page after signing up can show only the team's name and a **Switch team** button; clicking it opens the workspace. Email verification is off.

## Actions

Three actions manage what surrounds Dory. Each can be repeated safely.

- **Set Access Password** creates or replaces the shared password and returns it with its username. The old password stops working at once; Dory does not restart and its accounts are unaffected. Run it again if the password is lost.
- **Set Primary URL** chooses the origin for links and secure cookies. Changing it restarts Dory. If the chosen address disappears, the preferred available address is used until it returns.
- **Configure Email** sets the mail server, either the StartOS system one or a custom one. Dory restarts. Run it when a user needs a password reset or a team invitation should be emailed.

## Tasks

Two tasks guide setup, both on Dory itself.

- **Set Access Password** is `critical` and raised while no password is stored. Dory cannot start until it is run.
- **Set Primary URL** is `important` and raised while no address is chosen or the chosen one is gone. It clears when an address is chosen or the old one returns.

## Health Checks

`dory`, shown as **Web Interface**, requests `/healthz` from the web server, with a one-minute grace period. A failure after that means Dory did not start or has stopped; its log shows whether the database migration or the web server failed. The check says nothing about the databases users connect.

## Backups and Restore

Both volumes are copied whole while Dory is stopped. A restore includes accounts, saved connections, local databases, imported tables, stored query results and package settings. Keep separate backups of external databases and the original files used for uploads.

## Limitations and Differences

1. Registration cannot be closed. The access password keeps strangers out, but not other services on the server, which can reach Dory without it and create an account.
2. Accounts are not private from each other. Any team owner can also install App Center apps, which run code in the container for every team, and each person who signs up owns a team.
3. Clients that send their own `Authorization` header, such as the MCP bridge and the Dory CLI, cannot pass the access password prompt.
4. GitHub and Google sign-in, and the GitHub and Google Drive knowledge connectors, need OAuth credentials the package does not accept.
5. SQLite and DuckDB connections take a path inside the container. A SQLite file saved outside `/app/localdata` is lost on restart; `HOME` points there so Dory's default folder is kept. Standalone DuckDB files must be in `/app/localdata/local-files/<team ID>/databases`. Dory's form still suggests `~/Dory/databases` for them, which it then refuses with an error naming the right folder.
6. The browser can upload CSV, TSV, Excel, JSON and Parquet. Each file and the resulting DuckDB snapshot are limited to 2 GiB. The package does not mount a source directory for **Server file**.
7. Dory's AI features are unavailable. Upstream's Docker build takes one AI provider for the whole server from its `DORY_AI_*` environment variables, which this package does not set, and does not let a team add its own.
8. Dory's own data uses the embedded database; an external PostgreSQL server cannot be used for it.

---

## Quick Reference for AI Consumers

```yaml
package_id: dory
image: dorylab/dory
architectures: [x86_64, aarch64]
subcontainers: [dory]
volumes:
  data: /app/localdata
  startos: not mounted
file_models: [startos/store.json]
startos_managed_env_vars:
  - HOME
  - DB_TYPE
  - PGLITE_DB_PATH
  - DORY_LOCAL_FILES_STORAGE_DIR
  - DORY_ARTIFACTS_FILESYSTEM_DIR
  - NEXT_PUBLIC_REQUIRE_EMAIL_VERIFICATION
  - BETTER_AUTH_URL
  - TRUSTED_ORIGINS
  - BETTER_AUTH_SECRET
  - DS_SECRET_KEY
  - NODE_EXTRA_CA_CERTS
  - EMAIL_PROVIDER
  - EMAIL_FROM
  - SMTP_HOST
  - SMTP_PORT
  - SMTP_SECURITY
  - SMTP_USER
  - SMTP_PASS
dependencies: none
interfaces:
  ui: { type: ui, port: 3000 }
actions: [set-access-password, set-primary-url, manage-smtp]
tasks:
  - { action: set-access-password, severity: critical }
  - { action: set-primary-url, severity: important }
health_checks: [dory]
```
