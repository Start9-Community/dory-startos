<p align="center">
  <img src="icon.png" alt="Dory logo" width="128">
</p>

# Dory on StartOS

> For behavior outside the StartOS settings described here, see the upstream guides in [Documentation](instructions.md#documentation).

[Dory](https://github.com/dorylab/dory) is a browser-based SQL client. Use it to inspect schemas, query databases and chart the results. See [first-run instructions](instructions.md) to get started.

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

## Image and Container Runtime

The package uses the upstream `dorylab/dory` Web image. The `prepare-data` step runs as root to assign the mount directory to `node`. The `dory` daemon uses the image's default non-root account and entrypoint to migrate the embedded database and start the web server.

## Volume and Data Layout

| Volume | Contents |
| --- | --- |
| `data` | Mounted at `/app/localdata`. Holds the embedded PGlite database in `pglite`, local files in `local-files` and app storage in `apps`. |
| `startos` | Private package state. No subcontainer mounts it. |

## File Models

`startos/store.json` records the primary URL, proxy password, authentication secret and connection encryption key. Only the two application secrets and the selected origin are passed to Dory from this file. Changing the proxy password leaves both keys intact.

## Dependencies

No other StartOS package is required. The user supplies reachable database endpoints and their credentials.

## Network Access and Interfaces

The `ui` interface exposes the HTTP listener on internal TCP port 3000 through StartOS. The proxy requires HTTP Basic authentication with username `dory`. Use the HTTPS address. Dory uses the primary origin for sign-in and trusted requests. Dory connects out to user-selected databases and any configured providers.

## Installation and First-Run Flow

Fresh installs generate independent random keys for authentication and saved connections. Complete the access password task, select a primary URL and open the UI. After passing the browser prompt, create a Dory account. Email verification is off, so restrict access to trusted users.

## Actions

- **Set Access Password** generates a shared browser password and displays it once. It replaces the previous proxy credential without changing user accounts.
- **Set Primary URL** selects the address for sign-in, generated links and Open UI. A changed origin restarts the service. If the address disappears, the package uses the preferred available address until the configured address returns.

## Tasks

- **Set Access Password** is critical until a password exists. The proxy admits nobody while it is unset.
- **Set Primary URL** is important when the choice is missing or unavailable.

## Health Checks

The web check requires a successful HTTP response from `/healthz` on the local listener. It does not connect to user databases.

## Backups and Restore

StartOS backs up both volumes. Restore them together so saved credentials can be decrypted. The package refuses to start without its internal keys. External databases need their own backups.

## Limitations and Differences

Run one instance per PGlite volume. The shared browser password protects proxied connections only. Other services on the host can reach the internal listener. Keep the server and installed services trusted. Clients that require their own HTTP Authorization header, such as bearer-token integrations, cannot use this Basic-authenticated route directly. No mail provider is configured.

## Quick Reference for AI Consumers

```yaml
package_id: dory
image: dorylab/dory
architectures: [x86_64, aarch64]
subcontainers: [dory]
volumes:
  data: /app/localdata
  startos: null
file_models: [startos/store.json]
startos_managed_env_vars:
  - DB_TYPE
  - PGLITE_DB_PATH
  - DORY_LOCAL_FILES_STORAGE_DIR
  - NEXT_PUBLIC_REQUIRE_EMAIL_VERIFICATION
  - BETTER_AUTH_URL
  - TRUSTED_ORIGINS
  - BETTER_AUTH_SECRET
  - DS_SECRET_KEY
dependencies: []
interfaces:
  ui: { type: ui, port: 3000 }
actions: [set-access-password, set-primary-url]
tasks:
  - { action: set-access-password, severity: critical }
  - { action: set-primary-url, severity: important }
health_checks: [dory]
```
