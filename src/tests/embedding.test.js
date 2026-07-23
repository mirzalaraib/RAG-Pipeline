require("dotenv").config();

const { generateEmbedding } = require("../embeddings/gemini.Embedding");

(async () => {

    const embedding = await generateEmbedding(
        "Employees receive 12 casual leaves annually."
    );

    console.log("Vector Length:", embedding.length);

    console.log(embedding.slice(0, 10));

})();