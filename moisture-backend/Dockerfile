FROM node:20
WORKDIR /app
COPY package*.json ./
COPY .env .env
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build
EXPOSE 8001
CMD ["node", "dist/server.js"]