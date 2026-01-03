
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

const key = process.env.OPENAI_API_KEY;
if (key) {
    console.log("✅ OPENAI_API_KEY is detected!");
    console.log("   Length:", key.length);
    console.log("   Start:", key.substring(0, 7) + "...");
} else {
    console.error("❌ OPENAI_API_KEY is MISSING from process.env");
    console.log("   Available Keys:", Object.keys(process.env).filter(k => k.startsWith("OPENAI") || k.startsWith("NEXT")));
}
