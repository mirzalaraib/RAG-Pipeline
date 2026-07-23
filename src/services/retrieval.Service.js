const embeddingService = require("./embedding.Service");
const vectorService = require("./vector.Service");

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