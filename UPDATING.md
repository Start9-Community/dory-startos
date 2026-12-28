# Updating the upstream version

Dory runs the published `dorylab/dory` image, pinned by release tag and manifest-list digest.

## Determining the upstream version

The current pin is `images.dory.source.dockerTag` in `startos/manifest/index.ts`. The latest stable release is:

```
gh release view -R dorylab/dory --json tagName -q .tagName
```

Read the multi-arch digest of that tag, and confirm it lists `linux/amd64` and `linux/arm64`:

```
docker buildx imagetools inspect dorylab/dory:<tag>
```

## Applying the bump

1. Set `images.dory.source.dockerTag` to `dorylab/dory:<tag>@sha256:<digest>`. The tag keeps its leading `v`.
2. Compare `Dockerfile`, `docker-compose.yml` and `docker-compose.env.example` with the previous tag. The package depends on the image's `node` user, its start command, port 3000, the `/app/localdata` paths, `/healthz`, and the auth and SMTP variables set in `startos/main.ts`.
