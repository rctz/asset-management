# Multi-stage build for ARM64 (Raspberry Pi 5)
FROM oven/bun:1 AS base
WORKDIR /app

# Dependencies stage
FROM base AS install
RUN mkdir -p /temp/deps
COPY package.json /temp/deps/
RUN cd /temp/deps && bun install --frozen-lockfile
RUN mv /temp/deps/node_modules /app/node_modules

# Build stage
FROM base AS build
COPY --from=install /app/node_modules /app/node_modules
COPY . .
RUN bun run build

# Production stage
FROM base AS release
ENV NODE_ENV=production
ENV TZ=Asia/Bangkok

# Install system dependencies for sharp
RUN apt-get update && apt-get install -y \
    libvips-dev \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/dist /app/dist
COPY --from=install /app/node_modules /app/node_modules
COPY package.json /app/

# Create uploads directories
RUN mkdir -p /app/uploads/items /app/uploads/thumbnails

EXPOSE 3000

CMD ["bun", "run", "dist/index.js"]
