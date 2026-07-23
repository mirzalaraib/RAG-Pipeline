const chatService = require("../services/chat.Service");

const askQuestion = async (req, res, next) => {

    try {

        const { question } = req.body;

        const response = await chatService.answerQuestion(question);

        res.json({
            success: true,
            ...response
        });

    } catch (error) {

        next(error);

    }

};

module.exports = {
    askQuestion
};