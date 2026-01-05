
import dotenv from 'dotenv';
import path from 'path';

// Load env
const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

const key = process.env.GOOGLE_API_KEY;

if (!key) {
    console.error("❌ GOOGLE_API_KEY not found in .env.local");
    process.exit(1);
}

async function listModels() {
    console.log("Fetching available models...");
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.error) {
            console.error("API Error:", data.error);
            return;
        }

        if (data.models) {
            console.log("✅ Available Models:");
            const modelNames = data.models
                .filter((m: any) => m.supportedGenerationMethods.includes("generateContent"))
                .map((m: any) => `- ${m.name} (${m.displayName})`)
                .join("\n");

            console.log(modelNames);
            const fs = await import('fs');
            fs.writeFileSync('models.txt', modelNames);
        } else {
            console.log("No models found in response:", data);
        }
    } catch (e) {
        console.error("Fetch failed:", e);
    }
}

listModels();
