import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'dory',
  title: 'Dory',
  license: 'Apache-2.0',
  packageRepo: 'https://github.com/dory-finn/dory-startos',
  upstreamRepo: 'https://github.com/dorylab/dory',
  marketingUrl: 'https://www.getdory.dev',
  donationUrl: null,
  description: { short, long },
  volumes: ['data', 'startos'],
  images: {
    dory: {
      source: { dockerTag: 'dorylab/dory:v0.44.0' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
