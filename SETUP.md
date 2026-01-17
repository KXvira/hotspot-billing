# Doreen Portal - Production Setup Guide

## 🎯 System Architecture

**Hardware:**
- Raspberry Pi 5 (Server) at `192.168.88.10`
- MikroTik hEX lite (RouterOS v7) at `192.168.88.1`

**Software Stack:**
- Node.js 18 (Express)
- PostgreSQL 17 (Docker via Coolify)
- Tailscale Funnel for HTTPS public access

---

## 📋 Prerequisites

1. **Raspberry Pi 5 Setup**
   - Raspberry Pi OS (64-bit)
   - Static IP: `192.168.88.10`
   - Tailscale installed and authenticated

2. **PostgreSQL 17 Database**
   - Running in Docker via Coolify
   - Accessible at `192.168.88.10:5432`

3. **MikroTik Router**
   - RouterOS v7
   - REST API enabled
   - Admin credentials configured

4. **Safaricom Daraja API**
   - Developer account at https://developer.safaricom.co.ke
   - Consumer Key, Consumer Secret, and Passkey

---

## 🚀 Installation Steps

### 1. Clone and Setup Project

```bash
cd /home/pi
git clone <your-repo-url> hotspot-billing
cd hotspot-billing
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

Update the following critical values:
- `DATABASE_URL`: Your PostgreSQL connection string
- `MPESA_CONSUMER_KEY`: From Daraja portal
- `MPESA_CONSUMER_SECRET`: From Daraja portal
- `MPESA_PASSKEY`: From Daraja portal
- `MPESA_SHORTCODE`: Your business shortcode
- `MPESA_ENVIRONMENT`: Set to `production` when going live
- `MIKROTIK_PASSWORD`: Your MikroTik admin password

### 3. Initialize Database

Connect to PostgreSQL and run the schema:

```bash
psql -h 192.168.88.10 -U doreen_user -d doreen_portal -f database.sql
```

Or via Docker:

```bash
docker exec -i <postgres-container-id> psql -U doreen_user -d doreen_portal < database.sql
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Test the Application Locally

```bash
npm start
```

Visit: http://192.168.88.10:3000

---

## 🐳 Docker Deployment (Recommended)

### Build for ARM64 (Raspberry Pi 5)

```bash
docker build -t doreen-portal:latest .
```

### Run Container

```bash
docker run -d \
  --name doreen-portal \
  --restart unless-stopped \
  -p 3000:3000 \
  --env-file .env \
  doreen-portal:latest
```

### View Logs

```bash
docker logs -f doreen-portal
```

### Stop/Restart Container

```bash
docker stop doreen-portal
docker start doreen-portal
```

---

## 🌐 Tailscale Funnel Setup

Enable Tailscale Funnel to expose port 3000 via HTTPS:

```bash
tailscale funnel 3000
```

This makes your app accessible at:
```
https://pi-server.taild4cfa2.ts.net/
```

**Important:** Update `CALLBACK_URL` in `.env` to match this URL.

---

## 🔧 MikroTik Configuration

### 1. Enable REST API

```routeros
/ip service
set api-ssl disabled=no
set api disabled=no
```

### 2. Create Firewall Rule (Allow Pi to Access API)

```routeros
/ip firewall filter
add chain=input src-address=192.168.88.10 dst-port=80 protocol=tcp action=accept comment="Allow Pi REST API Access"
```

### 3. Test REST API

From the Pi:

```bash
curl -u admin:your_password http://192.168.88.1/rest/system/resource
```

---

## 🧪 Testing the System

### 1. Test Health Endpoint

```bash
curl http://192.168.88.10:3000/health
```

Expected response:
```json
{"status":"ok","message":"Doreen Portal is running"}
```

### 2. Test Payment Flow

