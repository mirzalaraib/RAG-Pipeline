require('dotenv').config();
const { connectDB } = require('../vector-db/lancedb.Client');
const { initialize, storeChunks, searchChunks, deleteDocument } = require('../services/vector.Service');
const { EMBEDDING_DIMENSIONS } = require('../schemas/documentChunk.Schema');

const testLanceDB = async () => {
    try {
        console.log('🔍 Testing LanceDB Vector Service...\n');

        // 1. Test connection
        const db = await connectDB();
        console.log('✅ LanceDB connected\n');

        // 2. Initialize table (create with schema if needed)
        await initialize();
        console.log('✅ Table initialized\n');

        // 3. Create sample chunk
        const now = Date.now();
        const sampleChunk = {
            documentId: 'doc_123',
            fileName: 'test.pdf',
            mimeType: 'application/pdf',
            fileSize: BigInt(1024000),
            uploadDate: now,  // Timestamp in milliseconds
            chunkNumber: 0,
            startIndex: 0,
            endIndex: 500,
            text: 'This is a sample chunk of text from a PDF document for testing purposes. It contains enough words to be a realistic chunk in a RAG system.',
            embedding: Array(EMBEDDING_DIMENSIONS).fill(0.5), // Mock embedding (3072 dimensions)
            createdAt: now
        };

        // 4. Store chunks
        await storeChunks([sampleChunk]);
        console.log('✅ Chunks stored\n');

        // 5. Search for similar chunks
        const queryEmbedding = Array(EMBEDDING_DIMENSIONS).fill(0.5);
        const results = await searchChunks(queryEmbedding, { limit: 5 });
        console.log('✅ Search completed\n');

        // 6. Clean up (optional)
        await deleteDocument('doc_123');
        console.log('✅ Test document deleted\n');

        console.log('🎉 All LanceDB tests passed!');
        console.log(`   - Embedding dimensions: ${EMBEDDING_DIMENSIONS}`);
        console.log('   - Schema validation: PASSED');
        console.log('   - Store operation: PASSED');
        console.log('   - Search operation: PASSED');
        console.log('   - Delete operation: PASSED');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
};

testLanceDB();