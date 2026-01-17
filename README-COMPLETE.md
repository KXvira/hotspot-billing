# 🌐 Doreen Portal - WiFi Billing System

<div align="center">

**Production-grade automated WiFi Billing System powered by M-Pesa and MikroTik**

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-ISC-yellow.svg)](LICENSE)

</div>

---

## 📋 Overview

Doreen Portal is a complete WiFi hotspot billing solution that seamlessly integrates:
- **Safaricom M-Pesa** (Daraja API) for payments
- **MikroTik RouterOS v7** for network access control
- **PostgreSQL 17** for transaction management
- **Tailscale Funnel** for secure public HTTPS access

Perfect for cafes, hotels, co-working spaces, or any venue offering paid WiFi access.

---

## 🎯 Key Features

✅ **Automated M-Pesa STK Push** - Customers pay directly from their phones  
✅ **Instant WiFi Activation** - Automatic MikroTik hotspot authorization  
✅ **Mobile-First Frontend** - Responsive payment portal  
✅ **Transaction Tracking** - Complete PostgreSQL audit trail  
✅ **Production Ready** - Docker support, health checks, error handling  
✅ **ARM64 Optimized** - Built for Raspberry Pi 5  

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Customer's Phone                         │
│  1. Connect to WiFi → 2. Redirected to Payment Portal       │
│  3. M-Pesa PIN Prompt → 4. Payment Confirmed                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│               Raspberry Pi 5 (192.168.88.10)                │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Doreen      │  │  PostgreSQL  │  │  Tailscale   │     │
│  │  Portal      │◄─┤  Database    │  │  Funnel      │     │
│  │  (Node.js)   │  │  (Docker)    │  │  (HTTPS)     │     │
│  └──────┬───────┘  └──────────────┘  └──────────────┘     │
└─────────┼────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│         MikroTik hEX lite (192.168.88.1)                    │
│         - Grants WiFi access via REST API                    │
│         - RouterOS v7 Hotspot                                │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│              Safaricom M-Pesa (Daraja API)                   │
│              - Processes payments                            │
│              - Sends callback to Tailscale URL               │
└─────────────────────────────────────────────────────────────┘
```

---

## ⚡ Quick Start

### Prerequisites

- Raspberry Pi 5 with Raspberry Pi OS (64-bit)
- MikroTik router (RouterOS v7) with REST API enabled
- PostgreSQL 17 (Docker recommended)
- Safaricom Daraja API credentials
- Tailscale account

### 1. Clone Repository

```bash
git clone <your-repo-url> doreen-portal
cd doreen-portal
```

### 2. Configure Environment

```bash
cp .env.example .env
nano .env
```

Update these critical values:
```env
DATABASE_URL=postgresql://user:password@192.168.88.10:5432/doreen_portal
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_PASSKEY=your_passkey
MIKROTIK_PASSWORD=your_password
```

### 3. Initialize Database

```bash
# If PostgreSQL is on the same machine
psql -f database.sql

# Or via Docker
docker exec -i postgres_container psql -U doreen_user -d doreen_portal < database.sql
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Start Application

**Option A: Direct Node.js**
```bash
npm start
```

**Option B: Docker (Recommended)**
```bash
npm run docker:build
npm run docker:run
```

**Option C: Docker Compose (With PostgreSQL)**
```bash
docker-compose up -d
```

### 6. Enable Tailscale Funnel

```bash
tailscale funnel 3000
```

Your app is now accessible at: `https://pi-server.taild4cfa2.ts.net`

---

## 🧪 Testing

Run the built-in test suite:

```bash
npm test
```

This will check:
- ✅ Health endpoint
- ✅ Frontend loading
- ✅ Database connectivity
- ✅ M-Pesa credentials
- ✅ MikroTik router access

---

## 📡 API Endpoints

### `POST /pay`
Initiates M-Pesa STK Push payment

**Request:**
```json
{
  "phone": "254712345678",
  "amount": 10,
  "mac": "AA:BB:CC:DD:EE:FF"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment request sent",
  "checkoutRequestID": "ws_CO_123456789"
}
```

