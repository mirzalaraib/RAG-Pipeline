const fs = require("fs");
const pdf = require("pdf-parse");

const extractText = async (file) => {

    try {

        // Read PDF File
        const fileBuffer = fs.readFileSync(file.path);

        // Extract Text
        const data = await pdf(fileBuffer);

        return data.text;

    } catch (error) {

        throw new Error(`Failed to parse PDF: ${error.message}`);

    }

};

module.exports = {
    extractText
};