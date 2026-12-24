# syntax=docker/dockerfile:1
ARG VOLTO_VERSION=latest
FROM plone/frontend-builder:${VOLTO_VERSION} AS builder

# Built from the repository root: `docker build . -f volto/Dockerfile`. The
# workspace in `pnpm-workspace.yaml` names the add-ons as `../packages/<name>`,
# but the builder's pnpm installs nothing in projects outside `/app`. They go
# to `/app/packages/<name>` instead, and the workspace and the lockfile are
# rewritten to match.
COPY --chown=node packages/techevent /app/packages/techevent
COPY --chown=node packages/volto-techevent /app/packages/volto-techevent
COPY --chown=node volto/volto.config.js /app/
COPY --chown=node volto/package.json /app/package.json.temp
COPY --chown=node volto/mrs.developer.json /app/
COPY --chown=node volto/pnpm-workspace.yaml /app/
COPY --chown=node volto/pnpm-lock.yaml /app/pnpm-lock.yaml

RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
    set -e
    # The pnpm settings of this project (onlyBuiltDependencies, overrides) are
    # kept from its own package.json, not the builder's.
    python3 -c "import json; orig_data = json.load(open('package.json.temp')); data = json.load(open('package.json')); data['dependencies'].update(orig_data['dependencies']); data['pnpm'] = orig_data['pnpm']; json.dump(data, open('package.json', 'w'), indent=2)"
    rm package.json.temp
    sed -i 's#\.\./packages/#packages/#' pnpm-workspace.yaml pnpm-lock.yaml
    pnpm dlx mrs-developer missdev --no-config --fetch-https
    pnpm install && pnpm build:deps
    # The builder's `build:deps` builds Volto's packages only. The add-on
    # imports the core from its build.
    pnpm --filter @plone-collective/techevent build
    pnpm build
    # This is necessary because the build is trying to recreate the node_modules folder
    # by telling it to CI=1 it will just recreate them
    CI=1 pnpm install --prod
EOT

FROM plone/frontend-prod-config:${VOLTO_VERSION}

LABEL maintainer="PloneGov-BR <gov@plone.org.br>" \
      org.label-schema.name="tech-event-frontend" \
      org.label-schema.description="Tech Event Support for Plone frontend image." \
      org.label-schema.vendor="PloneGov-BR"

COPY --from=builder /app/ /app/

RUN <<EOT
    set -e
    CI=1 npm i -g corepack@latest && corepack enable pnpm
    CI=1 corepack use pnpm@10.20.0
    CI=1 corepack prepare pnpm@10.20.0 --activate
EOT
