import { primaryUrl } from '../interfaces'
import { sdk } from '../sdk'
import { manageSmtp } from './manageSmtp'
import { setAccessPassword } from './setAccessPassword'

export const actions = sdk.Actions.of()
  .addAction(setAccessPassword)
  .addAction(primaryUrl.action)
  .addAction(manageSmtp)
