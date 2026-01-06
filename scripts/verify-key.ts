import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

async function verify() {
    const key = process.env.GOOGLE_API_KEY;
    console.log("Found Key:", key ? `${key.substring(0, 8)}...` : "MISSING");

    if (!key) {
        console.error("❌ No GOOGLE_API_KEY found!");
        process.exit(1);
    }

    console.log("Testing Model: gemini-1.5-flash...");
    try {
        const model = new ChatGoogleGenerativeAI({
            model: "gemini-1.5-flash",
            maxOutputTokens: 50,
            apiKey: key,
            maxRetries: 0
        });

        const start = Date.now();
        const res = await model.invoke("Reply with 'Success' if you can read this.");
        const duration = (Date.now() - start) / 1000;

        console.log(`✅ VERIFIED! (Took ${duration.toFixed(2)}s)`);
        console.log(`Response: ${res.content}`);
    } catch (e: any) {
        console.error("❌ VERIFICATION FAILED");
        console.error(e.message);
    }
}

verify();
