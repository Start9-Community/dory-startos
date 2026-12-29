import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'dory',
  title: 'Dory',
  license: 'Apache-2.0',
  packageRepo: 'https://github.com/Start9-Community/dory-startos',
  upstreamRepo: 'https://github.com/dorylab/dory',
  marketingUrl: 'https://www.getdory.dev',
  donationUrl: null,
  description: { short, long },
  volumes: ['data', 'startos'],
  images: {
    dory: {
      source: {
        dockerTag:
          'dorylab/dory:v0.44.1@sha256:fd5762d97a90084be318d26533d1a95e88ecb2810a654d1112f2ca6f9e3f372f',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
