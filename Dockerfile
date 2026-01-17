# Multi-stage Dockerfile for Doreen Portal (ARM64 - Raspberry Pi 5)
# Production-ready build optimized for Debian Bullseye

# Stage 1: Build dependencies
FROM node:18-bullseye-slim AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Stage 2: Production image
FROM node:18-bullseye-slim

# Install additional security updates and clean up
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Create non-root user for security
RUN useradd -r -u 1001 -g node nodeapp

# Set working directory
WORKDIR /app

# Copy node_modules from builder stage
COPY --from=builder --chown=nodeapp:node /app/node_modules ./node_modules

# Copy application files
COPY --chown=nodeapp:node . .

# Create public directory if it doesn't exist
RUN mkdir -p public

# Switch to non-root user
USER nodeapp

# Expose port 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "index.js"]
