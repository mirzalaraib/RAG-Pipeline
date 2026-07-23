const multer = require("multer");
const path = require("path");

// Allowed MIME Types
const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/html",
    "text/markdown",
    "text/csv",
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Storage Configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, process.env.UPLOAD_DIR);
    },

    filename: (req, file, cb) => {

        const uniqueName =
            `${Date.now()}_${file.originalname.replace(/\s+/g, "_")}`;

        cb(null, uniqueName);
    }

});

// File Filter
const fileFilter = (req, file, cb) => {

    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Unsupported file type."), false);
    }

};

// Upload Configuration
const upload = multer({

    storage,
    fileFilter,

    limits: {
        fileSize: 20 * 1024 * 1024 // 20 MB
    }

});

module.exports = upload;