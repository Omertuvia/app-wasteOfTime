FROM node:22-alpine

# Patch Alpine's own packages (busybox, openssl, ...) to their latest fixed versions.
# Remove npm, npx, corepack and yarn: the app has no dependencies and only runs `node server.js`,
# so they're unused at runtime and only add vulnerabilities for the image scan to flag.
# checking pipeline, remove line after
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /opt/yarn-v* \
           /usr/local/bin/npm /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg \
           /root/.npm /tmp/*

WORKDIR /app
COPY package.json version.txt server.js ./
COPY public ./public

ENV PORT=8080 \
    NODE_ENV=production

EXPOSE 8080
USER node

# Uses $PORT so the check still works if the port is overridden with -e PORT=...
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:${PORT}/health || exit 1

CMD ["node", "server.js"]
