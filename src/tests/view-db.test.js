require('dotenv').config();
const { connectDB } = require('../vector-db/lancedb.Client');
const { initialize, searchChunks } = require('../services/vector.Service');

const viewDatabase = async () => {
    try {
        console.log('\n🔌 Connecting to database...');
        
        // Use the searchChunks function which we know works
        const dummyEmbedding = Array(3072).fill(0.5);
        const results = await searchChunks(dummyEmbedding, { limit: 10 });
        
        // The searchChunks function returns results directly
        console.log('📊 Database Contents:');
        
        // Try to get length - results might be an array or have length property
        const count = results.length || (Array.from(results).length) || 0;
        console.log(`Total rows: ${count}`);
        
        if (count === 0) {
            console.log('\n⚠️  No data found. The table exists but might be empty.');
            console.log('   Try uploading a document first.');
            process.exit(0);
        }
        
        console.log('\nFirst 5 chunks:');
        
        // Convert to array for iteration
        const rows = Array.isArray(results) ? results : Array.from(results);
        
        for (let i = 0; i < Math.min(5, rows.length); i++) {
            const row = rows[i];
            console.log(`\n${i + 1}. Document: ${row.fileName || 'N/A'}`);
            console.log(`   Chunk: ${row.chunkNumber || 'N/A'}`);
            console.log(`   Text: ${(row.text || '').substring(0, 100)}...`);
        }
        
        console.log('\n✅ Database verification complete!');
        
    } catch (error) {
        console.log('\n❌ Error:', error.message);
        console.log('\nℹ️  Make sure you have uploaded a document first.');
    }
    
    process.exit(0);
};

viewDatabase();
