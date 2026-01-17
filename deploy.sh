#!/bin/bash
# Quick deployment script for Doreen Portal on Raspberry Pi 5

set -e

echo "🚀 Starting Doreen Portal Deployment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "   Please copy .env.example to .env and configure it."
    exit 1
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down 2>/dev/null || true

# Build the image
echo "🏗️  Building Docker image for ARM64..."
docker-compose build --no-cache

# Start services
echo "🎬 Starting services..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check health
echo "🏥 Checking application health..."
curl -f http://localhost:3000/health || {
    echo "❌ Health check failed!"
    docker-compose logs
    exit 1
}

echo ""
echo "✅ Doreen Portal deployed successfully!"
echo ""
echo "📊 Service Status:"
docker-compose ps
echo ""
echo "🌐 Access URLs:"
echo "   - Local:     http://192.168.88.10:3000"
echo "   - Tailscale: https://pi-server.taild4cfa2.ts.net"
echo ""
echo "📝 View logs:"
echo "   docker-compose logs -f doreen-portal"
echo ""
