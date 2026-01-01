const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Read migration file
const migrationSQL = fs.readFileSync(path.join(__dirname, '../chatbot-migration.sql'), 'utf8');

// Create connection pool
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres.gbyuabysbandchubdrgq:freelancer_gestion2025@aws-1-eu-west-1.pooler.supabase.com:6543/postgres'
});

// Run migration
(async () => {
    try {
        console.log('🚀 Running chatbot database migration...');

        const client = await pool.connect();

        // Split and execute each statement
        const statements = migrationSQL.split(';').filter(stmt => stmt.trim());

        for (const statement of statements) {
            if (statement.trim()) {
                await client.query(statement);
                console.log('✅ Executed:', statement.substring(0, 50) + '...');
            }
        }

        client.release();
        console.log('\n✅ Migration completed successfully!');
        console.log('📊 Chat messages table created with indexes and triggers.');

        await pool.end();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Migration failed:');
        console.error(error);
        process.exit(1);
    }
})();
