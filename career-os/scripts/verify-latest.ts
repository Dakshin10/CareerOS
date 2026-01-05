import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

async function verify() {
    const key = process.env.GOOGLE_API_KEY;
    console.log("Testing Model: gemini-flash-latest...");
    try {
        const model = new ChatGoogleGenerativeAI({
            model: "gemini-flash-latest",
            maxOutputTokens: 50,
            apiKey: key,
            maxRetries: 0
        });

        const start = Date.now();
        const res = await model.invoke("Reply with 'Success'");
        const duration = (Date.now() - start) / 1000;

        console.log(`✅ VERIFIED! (Took ${duration.toFixed(2)}s)`);
        console.log(`Response: ${res.content}`);
    } catch (e: any) {
        console.error("❌ FAILED");
        console.error(e.message);
    }
}

verify();
