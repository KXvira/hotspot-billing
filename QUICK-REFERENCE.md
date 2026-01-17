# ⚡ Doreen Portal - Quick Reference Guide

## 🚀 Instant Commands

### Start Application
```bash
# Development (Direct Node.js)
npm start

# Production (Docker)
docker-compose up -d

# Production (Standalone Docker)
npm run docker:build && npm run docker:run
```

### Stop Application
```bash
# Docker Compose
docker-compose down

# Standalone Docker
docker stop doreen-portal
```

### View Logs
```bash
# Docker Compose
docker-compose logs -f doreen-portal

# Standalone Docker
docker logs -f doreen-portal

# systemd Service
sudo journalctl -u doreen-portal -f
```

---

## 🧪 Testing & Diagnostics

```bash
# Run full test suite
npm test

# Check statistics
node cli.js stats

# Recent transactions
node cli.js recent 10

# Test database
node cli.js test-db

# Test MikroTik
node cli.js test-mikrotik

# Cleanup stale transactions
node cli.js cleanup

# Health check
curl http://localhost:3000/health
```

---

## 🗄️ Database Commands

```bash
# Connect to database
psql -h 192.168.88.10 -U doreen_user -d doreen_portal

# Initialize schema
npm run db:init
# OR
psql -h 192.168.88.10 -U doreen_user -d doreen_portal -f database.sql

# Quick queries
psql $DATABASE_URL -c "SELECT COUNT(*) FROM mpesa_transactions;"
psql $DATABASE_URL -c "SELECT * FROM mpesa_transactions ORDER BY created_at DESC LIMIT 5;"

# Backup database
pg_dump -h 192.168.88.10 -U doreen_user doreen_portal > backup_$(date +%Y%m%d).sql

# Restore database
psql -h 192.168.88.10 -U doreen_user -d doreen_portal < backup.sql
```

---

## 🔧 MikroTik Commands

### Check Status
```routeros
/ip hotspot print
/ip hotspot active print
/ip service print where name=api
```

### Test from Pi
```bash
# Test REST API
curl -u admin:password http://192.168.88.1/rest/system/resource

# Test with script
node cli.js test-mikrotik
```

### Manual Activation (for testing)
```bash
curl -u admin:password \
  -X POST http://192.168.88.1/rest/ip/hotspot/active/login \
  -H "Content-Type: application/json" \
  -d '{"user":"test","mac-address":"AA:BB:CC:DD:EE:FF"}'
```

---

## 🌐 Tailscale Commands

```bash
# Start Tailscale
sudo tailscale up

# Enable Funnel (HTTPS public access)
sudo tailscale funnel 3000

# Check status
tailscale status

# Get public URL
tailscale funnel status

# Stop Funnel
sudo tailscale funnel off
```

---

## 📊 Monitoring

### Statistics Endpoint
```bash
# Overall stats
curl http://localhost:3000/stats | jq

# Recent transactions
curl http://localhost:3000/transactions/recent?limit=5 | jq
```

### CLI Stats
```bash
# Beautiful terminal output
node cli.js stats

# Today's revenue
psql $DATABASE_URL -c "
SELECT 
  COUNT(*) as transactions,
  SUM(amount) as revenue
FROM mpesa_transactions
WHERE DATE(created_at) = CURRENT_DATE AND status = 'SUCCESS';
"
```

---

## 🔄 Deployment Commands

### Update Application
```bash
# Pull latest changes
git pull

# Rebuild and restart
bash deploy.sh

# OR manually
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### First Time Setup
```bash
# Complete system setup
bash install.sh

# Configure environment
cp .env.example .env
nano .env

# Initialize database
npm run db:init

# Start application
docker-compose up -d

# Enable public access
sudo tailscale funnel 3000
```

---

## 🚨 Troubleshooting Quick Fixes

### Application Not Starting
```bash
# Check if port 3000 is in use
sudo netstat -tulpn | grep 3000

# Kill process using port 3000
sudo kill -9 $(lsof -ti:3000)

# Restart Docker
sudo systemctl restart docker

# Check logs for errors
docker logs doreen-portal
```

### Database Connection Failed
```bash
# Check PostgreSQL container
docker ps | grep postgres

# Restart PostgreSQL
docker restart doreen-postgres

# Test connection
node cli.js test-db

# Check credentials in .env
cat .env | grep DATABASE_URL
```

### M-Pesa Callbacks Not Received
```bash
# Verify Tailscale Funnel is running
tailscale funnel status

# Test callback endpoint
curl -X POST https://pi-server.taild4cfa2.ts.net/mpesa/callback \
  -H "Content-Type: application/json" \
  -d '{"Body":{"stkCallback":{"CheckoutRequestID":"test","ResultCode":0}}}'

