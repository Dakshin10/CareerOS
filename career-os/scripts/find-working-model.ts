import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

const textModels = [
    "gemini-2.0-flash-lite-001",
    "gemini-2.0-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-001",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro"
];

async function checkModels() {
    const key = process.env.GOOGLE_API_KEY;
    console.log("🔑 Testing Key:", key?.slice(0, 10) + "...");

    for (const modelName of textModels) {
        process.stdout.write(`Testing ${modelName.padEnd(25)} ... `);
        try {
            const model = new ChatGoogleGenerativeAI({
                model: modelName,
                maxOutputTokens: 10,
                apiKey: key,
                maxRetries: 0
            });

            const start = Date.now();
            const res = await model.invoke("Hi");
            const duration = (Date.now() - start) / 1000;

            console.log(`✅ OK (${duration.toFixed(2)}s)`);
            console.log(`   Response: ${res.content}`);

            // If we find one that works, we recommend it and exit!
            console.log(`\n🎉 FOUND WORKING MODEL: ${modelName}`);
            process.exit(0);

        } catch (e: any) {
            let status = "❌ Failed";
            if (e.message.includes("429")) status = "⛔ Rate Limited (429)";
            if (e.message.includes("404")) status = "🚫 Not Found (404)";
            if (e.message.includes("fetch failed")) status = "🔌 Network Error";
            console.log(`${status}`);
        }
    }
    console.log("\n❌ NO WORKING MODELS FOUND. The API Key might be exhausted or account suspended.");
}

checkModels();
