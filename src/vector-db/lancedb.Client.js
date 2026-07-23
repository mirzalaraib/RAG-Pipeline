const lancedb = require("@lancedb/lancedb");

let db = null;

/**
 * Connect to LanceDB database
 * @returns {Promise<Database>} LanceDB database instance
 */
const connectDB = async () => {
    if (db) {
        return db;
    }

    db = await lancedb.connect(process.env.LANCEDB_PATH);

    return db;
};

/**
 * Close database connection
 */
const disconnectDB = async () => {
    if (db) {
        await db.close();
        db = null;
    }
};

module.exports = {
    connectDB,
    disconnectDB
};