const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

async function hashParameters() {
    console.log("🔒 Checking for unhashed passwords...");
    try {
        const client = await pool.connect();

        // Get all users
        const { rows: users } = await client.query('SELECT id, email, password FROM users');
        console.log(`Found ${users.length} users.`);

        for (const user of users) {
            const isHashed = user.password.startsWith('$2a$') || user.password.startsWith('$2b$');

            if (!isHashed) {
                console.log(`⚠️ Hashing password for user: ${user.email}`);
                const hash = await bcrypt.hash(user.password, 10);

                await client.query('UPDATE users SET password = $1 WHERE id = $2', [hash, user.id]);
                console.log(`✅ Updated!`);
            } else {
                console.log(`👍 Password already hashed for: ${user.email}`);
            }
        }

        client.release();
        console.log("🎉 All done!");
    } catch (err) {
        console.error("❌ Error:", err);
    } finally {
        await pool.end();
    }
}

hashParameters();
