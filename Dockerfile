# build
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY proto ./proto
COPY ca ./ca
COPY src ./src
RUN npm run build

# runtime
FROM node:22-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/proto ./proto
COPY --from=build /app/ca ./ca
COPY src/views ./views
USER 10030
EXPOSE 8080
CMD ["node", "dist/main.js"]