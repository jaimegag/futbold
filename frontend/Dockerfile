FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:8080
ARG VITE_TEAM_NAME=""
ARG VITE_TEAM_LOGO_URL=""
ARG VITE_CARD_TEMPLATE_URL=""
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_TEAM_NAME=$VITE_TEAM_NAME
ENV VITE_TEAM_LOGO_URL=$VITE_TEAM_LOGO_URL
ENV VITE_CARD_TEMPLATE_URL=$VITE_CARD_TEMPLATE_URL
RUN npm run build

FROM nginx:alpine AS runtime
# CVE-2026-140044 (HIGH): the base ships busybox, busybox-binsh and ssl_client 1.37.0-r31; Alpine v3.24 publishes 1.37.0-r35 (fixed in 1.37.0-r32).
# Drop this line once nginx:alpine ships busybox >= 1.37.0-r32.
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
