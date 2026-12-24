# syntax=docker/dockerfile:1
# Build from the root of the repository: make -C backend build-image
ARG PLONE_VERSION=6.2.4
FROM plone/server-builder:${PLONE_VERSION} AS builder
ARG PLONE_VERSION

WORKDIR /app

# Add local code: the add-on, and the scripts of the app
COPY packages/collective-techevent /app/packages/collective-techevent
COPY backend/scripts /app/scripts

# Install the add-on with the Plone constraints, and pre-compile mo files
RUN <<EOT
    set -e
    bin/pip install uv
    bin/uv pip install -c https://dist.plone.org/release/${PLONE_VERSION}/constraints.txt /app/packages/collective-techevent
    bin/python /compile_mo.py
EOT

FROM plone/server-prod-config:${PLONE_VERSION}

LABEL maintainer="PloneGov-BR <gov@plone.org.br>" \
      org.label-schema.name="tech-event-backend" \
      org.label-schema.description="Tech Event for Plone backend image." \
      org.label-schema.vendor="PloneGov-BR"

# Copy /app from builder
COPY --from=builder /app /app

RUN <<EOT
    set -e
    ln -s /data /app/var
EOT
