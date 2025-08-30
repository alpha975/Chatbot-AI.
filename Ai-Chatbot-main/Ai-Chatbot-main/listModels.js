import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

// Initialize client
const genAI = new GoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Fetch models using `fetchModels()` (new SDK method)
async function listModels() {
  try {
    const response = await genAI.fetchModels(); // ✅ fetchModels(), not listModels()
    console.log("Available models:", response.models);
  } catch (err) {
    console.error("Error listing models:", err);
  }
}

listModels();
