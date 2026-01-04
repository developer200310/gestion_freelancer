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
        console.log("Assigning orphan items to User ID 1...");
        const res = await pool.query("UPDATE scraped_places SET user_id = 1 WHERE user_id IS NULL");
        console.log(`Updated ${res.rowCount} items.`);
    } catch (err) {
        console.error("Error:", err);
    } finally {
        await pool.end();
    }
}

run();
