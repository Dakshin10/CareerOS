
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' });

async function listModels() {
    const key = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || process.env.ATS_GOOGLE_KEY;

    if (!key) {
        console.error("No API Key found in env variables!");
        return;
    }

    console.log("Using Key (masked):", key.substring(0, 8) + "...");

    const genAI = new GoogleGenerativeAI(key);

    try {
        // Did not see a direct 'listModels' in the node high-level SDK easily exposed on the instance, 
        // usually it's on the model manager or via REST.
        // Actually, for the JS SDK, getting a model is easy, listing might need a specific call.
        // Let's try to just Instantiate a few common ones and see which doesn't throw on getModel or countTokens?
        // 'listModels' is available in some versions. Let's try the REST API directly to be sure.

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        const data = await response.json();

        let output = [];
        if (data.models) {
            console.log("Found models:", data.models.length);
            data.models.forEach(m => {
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                    output.push(m.name);
                }
            });
        }

        const fs = require('fs');
        fs.writeFileSync('models.json', JSON.stringify(output, null, 2), 'utf8');
        console.log("Wrote models to models.json");

    } catch (e) {
        console.error("Script Error:", e);
        const fs = require('fs');
        fs.writeFileSync('models.json', JSON.stringify({ error: e.message }, null, 2), 'utf8');
    }
}

listModels();
