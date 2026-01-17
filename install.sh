#!/bin/bash
# Installation script for Doreen Portal on fresh Raspberry Pi 5

set -e

echo "╔═══════════════════════════════════════════════════════╗"
echo "║    Doreen Portal - Automated Installation Script     ║"
echo "║           WiFi Billing System Setup                  ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check if running as pi user
if [ "$USER" != "pi" ]; then
    echo "⚠️  This script should be run as the 'pi' user"
    exit 1
fi

# Update system
echo "📦 Updating system packages..."
sudo apt-get update
sudo apt-get upgrade -y

# Install Node.js 18
echo "📦 Installing Node.js 18..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
node --version
npm --version

# Install Docker (if not already installed)
echo "🐳 Installing Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker pi
    rm get-docker.sh
    echo "✅ Docker installed. Please logout and login again for group changes to take effect."
fi

# Install Docker Compose
echo "🐳 Installing Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    sudo apt-get install -y docker-compose
fi

# Install PostgreSQL client tools
echo "🐘 Installing PostgreSQL client..."
sudo apt-get install -y postgresql-client

# Install Tailscale (if not already installed)
echo "🔒 Installing Tailscale..."
if ! command -v tailscale &> /dev/null; then
    curl -fsSL https://tailscale.com/install.sh | sh
    echo "✅ Tailscale installed. Please run: sudo tailscale up"
fi

# Create project directory
echo "📁 Creating project directory..."
cd /home/pi
mkdir -p doreen-portal
cd doreen-portal

# Check if .env exists
if [ ! -f .env ]; then
    echo ""
    echo "⚙️  Configuration needed!"
    echo "   Please create .env file with your credentials:"
    echo "   cp .env.example .env"
    echo "   nano .env"
    echo ""
fi

# Install Node.js dependencies
if [ -f package.json ]; then
    echo "📦 Installing Node.js dependencies..."
    npm install
fi

# Set up systemd service
echo "⚙️  Setting up systemd service..."
if [ -f doreen-portal.service ]; then
    sudo cp doreen-portal.service /etc/systemd/system/
    sudo systemctl daemon-reload
    echo "✅ Systemd service installed"
    echo "   Start with: sudo systemctl start doreen-portal"
    echo "   Enable on boot: sudo systemctl enable doreen-portal"
fi

# Configure static IP
echo ""
echo "🌐 Network Configuration"
echo "   Current IP: $(hostname -I | awk '{print $1}')"
echo "   Expected IP: 192.168.88.10"
echo ""
echo "   If not correct, configure static IP in /etc/dhcpcd.conf:"
echo "   interface eth0"
echo "   static ip_address=192.168.88.10/24"
echo "   static routers=192.168.88.1"
echo "   static domain_name_servers=8.8.8.8 8.8.4.4"
echo ""

# Enable Tailscale Funnel
echo "🔒 Tailscale Funnel Setup"
echo "   To enable HTTPS public access:"
echo "   sudo tailscale funnel 3000"
echo ""

echo "╔═══════════════════════════════════════════════════════╗"
echo "║             Installation Complete! 🎉                 ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo "1. Configure .env file: nano .env"
echo "2. Initialize database: npm run db:init"
echo "3. Start application: npm start"
echo "   OR with Docker: docker-compose up -d"
echo "4. Enable Tailscale Funnel: sudo tailscale funnel 3000"
echo "5. Configure MikroTik (see mikrotik-setup.txt)"
echo ""
echo "Test endpoints:"
echo "  - Health: curl http://localhost:3000/health"
echo "  - Frontend: http://192.168.88.10:3000"
echo ""
echo "For detailed setup, see SETUP.md"
echo ""
