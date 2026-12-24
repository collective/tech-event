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
    # Diagnostics (temporary): the builder's pnpm setup and its install state.
    ls -la /app /packages
    cat /app/.npmrc 2>/dev/null || echo "no /app/.npmrc"
    env | grep -E '^(npm_config|PNPM|pnpm)' | sed 's/=.*/=<set>/' || true
    pnpm config list || true
    head -c 1500 /app/node_modules/.modules.yaml 2>/dev/null || echo "no .modules.yaml"
    # The builder image has a `node_modules` of its own: start the install
    # without it, so the packages copied next to the app get linked, each
    # with its devDependencies (the core's `tsup`, for one).
    rm -rf node_modules
    pnpm install --frozen-lockfile --reporter=append-only --loglevel=debug > install_debug.log 2>&1 || true
    echo "install debug lines: $(wc -l < install_debug.log)"
    grep -inE 'skip|filter|project|up.to.date|lockfile|modules|link|hoist|error' install_debug.log | head -80 || true
    tail -30 install_debug.log || true
    ls -la /packages/techevent /packages/aurora-techevent || true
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
