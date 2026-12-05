FROM node:26.14.0-alpine

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install --global "pnpm@$(node -p 'require("./package.json").engines.pnpm')" \
    && pnpm install --prod --frozen-lockfile
COPY . .

EXPOSE 3000
CMD ["node", "index.ts"]
