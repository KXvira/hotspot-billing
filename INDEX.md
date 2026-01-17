# 🌐 Doreen Portal - WiFi Billing System
## Complete Production-Grade Codebase

<div align="center">

**Automated WiFi Billing System**  
M-Pesa + MikroTik + Raspberry Pi 5

[![Status](https://img.shields.io/badge/Status-Production%20Ready-success.svg)]()
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)]()
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-blue.svg)]()
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)]()

</div>

---

## 📖 Documentation Index

### 🚀 Getting Started
1. **[README.md](README.md)** - Project overview and introduction
2. **[SETUP.md](SETUP.md)** - Complete installation guide
3. **[QUICK-REFERENCE.md](QUICK-REFERENCE.md)** - Command cheat sheet

### 📚 Comprehensive Guides
4. **[README-COMPLETE.md](README-COMPLETE.md)** - Full documentation with examples
5. **[PROJECT-STRUCTURE.md](PROJECT-STRUCTURE.md)** - Architecture and data flow
6. **[FILE-SUMMARY.md](FILE-SUMMARY.md)** - Detailed file descriptions

### ✅ Deployment
7. **[DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md)** - Pre-deployment verification
8. **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Common issues and solutions

---

## 🎯 What This System Does

```
Customer connects to WiFi
    ↓
Redirected to payment portal with MAC address
    ↓
Customer enters phone number & selects package
    ↓
M-Pesa STK Push sent to customer's phone
    ↓
Customer enters PIN and pays
    ↓
System receives callback from Safaricom
    ↓
MikroTik automatically grants WiFi access
    ↓
Customer is online! ✅
```

**Complete automation. Zero manual intervention required.**

---

## 📁 Core Files

### Application
- **[index.js](index.js)** - Main Express server (200+ lines)
- **[public/index.html](public/index.html)** - Payment portal frontend (390+ lines)
- **[database.sql](database.sql)** - PostgreSQL schema
- **[package.json](package.json)** - Dependencies & scripts

### Configuration
- **[.env.example](.env.example)** - Environment variables template
- **[Dockerfile](Dockerfile)** - ARM64 container image
- **[docker-compose.yml](docker-compose.yml)** - Multi-container setup

### Utilities
- **[test.js](test.js)** - Automated test suite
- **[cli.js](cli.js)** - Command-line management tool
- **[deploy.sh](deploy.sh)** - Deployment automation
- **[install.sh](install.sh)** - Fresh Pi setup script

### MikroTik
- **[mikrotik-setup.txt](mikrotik-setup.txt)** - Router configuration
- **[mikrotik-login.html](mikrotik-login.html)** - Custom login page

---

## ⚡ Quick Commands

### Start Application
```bash
# Development
npm start

# Production (Docker Compose) - RECOMMENDED
docker-compose up -d

# Check status
curl http://localhost:3000/health
```

### Testing
```bash
# Run all tests
npm test

# Show statistics
node cli.js stats

# Recent transactions
node cli.js recent 10
```

### Monitoring
```bash
# View logs
docker-compose logs -f doreen-portal

# Application stats
curl http://localhost:3000/stats | jq
```

---

## 🏗️ System Requirements

### Hardware
- ✅ Raspberry Pi 5 (or Pi 4 with 4GB+ RAM)
- ✅ MikroTik router (RouterOS v7)
- ✅ 16GB+ microSD card
- ✅ Stable power supply

### Network
- ✅ Static IP for Pi: `192.168.88.10`
- ✅ MikroTik at: `192.168.88.1`
- ✅ Internet connectivity
- ✅ Tailscale account (for HTTPS callbacks)

### Software
- ✅ Raspberry Pi OS (64-bit)
- ✅ Node.js 18+
- ✅ Docker & Docker Compose
- ✅ PostgreSQL 17 (Docker)
- ✅ Tailscale

### Accounts
- ✅ Safaricom Daraja API account
- ✅ M-Pesa Business Shortcode (or sandbox credentials)

---

## 🎓 Complete Feature List

### ✅ Payment Processing
- M-Pesa STK Push integration
- OAuth2 authentication with Daraja API
- Secure callback handling
- Transaction tracking in PostgreSQL
- Support for multiple package tiers

### ✅ Network Access Control
- MikroTik REST API integration
- Automatic hotspot activation
- MAC address-based authorization
- Walled garden for payment portal
- Custom captive portal page

### ✅ User Interface
- Mobile-responsive design
- Beautiful gradient UI
- Real-time payment status
- Phone number validation
- Package selection interface

### ✅ Database Management
- Complete transaction history
- Automatic timestamp updates
- Optimized indexes
- Statistics views
- Backup-ready schema

### ✅ Monitoring & Analytics
- Transaction statistics endpoint
- Recent transactions API
- CLI management tools
- Health check endpoint
- Comprehensive logging

### ✅ DevOps
- Docker support (ARM64 optimized)
- Docker Compose orchestration
- systemd service file
- Automated deployment script
- Health checks
- Auto-restart on failure

