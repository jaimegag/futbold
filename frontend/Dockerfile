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
# CVE-2026-111497 (HIGH): the base ships brotli-libs 1.2.0-r1; Alpine v3.24 publishes 1.2.1-r0.
# CVE-2026-92392 (HIGH): the base ships curl and libcurl 8.22.0-r0; Alpine v3.24 publishes 8.23.0-r0.
# Drop this line once nginx:alpine ships brotli-libs >= 1.2.1-r0 AND curl/libcurl >= 8.23.0-r0.
RUN apk upgrade --no-cache brotli-libs curl libcurl
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
