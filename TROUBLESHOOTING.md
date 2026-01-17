# 🔧 Doreen Portal - Troubleshooting Guide

## 🚨 Common Issues & Solutions

---

## 1. Application Won't Start

### Symptoms
- `npm start` fails
- Docker container exits immediately
- "Port already in use" error

### Solutions

**Check if port 3000 is in use:**
```bash
# Linux/Mac
sudo netstat -tulpn | grep 3000

# Windows
netstat -ano | findstr :3000
```

**Kill process using port 3000:**
```bash
# Linux/Mac
sudo kill -9 $(lsof -ti:3000)

# Windows (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Check environment variables:**
```bash
# Verify .env exists
ls -la .env

# Check required variables
grep -E "DATABASE_URL|MPESA_|MIKROTIK_" .env
```

**View detailed error logs:**
```bash
# Direct Node.js
NODE_ENV=development npm start

# Docker
docker logs doreen-portal

# Docker Compose
docker-compose logs doreen-portal
```

---

## 2. Database Connection Failed

### Symptoms
- "connect ECONNREFUSED"
- "password authentication failed"
- "database does not exist"

### Solutions

**Test database connectivity:**
```bash
# Test connection
psql -h 192.168.88.10 -U doreen_user -d doreen_portal -c "SELECT NOW();"

# Using CLI tool
node cli.js test-db
```

**Check PostgreSQL is running:**
```bash
# Docker
docker ps | grep postgres

# If not running
docker start doreen-postgres

# Check logs
docker logs doreen-postgres
```

**Verify credentials:**
```bash
# Check DATABASE_URL format
echo $DATABASE_URL
# Should be: postgresql://user:password@host:port/database
```

**Recreate database:**
```sql
-- Connect as superuser
sudo -u postgres psql

-- Drop and recreate
DROP DATABASE IF EXISTS doreen_portal;
CREATE DATABASE doreen_portal;

-- Create user
CREATE USER doreen_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE doreen_portal TO doreen_user;

-- Initialize schema
\c doreen_portal
\i database.sql
```

**Check firewall:**
```bash
# Allow PostgreSQL port
sudo ufw allow 5432/tcp

# Test from Pi
telnet 192.168.88.10 5432
```

---

## 3. M-Pesa STK Push Not Received

### Symptoms
- Payment request succeeds but no PIN prompt on phone
- "Invalid Access Token" error
- "Merchant not configured correctly"

### Solutions

**Verify M-Pesa credentials:**
```bash
# Check .env file
grep MPESA_ .env

# Ensure no quotes or extra spaces
# ❌ MPESA_CONSUMER_KEY="abc123"
# ✅ MPESA_CONSUMER_KEY=abc123
```

**Test OAuth token generation:**
```bash
# Test credentials
curl -u $MPESA_CONSUMER_KEY:$MPESA_CONSUMER_SECRET \
  https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
```

**Check phone number format:**
```
✅ 254712345678 (correct)
❌ 0712345678 (missing country code)
❌ +254712345678 (no plus sign)
❌ 254 712 345 678 (no spaces)
```

**Verify environment:**
```bash
# Sandbox vs Production
echo $MPESA_ENVIRONMENT

# Sandbox: Use test credentials
# Production: Requires go-live approval
```

**Check application logs:**
```bash
docker logs -f doreen-portal | grep -i mpesa
```

**Common M-Pesa Error Codes:**
```
1 - Insufficient Balance
2 - Less Than Minimum Amount
4 - Amount Exceeds Maximum
5 - Transaction Not Permitted
17 - Invalid Shortcode
26 - System Busy, Try Again
2001 - Invalid Credentials
```

---

## 4. M-Pesa Callback Not Received

### Symptoms
- Payment successful but WiFi not activated
- "No transaction found for CheckoutRequestID"
- Callback never reaches server

### Solutions

**Verify Tailscale Funnel is running:**
```bash
# Check status
tailscale funnel status

# Should show: https://pi-server.taild4cfa2.ts.net (port 3000)

# If not running
sudo tailscale funnel 3000
```

**Test callback endpoint publicly:**
```bash
# From external device (phone/laptop)
curl https://pi-server.taild4cfa2.ts.net/health
```

**Verify CALLBACK_URL matches:**
```bash
# Check .env
grep CALLBACK_URL .env

