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
# CVE-2026-125350, CVE-2026-87636, CVE-2026-9947 (HIGH): the base (Alpine 3.24.4) ships libxslt 1.1.43-r3; Alpine v3.24 publishes 1.1.43-r4.
# CVE-2026-86144 (HIGH): the same base ships libxml2 2.13.9-r2; Alpine v3.24 publishes 2.13.9-r3.
# CVE-2026-140044 (HIGH): the same base ships busybox, busybox-binsh and ssl_client 1.37.0-r31; Alpine v3.24 publishes 1.37.0-r32.
# Drop each package from this line once nginx:alpine ships libxslt >= 1.1.43-r4, libxml2 >= 2.13.9-r3 and busybox >= 1.37.0-r32.
RUN apk upgrade --no-cache libxslt libxml2 busybox busybox-binsh ssl_client
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
