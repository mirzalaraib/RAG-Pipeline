const pdfParser = require("./pdf.Parser");
const textParser = require("./text.Parser");

const getParser = (mimeType) => {

    switch (mimeType) {

        case "application/pdf":
            return pdfParser;

        case "text/plain":
            return textParser;

        default:
            throw new Error("Unsupported document type.");

    }

};

module.exports = {
    getParser
};