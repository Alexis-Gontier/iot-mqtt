FROM node:26-slim
WORKDIR /app
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY afficheur.js .
ENV TZ=Europe/Paris
STOPSIGNAL SIGINT
ENTRYPOINT ["node", "afficheur.js"]
