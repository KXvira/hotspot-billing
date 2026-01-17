
# 🌐 Doreen Portal - Complete Project Structure

```
doreen-portal/
│
├── 📱 Core Application
│   ├── index.js                     # Main Express server (M-Pesa + MikroTik integration)
│   ├── package.json                 # Dependencies & npm scripts
│   └── public/
│       └── index.html               # Mobile-responsive payment portal
│
├── 🗄️ Database
│   └── database.sql                 # PostgreSQL schema & initialization
│
├── ⚙️ Configuration
│   ├── .env.example                 # Environment variables template
│   ├── .gitignore                   # Git exclusions
│   └── .dockerignore                # Docker build exclusions
│
├── 🐳 Docker & Deployment
│   ├── Dockerfile                   # ARM64-optimized container image
│   ├── docker-compose.yml           # Multi-container orchestration
│   ├── deploy.sh                    # Automated deployment script
│   ├── install.sh                   # Fresh Pi installation script
│   └── doreen-portal.service        # systemd service file
│
├── 🧪 Testing & Utilities
│   ├── test.js                      # Automated test suite
│   └── cli.js                       # Command-line management tool
│
├── 🔧 MikroTik Configuration
│   ├── mikrotik-setup.txt           # Router configuration commands
│   └── mikrotik-login.html          # Custom hotspot login page
│
└── 📚 Documentation
    ├── README.md                    # Original readme
    ├── README-COMPLETE.md           # Comprehensive documentation
    ├── SETUP.md                     # Detailed setup guide
    ├── DEPLOYMENT-CHECKLIST.md      # Pre-deployment verification
    ├── FILE-SUMMARY.md              # File descriptions
    └── QUICK-REFERENCE.md           # Command cheat sheet
```

---

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Customer Journey                             │
└─────────────────────────────────────────────────────────────────────┘

1. CONNECT TO WIFI
   │
   ▼
┌──────────────────┐
│  MikroTik hEX    │  192.168.88.1
│  Hotspot Server  │  ────────────► Captures MAC Address
└─────┬────────────┘                Redirects to Payment Portal
      │
      │  http://192.168.88.10:3000/?mac=XX:XX:XX:XX:XX:XX
      │
      ▼
2. PAYMENT PORTAL
   │
   ▼
┌──────────────────────────────────────────────────────────────┐
│  Raspberry Pi 5 @ 192.168.88.10                              │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Doreen Portal (Express.js)                          │   │
│  │  ├─ Frontend: public/index.html                      │   │
│  │  ├─ Backend: index.js                                │   │
│  │  └─ Database: PostgreSQL (Docker)                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└───────────────────────────┬───────────────────────────────────┘
                            │
                            │  Customer enters phone & selects package
                            │
                            ▼
3. PAYMENT REQUEST
   │
   ▼
┌──────────────────────────────────────────────────────────────┐
│  POST /pay                                                    │
│  ├─ Generate M-Pesa OAuth token                              │
│  ├─ Trigger STK Push                                         │
│  └─ Store: checkout_request_id + mac_address → Database      │
└───────────────────────────┬───────────────────────────────────┘
                            │
                            │  STK Push sent to customer's phone
                            │
                            ▼
4. CUSTOMER PAYMENT
   │
   ▼
┌──────────────────────────────────────────────────────────────┐
│  Safaricom M-Pesa                                             │
│  ├─ Customer enters PIN on phone                             │
│  ├─ Payment processed                                        │
│  └─ Callback sent to Tailscale URL                          │
└───────────────────────────┬───────────────────────────────────┘
                            │
                            │  https://pi-server.taild4cfa2.ts.net/mpesa/callback
                            │
                            ▼
5. CALLBACK HANDLER
   │
   ▼
┌──────────────────────────────────────────────────────────────┐
│  POST /mpesa/callback                                         │
│  ├─ Verify payment success (ResultCode: 0)                   │
│  ├─ Lookup mac_address by checkout_request_id                │
│  ├─ Update transaction status → SUCCESS                      │
│  └─ Trigger MikroTik activation                              │
└───────────────────────────┬───────────────────────────────────┘
                            │
                            │  POST /rest/ip/hotspot/active/login
                            │
                            ▼
6. WIFI ACTIVATION
   │
   ▼
┌──────────────────────────────────────────────────────────────┐
│  MikroTik hEX lite                                            │
│  ├─ Receives REST API call with MAC address                  │
│  ├─ Authorizes device on hotspot                             │
│  └─ Customer gains internet access                           │
└───────────────────────────┬───────────────────────────────────┘
                            │
                            ▼
                   ✅ CUSTOMER ONLINE!
```

---

## 🔐 Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    Security Architecture                     │
└─────────────────────────────────────────────────────────────┘

1. NETWORK SECURITY
   ├─ Tailscale Funnel: HTTPS encrypted callbacks
   ├─ MikroTik Firewall: Only Pi (192.168.88.10) can access API
   └─ Walled Garden: Payment portal accessible without auth

2. APPLICATION SECURITY
   ├─ Docker: Non-root user execution
   ├─ Environment Variables: Secrets in .env (not in code)
   ├─ Input Validation: Phone numbers, amounts, MAC addresses
   └─ Error Handling: No sensitive data in error messages

3. DATABASE SECURITY
   ├─ PostgreSQL: Password-protected
   ├─ Connection: TLS/SSL support
   └─ User Permissions: Limited to doreen_user

4. API SECURITY
   ├─ M-Pesa: OAuth2 bearer tokens (short-lived)
   ├─ MikroTik: HTTP Basic Auth (admin credentials)
   └─ Callback Validation: Verify payload structure

5. SYSTEM SECURITY
   ├─ File Permissions: .env restricted to owner (600)
   ├─ Regular Updates: npm audit, apt-get upgrade
   └─ Logging: No passwords or secrets in logs
```

