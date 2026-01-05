import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

async function testSpeed() {
    const key = process.env.GOOGLE_API_KEY;
    console.log("Testing Gemini Speed with Key:", key ? (key.substring(0, 10) + "...") : "MISSING");

    if (!key) {
        console.error("No Key found.");
        return;
    }

    const model = new ChatGoogleGenerativeAI({
        model: "gemini-1.5-flash",
        maxOutputTokens: 100,
        apiKey: key,
    });

    console.log("Sending request...");
    const start = Date.now();
    try {
        const res = await model.invoke("Hello, reply with one word.");
        const end = Date.now();
        console.log("Response:", res.content);
        console.log(`⏱️ Duration: ${(end - start) / 1000} seconds`);
    } catch (e: any) {
        console.error("❌ Error:", e.message);
    }
}

testSpeed();
