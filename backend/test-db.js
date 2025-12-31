const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.argv[2] || process.env.DATABASE_URL;

if (!connectionString) {
    console.error("❌ Error: No connection string provided.");
    console.error("Usage: node test-db.js \"postgres://...\"");
    process.exit(1);
}

const pool = new Pool({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

async function testConnection() {
    // Hide password for logging
    const maskedUrl = connectionString.replace(/:([^:@]+)@/, ':****@');
    console.log("Testing connection to:", maskedUrl);
    try {
        const client = await pool.connect();
        console.log("✅ Successfully connected to PostgreSQL!");

        const res = await client.query('SELECT current_database(), current_user, version()');
        console.log("Database Info:", res.rows[0]);

        const tables = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
        console.log("Tables found:", tables.rows.map(t => t.table_name));

        client.release();
    } catch (err) {
        console.error("❌ Connection failed!");
        console.error(err);
    } finally {
        await pool.end();
    }
}

testConnection();
