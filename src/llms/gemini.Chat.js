const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateAnswer = async (prompt) => {

    try {

        const response = await ai.models.generateContent({
            model: process.env.GEMINI_CHAT_MODEL,
            contents: prompt
        });

        return response.text;

    } catch (error) {

        throw new Error(`Gemini Chat Error: ${error.message}`);

    }

};

module.exports = {
    generateAnswer
};