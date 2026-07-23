const crypto = require("crypto");

const parserFactory = require("../parsers/parser.Factory");
const { createChunks } = require("../chunkers/text.Chunker");
const embeddingService = require("./embedding.Service");
const vectorService = require("./vector.Service");

/**
 * Process and index a document for RAG
 * Pipeline: Parse → Chunk → Embed → Store in Vector DB
 * 
 * @param {Object} file - Uploaded file object from multer
 * @returns {Promise<Object>} Document metadata
 */
const ingestDocument = async (file) => {
    const documentId = crypto.randomUUID();
    const uploadDate = Date.now();

    console.log(`\n🔄 Processing document: ${file.originalname}`);

    // Step 1: Parse document to text
    console.log(`  📄 Parsing document...`);
    const parser = parserFactory.getParser(file.mimetype);
    const text = await parser.extractText(file);
    console.log(`     ✅ Extracted ${text.length} characters`);

    // Step 2: Create chunks
    console.log(`  ✂️  Creating chunks...`);
    const chunks = createChunks(text, documentId);
    console.log(`     ✅ Created ${chunks.length} chunks`);

    // Step 3: Generate embeddings for each chunk
    console.log(`  🧠 Generating embeddings...`);
    const embeddedChunks = await embeddingService.generateEmbeddings(chunks);
    console.log(`     ✅ Embeddings generated`);

    // Step 4: Enrich chunks with document metadata
    console.log(`  📦 Enriching chunks with metadata...`);
    const enrichedChunks = embeddedChunks.map(chunk => ({
        ...chunk,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: BigInt(file.size),
        uploadDate
        // createdAt will be added by vector service
    }));
    console.log(`     ✅ Chunks enriched`);

    // Step 5: Store chunks in LanceDB
    console.log(`  💾 Storing chunks in vector database...`);
    await vectorService.storeChunks(enrichedChunks);
    console.log(`     ✅ Chunks stored in LanceDB`);

    console.log(`✅ Document processed and indexed successfully\n`);

    // Return lightweight summary (no embeddings or text)
    return {
        documentId,
        fileName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        totalChunks: chunks.length,
        status: "indexed"
    };
};

module.exports = {
    ingestDocument
};