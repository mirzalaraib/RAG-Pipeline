require("dotenv").config();

const { generateAnswer } = require("../llms/gemini.Chat");

(async () => {

    const answer = await generateAnswer("What is capitl of India?");

    console.log(answer);

})();