const { GoogleGenAI } = require("@google/genai");

const GenAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

module.exports = { GenAI };