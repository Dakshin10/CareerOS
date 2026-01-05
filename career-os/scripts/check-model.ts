import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

const modelName = process.argv[2];

async function run() {
    console.log(`Testing: ${modelName}`);
    try {
        const model = new ChatGoogleGenerativeAI({
            model: modelName,
            maxOutputTokens: 10,
            apiKey: process.env.GOOGLE_API_KEY,
            maxRetries: 0
        });
        const res = await model.invoke("Hi");
        console.log(`SUCCESS: ${res.content}`);
    } catch (e: any) {
        console.log(`FAILURE: ${e.message}`);
    }
}

run();
