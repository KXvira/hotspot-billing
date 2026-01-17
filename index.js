const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// 1. M-Pesa Callback Endpoint
// This is where Safaricom sends the "Paid" confirmation via Tailscale Funnel
app.post('/mpesa/callback', async (req, res) => {
    const callbackData = req.body.Body.stkCallback;

    if (callbackData.ResultCode === 0) {
        console.log("Payment Successful! Activating user...");

        // Extract the MAC address from the 'AccountReference' or your DB
        const userMac = "D8:3A:DD:9B:B5:XX"; // Logic to find this from your Postgres DB

        // 2. UNLOCK MIKROTIK VIA API
        // Senior Tip: We use the MikroTik REST API (available in v7.1+)
        try {
            await axios.post('http://192.168.88.1/rest/ip/hotspot/active/login', {
                "user": "mpesa_user",
                "mac-address": userMac,
                "ip": "192.168.88.254" // The Pi's DHCP lease for that user
            }, {
                auth: { username: 'admin', password: '' }
            });
            console.log(`User ${userMac} is now online!`);
        } catch (err) {
            console.error("MikroTik API Error:", err.message);
        }
    }
    res.sendStatus(200);
});

app.listen(3000, () => console.log('Doreen Portal Live on Port 3000'));