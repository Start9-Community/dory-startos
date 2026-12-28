import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { primaryUrl } from './interfaces'
import { sdk } from './sdk'
import { uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  const store = await storeJson.read().once()
  if (!store?.authSecret || !store.connectionKey) {
    throw new Error(i18n('Missing Dory keys. Restore a complete backup.'))
  }
  const url = await primaryUrl.bestUsable(effects).const()
  if (!url)
    throw new Error(i18n('Choose an available address for Dory sign-in.'))
  const origin = new URL(url).origin
  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'dory' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.data,
      subpath: null,
      mountpoint: '/app/localdata',
      readonly: false,
    }),
    'dory',
  )
  return sdk.Daemons.of(effects)
    .addOneshot('prepare-data', {
      subcontainer,
      exec: { command: ['chown', 'node:node', '/app/localdata'], user: 'root' },
      requires: [],
    })
    .addDaemon('dory', {
      subcontainer,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          DB_TYPE: 'pglite',
          PGLITE_DB_PATH: '/app/localdata/pglite',
          DORY_LOCAL_FILES_STORAGE_DIR: '/app/localdata/local-files',
          NEXT_PUBLIC_REQUIRE_EMAIL_VERIFICATION: 'false',
          BETTER_AUTH_URL: origin,
          TRUSTED_ORIGINS: origin,
          BETTER_AUTH_SECRET: store.authSecret,
          DS_SECRET_KEY: store.connectionKey,
        },
      },
      ready: {
        display: i18n('Web Interface'),
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://127.0.0.1:${uiPort}/healthz`,
            {
              signal,
              accept: (r) => r.ok,
              successMessage: i18n('The web interface is ready'),
              errorMessage: i18n('The web interface is not ready'),
            },
          ),
      },
      requires: ['prepare-data'],
    })
})
