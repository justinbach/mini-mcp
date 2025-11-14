# Dev Dockerfile for mini-mcp
# Using Debian-based Node for native module build compatibility (better-sqlite3)
FROM node:24-bullseye

# Install build tools for native deps
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install deps first (leverage Docker layer cache)
COPY package*.json ./
RUN npm install

# Copy the rest of the app
COPY . .

EXPOSE 3000

ENV NODE_ENV=development

# Default command uses nodemon for hot reload
CMD ["npm", "run", "dev"]
