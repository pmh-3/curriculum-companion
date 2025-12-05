
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.error("No API key found in ../.env");
  process.exit(1);
}

console.log("Using API Key:", apiKey.substring(0, 5) + "...");

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
  try {
    const modelsToTry = [
      "gemini-2.0-flash",
      "gemini-2.0-flash-exp",
      "gemini-1.5-flash",
      "gemini-1.5-pro"
    ];

    for (const modelName of modelsToTry) {
      console.log(`\nTesting model: ${modelName}...`);
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, are you working?");
        const response = await result.response;
        console.log(`SUCCESS! Model '${modelName}' is working.`);
        console.log("Response:", response.text());
        return; // Exit after finding a working one
      } catch (error) {
         // @ts-ignore
         console.log(`Failed with ${modelName}: ${error.message.split('\n')[0]}`);
      }
    }
  } catch (error) {
    console.error("Fatal error:", error);
  }
}

listModels();
