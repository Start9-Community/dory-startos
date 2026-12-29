import { T } from '@start9labs/start-sdk'
import { Store, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { primaryUrl } from './interfaces'
import { sdk } from './sdk'
import { uiHostId, uiInterfaceId, uiPort } from './utils'

const rootCaPath = '/etc/ssl/startos-root-ca.crt'

export const main = sdk.setupMain(async ({ effects }) => {
  const store = await storeJson
    .read(({ authSecret, connectionKey, smtp }) => ({
      authSecret,
      connectionKey,
      smtp,
    }))
    .const(effects)
  if (!store?.authSecret || !store.connectionKey)
    throw new Error(i18n('Missing Dory keys. Restore a complete backup.'))

  const url = await primaryUrl.bestUsable(effects).const()
  if (!url)
    throw new Error(i18n('Choose an available address for Dory sign-in.'))
  const origins = await sdk.host
    .getOwn(
      effects,
      uiHostId,
      (host) =>
        host?.bindings[uiPort]?.interfaces[uiInterfaceId]?.addressInfo.nonLocal
          .filter({ predicate: (address) => address.ssl })
          .format() ?? [],
    )
    .const()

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
  await subcontainer.writeFile(rootCaPath, await sdk.getRootCa(effects))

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
          HOME: '/app/localdata',
          DB_TYPE: 'pglite',
          PGLITE_DB_PATH: '/app/localdata/pglite',
          DORY_LOCAL_FILES_STORAGE_DIR: '/app/localdata/local-files',
          DORY_ARTIFACTS_FILESYSTEM_DIR: '/app/localdata/artifacts',
          NEXT_PUBLIC_REQUIRE_EMAIL_VERIFICATION: 'false',
          BETTER_AUTH_URL: new URL(url).origin,
          TRUSTED_ORIGINS: [
            ...new Set([url, ...origins].map((u) => new URL(u).origin)),
          ].join(','),
          BETTER_AUTH_SECRET: store.authSecret,
          DS_SECRET_KEY: store.connectionKey,
          NODE_EXTRA_CA_CERTS: rootCaPath,
          ...smtpEnv(await resolveSmtp(effects, store.smtp)),
        },
      },
      ready: {
        display: i18n('Web Interface'),
        gracePeriod: 60_000,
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

async function resolveSmtp(
  effects: T.Effects,
  smtp: Store['smtp'],
): Promise<T.SmtpValue | null> {
  if (smtp.selection === 'system') {
    const system = await sdk.getSystemSmtp(effects).const()
    return system && { ...system, from: smtp.value.customFrom || system.from }
  }
  if (smtp.selection === 'custom') {
    const { host, from, username, password, security } =
      smtp.value.provider.value
    return {
      host,
      port: Number(security.value.port),
      from,
      username,
      password,
      security: security.selection,
    }
  }
  return null
}

const smtpEnv = (smtp: T.SmtpValue | null): Record<string, string> =>
  smtp
    ? {
        EMAIL_PROVIDER: 'smtp',
        EMAIL_FROM: smtp.from,
        SMTP_HOST: smtp.host,
        SMTP_PORT: String(smtp.port),
        SMTP_SECURITY: smtp.security,
        ...(smtp.password
          ? { SMTP_USER: smtp.username, SMTP_PASS: smtp.password }
          : {}),
      }
    : {}
