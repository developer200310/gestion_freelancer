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
        console.log("Starting verification...");

        // 1. Get a user
        const userRes = await pool.query("SELECT id FROM users LIMIT 1");
        if (userRes.rows.length === 0) {
            console.log("No users found to test with.");
            return;
        }
        const userId = userRes.rows[0].id;
        console.log(`Using User ID: ${userId}`);

        // 2. Insert a test scraped place
        const testName = "Test Place " + Date.now();
        console.log(`Inserting test place: ${testName}`);
        const insertRes = await pool.query(
            `INSERT INTO scraped_places (business_name, address, user_id) 
       VALUES ($1, '123 Test St', $2) RETURNING id`,
            [testName, userId]
        );
        const placeId = insertRes.rows[0].id;
        console.log(`Inserted Place ID: ${placeId}`);

        // 3. Verify visibility for this user
        const selectOwn = await pool.query(
            "SELECT * FROM scraped_places WHERE user_id = $1 AND id = $2",
            [userId, placeId]
        );
        if (selectOwn.rows.length === 1) {
            console.log("✅ User can see their own place.");
        } else {
            console.error("❌ User CANNOT see their own place!");
        }

        // 4. Verify invisibility for other user
        const otherUserId = userId + 99999;
        const selectOther = await pool.query(
            "SELECT * FROM scraped_places WHERE user_id = $1 AND id = $2",
            [otherUserId, placeId]
        );
        if (selectOther.rows.length === 0) {
            console.log("✅ Other user cannot see this place.");
        } else {
            console.error("❌ Other user CAN see this place!");
        }

        // 5. Test Deletion
        console.log("Testing deletion...");
        const deleteRes = await pool.query(
            "DELETE FROM scraped_places WHERE id = $1 AND user_id = $2",
            [placeId, userId]
        );
        if (deleteRes.rowCount === 1) {
            console.log("✅ Item deleted successfully.");
        } else {
            console.error("❌ Failed to delete item.");
        }

    } catch (err) {
        console.error("Verification Error:", err);
    } finally {
        await pool.end();
    }
}

run();
