import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const optionalString = z.string().optional().catch(undefined)

const shape = z.looseObject({
  authSecret: optionalString,
  connectionKey: optionalString,
  accessPassword: optionalString,
  primaryUrl: optionalString,
  smtp: smtpShape,
})

export type Store = z.infer<typeof shape>

export const storeJson = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'store.json' },
  shape,
)
