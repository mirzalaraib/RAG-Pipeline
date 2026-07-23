const fs = require("fs");

const extractText = async (file) => {
    try {
        // Read text file
        const text = fs.readFileSync(file.path, "utf-8");
        
        return text;
    } catch (error) {
        throw new Error(`Failed to parse text file: ${error.message}`);
    }
};

module.exports = {
    extractText
};