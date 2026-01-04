const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function run() {
    try {
        console.log("Checking recent scraped_places...");
        const res = await pool.query("SELECT id, business_name, user_id, scraped_at FROM scraped_places ORDER BY id DESC LIMIT 10");
        console.table(res.rows);
    } catch (err) {
        console.error("Error:", err);
    } finally {
        await pool.end();
    }
}

run();