### `POST /mpesa/callback`
Receives M-Pesa payment confirmation (called by Safaricom)

### `GET /health`
Health check endpoint

**Response:**
```json
{
  "status": "ok",
  "message": "Doreen Portal is running"
}
```

---

## 🔧 MikroTik Configuration

### Enable REST API

```routeros
/ip service
set api-ssl disabled=no
set api disabled=no
```

### Allow Pi Access

```routeros
/ip firewall filter
add chain=input src-address=192.168.88.10 dst-port=80 protocol=tcp action=accept
```

### Configure Hotspot Login Page

Update your hotspot's login page to redirect to:
```
http://192.168.88.10:3000/?mac=$(mac)
```

---

## 📊 Database Schema

```sql
mpesa_transactions
├── id (SERIAL PRIMARY KEY)
├── checkout_request_id (VARCHAR UNIQUE)
├── phone_number (VARCHAR)
├── amount (NUMERIC)
├── mac_address (VARCHAR)
├── status (VARCHAR) -- PENDING, SUCCESS, FAILED
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)
```

---

## 🐳 Docker Commands

```bash
# Build image for ARM64
npm run docker:build

# Run container
npm run docker:run

# View logs
npm run docker:logs

# Stop container
npm run docker:stop

# Using Docker Compose
npm run compose:up      # Start all services
npm run compose:down    # Stop all services
npm run compose:logs    # View logs
```

---

## 📂 Project Structure

```
doreen-portal/
├── index.js              # Main application (Express server)
├── database.sql          # PostgreSQL schema
├── package.json          # Dependencies and scripts
├── Dockerfile            # ARM64-optimized Docker image
├── docker-compose.yml    # Multi-container orchestration
├── deploy.sh             # Quick deployment script
├── test.js               # Test suite
├── .env.example          # Environment template
├── SETUP.md              # Detailed setup guide
├── README.md             # This file
└── public/
    └── index.html        # Payment portal frontend
```

---

## 🔒 Security Best Practices

- ✅ Never commit `.env` file to Git
- ✅ Use strong passwords for PostgreSQL and MikroTik
- ✅ Keep MikroTik firmware updated
- ✅ Enable MikroTik firewall rules
- ✅ Use HTTPS via Tailscale Funnel for M-Pesa callbacks
- ✅ Regularly run `npm audit fix`
- ✅ Monitor logs for suspicious activity
- ✅ Backup database regularly

---

## 🐛 Troubleshooting

### M-Pesa Callback Not Received

```bash
# Check Tailscale status
tailscale status

# Test callback endpoint
curl -X POST https://pi-server.taild4cfa2.ts.net/mpesa/callback \
  -H "Content-Type: application/json" \
  -d '{"Body":{"stkCallback":{"CheckoutRequestID":"test","ResultCode":0}}}'
```

### MikroTik Connection Failed

```bash
# Test router connectivity
ping 192.168.88.1

# Test REST API
curl -u admin:password http://192.168.88.1/rest/system/resource
```

### Database Connection Issues

```bash
# Test PostgreSQL
psql -h 192.168.88.10 -U doreen_user -d doreen_portal -c "SELECT NOW();"
```

**View application logs:**
```bash
docker logs -f doreen-portal
```

---

## 📈 Going to Production

1. **Update M-Pesa credentials** to production values
2. **Set environment** to production:
   ```env
   MPESA_ENVIRONMENT=production
   ```
3. **Configure backup** strategy for PostgreSQL
4. **Monitor logs** closely during first transactions
5. **Set up alerts** for failed payments or activations

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📄 License

ISC License - See LICENSE file for details

---

## 👨‍💻 Author

**Xvira**

---

## 🙏 Acknowledgments

- Safaricom Daraja API Team
- MikroTik Community
- Node.js & Express.js Communities

---

## 📞 Support

For issues and questions:
1. Check the [SETUP.md](SETUP.md) guide
2. Review application logs: `npm run docker:logs`
3. Run tests: `npm test`
4. Open an issue on GitHub

---

<div align="center">

**Built with ❤️ for Doreen Portal**

[Documentation](SETUP.md) • [Report Bug](../../issues) • [Request Feature](../../issues)

</div>
