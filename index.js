require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

// Environment Variables
const MPESA_CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY;
const MPESA_CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET;
const MPESA_PASSKEY = process.env.MPESA_PASSKEY;
const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE;
const MPESA_ENVIRONMENT = process.env.MPESA_ENVIRONMENT || 'sandbox'; // 'sandbox' or 'production'
const CALLBACK_URL = process.env.CALLBACK_URL || 'https://pi-server.taild4cfa2.ts.net/mpesa/callback';
const MIKROTIK_URL = process.env.MIKROTIK_URL || 'http://192.168.88.1';
const MIKROTIK_USER = process.env.MIKROTIK_USER || 'admin';
const MIKROTIK_PASSWORD = process.env.MIKROTIK_PASSWORD || '';

// M-Pesa API URLs
const MPESA_BASE_URL = MPESA_ENVIRONMENT === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';

// 1. Route: POST /pay - Trigger M-Pesa STK Push
app.post('/pay', async (req, res) => {
    const { phone, amount, mac } = req.body;

    // Validation
    if (!phone || !amount || !mac) {
        return res.status(400).json({ error: "Missing required fields: phone, amount, mac" });
    }

    try {
        // Step 1: Get M-Pesa Access Token
        const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
        const tokenResponse = await axios.get(
            `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
            {
                headers: { Authorization: `Basic ${auth}` }
            }
        );
        const token = tokenResponse.data.access_token;

        // Step 2: Generate Password & Timestamp for STK Push
        const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
        const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`).toString('base64');

        // Step 3: Trigger STK Push
        const stkResponse = await axios.post(
            `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
            {
                BusinessShortCode: MPESA_SHORTCODE,
                Password: password,
                Timestamp: timestamp,
                TransactionType: "CustomerPayBillOnline",
                Amount: amount,
                PartyA: phone,
                PartyB: MPESA_SHORTCODE,
                PhoneNumber: phone,
                CallBackURL: CALLBACK_URL,
                AccountReference: "DoreenPortal",
                TransactionDesc: "WiFi Access Payment"
            },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        const checkoutRequestID = stkResponse.data.CheckoutRequestID;

        // Step 4: CRITICAL - Insert mac_address, phone, and CheckoutRequestID into database
        await pool.query(
            'INSERT INTO mpesa_transactions (checkout_request_id, phone_number, amount, mac_address, status) VALUES ($1, $2, $3, $4, $5)',
            [checkoutRequestID, phone, amount, mac, 'PENDING']
        );

        console.log(`STK Push sent for MAC: ${mac}, CheckoutRequestID: ${checkoutRequestID}`);

        res.json({
            success: true,
            message: "Payment request sent. Check your phone to enter M-Pesa PIN",
            checkoutRequestID: checkoutRequestID
        });
    } catch (error) {
        console.error("STK Push Error:", error.response?.data || error.message);
        res.status(500).json({
            error: "Failed to initiate payment",
            details: error.response?.data || error.message
        });
    }
});

// 2. Route: POST /mpesa/callback - M-Pesa Payment Callback
app.post('/mpesa/callback', async (req, res) => {
    try {
        const callbackData = req.body.Body?.stkCallback;

        if (!callbackData) {
            console.error("Invalid callback data received");
            return res.sendStatus(400);
        }

        const checkoutRequestID = callbackData.CheckoutRequestID;
        const resultCode = callbackData.ResultCode;
        const resultDesc = callbackData.ResultDesc;

        console.log(`M-Pesa Callback received: CheckoutRequestID=${checkoutRequestID}, ResultCode=${resultCode}`);

        // Check if payment was successful
        if (resultCode === 0) {
            console.log(`Payment SUCCESS for CheckoutRequestID: ${checkoutRequestID}`);

            // Step 1: Look up the mac_address from database using CheckoutRequestID
            const result = await pool.query(
                'SELECT mac_address FROM mpesa_transactions WHERE checkout_request_id = $1',
                [checkoutRequestID]
            );

            if (result.rows.length === 0) {
                console.error(`No transaction found for CheckoutRequestID: ${checkoutRequestID}`);
                return res.sendStatus(404);
            }

            const macAddress = result.rows[0].mac_address;
            console.log(`Found MAC address: ${macAddress} for CheckoutRequestID: ${checkoutRequestID}`);

            // Step 2: Update database status to SUCCESS
            await pool.query(
                'UPDATE mpesa_transactions SET status = $1 WHERE checkout_request_id = $2',
                ['SUCCESS', checkoutRequestID]
            );

            // Step 3: Authorize user on MikroTik using REST API
            try {
                const mikrotikResponse = await axios.post(
                    `${MIKROTIK_URL}/rest/ip/hotspot/active/login`,
                    {
                        "user": "mpesa_user",
                        "mac-address": macAddress
                    },
                    {
                        auth: {
                            username: MIKROTIK_USER,
                            password: MIKROTIK_PASSWORD
                        }
                    }
                );

                console.log(`✅ MikroTik activation SUCCESS for MAC: ${macAddress}`);
            } catch (mikrotikError) {
                console.error(`❌ MikroTik API Error for MAC ${macAddress}:`, mikrotikError.response?.data || mikrotikError.message);

                // Update status to indicate MikroTik activation failed
                await pool.query(
                    'UPDATE mpesa_transactions SET status = $1 WHERE checkout_request_id = $2',
                    ['PAID_BUT_ACTIVATION_FAILED', checkoutRequestID]
                );
            }
        } else {
            // Payment failed
            console.log(`Payment FAILED for CheckoutRequestID: ${checkoutRequestID}. Reason: ${resultDesc}`);

            await pool.query(
                'UPDATE mpesa_transactions SET status = $1 WHERE checkout_request_id = $2',
                ['FAILED', checkoutRequestID]
            );
        }

        res.sendStatus(200);
    } catch (error) {
        console.error("Callback processing error:", error.message);
        res.sendStatus(500);
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Doreen Portal is running' });
});

// Stats endpoint (for monitoring/analytics)
app.get('/stats', async (req, res) => {
    try {
        const stats = await pool.query(`
            SELECT 
                COUNT(*) as total_transactions,
                COUNT(*) FILTER (WHERE status = 'SUCCESS') as successful,
                COUNT(*) FILTER (WHERE status = 'PENDING') as pending,
                COUNT(*) FILTER (WHERE status = 'FAILED') as failed,
                COUNT(*) FILTER (WHERE status = 'PAID_BUT_ACTIVATION_FAILED') as activation_failed,
                SUM(amount) FILTER (WHERE status = 'SUCCESS') as total_revenue,
                COUNT(DISTINCT mac_address) FILTER (WHERE status = 'SUCCESS') as unique_customers,
                MAX(created_at) FILTER (WHERE status = 'SUCCESS') as last_successful_payment
            FROM mpesa_transactions
        `);

        const todayStats = await pool.query(`
            SELECT 
                COUNT(*) as today_transactions,
                SUM(amount) FILTER (WHERE status = 'SUCCESS') as today_revenue
            FROM mpesa_transactions
            WHERE DATE(created_at) = CURRENT_DATE
        `);

        res.json({
            all_time: stats.rows[0],
            today: todayStats.rows[0],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error("Stats query error:", error.message);
        res.status(500).json({ error: "Failed to fetch statistics" });
    }
});

// Recent transactions endpoint (for debugging)
app.get('/transactions/recent', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const result = await pool.query(
            'SELECT id, checkout_request_id, phone_number, amount, mac_address, status, created_at FROM mpesa_transactions ORDER BY created_at DESC LIMIT $1',
            [limit]
        );
        res.json({ transactions: result.rows, count: result.rows.length });
    } catch (error) {
        console.error("Recent transactions query error:", error.message);
        res.status(500).json({ error: "Failed to fetch transactions" });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Doreen Portal running on port ${PORT}`);
    console.log(`🌐 Accessible via Tailscale at ${CALLBACK_URL.replace('/mpesa/callback', '')}`);
    console.log(`📡 MikroTik API: ${MIKROTIK_URL}`);
    console.log(`💳 M-Pesa Environment: ${MPESA_ENVIRONMENT}`);
});