const processingService = require("./processing.Service");

const uploadDocument = async (file) => {

    const result = await processingService.ingestDocument(file);

    return {

        success: true,

        message: "File uploaded and indexed successfully.",

        data: result

    };

};

module.exports = {
    uploadDocument
};