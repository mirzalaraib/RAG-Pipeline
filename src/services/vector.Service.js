const { connectDB } = require('../vector-db/lancedb.Client');

let table = null;

/**
 * Ensure table is initialized
 * @private
 */
const ensureTable = async () => {
    if (!table) {
        await initialize();
    }
    return table;
};

/**
 * Initialize the vector database table
 * Must be called before any other operations
 */
const initialize = async () => {
    const db = await connectDB();

    try {
        // Try to open existing table
        table = await db.openTable("document_chunks");
    } catch (error) {
        // Table doesn't exist yet - will be created on first data insertion
    }

    return table;
};

/**
 * Store document chunks in LanceDB
 * Chunks should already have all required fields including:
 * - documentId, chunkId, text, embedding
 * - fileName, mimeType, fileSize, uploadDate
 * - chunkNumber, startIndex, endIndex
 * 
 * @param {Array} chunks - Array of chunk objects
 * @returns {Promise<void>}
 */
const storeChunks = async (chunks) => {
    let table = await ensureTable();
    
    const now = Date.now();
    const chunksWithTimestamp = chunks.map(chunk => ({
        ...chunk,
        createdAt: chunk.createdAt || now
    }));

    try {
        // If table doesn't exist yet, create it with first batch of chunks
        if (!table) {
            const db = await connectDB();
            table = await db.createTable("document_chunks", chunksWithTimestamp);
            return;
        }

        await table.add(chunksWithTimestamp);
    } catch (error) {
        throw error;
    }
};

/**
 * Search for similar chunks using vector similarity
 * @param {Float32Array} queryEmbedding - Query vector
 * @param {Object} options - Search options
 * @param {number} options.limit - Number of results (default: 5)
 * @param {string} options.documentId - Filter by document ID (optional)
 * @returns {Promise<Array>} Search results
 */
const searchChunks = async (queryEmbedding, options = {}) => {
    const table = await ensureTable();
    const { limit = 5, documentId = null } = options;

    try {
        let query = table
            .vectorSearch(queryEmbedding)
            .limit(limit)
            .select([
                'documentId', 'chunkId', 'fileName', 'chunkNumber',
                'text', 'startIndex', 'endIndex', '_distance'
            ]);

        if (documentId) {
            query = query.where(`documentId = '${documentId}'`);
        }

        return await query.toArray();
    } catch (error) {
        throw error;
    }
};

/**
 * Delete all chunks for a document
 * @param {string} documentId - Document ID to delete
 * @returns {Promise<void>}
 */
const deleteDocument = async (documentId) => {
    const table = await ensureTable();

    try {
        await table.delete(`documentId = '${documentId}'`);
    } catch (error) {
        throw error;
    }
};

module.exports = {
    initialize,
    storeChunks,
    searchChunks,
    deleteDocument
};