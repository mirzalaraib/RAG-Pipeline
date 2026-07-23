const fs = require('fs');
const path = require('path');
const lancedb = require('@lancedb/lancedb');

async function clearDatabase() {
    const dbPath = './database/rag-db';

    try {
        // Close connection if open
        try {
            const db = await lancedb.connect(dbPath);
            await db.close();
        } catch (e) {
            // ignore close errors
        }

        // Remove the entire database directory to clear data + transactions/manifest
        if (fs.existsSync(dbPath)) {
            fs.rmSync(dbPath, { recursive: true, force: true });
            console.log('✅ LanceDB database folder removed:', dbPath);
        } else {
            console.log('ℹ️ LanceDB database folder does not exist');
        }

        console.log('✅ Database cleared completely');
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

clearDatabase();
