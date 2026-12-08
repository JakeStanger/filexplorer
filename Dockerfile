FROM node:26-alpine3.25

RUN apk --no-cache upgrade && apk add pnpm curl

ENV HOSTNAME=0.0.0.0
ENV PORT=5000
ENV DATABASE_PATH=/data.db
ENV SERVE_DIRECTORY=/srv/http

WORKDIR /opt/filexplorer
COPY ./package.json package.json
COPY ./pnpm-lock.yaml ./pnpm-lock.yaml
COPY ./pnpm-workspace.yaml ./pnpm-workspace.yaml
RUN pnpm ci
COPY . .
RUN pnpm build

RUN mkdir -p /srv/http

EXPOSE 5000

ENTRYPOINT ["pnpm", "start"]

HEALTHCHECK CMD curl http://localhost:$PORT > /dev/null || exit 1