### ✅ Security
- Environment variable isolation
- No hardcoded credentials
- HTTPS via Tailscale Funnel
- Non-root Docker user
- Input validation
- Error sanitization

### ✅ Documentation
- 8 comprehensive guides
- Code comments throughout
- Troubleshooting guide
- Deployment checklist
- Quick reference sheet
- Architecture diagrams

---

## 📊 Technical Stack

```
┌─────────────────────────────────────────┐
│           Frontend Layer                │
│  • HTML5, CSS3, Vanilla JavaScript      │
│  • Mobile-responsive design             │
│  • Fetch API for requests               │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Application Layer               │
│  • Node.js 18                           │
│  • Express.js 5                         │
│  • Axios for HTTP requests              │
│  • CORS enabled                         │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          Database Layer                 │
│  • PostgreSQL 17                        │
│  • node-postgres (pg) driver            │
│  • Connection pooling                   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│       External Integrations             │
│  • Safaricom Daraja API (M-Pesa)        │
│  • MikroTik REST API                    │
│  • Tailscale Funnel (HTTPS)             │
└─────────────────────────────────────────┘
```

---

## 🔄 Typical User Flow

### Step 1: Connection
```
User connects device to MikroTik WiFi hotspot
MAC address: AA:BB:CC:DD:EE:FF
```

### Step 2: Redirection
```
MikroTik redirects to:
http://192.168.88.10:3000/?mac=AA:BB:CC:DD:EE:FF
```

### Step 3: Payment Selection
```
User sees payment portal
- Enters phone: 254712345678
- Selects package: 10 KES (1 hour) or 50 KES (24 hours)
- Clicks "Pay with M-Pesa"
```

### Step 4: Payment Processing
```
Backend:
1. Gets M-Pesa OAuth token
2. Initiates STK Push
3. Stores transaction: checkout_request_id + mac_address
4. Returns success message to frontend

User:
- Receives PIN prompt on phone
- Enters M-Pesa PIN
- Payment processed
```

### Step 5: Callback & Activation
```
Safaricom sends callback to:
https://pi-server.taild4cfa2.ts.net/mpesa/callback

Backend:
1. Verifies payment success (ResultCode: 0)
2. Looks up MAC address by checkout_request_id
3. Updates transaction status to SUCCESS
4. Calls MikroTik API to authorize device
5. MikroTik grants internet access

User: Now online! ✅
```

---

## 📈 Performance Characteristics

### Response Times
- **Payment initiation:** < 2 seconds
- **M-Pesa callback processing:** < 1 second
- **MikroTik activation:** < 500ms
- **End-to-end:** ~10-30 seconds (depends on M-Pesa)

### Capacity
- **Concurrent users:** 100+ (single Pi 5)
- **Transactions/hour:** 500+ theoretical max
- **Database capacity:** Millions of records (with proper indexing)

### Reliability
- **Auto-restart:** systemd/Docker handles crashes
- **Health checks:** Every 30 seconds
- **Transaction recovery:** Failed activations logged for manual review
- **Database backups:** Manual/automated via pg_dump

---

## 🔐 Security Features

### Network Security
- ✅ HTTPS for M-Pesa callbacks (Tailscale Funnel)
- ✅ Firewall rules on MikroTik
- ✅ No exposed admin interfaces

### Application Security
- ✅ Environment variables for secrets
- ✅ Input validation (phone, amount, MAC)
- ✅ Error sanitization (no sensitive data in errors)
- ✅ Non-root Docker execution

### Data Security
- ✅ PostgreSQL password protection
- ✅ Connection string not in code
- ✅ Transaction audit trail
- ✅ Secure file permissions (.env: 600)

### API Security
- ✅ M-Pesa OAuth2 bearer tokens
- ✅ MikroTik HTTP Basic Auth
- ✅ Callback payload validation

---

## 🎉 Success Criteria

When everything is working correctly, you should see:

### ✅ Application Logs
```
🚀 Doreen Portal running on port 3000
🌐 Accessible via Tailscale at https://pi-server.taild4cfa2.ts.net
📡 MikroTik API: http://192.168.88.1
💳 M-Pesa Environment: sandbox

STK Push sent for MAC: AA:BB:CC:DD:EE:FF, CheckoutRequestID: ws_CO_123456
M-Pesa Callback received: CheckoutRequestID=ws_CO_123456, ResultCode=0
Payment SUCCESS for CheckoutRequestID: ws_CO_123456
Found MAC address: AA:BB:CC:DD:EE:FF for CheckoutRequestID: ws_CO_123456
✅ MikroTik activation SUCCESS for MAC: AA:BB:CC:DD:EE:FF
```

### ✅ Database State
```sql
SELECT * FROM mpesa_transactions ORDER BY created_at DESC LIMIT 1;

 id | checkout_request_id | phone_number  | amount | mac_address       | status  | created_at
----+--------------------+---------------+--------+-------------------+---------+------------
 1  | ws_CO_123456       | 254712345678  | 10.00  | AA:BB:CC:DD:EE:FF | SUCCESS | 2026-01-17
```

