FROM node:22-alpine AS builder

WORKDIR /app

COPY shared/teleshop-common-1.0.4.tgz ./shared/
COPY notification-service/package*.json ./notification-service/

WORKDIR /app/notification-service
RUN npm ci

COPY notification-service/ ./
RUN npm run prisma:generate && npm run build

FROM node:22-alpine AS runner

WORKDIR /app/notification-service
ENV NODE_ENV=production

COPY --from=builder /app/notification-service /app/notification-service

EXPOSE 3009
CMD ["sh", "-c", "npx prisma db push && node dist/index.js"]