# Should be: https://pi-server.taild4cfa2.ts.net/mpesa/callback
```

**Test callback manually:**
```bash
curl -X POST https://pi-server.taild4cfa2.ts.net/mpesa/callback \
  -H "Content-Type: application/json" \
  -d '{
    "Body": {
      "stkCallback": {
        "CheckoutRequestID": "test123",
        "ResultCode": 0
      }
    }
  }'
```

**Check firewall:**
```bash
# Ensure port 3000 is accessible
sudo ufw status

# Allow if needed
sudo ufw allow 3000/tcp
```

**Monitor callback in real-time:**
```bash
# Watch logs
docker logs -f doreen-portal | grep callback
```

---

## 5. MikroTik Activation Failed

### Symptoms
- Payment successful, callback received, but WiFi not activated
- "MikroTik API Error" in logs
- Status: PAID_BUT_ACTIVATION_FAILED

### Solutions

**Test MikroTik connectivity:**
```bash
# Ping router
ping -c 3 192.168.88.1

# Test REST API
node cli.js test-mikrotik

# Manual API test
curl -u admin:password http://192.168.88.1/rest/system/resource
```

**Verify REST API is enabled:**
```routeros
# From MikroTik terminal
/ip service print

# API should show: enabled=yes
# If not:
/ip service set api disabled=no
```

**Check firewall rules:**
```routeros
# From MikroTik terminal
/ip firewall filter print where dst-port=80

# Should allow 192.168.88.10
# If not, add rule:
/ip firewall filter add \
  chain=input \
  src-address=192.168.88.10 \
  dst-port=80 \
  protocol=tcp \
  action=accept
```

**Test activation manually:**
```bash
curl -u admin:password \
  -X POST http://192.168.88.1/rest/ip/hotspot/active/login \
  -H "Content-Type: application/json" \
  -d '{
    "user": "test",
    "mac-address": "AA:BB:CC:DD:EE:FF"
  }'
```

**Check MikroTik logs:**
```routeros
/log print where topics~"hotspot|api"
```

**Verify credentials:**
```bash
# Check .env
grep MIKROTIK_ .env

# Test credentials
curl -u $MIKROTIK_USER:$MIKROTIK_PASSWORD \
  http://192.168.88.1/rest/system/identity
```

---

## 6. Frontend Not Loading

### Symptoms
- Blank page
- "Cannot GET /"
- Static files not found

### Solutions

**Verify public directory exists:**
```bash
ls -la public/
# Should contain: index.html
```

**Check static file middleware:**
```bash
# In index.js, should have:
# app.use(express.static('public'));
```

**Test direct file access:**
```bash
curl http://localhost:3000/
curl http://localhost:3000/index.html
```

**Check browser console:**
- Press F12
- Look for JavaScript errors
- Check Network tab for failed requests

**Clear browser cache:**
- Ctrl + Shift + R (hard refresh)
- Or clear cache in browser settings

---

## 7. MAC Address Not Detected

### Symptoms
- "MAC not detected" shown on page
- URL doesn't contain ?mac= parameter

### Solutions

**Check MikroTik hotspot configuration:**
```routeros
# Verify hotspot is running
/ip hotspot print

# Check login page redirects to:
# http://192.168.88.10:3000/?mac=$(mac)
```

**Test with manual MAC:**
```
http://192.168.88.10:3000/?mac=AA:BB:CC:DD:EE:FF
```

**Upload custom login page:**
1. Use [mikrotik-login.html](mikrotik-login.html)
2. Upload to MikroTik: Files > Upload
3. Set as hotspot login page

**Check walled garden:**
```routeros
# Allow access to payment portal
/ip hotspot walled-garden print
/ip hotspot walled-garden add dst-host=192.168.88.10 action=accept
```

---

## 8. Transaction Stuck in PENDING

### Symptoms
- Transactions remain PENDING for hours
- No callback received
- Customer paid but not activated

### Solutions

**Check M-Pesa callback URL:**
```bash
# Verify it's publicly accessible
curl https://pi-server.taild4cfa2.ts.net/health
```

**Manual cleanup:**
```bash
# Clean transactions older than 5 minutes
node cli.js cleanup
```

**Database query:**
```sql
-- Find stuck transactions
SELECT * FROM mpesa_transactions 
WHERE status = 'PENDING' 
AND created_at < NOW() - INTERVAL '5 minutes';

