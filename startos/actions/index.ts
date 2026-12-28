import { randomBytes } from 'node:crypto'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { primaryUrl } from '../interfaces'
import { sdk } from '../sdk'

export const setAccessPassword = sdk.Action.withoutInput(
  'set-access-password',
  async ({ effects }) => ({
    name: i18n('Set Access Password'),
    description: i18n(
      'Generate a password for the browser prompt before Dory sign-in.',
    ),
    warning: (await storeJson.read((s) => s.accessPassword).const(effects))
      ? i18n('This replaces the current access password for everyone.')
      : null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
    access: 'user',
  }),
  async ({ effects }) => {
    const accessPassword = randomBytes(24).toString('hex')
    await storeJson.merge(effects, { accessPassword })
    return {
      version: '1',
      title: i18n('Web access'),
      message: i18n(
        'Save these credentials for the browser prompt. Create your Dory account separately.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: 'dory',
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: accessPassword,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
export const actions = sdk.Actions.of()
  .addAction(setAccessPassword)
  .addAction(primaryUrl.action)
