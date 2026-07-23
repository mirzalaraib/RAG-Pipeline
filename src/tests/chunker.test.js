const { createChunks } = require("../chunkers/text.Chunker");

//const text = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const text = "Node.js is an asynchronous JavaScript runtime environment used to build scalable backend applications.";

//const chunks = createChunks(text, 5, 2);
const chunks = createChunks(text, 20, 5);

console.log(chunks);