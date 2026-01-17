#!/usr/bin/env node
/**
 * Doreen Portal CLI - Command line utilities
 * Usage: node cli.js <command> [options]
 */

require('dotenv').config();
const { Pool } = require('pg');
const axios = require('axios');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

async function showStats() {
    console.log(`${colors.cyan}╔═══════════════════════════════════════╗${colors.reset}`);
    console.log(`${colors.cyan}║    Doreen Portal Statistics          ║${colors.reset}`);
    console.log(`${colors.cyan}╚═══════════════════════════════════════╝${colors.reset}\n`);

    try {
        const result = await pool.query(`
            SELECT 
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE status = 'SUCCESS') as successful,
                COUNT(*) FILTER (WHERE status = 'PENDING') as pending,
                COUNT(*) FILTER (WHERE status = 'FAILED') as failed,
                SUM(amount) FILTER (WHERE status = 'SUCCESS') as revenue
            FROM mpesa_transactions
        `);

        const stats = result.rows[0];
        console.log(`${colors.green}✅ Successful:${colors.reset} ${stats.successful}`);
        console.log(`${colors.yellow}⏳ Pending:${colors.reset}    ${stats.pending}`);
        console.log(`${colors.red}❌ Failed:${colors.reset}     ${stats.failed}`);
        console.log(`${colors.cyan}📊 Total:${colors.reset}      ${stats.total}`);
        console.log(`${colors.green}💰 Revenue:${colors.reset}    KES ${stats.revenue || 0}\n`);

        // Today's stats
        const todayResult = await pool.query(`
            SELECT 
                COUNT(*) FILTER (WHERE status = 'SUCCESS') as today_successful,
                SUM(amount) FILTER (WHERE status = 'SUCCESS') as today_revenue
            FROM mpesa_transactions
            WHERE DATE(created_at) = CURRENT_DATE
        `);

        const today = todayResult.rows[0];
        console.log(`${colors.blue}Today's Performance:${colors.reset}`);
        console.log(`  Transactions: ${today.today_successful || 0}`);
        console.log(`  Revenue: KES ${today.today_revenue || 0}\n`);

    } catch (error) {
        console.error(`${colors.red}Error:${colors.reset}`, error.message);
    }
}

async function listRecent(limit = 10) {
    console.log(`${colors.cyan}Recent Transactions (Last ${limit}):${colors.reset}\n`);

    try {
        const result = await pool.query(
            'SELECT id, checkout_request_id, phone_number, amount, mac_address, status, created_at FROM mpesa_transactions ORDER BY created_at DESC LIMIT $1',
            [limit]
        );

        if (result.rows.length === 0) {
            console.log('No transactions found.\n');
            return;
        }

        result.rows.forEach((tx, index) => {
            const statusColor = tx.status === 'SUCCESS' ? colors.green :
                tx.status === 'PENDING' ? colors.yellow : colors.red;

            console.log(`${index + 1}. ${statusColor}[${tx.status}]${colors.reset} ${tx.phone_number} - KES ${tx.amount}`);
            console.log(`   MAC: ${tx.mac_address}`);
            console.log(`   Time: ${new Date(tx.created_at).toLocaleString()}`);
            console.log(`   CheckoutID: ${tx.checkout_request_id.substring(0, 20)}...`);
            console.log('');
        });

    } catch (error) {
        console.error(`${colors.red}Error:${colors.reset}`, error.message);
    }
}

async function testMikrotik() {
    console.log(`${colors.cyan}Testing MikroTik Connection...${colors.reset}\n`);

    try {
        const response = await axios.get(
            `${process.env.MIKROTIK_URL}/rest/system/resource`,
            {
                auth: {
                    username: process.env.MIKROTIK_USER,
                    password: process.env.MIKROTIK_PASSWORD
                },
                timeout: 5000
            }
        );

        console.log(`${colors.green}✅ MikroTik is accessible${colors.reset}`);
        console.log(`Router: ${response.data['board-name']}`);
        console.log(`Version: ${response.data.version}`);
        console.log(`Uptime: ${response.data.uptime}\n`);

    } catch (error) {
        console.error(`${colors.red}❌ MikroTik connection failed${colors.reset}`);
        console.error(`Error: ${error.message}\n`);
    }
}

async function testDatabase() {
    console.log(`${colors.cyan}Testing Database Connection...${colors.reset}\n`);

    try {
        const result = await pool.query('SELECT NOW(), version()');
        console.log(`${colors.green}✅ Database is accessible${colors.reset}`);
        console.log(`Time: ${result.rows[0].now}`);
        console.log(`Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}\n`);

        // Check if table exists
        const tableCheck = await pool.query(
            "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'mpesa_transactions')"
        );

        if (tableCheck.rows[0].exists) {
            console.log(`${colors.green}✅ mpesa_transactions table exists${colors.reset}\n`);
        } else {
            console.log(`${colors.red}❌ mpesa_transactions table not found${colors.reset}`);
            console.log('Run: npm run db:init\n');
        }

    } catch (error) {
        console.error(`${colors.red}❌ Database connection failed${colors.reset}`);
        console.error(`Error: ${error.message}\n`);
    }
}

async function cleanup() {
    console.log(`${colors.yellow}Cleaning up old pending transactions...${colors.reset}\n`);

    try {
        // Update pending transactions older than 5 minutes to FAILED
        const result = await pool.query(`
            UPDATE mpesa_transactions 
            SET status = 'FAILED' 
            WHERE status = 'PENDING' 
            AND created_at < NOW() - INTERVAL '5 minutes'
            RETURNING id
        `);

        console.log(`${colors.green}✅ Cleaned up ${result.rowCount} stale transactions${colors.reset}\n`);

    } catch (error) {
        console.error(`${colors.red}Error:${colors.reset}`, error.message);
    }
}

// Command dispatcher
const command = process.argv[2];
const arg = process.argv[3];

(async () => {
    switch (command) {
        case 'stats':
            await showStats();
            break;
        case 'recent':
            await listRecent(parseInt(arg) || 10);
            break;
        case 'test-mikrotik':
            await testMikrotik();
            break;
        case 'test-db':
            await testDatabase();
            break;
        case 'cleanup':
            await cleanup();
            break;
        default:
            console.log(`${colors.cyan}Doreen Portal CLI${colors.reset}\n`);
            console.log('Available commands:');
            console.log('  stats              - Show transaction statistics');
            console.log('  recent [limit]     - Show recent transactions');
            console.log('  test-mikrotik      - Test MikroTik connection');
            console.log('  test-db            - Test database connection');
            console.log('  cleanup            - Clean up stale pending transactions');
            console.log('');
            console.log('Examples:');
            console.log('  node cli.js stats');
            console.log('  node cli.js recent 20');
            console.log('  node cli.js test-mikrotik\n');
    }

    await pool.end();
    process.exit(0);
})();
