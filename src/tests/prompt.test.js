const promptService = require("../services/prompt.Service");

const prompt = promptService.buildPrompt(
    "What is my name?",
    [
        {
            text: "LARAIB is a Backend Developer with 1+ years of experience."
        },
        {
            text: "Worked on OMS and ShopDoc."
        }
    ]
);

console.log(prompt);