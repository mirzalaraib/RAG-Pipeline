const retrievalService = require("./retrieval.Service");
const promptService = require("./prompt.Service");
const geminiChat = require("../llms/gemini.Chat");

const answerQuestion = async (question) => {

    const chunks = await retrievalService.retrieveChunks(question);

    const prompt = promptService.buildPrompt(question, chunks);

    const answer = await geminiChat.generateAnswer(prompt);

    return {
        answer,
        sources: chunks
    };
};

module.exports = {
    answerQuestion
};