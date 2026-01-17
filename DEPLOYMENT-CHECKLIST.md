# 🚀 Doreen Portal - Deployment Checklist

## ☑️ Pre-Deployment Checklist

### Hardware Setup
- [ ] Raspberry Pi 5 configured with static IP: 192.168.88.10
- [ ] MikroTik hEX lite at 192.168.88.1
- [ ] Both devices on same network and can ping each other
- [ ] Pi has internet access for package downloads

### Software Installation
- [ ] Raspberry Pi OS (64-bit) installed
- [ ] Node.js 18+ installed: `node --version`
- [ ] Docker installed: `docker --version`
- [ ] PostgreSQL client installed: `psql --version`
- [ ] Tailscale installed: `tailscale version`

### M-Pesa (Daraja API)
- [ ] Registered at https://developer.safaricom.co.ke
- [ ] Created test app (sandbox)
- [ ] Obtained Consumer Key
- [ ] Obtained Consumer Secret
- [ ] Obtained Passkey
- [ ] Noted Business Shortcode

### Database Setup
- [ ] PostgreSQL 17 container running
- [ ] Database `doreen_portal` created
- [ ] User `doreen_user` created with password
- [ ] Can connect: `psql -h 192.168.88.10 -U doreen_user -d doreen_portal`
- [ ] database.sql executed successfully
- [ ] mpesa_transactions table exists

### MikroTik Configuration
- [ ] Admin password changed from default
- [ ] REST API enabled
- [ ] Firewall rule added for Pi access
- [ ] Hotspot configured on LAN interface
- [ ] Walled garden configured for 192.168.88.10
- [ ] Can access REST API from Pi: `curl -u admin:password http://192.168.88.1/rest/system/resource`

---

## ☑️ Application Setup

### Environment Configuration
- [ ] .env file created from .env.example
- [ ] DATABASE_URL configured
- [ ] MPESA_CONSUMER_KEY configured
- [ ] MPESA_CONSUMER_SECRET configured
- [ ] MPESA_PASSKEY configured
- [ ] MPESA_SHORTCODE configured
- [ ] MIKROTIK_PASSWORD configured
- [ ] CALLBACK_URL matches Tailscale URL

### Dependencies
- [ ] `npm install` completed successfully
- [ ] No critical vulnerabilities: `npm audit`

### Tests
- [ ] Health check passes: `curl http://localhost:3000/health`
- [ ] Database connection test: `node cli.js test-db`
- [ ] MikroTik connection test: `node cli.js test-mikrotik`
- [ ] Full test suite: `npm test`

---

## ☑️ Tailscale Setup

- [ ] Tailscale authenticated: `sudo tailscale up`
- [ ] Funnel enabled: `sudo tailscale funnel 3000`
- [ ] Public URL accessible: `curl https://pi-server.taild4cfa2.ts.net/health`
- [ ] CALLBACK_URL in .env matches Tailscale URL

---

## ☑️ First Transaction Test

### Initial Test Payment
- [ ] Connect test device to WiFi hotspot
- [ ] Device redirected to captive portal
- [ ] MAC address visible in URL
- [ ] Payment page loads correctly
- [ ] Phone number field accepts input
- [ ] Package selection works
- [ ] STK Push received on phone
- [ ] Payment completed successfully
- [ ] Device granted internet access
- [ ] Transaction shows as SUCCESS in database

### Verification Commands
```bash
# Check application logs
docker logs -f doreen-portal

# Check recent transactions
node cli.js recent 5

# Check statistics
node cli.js stats

# Query database
psql -h 192.168.88.10 -U doreen_user -d doreen_portal -c \
  "SELECT * FROM mpesa_transactions ORDER BY created_at DESC LIMIT 5;"
```

---

## ☑️ Production Readiness

### Security
- [ ] .env file has proper permissions: `chmod 600 .env`
- [ ] Strong PostgreSQL password set
- [ ] Strong MikroTik password set
- [ ] Firewall rules configured on Pi
- [ ] Firewall rules configured on MikroTik
- [ ] HTTPS enforced via Tailscale Funnel

### Monitoring
- [ ] systemd service configured: `sudo systemctl enable doreen-portal`
- [ ] Log monitoring in place
- [ ] Database backup strategy defined
- [ ] Disk space monitoring enabled

### M-Pesa Production
- [ ] Production app created on Daraja
- [ ] Production credentials obtained
- [ ] Go-live request submitted
- [ ] Production credentials updated in .env
- [ ] MPESA_ENVIRONMENT=production set
- [ ] Test transaction completed in production

---

## ☑️ Post-Deployment

### Day 1
- [ ] Monitor first 10 transactions closely
- [ ] Check for any failed activations
- [ ] Verify callback arrivals
- [ ] Test with multiple devices
- [ ] Check database for anomalies

### Week 1
- [ ] Review transaction statistics: `node cli.js stats`
- [ ] Check for failed payments
- [ ] Analyze customer feedback
- [ ] Monitor system resources
- [ ] Review logs for errors

### Maintenance
- [ ] Schedule database backups: daily
- [ ] Schedule log rotation
- [ ] Plan for system updates
- [ ] Document any issues and resolutions

---

## ☑️ Emergency Procedures

### Application Down
```bash
# Check status
sudo systemctl status doreen-portal

# Restart
sudo systemctl restart doreen-portal

# Check logs
docker logs -f doreen-portal
```

### Database Issues
```bash
# Check PostgreSQL status
docker ps | grep postgres

# Restart PostgreSQL
docker restart doreen-postgres

# Backup database
pg_dump -h 192.168.88.10 -U doreen_user doreen_portal > backup.sql
```

### MikroTik Issues
```routeros
# Check hotspot status
/ip hotspot print

# Check active connections
/ip hotspot active print

# Restart hotspot
/ip hotspot disable doreen-hotspot
/ip hotspot enable doreen-hotspot
```

---

## 📞 Support Contacts

**Technical Issues:**
- Check logs: `docker logs -f doreen-portal`
- Run diagnostics: `npm test`
- Database queries: `node cli.js test-db`

**M-Pesa Issues:**
- Safaricom Daraja Support: developer@safaricom.co.ke
- Developer Portal: https://developer.safaricom.co.ke

**MikroTik Issues:**
- Check REST API: `node cli.js test-mikrotik`
- MikroTik Forums: https://forum.mikrotik.com

---

## ✅ Sign-off

- [ ] All items checked
- [ ] Test transaction completed successfully
- [ ] Documentation reviewed
- [ ] Team trained on operations
- [ ] Emergency procedures understood
- [ ] Backup and recovery tested

**Deployed by:** _________________  
**Date:** _________________  
**System Status:** _________________  

---

**Notes:**
