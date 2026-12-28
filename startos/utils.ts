import { utils } from '@start9labs/start-sdk'

export const uiPort = 3000

export const uiHostId = 'web'
export const uiInterfaceId = 'ui'

export const randomString = (len: number) =>
  utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len })
