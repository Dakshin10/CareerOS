import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function main() {
    console.log("Testing OpenAI Key...");
    const key = process.env.OPENAI_API_KEY;
    console.log("Key present:", !!key);
    if (key) console.log("Key prefix:", key.substring(0, 3));

    if (!key) {
        console.error("❌ NO OPENAI_API_KEY FOUND!");
        process.exit(1);
    }

    const openai = createOpenAI({ apiKey: key });

    try {
        const { text } = await generateText({
            model: openai('gpt-4o-mini'),
            prompt: 'Hello, are you working?',
        });
        console.log("✅ Success! Response:", text);
    } catch (error) {
        console.error("❌ Failed:", error);
    }
}

main();
