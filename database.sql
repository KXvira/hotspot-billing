-- ============================================
-- Doreen Portal Database Schema
-- PostgreSQL 17
-- ============================================

-- Create database (run this as superuser if needed)
-- CREATE DATABASE doreen_portal;

-- Connect to the database
-- \c doreen_portal;

-- Create the mpesa_transactions table
CREATE TABLE IF NOT EXISTS mpesa_transactions (
    id SERIAL PRIMARY KEY,
    checkout_request_id VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    mac_address VARCHAR(17) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'PAID_BUT_ACTIVATION_FAILED')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create an index on checkout_request_id for faster lookups during callbacks
CREATE INDEX IF NOT EXISTS idx_checkout_request_id ON mpesa_transactions(checkout_request_id);

-- Create an index on mac_address for analytics
CREATE INDEX IF NOT EXISTS idx_mac_address ON mpesa_transactions(mac_address);

-- Create an index on status for filtering
CREATE INDEX IF NOT EXISTS idx_status ON mpesa_transactions(status);

-- Create an index on created_at for time-based queries
CREATE INDEX IF NOT EXISTS idx_created_at ON mpesa_transactions(created_at DESC);

-- Optional: Create a view for successful transactions
CREATE OR REPLACE VIEW successful_payments AS
SELECT 
    id,
    checkout_request_id,
    phone_number,
    amount,
    mac_address,
    created_at
FROM mpesa_transactions
WHERE status = 'SUCCESS'
ORDER BY created_at DESC;

-- Optional: Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_mpesa_transactions_updated_at
BEFORE UPDATE ON mpesa_transactions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (adjust username as needed)
-- GRANT ALL PRIVILEGES ON TABLE mpesa_transactions TO doreen_user;
-- GRANT USAGE, SELECT ON SEQUENCE mpesa_transactions_id_seq TO doreen_user;

-- Display table structure
\d mpesa_transactions

-- Display sample query
SELECT 
    COUNT(*) as total_transactions,
    COUNT(*) FILTER (WHERE status = 'SUCCESS') as successful,
    COUNT(*) FILTER (WHERE status = 'PENDING') as pending,
    COUNT(*) FILTER (WHERE status = 'FAILED') as failed,
    SUM(amount) FILTER (WHERE status = 'SUCCESS') as total_revenue
FROM mpesa_transactions;
