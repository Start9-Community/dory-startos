import { randomBytes } from 'node:crypto'
import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces, primaryUrl } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { setAccessPassword } from '../actions/setAccessPassword'
import { restoreInit } from '../backups'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { randomString } from '../utils'

const seedKeys = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  const store = await storeJson.read().once()
  await storeJson.merge(effects, {
    authSecret: store?.authSecret ?? randomString(64),
    connectionKey: store?.connectionKey ?? randomBytes(32).toString('base64'),
  })
})

const requirePassword = sdk.setupOnInit(async (effects) => {
  if (!(await storeJson.read((s) => s.accessPassword).const(effects))) {
    await sdk.action.createOwnTask(effects, setAccessPassword, 'critical', {
      reason: i18n('Set an access password before opening Dory.'),
    })
  }
})

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  seedKeys,
  setInterfaces,
  actions,
  requirePassword,
  primaryUrl.setupTask('important', {
    reason: i18n('Choose an available address for Dory sign-in.'),
  }),
  dependencies,
)
export const uninit = sdk.setupUninit(versionGraph)
