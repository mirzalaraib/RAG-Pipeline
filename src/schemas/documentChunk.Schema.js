const { Schema, Field, FixedSizeList, Float32, Int32, Int64, Utf8, Timestamp } = require('apache-arrow');

// Get embedding dimensions from environment
const EMBEDDING_DIMENSIONS = parseInt(process.env.EMBEDDING_DIMENSIONS) || 3072;

// Define the LanceDB schema for document chunks
const documentChunkSchema = new Schema([
    new Field(new Utf8(), 'documentId'),
    new Field(new Utf8(), 'fileName'),
    new Field(new Utf8(), 'mimeType'),
    new Field(new Int64(), 'fileSize'),
    new Field(new Timestamp('ms'), 'uploadDate'),
    
    new Field(new Utf8(), 'chunkId'),
    new Field(new Int32(), 'chunkNumber'),
    
    new Field(new Int32(), 'startIndex'),
    new Field(new Int32(), 'endIndex'),
    
    new Field(new Utf8(), 'text'),
    
    // Embedding: Fixed-size list of floats (configurable)
    new Field(new FixedSizeList(EMBEDDING_DIMENSIONS, new Float32()), 'embedding'),
    
    new Field(new Timestamp('ms'), 'createdAt')
]);

module.exports = {
    documentChunkSchema,
    EMBEDDING_DIMENSIONS
};