const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function testQuery() {
    console.log("Testing SQL query for /api/freelancers/suggestions/names...");
    try {
        const { rows } = await pool.query(
            "SELECT DISTINCT id, name, skill, city FROM freelancers ORDER BY name ASC"
        );
        console.log("✅ Query successful!");
        console.log(`Found ${rows.length} freelancers.`);
        if (rows.length > 0) {
            console.log("Sample data:", rows[0]);
        }
    } catch (error) {
        console.error("❌ Query failed:", error.message);
    } finally {
        await pool.end();
    }
}

testQuery();
