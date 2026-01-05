
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local explicitly
const envPath = path.resolve(process.cwd(), '.env.local');
const result = dotenv.config({ path: envPath });

if (result.error) {
    console.error("❌ Failed to load .env.local:", result.error.message);
} else {
    console.log("✅ Loaded .env.local successfully.");
}

const openAIKey = process.env.OPENAI_API_KEY || process.env.OPEN_AI_API_KEY;
const googleKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;

console.log("--- API Key Check ---");

if (openAIKey) {
    const isValid = openAIKey.startsWith('sk-');
    console.log(`${isValid ? "✅" : "⚠️"} OPENAI_API_KEY detected.`);
    console.log(`   Format Valid: ${isValid}`);
    console.log(`   Length: ${openAIKey.length}`);
} else {
    console.log("❌ OPENAI_API_KEY is missing.");
}

if (googleKey) {
    const isValid = googleKey.startsWith('AIza');
    console.log(`${isValid ? "✅" : "⚠️"} GOOGLE_API_KEY detected.`);
    console.log(`   Format Valid: ${isValid}`);
    console.log(`   Length: ${googleKey.length}`);
} else {
    console.log("❌ GOOGLE_API_KEY is missing.");
}
