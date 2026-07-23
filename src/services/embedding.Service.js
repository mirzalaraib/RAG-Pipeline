const geminiEmbedding = require("../embeddings/gemini.Embedding");

const generateEmbedding = async (text) => {

    if (!text || text.trim() === "") {
        throw new Error("Text is required for embedding.");
    }

    return await geminiEmbedding.withRetry(() => geminiEmbedding.generateEmbedding(text));

};

const generateEmbeddings = async (chunks) => {

    try {

        const texts = chunks.map(chunk => chunk.text);
        const embeddings = await geminiEmbedding.generateBatchEmbeddings(texts);

        const embeddedChunks = chunks.map((chunk, index) => ({
            ...chunk,
            embedding: embeddings[index]
        }));

        return embeddedChunks;

    } catch (error) {

        throw new Error(`Failed to generate embeddings: ${error.message}`);

    }

};

module.exports = {
    generateEmbedding,
    generateEmbeddings
};