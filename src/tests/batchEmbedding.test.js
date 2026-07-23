require("dotenv").config();

const { generateEmbedding, generateBatchEmbeddings } = require("../embeddings/gemini.Embedding");
const embeddingService = require("../services/embedding.Service");

(async () => {

    console.log("Testing batch embedding functionality...\n");

    // Test 1: Single embedding still works
    console.log("Test 1: Single embedding");
    const embedding1 = await generateEmbedding("Test text 1");
    console.log("✓ Single embedding works. Length:", embedding1.length);

    // Test 2: Batch embeddings
    console.log("\nTest 2: Batch embeddings");
    const texts = ["Test text 1", "Test text 2", "Test text 3", "Test text 4", "Test text 5"];
    const batchEmbeddings = await generateBatchEmbeddings(texts);
    console.log("✓ Batch embedding works. Count:", batchEmbeddings.length);
    batchEmbeddings.forEach((emb, i) => {
        console.log(`  - Text ${i + 1}: Length ${emb.length}`);
    });

    // Test 3: Service layer batching
    console.log("\nTest 3: Service layer batching");
    const chunks = [
        { text: "Chunk 1 text", id: 1 },
        { text: "Chunk 2 text", id: 2 },
        { text: "Chunk 3 text", id: 3 },
        { text: "Chunk 4 text", id: 4 },
        { text: "Chunk 5 text", id: 5 }
    ];
    const embeddedChunks = await embeddingService.generateEmbeddings(chunks);
    console.log("✓ Service batch works. Count:", embeddedChunks.length);
    embeddedChunks.forEach((chunk, i) => {
        console.log(`  - Chunk ${i + 1}: Has embedding ${chunk.embedding.length} dimensions`);
    });

    console.log("\n✅ All tests passed!");

})();