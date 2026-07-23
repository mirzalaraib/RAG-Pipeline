const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const { notFound, errorHandler } = require("./middleware/error.Middleware");
const documentRouter = require("./routes/document.Router");
const chatRoutes = require("./routes/chat.Router");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Test endpoint
app.get("/", (req, res) => {
    res.send("RAG Pipeline API is running");
});

app.use("/documents", documentRouter);
app.use("/chat", chatRoutes);


// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;