# Check application logs
docker logs -f doreen-portal | grep callback
```

### MikroTik Not Responding
```bash
# Ping router
ping 192.168.88.1

# Test REST API
node cli.js test-mikrotik

# Check MikroTik logs
# (From MikroTik terminal)
/log print where topics~"api|hotspot"
```

---

## 📱 Testing Payment Flow

### 1. Connect Device to WiFi
- SSID: Your MikroTik hotspot name
- Device should be redirected to captive portal

### 2. Manual Test URL
```
http://192.168.88.10:3000/?mac=AA:BB:CC:DD:EE:FF
```

### 3. Trigger Payment
```bash
curl -X POST http://localhost:3000/pay \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "254712345678",
    "amount": 10,
    "mac": "AA:BB:CC:DD:EE:FF"
  }'
```

### 4. Check Transaction
```bash
# Via CLI
node cli.js recent 1

# Via Database
psql $DATABASE_URL -c "
SELECT * FROM mpesa_transactions 
ORDER BY created_at DESC LIMIT 1;
"
```

---

## 🔐 Security Checklist

```bash
# Check .env permissions
ls -la .env
# Should be: -rw------- (600)

# Fix if needed
chmod 600 .env

# Check for exposed secrets
grep -r "password\|secret\|key" --exclude-dir=node_modules --exclude=.env.example

# Update dependencies
npm audit
npm audit fix

# Check firewall
sudo ufw status

# Check Docker security
docker run --rm -it aquasec/trivy image doreen-portal:latest
```

---

## 📈 Performance Monitoring

```bash
# Check system resources
htop

# Docker stats
docker stats doreen-portal

# Database size
psql $DATABASE_URL -c "
SELECT 
  pg_size_pretty(pg_database_size('doreen_portal')) as size;
"

# Transaction rate
psql $DATABASE_URL -c "
SELECT 
  DATE_TRUNC('hour', created_at) as hour,
  COUNT(*) as transactions
FROM mpesa_transactions
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;
"
```

---

## 🛠️ Maintenance Tasks

### Daily
```bash
# Check logs for errors
docker logs doreen-portal --since 24h | grep -i error

# Review statistics
node cli.js stats

# Check pending transactions
psql $DATABASE_URL -c "
SELECT COUNT(*) FROM mpesa_transactions WHERE status = 'PENDING';
"
```

### Weekly
```bash
# Backup database
pg_dump $DATABASE_URL > backups/backup_$(date +%Y%m%d).sql

# Clean stale pending transactions
node cli.js cleanup

# Check disk space
df -h

# Update dependencies
npm audit
```

### Monthly
```bash
# Archive old transactions (older than 3 months)
psql $DATABASE_URL -c "
COPY (
  SELECT * FROM mpesa_transactions 
  WHERE created_at < NOW() - INTERVAL '3 months'
) TO '/tmp/archive_$(date +%Y%m).csv' CSV HEADER;
"

# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Review security
npm audit
```

---

## 📞 Emergency Contacts

**Technical Issues:**
- Check logs: `docker logs -f doreen-portal`
- Run diagnostics: `npm test`
- Database: `node cli.js test-db`
- MikroTik: `node cli.js test-mikrotik`

**M-Pesa Support:**
- Email: developer@safaricom.co.ke
- Portal: https://developer.safaricom.co.ke
- Docs: https://developer.safaricom.co.ke/docs

**MikroTik Support:**
- Forum: https://forum.mikrotik.com
- Wiki: https://wiki.mikrotik.com
- Docs: https://help.mikrotik.com

---

## 💡 Pro Tips

1. **Always test in sandbox** before going to production
2. **Monitor logs** during first few transactions
3. **Keep backups** of database and .env file
4. **Document changes** to MikroTik configuration
5. **Use CLI tools** for quick diagnostics
6. **Set up alerts** for failed transactions
7. **Regular updates** keep system secure
8. **Test recovery** procedures before you need them

---

## 🎯 Common Use Cases

### View Today's Revenue
```bash
node cli.js stats | grep "Today's"
```

### Find Failed Transactions
```bash
psql $DATABASE_URL -c "
SELECT * FROM mpesa_transactions 
WHERE status = 'FAILED' 
ORDER BY created_at DESC 
LIMIT 10;
"
```

### Check Unique Customers
```bash
psql $DATABASE_URL -c "
SELECT COUNT(DISTINCT mac_address) as unique_customers
FROM mpesa_transactions
WHERE status = 'SUCCESS';
"
```

### Restart Everything
```bash
docker-compose down
docker-compose up -d
sudo tailscale funnel 3000
```

---

**Keep this guide handy! 📌**

For detailed information, see:
- [SETUP.md](SETUP.md) - Full setup guide
- [README.md](README.md) - Project overview
- [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) - Pre-deployment checks
- [FILE-SUMMARY.md](FILE-SUMMARY.md) - File descriptions
