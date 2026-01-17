#!/usr/bin/env node
/**
 * Test script for Doreen Portal
 * Run with: node test.js
 */

require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const TEST_MAC = 'AA:BB:CC:DD:EE:FF';
const TEST_PHONE = '254712345678';
const TEST_AMOUNT = 10;

async function runTests() {
    console.log('🧪 Starting Doreen Portal Tests...\n');

    try {
        // Test 1: Health Check
        console.log('1️⃣  Testing Health Endpoint...');
        const healthResponse = await axios.get(`${BASE_URL}/health`);
        console.log('   ✅ Health check passed:', healthResponse.data);
        console.log('');

        // Test 2: Frontend Page
        console.log('2️⃣  Testing Frontend Page...');
        const pageResponse = await axios.get(`${BASE_URL}/?mac=${TEST_MAC}`);
        if (pageResponse.status === 200 && pageResponse.data.includes('Doreen Portal')) {
            console.log('   ✅ Frontend page loaded successfully');
        } else {
            console.log('   ⚠️  Frontend page may have issues');
        }
        console.log('');

        // Test 3: Database Connection
        console.log('3️⃣  Testing Database Connection...');
        const { Pool } = require('pg');
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });

        const dbResult = await pool.query('SELECT NOW()');
        console.log('   ✅ Database connected:', dbResult.rows[0].now);

        const tableCheck = await pool.query(
            "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'mpesa_transactions')"
        );
        if (tableCheck.rows[0].exists) {
            console.log('   ✅ mpesa_transactions table exists');
        } else {
            console.log('   ❌ mpesa_transactions table not found! Run database.sql');
        }

        await pool.end();
        console.log('');

        // Test 4: M-Pesa Credentials Check
        console.log('4️⃣  Testing M-Pesa Configuration...');
        const requiredEnvVars = [
            'MPESA_CONSUMER_KEY',
            'MPESA_CONSUMER_SECRET',
            'MPESA_PASSKEY',
            'MPESA_SHORTCODE'
        ];

        let missingVars = [];
        requiredEnvVars.forEach(varName => {
            if (!process.env[varName] || process.env[varName].includes('your_')) {
                missingVars.push(varName);
            }
        });

        if (missingVars.length === 0) {
            console.log('   ✅ All M-Pesa credentials configured');
        } else {
            console.log('   ⚠️  Missing or unconfigured M-Pesa credentials:', missingVars.join(', '));
        }
        console.log('');

        // Test 5: MikroTik Connection (Optional)
        console.log('5️⃣  Testing MikroTik Connection...');
        try {
            const mikrotikResponse = await axios.get(
                `${process.env.MIKROTIK_URL}/rest/system/resource`,
                {
                    auth: {
                        username: process.env.MIKROTIK_USER,
                        password: process.env.MIKROTIK_PASSWORD
                    },
                    timeout: 5000
                }
            );
            console.log('   ✅ MikroTik router accessible');
        } catch (error) {
            console.log('   ⚠️  MikroTik router not accessible:', error.message);
            console.log('      This is normal if not on local network');
        }
        console.log('');

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ Basic tests completed!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('');
        console.log('Next steps:');
        console.log('1. Configure missing environment variables in .env');
        console.log('2. Ensure database.sql has been run');
        console.log('3. Test payment flow with a real device');
        console.log('');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error('   Make sure the server is running: npm start');
        }
        process.exit(1);
    }
}

runTests();
