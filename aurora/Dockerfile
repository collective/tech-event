# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f aurora/Dockerfile`.
# The version of `@plone/aurora` in the `configDependencies` of
# `pnpm-workspace.yaml`, which the builder image carries.
ARG AURORA_VERSION=1.0.0-alpha.39
FROM plone/aurora-builder:${AURORA_VERSION} AS builder

# The app, without what `.dockerignore` lists, over the project of the builder
# image. The builder's pnpm store already has `@plone/aurora` and its
# dependencies: only what this app adds is downloaded.
COPY --chown=node aurora/ /app/
# The workspace in `pnpm-workspace.yaml` names the packages as
# `../packages/<name>`: next to `/app`, they are at `/packages/<name>`.
COPY --chown=node packages/techevent /packages/techevent
COPY --chown=node packages/aurora-techevent /packages/aurora-techevent

RUN <<EOT
    set -e
    # Keep pnpm from asking to recreate `node_modules`: there's no TTY here.
    export CI=true
    cd /app
    # The builder image has a `node_modules` of its own: start without it.
    rm -rf node_modules
    # In this image the first frozen install only installs the config
    # dependency (`@plone/aurora`) and returns; the second one links the
    # workspace, each package with its devDependencies (the core's `tsup`).
    pnpm install --frozen-lockfile
    pnpm install --frozen-lockfile
    test -x /packages/techevent/node_modules/.bin/tsup
    # The app imports the core from its build.
    pnpm --filter @plone-collective/techevent build
    pnpm build
    # Keep only what the server needs at runtime.
    pnpm install --prod --frozen-lockfile
EOT

FROM plone/aurora-prod-config:${AURORA_VERSION}

LABEL maintainer="PloneGov-BR <gov@plone.org.br>" \
      org.label-schema.name="tech-event-aurora" \
      org.label-schema.description="Plone Aurora with the tech event add-on." \
      org.label-schema.vendor="PloneGov-BR"

# The image runs `node server.js ./build/server/index.js` on port 3000.
COPY --from=builder /app/ /app/
# The workspace links in `node_modules` point to the packages.
COPY --from=builder /packages/ /packages/
