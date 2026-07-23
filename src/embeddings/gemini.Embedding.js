// require('dotenv').config();
// const { GoogleGenAI } = require("@google/genai");

// const ai = new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY
// });

// const generateEmbedding = async (text) => {

//     try {

//         const response = await ai.models.embedContent({
//             //model: process.env.EMBEDDING_MODEL,
//             model: "gemini-embedding-2",
//             contents: text
//         });

//         return response.embeddings[0].values;

//     } catch (error) {

//         throw new Error(`Embedding failed: ${error.message}`);

//     }

// };

// // Helper function to limit concurrency
// const pLimit = async (concurrency, items, fn) => {
//     const results = [];
//     const executing = new Set();
//     for (const item of items) {
//         const p = Promise.resolve().then(() => fn(item));
//         results.push(p);
//         executing.add(p);
//         const clean = () => executing.delete(p);
//         p.then(clean, clean);
//         if (executing.size >= concurrency) {
//             await Promise.race(executing);
//         }
//     }
//     return Promise.all(results);
// };

// const generateBatchEmbeddings = async (texts) => {

//     try {

//         // Use pLimit with reduced concurrency to avoid rate limits
//         return await pLimit(10, texts, async (text) => {
//             return await withRetry(async () => {
//                 const response = await ai.models.embedContent({
//                     model: "gemini-embedding-2",
//                     // model: process.env.EMBEDDING_MODEL,
//                     contents: text
//                 });
//                 return response.embeddings[0].values;
//             });
//         });

//     } catch (error) {

//         throw new Error(`Batch embedding failed: ${error.message}`);

//     }

// };

// // Retry logic with exponential backoff
// const withRetry = async (fn, maxRetries = 3, delay = 1000) => {
//     for (let i = 0; i < maxRetries; i++) {
//         try {
//             return await fn();
//         } catch (error) {
//             if (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED')) {
//                 if (i === maxRetries - 1) throw error;
//                 await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
//             } else {
//                 throw error;
//             }
//         }
//     }
// };

// module.exports = {
//     generateEmbedding,
//     generateBatchEmbeddings
// };


require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = process.env.EMBEDDING_MODEL || "gemini-embedding-001";
const DEFAULT_CONCURRENCY = Number(process.env.EMBEDDING_CONCURRENCY) || 10;

/**
 * Retry logic with exponential backoff.
 * Retries only on rate-limit / resource-exhaustion errors.
 */
const withRetry = async (fn, maxRetries = 3, delay = 1000) => {
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            const isRateLimited =
                error.status === 429 ||
                error.code === 'RESOURCE_EXHAUSTED' ||
                /429|RESOURCE_EXHAUSTED/i.test(error.message || '');

            if (!isRateLimited || i === maxRetries - 1) {
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
        }
    }
    // Should be unreachable, but avoid silently returning undefined
    throw lastError ?? new Error('withRetry exhausted with no error captured');
};

/**
 * Simple concurrency limiter.
 * Runs fn(item) for each item, at most `concurrency` at a time.
 */
const pLimit = async (concurrency, items, fn) => {
    const results = [];
    const executing = new Set();

    for (const item of items) {
        const p = Promise.resolve().then(() => fn(item));
        results.push(p);

        const clean = () => executing.delete(p);
        p.then(clean, clean);
        executing.add(p);

        if (executing.size >= concurrency) {
            await Promise.race(executing);
        }
    }

    return Promise.all(results);
};

/**
 * Low-level call to the embedding API for a single text.
 * Not exported directly — used by both single and batch helpers.
 */
const embedOnce = async (text) => {
    if (typeof text !== 'string' || text.trim() === '') {
        throw new Error('embedOnce: "text" must be a non-empty string');
    }

    const response = await ai.models.embedContent({
        model: MODEL,
        contents: text
    });

    const values = response?.embeddings?.[0]?.values;
    if (!values) {
        throw new Error('Embedding response missing embeddings[0].values');
    }

    return values;
};

/**
 * Generate an embedding for a single text, with retry on rate limits.
 */
const generateEmbedding = async (text) => {
    try {
        return await withRetry(() => embedOnce(text));
    } catch (error) {
        throw new Error(`Embedding failed: ${error.message}`, { cause: error });
    }
};

/**
 * Generate embeddings for many texts, with bounded concurrency and
 * per-item retry on rate limits.
 */
const generateBatchEmbeddings = async (texts, concurrency = DEFAULT_CONCURRENCY) => {
    if (!Array.isArray(texts) || texts.length === 0) {
        throw new Error('generateBatchEmbeddings: "texts" must be a non-empty array');
    }

    try {
        return await pLimit(concurrency, texts, (text) =>
            withRetry(() => embedOnce(text))
        );
    } catch (error) {
        throw new Error(`Batch embedding failed: ${error.message}`, { cause: error });
    }
};

module.exports = {
    generateEmbedding,
    generateBatchEmbeddings,
    withRetry
};