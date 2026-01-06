import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function listModels() {
    const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || process.env.ATS_GOOGLE_KEY;
    if (!apiKey) {
        console.error("No API Key found in .env.local");
        return;
    }
    console.log("Using API Key starting with:", apiKey.substring(0, 10) + "...");

    const genAI = new GoogleGenerativeAI(apiKey);
    // There isn't a direct "listModels" on the client SDK easily exposed in all versions, 
    // but let's try a simple generation with "gemini-1.5-flash" first to see if it works.

    // Actually, let's just Try the standard ones and see which one succeeds.
    const modelsToTry = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-pro", "gemini-1.0-pro"];

    for (const modelName of modelsToTry) {
        console.log(`\nTesting model: ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello?");
            const response = await result.response;
            console.log(`✅ SUCCESS with ${modelName}`);
        } catch (e: any) {
            console.log(`❌ FAILED with ${modelName}:`, e.message?.substring(0, 100));
        }
    }
}

listModels();
