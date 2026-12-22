FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# NEXT_PUBLIC_* di-inline waktu build, jadi tiap environment punya image sendiri
ARG NEXT_PUBLIC_API_URL_BENGKEL_KODING
ARG NEXT_PUBLIC_GETAPICLASSROOM_URL_BENGKEL_KODING
ARG NEXT_PUBLIC_API_LOGIN_WITH_GOOGLE
ARG NEXT_PUBLIC_IMAGE_DOMAINS
ARG NEXT_PUBLIC_RECAPTCHA_SITE_KEY
ARG NEXT_PUBLIC_REGISTER_SECRET
ARG NEXT_PUBLIC_ALUMNI_PORTAL_URL

COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
EXPOSE 3000
CMD ["node", "server.js"]
