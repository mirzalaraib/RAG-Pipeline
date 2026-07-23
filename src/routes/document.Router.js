const express = require("express");

const router = express.Router();

const upload = require("../config/multer");

const documentController = require("../controllers/document.Controller");

router.post(
    "/upload",
    upload.single("file"),
    documentController.uploadDocument
);

module.exports = router;