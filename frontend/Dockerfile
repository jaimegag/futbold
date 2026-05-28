FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:8080
ARG VITE_TEAM_NAME=""
ARG VITE_TEAM_LOGO_URL=""
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_TEAM_NAME=$VITE_TEAM_NAME
ENV VITE_TEAM_LOGO_URL=$VITE_TEAM_LOGO_URL
RUN npm run build

FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/conf.d/default.conf.template
ENV PORT=8080
EXPOSE 8080
CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
