const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function testConnection() {
    console.log("Testing connection to:", process.env.DATABASE_URL.split('@')[1]);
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
