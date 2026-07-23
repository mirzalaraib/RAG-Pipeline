require('dotenv').config();
const embeddingService = require("../services/embedding.Service");
const vectorService = require("../services/vector.Service");

const retrieveChunks = async (question, options = {}) => {

    // Validate input
    if (!question || question.trim() === "") {
        throw new Error("Question is required.");
    }

    // Generate embedding for the question
    const queryEmbedding = await embeddingService.generateEmbedding(question);

    // Search the vector database
    const chunks = await vectorService.searchChunks(queryEmbedding, options);

    return chunks;
};

module.exports = {
    retrieveChunks
};

// Test if called directly
if (require.main === module) {
    const testQuery = process.argv[2] || "What is my name ?";
    
    retrieveChunks(testQuery, { limit: 5 })
        .then(results => {
            console.log(`\n🔍 Query: "${testQuery}"`);
            console.log(`📊 Found ${results.length} results\n`);
            
            results.forEach((result, i) => {
                const similarityScore = (1 - (result._distance || 0)).toFixed(4);
                
                console.log('='.repeat(70));
                console.log(`Result #${i + 1}`);
                console.log('='.repeat(70));
                console.log(`Similarity Score : ${similarityScore}`);
                console.log(`Chunk ID         : ${result.chunkId || 'N/A'}`);
                console.log(`Document ID      : ${result.documentId || 'N/A'}`);
                console.log(`File Name        : ${result.fileName || 'N/A'}`);
                console.log(`Chunk Number     : ${result.chunkNumber || 'N/A'}`);
                console.log(`\nText :\n${result.text || 'N/A'}`);
                console.log('='.repeat(70));
                console.log('');
            });
        })
        .catch(error => {
            console.error('❌ Error:', error.message);
            process.exit(1);
        });
}
