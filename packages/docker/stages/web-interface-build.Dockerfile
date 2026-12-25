#############################
#### Web Interface Build ####
#############################
FROM node:24.24.0-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6 AS web-interface-build

WORKDIR /workspace

COPY packages/docker/build-package.json ./package.json
COPY ["apps/transmission/package.json", "apps/transmission/package.json"]

RUN npm install --ignore-scripts

COPY ["apps/transmission/index.html", "apps/transmission/index.html"]
COPY ["apps/transmission/tsconfig.web.json", "apps/transmission/tsconfig.web.json"]
COPY ["apps/transmission/vite.config.mts", "apps/transmission/vite.config.mts"]
COPY ["apps/transmission/mock-api.mts", "apps/transmission/mock-api.mts"]
COPY ["apps/transmission/src", "apps/transmission/src"]

RUN npm run build:web --workspace='transmission-vpn-app-transmission'
