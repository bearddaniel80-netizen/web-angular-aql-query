# syntax=docker/dockerfile:1.7
# ---------- deps ----------
FROM node:22-alpine AS deps

WORKDIR /build

COPY package.json .

RUN --mount=type=cache,target=/root/.npm \
    npm install

# ---------- Common Git Stage ----------
FROM deps AS git-base

RUN --mount=type=cache,target=/var/cache/apt \
    apk update && \
    apk add git

# ----------- lib -------------

FROM git-base AS lib

ENV GIT_BASE=github.com/bearddaniel80-netizen

RUN git clone --depth=1 https://${GIT_BASE}/typescript-angular-lib.git /angular-lib

WORKDIR /build

RUN cp -R /angular-lib/dialogs .

RUN cp -R /angular-lib/dynamic-table .

RUN cp -R /angular-lib/carousel .

RUN cp -R /angular-lib/navigation .

# ---------- runtime ----------
FROM deps AS runtime

WORKDIR /app

COPY --from=deps /build/node_modules ./node_modules

COPY . .

COPY --from=lib /build src/app

CMD ["npm", "run", "dev"]