---

## 📊 Database Schema

```
┌─────────────────────────────────────────────────────────────┐
│              mpesa_transactions Table                        │
└─────────────────────────────────────────────────────────────┘

┌────────────────────────┬──────────────┬───────────────────┐
│ Column                 │ Type         │ Description       │
├────────────────────────┼──────────────┼───────────────────┤
│ id                     │ SERIAL       │ Primary Key       │
│ checkout_request_id    │ VARCHAR(255) │ M-Pesa Unique ID  │
│ phone_number           │ VARCHAR(15)  │ Customer Phone    │
│ amount                 │ NUMERIC      │ Payment Amount    │
│ mac_address            │ VARCHAR(17)  │ Device MAC        │
│ status                 │ VARCHAR(50)  │ Transaction State │
│ created_at             │ TIMESTAMP    │ Creation Time     │
│ updated_at             │ TIMESTAMP    │ Last Update       │
└────────────────────────┴──────────────┴───────────────────┘

Status Values:
  - PENDING: Payment initiated, awaiting callback
  - SUCCESS: Payment confirmed, device activated
  - FAILED: Payment failed or cancelled
  - PAID_BUT_ACTIVATION_FAILED: Payment OK, MikroTik error

Indexes:
  - idx_checkout_request_id (for callback lookups)
  - idx_mac_address (for analytics)
  - idx_status (for filtering)
  - idx_created_at (for time-based queries)
```

---

## 🚀 Deployment Strategies

```
┌─────────────────────────────────────────────────────────────┐
│                 Deployment Options                           │
└─────────────────────────────────────────────────────────────┘

OPTION 1: Direct Node.js
  ├─ npm install
  ├─ npm start
  └─ Use: Development/Testing

OPTION 2: Docker Standalone
  ├─ docker build -t doreen-portal .
  ├─ docker run -d --env-file .env -p 3000:3000 doreen-portal
  └─ Use: Production (single container)

OPTION 3: Docker Compose ⭐ RECOMMENDED
  ├─ docker-compose up -d
  ├─ Includes: App + PostgreSQL
  └─ Use: Production (full stack)

OPTION 4: systemd Service
  ├─ sudo cp doreen-portal.service /etc/systemd/system/
  ├─ sudo systemctl enable doreen-portal
  ├─ sudo systemctl start doreen-portal
  └─ Use: Production (native service, auto-start)

OPTION 5: Automated Script
  ├─ bash install.sh (first time)
  ├─ bash deploy.sh (updates)
  └─ Use: Quick deployment
```

---

## 🎯 Key Integration Points

```
┌─────────────────────────────────────────────────────────────┐
│                  External Integrations                       │
└─────────────────────────────────────────────────────────────┘

1. SAFARICOM DARAJA API
   Endpoint: https://api.safaricom.co.ke (production)
            https://sandbox.safaricom.co.ke (sandbox)
   
   Methods Used:
   ├─ GET  /oauth/v1/generate?grant_type=client_credentials
   │       → Get OAuth2 access token
   │
   └─ POST /mpesa/stkpush/v1/processrequest
           → Trigger M-Pesa STK Push payment

2. MIKROTIK REST API
   Endpoint: http://192.168.88.1/rest
   
   Methods Used:
   └─ POST /ip/hotspot/active/login
           → Authorize device by MAC address

3. POSTGRESQL DATABASE
   Host: 192.168.88.10:5432
   Database: doreen_portal
   
   Operations:
   ├─ INSERT: New transaction records
   ├─ SELECT: Lookup MAC by CheckoutRequestID
   └─ UPDATE: Transaction status changes

4. TAILSCALE FUNNEL
   URL: https://pi-server.taild4cfa2.ts.net
   
   Purpose:
   └─ HTTPS public endpoint for M-Pesa callbacks
```

---

## 📈 Scaling Considerations

```
┌─────────────────────────────────────────────────────────────┐
│              Future Scaling Options                          │
└─────────────────────────────────────────────────────────────┘

HORIZONTAL SCALING (Multiple Locations):
  ├─ Deploy separate Pi at each location
  ├─ Centralized PostgreSQL on cloud
  └─ Shared dashboard for all sites

VERTICAL SCALING (More Capacity):
  ├─ Upgrade to Raspberry Pi with more RAM
  ├─ Use external PostgreSQL server
  └─ Add Redis for caching

HIGH AVAILABILITY:
  ├─ Secondary Pi for failover
  ├─ PostgreSQL replication
  └─ Load balancer (HAProxy/Nginx)

FEATURES TO ADD:
  ├─ Admin dashboard (React/Vue.js)
  ├─ SMS notifications
  ├─ Package expiration tracking
  ├─ Multiple payment tiers
  ├─ Customer portal (check balance)
  └─ API for mobile apps
```

---

## 🎉 Success Metrics

```
┌─────────────────────────────────────────────────────────────┐
│                  What Success Looks Like                     │
└─────────────────────────────────────────────────────────────┘

✅ Payment Flow: < 30 seconds from STK Push to WiFi access
✅ Uptime: > 99.5% availability
✅ Success Rate: > 95% of payments result in activation
✅ Response Time: < 2 seconds for payment initiation
✅ Database: Zero downtime, daily backups
✅ Security: No exposed credentials, all HTTPS
✅ Monitoring: Real-time alerts for failures
✅ Documentation: Team can deploy without help
```

---

**Project Status: ✅ Production Ready**

Total Files: 22
Lines of Code: ~2,500+
Documentation Pages: 6
Test Coverage: Core functionality
Security: Hardened
