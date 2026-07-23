require("dotenv").config();

const embeddingService = require("../services/embedding.Service");

(async () => {

    const embedding = await embeddingService.generateEmbedding(
        "Employees receive 12 casual leaves annually."
    );

    console.log("Embedding Length:", embedding.length);

})();