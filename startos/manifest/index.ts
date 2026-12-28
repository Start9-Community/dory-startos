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
          'dorylab/dory:v0.44.0@sha256:248dc4e76189d0b301d3e36989eea50beceed8a901e1a5bc54abaec4c2123508',
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
