require("dotenv").config();

const {
    createDocumentChunksTable
} = require("../vector-db/lancedb.Client");

(async () => {

    const table = await createDocumentChunksTable();

    console.log(table);

})();