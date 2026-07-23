const createChunks = (
    text,
    documentId,
    chunkSize = 2000,
    overlap = 200
) => {

    const chunks = [];

    let start = 0;
    let chunkNumber = 1;

    while (start < text.length) {

        const end = Math.min(start + chunkSize, text.length);

        chunks.push({
            documentId,
            chunkId: `chunk-${chunkNumber}`,
            chunkNumber,
            startIndex: start,
            endIndex: end,
            length: end - start,
            text: text.slice(start, end)
        });

        start += chunkSize - overlap;

        chunkNumber++;
    }

    return chunks;

};

module.exports = {
    createChunks
};