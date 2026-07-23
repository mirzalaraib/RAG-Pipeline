const documentService = require("../services/document.Service");

const uploadDocument = async (req, res, next) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded."
            });
        }

        const result = await documentService.uploadDocument(req.file);

        return res.status(200).json(result);

    } catch (error) {
        next(error);
    }

};

module.exports = {
    uploadDocument
};