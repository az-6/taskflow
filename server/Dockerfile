FROM node:20-slim

WORKDIR /app

# Install OpenSSL (fix Prisma warning)
RUN apt-get update -y && apt-get install -y openssl

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy application code
COPY src ./src

# Copy entry point
COPY src/server.js ./src/server.js

# Copy prisma schema
COPY prisma ./prisma

# Generate Prisma Client
RUN npx prisma generate

EXPOSE 5000

# Start application
CMD ["node", "src/server.js"]