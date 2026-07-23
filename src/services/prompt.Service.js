const buildPrompt = (question, chunks) => {

    if (!question || !chunks) {
        throw new Error("Question and chunks are required.");
    }

    const context = chunks
        .map((chunk, index) => {
            return `Context ${index + 1}:\n${chunk.text}`;
        })
        .join("\n\n");

    return `
You are a helpful AI assistant.

Use ONLY the information provided in the context below.

If the answer cannot be found in the context, reply exactly:

"I couldn't find the answer in the uploaded document."

Do not make up information.
Do not use your own knowledge.

========================
CONTEXT
========================

${context}

========================
QUESTION
========================

${question}

========================
ANSWER
========================
`;

};

module.exports = {
    buildPrompt
};