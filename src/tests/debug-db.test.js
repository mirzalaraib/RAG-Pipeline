require('dotenv').config();
const { connectDB } = require('../vector-db/lancedb.Client');

const debugDatabase = async () => {
    try {
        console.log('\n🔌 Connecting to LanceDB...\n');
        
        // Use existing client connection
        const db = await connectDB();
        
        // Open existing table
        const table = await db.openTable('document_chunks');
        console.log('✅ Connected to table: document_chunks\n');
        
        // Fetch all records using a scan/query
        const records = await table.query().toArray();
        
        console.log(`📊 Total Records Found: ${records.length}\n`);
        console.log('═'.repeat(80));
        
        if (records.length === 0) {
            console.log('⚠️  Table is empty. No records to display.');
            process.exit(0);
        }
        
        // Display each record
        records.forEach((record, index) => {
            console.log(`\n📄 Record #${index + 1}:`);
            console.log('─'.repeat(80));
            
            const rawEmbedding = record.embedding && typeof record.embedding.toArray === 'function' 
                ? record.embedding.toArray() 
                : record.embedding;
                
            const isEmbedArray = rawEmbedding && (Array.isArray(rawEmbedding) || ArrayBuffer.isView(rawEmbedding));
            const totalDimensions = isEmbedArray ? rawEmbedding.length : 0;
            const firstFiveValues = isEmbedArray ? Array.from(rawEmbedding).slice(0, 5) : [];
            
            // Create formatted output object
            const formattedRecord = {
                documentId: record.documentId || 'N/A',
                chunkId: record.chunkId || 'N/A',
                fileName: record.fileName || 'N/A',
                mimeType: record.mimeType || 'N/A',
                fileSize: record.fileSize !== undefined ? record.fileSize.toString() : 'N/A',
                uploadDate: record.uploadDate ? new Date(Number(record.uploadDate)).toISOString() : 'N/A',
                chunkNumber: record.chunkNumber !== undefined ? Number(record.chunkNumber) : 'N/A',
                startIndex: record.startIndex !== undefined ? Number(record.startIndex) : 'N/A',
                endIndex: record.endIndex !== undefined ? Number(record.endIndex) : 'N/A',
                text: (record.text || '').substring(0, 500) + (record.text && record.text.length > 500 ? '...' : ''),
                embedding: {
                    totalDimensions,
                    firstFiveValues,
                    sample: isEmbedArray ? `[${firstFiveValues.join(', ')}...]` : 'N/A'
                },
                createdAt: record.createdAt ? new Date(Number(record.createdAt)).toISOString() : 'N/A'
            };
            
            console.log(JSON.stringify(formattedRecord, null, 2));
        });
        
        console.log('\n' + '═'.repeat(80));
        console.log(`\n✅ Debug complete. ${records.length} record(s) displayed.`);
        console.log('📂 Database location: database/rag-db/document_chunks.lance/\n');
        
        process.exit(0);
        
    } catch (error) {
        console.error('\n❌ Error accessing database:');
        console.error(`   ${error.message}\n`);
        
        if (error.message.includes('does not exist')) {
            console.log('ℹ️  The database table does not exist yet.');
            console.log('   Upload a document first to create the database.\n');
        } else {
            console.log('ℹ️  Make sure the server has been started at least once.\n');
        }
        
        process.exit(1);
    }
};

// Run the debug script
debugDatabase();
