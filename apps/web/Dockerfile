# Image de l'application web Next.js uniquement (sans apps/mobile).
# À construire depuis la racine du monorepo :
#   docker buildx build --platform linux/amd64 -f apps/web/Dockerfile .

# =================================================================
# Stage 1: Build Next.js
# =================================================================
FROM node:22-slim AS web-build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Le package-lock.json est commun au monorepo ; seules les dépendances du web sont installées.
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace=@gigs/web --include-workspace-root --no-audit --no-fund

COPY packages/shared packages/shared
COPY apps/web apps/web

# Adresse publique du site, figée dans les pages au moment du build.
ARG NEXT_PUBLIC_SITE_URL
RUN test -n "$NEXT_PUBLIC_SITE_URL" || { echo "Il manque --build-arg NEXT_PUBLIC_SITE_URL=https://..." >&2; exit 1; }
RUN NEXT_PUBLIC_SITE_URL="$NEXT_PUBLIC_SITE_URL" npm run build:web

# =================================================================
# Stage 2: Serveur Node
# =================================================================
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=8080

COPY --from=web-build /app/apps/web/.next/standalone ./
COPY --from=web-build /app/apps/web/.next/static ./apps/web/.next/static

USER node
EXPOSE 8080

# Le serveur lit PORT (fourni par Cloud Run) et GIGS_API_URL au démarrage.
CMD ["node", "apps/web/server.js"]
