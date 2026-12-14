##### Stage 1: install dependencies #####
FROM docker.arvancloud.ir/node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./

# The committed lockfile resolves every tarball from the internal Nexus
# registry, which a server outside the company network cannot reach, so the URLs
# are rewritten to the registry used for this build. NPM_REGISTRY accepts a
# space-separated list and the first one that installs wins, which keeps the same
# Dockerfile usable on the office network and on a public host.
ARG NPM_REGISTRY=https://registry.npmjs.org
ARG NPM_STRICT_SSL=true
RUN cp package-lock.json /tmp/lock.orig.json \
 && for registry in $NPM_REGISTRY; do \
      registry="${registry%/}"; \
      echo "Installing dependencies from $registry"; \
      cp /tmp/lock.orig.json package-lock.json; \
      sed -i "s#https://nexus3.dotin.ir/repository/Dotin-NPM#${registry}#g" package-lock.json; \
      if npm ci --no-audit --no-fund --registry "$registry" --strict-ssl="$NPM_STRICT_SSL"; then \
        rm -f /tmp/lock.orig.json; \
        break; \
      fi; \
      rm -rf node_modules; \
    done \
 && test -d node_modules/next

##### Stage 2: build the app #####
FROM docker.arvancloud.ir/node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* values are inlined into the build output, so the public site URL
# has to arrive as a build arg (see docker-compose.yml `build.args`) and not only
# as a runtime environment variable.
ARG NEXT_PUBLIC_SITE_URL=https://mcu.ctrlspace.ir
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

##### Stage 3: run the app #####
FROM docker.arvancloud.ir/node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Everything `next start` needs: build output, runtime deps, config and static files.
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000 >/dev/null 2>&1 || exit 1

CMD ["npm", "start"]
