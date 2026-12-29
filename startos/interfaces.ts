import { sdk } from './sdk'
import { i18n } from './i18n'
import { storeJson } from './fileModels/store.json'
import { uiHostId, uiInterfaceId, uiPort } from './utils'

export const primaryUrl = sdk.setupPrimaryUrl({
  id: 'set-primary-url',
  hostId: uiHostId,
  interfaceId: uiInterfaceId,
  metadata: {
    name: i18n('Set Primary URL'),
    description: i18n(
      'Choose the address Dory uses for sign-in and links. Dory restarts when the address changes.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  },
  field: { name: i18n('URL'), description: null },
  ssl: true,
  get: storeJson.read((s) => s.primaryUrl),
  set: (effects, url) => storeJson.merge(effects, { primaryUrl: url }),
})

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const password = await storeJson.read((s) => s.accessPassword).const(effects)
  const origin = await sdk.MultiHost.of(effects, uiHostId).bindPort(uiPort, {
    protocol: 'http',
    proxy: {
      auth: {
        type: 'basic',
        credentials: password ? [{ username: 'dory', password }] : [],
        realm: 'Dory',
      },
    },
  })
  const ui = sdk.createInterface(effects, {
    name: i18n('Web Interface'),
    id: uiInterfaceId,
    description: i18n('Browse databases and run SQL'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
    preferredLauncherAddress: await primaryUrl.bestUsable(effects).const(),
  })
  return [await origin.export([ui])]
})