-- Manually update if payment was confirmed
UPDATE mpesa_transactions 
SET status = 'SUCCESS' 
WHERE checkout_request_id = 'ws_CO_XXXX';
```

**Check Safaricom dashboard:**
- Login to https://developer.safaricom.co.ke
- Check test cases / transaction history
- Verify callback was sent

---

## 9. Docker Container Keeps Restarting

### Symptoms
- `docker ps` shows container restarting
- Container exits after a few seconds

### Solutions

**Check logs:**
```bash
docker logs doreen-portal --tail 100
```

**Common causes:**
```bash
# 1. Missing .env file
ls -la .env

# 2. Database connection failed
node cli.js test-db

# 3. Port already in use
sudo netstat -tulpn | grep 3000

# 4. Syntax error in code
node index.js
```

**Disable restart policy for debugging:**
```bash
docker run -it --rm \
  --env-file .env \
  -p 3000:3000 \
  doreen-portal:latest
```

**Check health:**
```bash
docker inspect doreen-portal | grep -A 10 Health
```

---

## 10. High Memory/CPU Usage

### Symptoms
- Pi becomes slow
- Application unresponsive
- Out of memory errors

### Solutions

**Monitor resources:**
```bash
# System resources
htop

# Docker stats
docker stats doreen-portal

# Disk space
df -h
```

**Check for memory leaks:**
```bash
# Restart application
docker-compose restart doreen-portal

# Check logs for errors
docker logs doreen-portal | grep -i error
```

**Database optimization:**
```sql
-- Vacuum database
VACUUM ANALYZE mpesa_transactions;

-- Check database size
SELECT pg_size_pretty(pg_database_size('doreen_portal'));
```

**Archive old data:**
```sql
-- Archive transactions older than 3 months
DELETE FROM mpesa_transactions 
WHERE created_at < NOW() - INTERVAL '3 months';
```

---

## 📊 Diagnostic Commands

### Quick Health Check
```bash
# All-in-one diagnostic
echo "=== Application Health ==="
curl -s http://localhost:3000/health | jq

echo -e "\n=== Database Status ==="
node cli.js test-db

echo -e "\n=== MikroTik Status ==="
node cli.js test-mikrotik

echo -e "\n=== Recent Transactions ==="
node cli.js recent 5

echo -e "\n=== Statistics ==="
node cli.js stats
```

### Network Diagnostics
```bash
# Pi to MikroTik
ping -c 3 192.168.88.1

# Pi to Internet
ping -c 3 8.8.8.8

# DNS resolution
nslookup api.safaricom.co.ke

# Tailscale status
tailscale status
```

### Log Analysis
```bash
# Recent errors
docker logs doreen-portal --tail 100 | grep -i error

# M-Pesa related
docker logs doreen-portal | grep -i mpesa | tail -20

# Callback related
docker logs doreen-portal | grep -i callback | tail -20

# MikroTik related
docker logs doreen-portal | grep -i mikrotik | tail -20
```

---

## 🆘 Getting Help

### Before Asking for Help

1. **Check logs:**
   ```bash
   docker logs -f doreen-portal
   ```

2. **Run diagnostics:**
   ```bash
   npm test
   node cli.js test-db
   node cli.js test-mikrotik
   ```

3. **Check recent transactions:**
   ```bash
   node cli.js recent 10
   ```

4. **Verify configuration:**
   ```bash
   # Sanitize .env (remove passwords)
   cat .env | sed 's/=.*/=***/'
   ```

### Include in Support Request

- **Logs:** Last 50 lines of application logs
- **Environment:** Output of `node --version`, `docker --version`
- **Configuration:** Sanitized .env file
- **Error Message:** Exact error text
- **Steps to Reproduce:** What actions caused the issue
- **Expected vs Actual:** What should happen vs what happened

---

## 📞 Emergency Recovery

### Complete System Reset

```bash
# 1. Stop everything
docker-compose down
sudo tailscale funnel off

# 2. Backup database
pg_dump $DATABASE_URL > emergency_backup.sql

# 3. Clean up
docker system prune -a

# 4. Fresh start
git pull
docker-compose build --no-cache
docker-compose up -d

# 5. Restore if needed
psql $DATABASE_URL < emergency_backup.sql

# 6. Enable Tailscale
sudo tailscale funnel 3000
```

---

**Remember:** Most issues are configuration-related. Double-check .env file and network connectivity first! 🔍