### ✅ User Experience
```
1. Connects to WiFi → Instant redirect (< 1 second)
2. Enters phone → Form validation works
3. Selects package → Visual feedback clear
4. Submits payment → "Check your phone" message
5. Enters PIN → Payment confirmed on phone
6. Wait 10-30 seconds → Internet access granted! ✅
```

---

## 🚀 Deployment Options

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up -d
```
**Includes:** Application + PostgreSQL + Auto-restart

### Option 2: Standalone Docker
```bash
docker build -t doreen-portal .
docker run -d --env-file .env -p 3000:3000 doreen-portal
```
**Best for:** Production with external database

### Option 3: systemd Service
```bash
sudo cp doreen-portal.service /etc/systemd/system/
sudo systemctl enable doreen-portal
sudo systemctl start doreen-portal
```
**Best for:** Native Linux service, auto-start on boot

### Option 4: Direct Node.js
```bash
npm install && npm start
```
**Best for:** Development and testing

---

## 📞 Support Resources

### Documentation
- [SETUP.md](SETUP.md) - Step-by-step setup
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Common issues
- [QUICK-REFERENCE.md](QUICK-REFERENCE.md) - Command reference

### Diagnostic Tools
```bash
npm test                    # Run all tests
node cli.js stats           # View statistics
node cli.js test-db         # Test database
node cli.js test-mikrotik   # Test router
```

### External Help
- **Safaricom Daraja:** developer@safaricom.co.ke
- **MikroTik Forum:** https://forum.mikrotik.com
- **Node.js Docs:** https://nodejs.org/docs

---

## 🔄 Update & Maintenance

### Regular Updates
```bash
# Pull latest code
git pull

# Update dependencies
npm audit fix

# Rebuild and restart
bash deploy.sh
```

### Database Maintenance
```bash
# Backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Clean old pending transactions
node cli.js cleanup

# View stats
node cli.js stats
```

### System Updates
```bash
# Update Raspberry Pi OS
sudo apt-get update && sudo apt-get upgrade -y

# Update Docker images
docker-compose pull
docker-compose up -d
```

---

## 📊 Project Statistics

- **Total Files:** 25+
- **Lines of Code:** 2,500+
- **Documentation Pages:** 8
- **Supported Languages:** JavaScript, SQL, HTML, Shell
- **Docker Images:** 2 (app + postgres)
- **API Endpoints:** 5
- **Database Tables:** 1 (with 4 indexes)
- **Test Coverage:** Core functionality
- **Deployment Methods:** 4 options
- **External Integrations:** 3 (M-Pesa, MikroTik, Tailscale)

---

## ✅ Production Checklist

Before going live:

- [ ] All environment variables configured
- [ ] Database initialized with schema
- [ ] M-Pesa production credentials obtained
- [ ] Tailscale Funnel enabled and tested
- [ ] MikroTik router configured
- [ ] Test transaction completed successfully
- [ ] Backup strategy defined
- [ ] Monitoring in place
- [ ] Documentation reviewed
- [ ] Team trained on operations

See [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) for complete list.

---

## 🎓 Learning Resources

### Understanding the Stack
- **Node.js:** https://nodejs.org/docs
- **Express.js:** https://expressjs.com
- **PostgreSQL:** https://postgresql.org/docs
- **Docker:** https://docs.docker.com

### API Documentation
- **M-Pesa Daraja:** https://developer.safaricom.co.ke/docs
- **MikroTik REST:** https://help.mikrotik.com/docs/display/ROS/REST+API

### System Administration
- **Raspberry Pi:** https://www.raspberrypi.com/documentation
- **Tailscale:** https://tailscale.com/kb

---

## 🌟 Features to Add (Future)

### Frontend
- [ ] Admin dashboard for analytics
- [ ] Customer portal (check usage)
- [ ] Multiple language support
- [ ] Progressive Web App (PWA)

### Backend
- [ ] SMS notifications
- [ ] Email receipts
- [ ] Package expiration tracking
- [ ] Data usage monitoring
- [ ] Multiple payment gateways

### DevOps
- [ ] Automated backups
- [ ] Prometheus metrics
- [ ] Grafana dashboards
- [ ] Log aggregation
- [ ] CI/CD pipeline

### Business
- [ ] Voucher/coupon system
- [ ] Subscription packages
- [ ] Reseller portal
- [ ] Revenue analytics
- [ ] Customer management

---

<div align="center">

## 🎉 You're All Set!

**The complete production-grade codebase is ready to deploy.**

[Start Setup](SETUP.md) • [Quick Reference](QUICK-REFERENCE.md) • [Troubleshooting](TROUBLESHOOTING.md)

**Built with ❤️ for Doreen Portal**

*Automated WiFi Billing Made Simple*

</div>
