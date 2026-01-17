# Doreen Portal - WiFi Billing System

Automated WiFi billing system using Raspberry Pi 5, MikroTik hEX lite, and M-Pesa integration.

## 🏗️ Architecture

- **Backend**: Node.js (Express) on Raspberry Pi 5 (192.168.88.10)
- **Router**: MikroTik hEX lite RouterOS v7 (192.168.88.1)
- **Database**: PostgreSQL 17
- **Payment Gateway**: M-Pesa STK Push
- **Connectivity**: Tailscale Funnel (https://pi-server.taild4cfa2.ts.net)

## 📋 Prerequisites

1. Raspberry Pi 5 with Debian/Raspbian OS
2. Node.js 18+ installed
3. PostgreSQL 17 running
4. MikroTik RouterOS v7 with REST API enabled
5. M-Pesa Developer Account (Safaricom Daraja API)
6. Tailscale installed and configured

## 🗄️ Database Setup

Create the PostgreSQL database and table:

```sql
CREATE DATABASE doreen_portal;

\c doreen_portal

CREATE TABLE mpesa_transactions (
    id SERIAL PRIMARY KEY,
    checkout_request_id VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    mac_address VARCHAR(17) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_checkout_request ON mpesa_transactions(checkout_request_id);
CREATE INDEX idx_mac_address ON mpesa_transactions(mac_address);
```

## 🚀 Installation

1. Clone the repository:
```bash
cd /home/pi
git clone <your-repo-url> doreen-portal
cd doreen-portal
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
nano .env
```

4. Configure `.env` with your credentials:
```env
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_PASSKEY=your_passkey
MPESA_SHORTCODE=174379
MPESA_ENVIRONMENT=sandbox
CALLBACK_URL=https://pi-server.taild4cfa2.ts.net/mpesa/callback
DATABASE_URL=postgresql://user:pass@localhost:5432/doreen_portal
MIKROTIK_URL=http://192.168.88.1
MIKROTIK_USER=admin
MIKROTIK_PASSWORD=your_password
PORT=3000
```

## 🐳 Docker Deployment (Recommended)

Build for ARM64:
```bash
docker build -t doreen-portal:latest .
```

Run container:
```bash
docker run -d \
  --name doreen-portal \
  -p 3000:3000 \
  --env-file .env \
  --restart unless-stopped \
  doreen-portal:latest
```

## 🔧 Manual Deployment

Start the application:
```bash
npm start
```

For production with PM2:
```bash
npm install -g pm2
pm2 start index.js --name doreen-portal
pm2 save
pm2 startup
```

## 🌐 MikroTik Configuration

1. Enable REST API:
```
/ip service set api-ssl disabled=no port=8729
/ip service set www-ssl disabled=no port=443
```

2. Create hotspot user profile:
```
/ip hotspot user profile add name=mpesa_user
```

3. Test REST API access:
```bash
curl -u admin:password http://192.168.88.1/rest/system/identity
```

## 📱 Usage

1. User connects to WiFi hotspot
2. Gets redirected to captive portal: `https://pi-server.taild4cfa2.ts.net/?mac=XX:XX:XX:XX:XX:XX`
3. Selects package (10 KES or 50 KES)
4. Enters M-Pesa phone number
5. Receives STK Push on phone
6. Enters M-Pesa PIN
7. Upon successful payment, MAC address is automatically activated on MikroTik

## 🔍 API Endpoints

### POST /pay
Initiates M-Pesa STK Push
```json
{
  "phone": "254712345678",
  "amount": 10,
  "mac": "D8:3A:DD:9B:B5:XX"
}
```

### POST /mpesa/callback
M-Pesa payment callback (internal use)

### GET /health
Health check endpoint

## 📊 Monitoring

Check logs:
```bash
# Docker
docker logs -f doreen-portal

# PM2
pm2 logs doreen-portal

# Direct
tail -f /var/log/doreen-portal.log
```

## 🔐 Security Notes

- Never commit `.env` file
- Use HTTPS only (Tailscale Funnel provides this)
- Change default MikroTik password
- Use strong PostgreSQL credentials
- Switch to production M-Pesa environment before launch

## 🐛 Troubleshooting

**M-Pesa callback not received:**
- Verify Tailscale Funnel is running: `tailscale status`
- Check firewall rules allow port 3000
- Confirm callback URL in Daraja portal

**MikroTik activation fails:**
- Verify REST API is enabled on MikroTik
- Check credentials in `.env`
- Test API manually with curl

**Database connection errors:**
- Verify PostgreSQL is running: `systemctl status postgresql`
- Check DATABASE_URL format
- Ensure database and table exist

## 📄 License

ISC

## 👨‍💻 Author

Xvira
