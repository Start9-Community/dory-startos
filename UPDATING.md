# Updating Dory for StartOS

Use the [StartOS packaging workspace](https://docs.start9.com/packaging/environment-setup.html). Run `npm ci` in this repository.

1. Match a stable [Dory release](https://github.com/dorylab/dory/releases) to a published [Docker Hub tag](https://hub.docker.com/r/dorylab/dory/tags). Verify that both Linux amd64 and arm64 are present. Check the image user, entrypoint, storage paths, PGlite migrations, health endpoint and authentication settings against the package.
2. Update the pinned image in `startos/manifest/index.ts`. Follow the [version guide](https://docs.start9.com/packaging/versions.html) for the version graph and localized release notes in `startos/versions/`. Keep migrations for data-format changes and do not regenerate installation secrets on upgrade.
3. Compare the SDK pin with `npm view @start9labs/start-sdk version`. Run `npx tsc --noEmit`, `node node_modules/@start9labs/start-sdk/lint.mjs` and `make universal`. Inspect the resulting package with `start-cli s9pk inspect dory.s9pk cat manifest.json`.
4. On a test server, check a clean install, the access password task and rotation, primary URL selection, health, account creation and a saved test connection. Test an upgrade and full backup restore, reopen the saved connection, then uninstall and reinstall. Keep secrets out of logs and pull requests.