1. Connect a device to MikroTik Hotspot
2. Get redirected to captive portal
3. The URL should contain `?mac=XX:XX:XX:XX:XX:XX`
4. Open: `http://192.168.88.10:3000/?mac=D8:3A:DD:12:34:56`
5. Enter phone number and select package
6. Complete M-Pesa payment on your phone

### 3. Monitor Logs

```bash
docker logs -f doreen-portal
```

Look for:
- `STK Push sent for MAC: ...`
- `M-Pesa Callback received: ...`
- `✅ MikroTik activation SUCCESS for MAC: ...`

---

## 📊 Database Queries

### View all transactions:

```sql
SELECT * FROM mpesa_transactions ORDER BY created_at DESC LIMIT 10;
```

### Check today's revenue:

```sql
SELECT 
    COUNT(*) as transactions,
    SUM(amount) as revenue
FROM mpesa_transactions
WHERE DATE(created_at) = CURRENT_DATE AND status = 'SUCCESS';
```

### View failed activations:

```sql
SELECT * FROM mpesa_transactions WHERE status = 'PAID_BUT_ACTIVATION_FAILED';
```

---

## 🔒 Security Checklist

- [ ] Change default MikroTik admin password
- [ ] Use strong PostgreSQL password
- [ ] Keep `.env` file secure (never commit to Git)
- [ ] Enable MikroTik firewall rules
- [ ] Use HTTPS via Tailscale Funnel for M-Pesa callbacks
- [ ] Regularly update dependencies: `npm audit fix`
- [ ] Monitor logs for suspicious activity
- [ ] Backup database regularly

---

## 🐛 Troubleshooting

### M-Pesa Callback Not Received

1. Check Tailscale Funnel is running:
   ```bash
   tailscale status
   ```

2. Verify callback URL matches Tailscale URL

3. Test callback endpoint:
   ```bash
   curl -X POST https://pi-server.taild4cfa2.ts.net/mpesa/callback \
     -H "Content-Type: application/json" \
     -d '{"Body":{"stkCallback":{"CheckoutRequestID":"test123","ResultCode":0}}}'
   ```

### MikroTik Activation Fails

1. Verify MikroTik is reachable:
   ```bash
   ping 192.168.88.1
   ```

2. Test REST API manually:
   ```bash
   curl -u admin:password http://192.168.88.1/rest/system/resource
   ```

3. Check MikroTik logs:
   ```routeros
   /log print where topics~"hotspot"
   ```

### Database Connection Issues

1. Check PostgreSQL is running:
   ```bash
   docker ps | grep postgres
   ```

2. Test connection:
   ```bash
   psql -h 192.168.88.10 -U doreen_user -d doreen_portal -c "SELECT NOW();"
   ```

---

## 📞 Support

For issues, check logs first:
```bash
docker logs -f doreen-portal
```

Common log entries:
- `✅ MikroTik activation SUCCESS` - Everything working
- `❌ MikroTik API Error` - Check MikroTik connectivity
- `No transaction found for CheckoutRequestID` - Database issue

---

## 🔄 Updates and Maintenance

### Update Application

```bash
cd hotspot-billing
git pull
docker build -t doreen-portal:latest .
docker stop doreen-portal
docker rm doreen-portal
docker run -d --name doreen-portal --restart unless-stopped -p 3000:3000 --env-file .env doreen-portal:latest
```

### Backup Database

```bash
pg_dump -h 192.168.88.10 -U doreen_user doreen_portal > backup_$(date +%Y%m%d).sql
```

---

## 📈 Going to Production

1. **Update M-Pesa Environment**
   ```bash
   MPESA_ENVIRONMENT=production
   ```

2. **Use Production Credentials**
   - Update `MPESA_CONSUMER_KEY`
   - Update `MPESA_CONSUMER_SECRET`
   - Update `MPESA_PASSKEY`
   - Update `MPESA_SHORTCODE`

3. **Monitor First Transactions Closely**

4. **Set Up Monitoring** (Optional)
   - Consider using PM2 or a monitoring service

---

**Built with ❤️ for Doreen Portal**
