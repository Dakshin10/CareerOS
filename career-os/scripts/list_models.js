const fs = require('fs');
const path = require('path');
const https = require('https');

// Read .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const match = envContent.match(/COACH_GOOGLE_KEY\s*=\s*(.*)/);

if (!match) {
    console.error("COACH_GOOGLE_KEY not found in .env.local");
    process.exit(1);
}

const apiKey = match[1].trim();
console.log(`Checking models with key: ${apiKey.substring(0, 8)}...`);

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            if (json.models) {
                const modelNames = json.models.filter(m => m.name.includes('gemini')).map(m => m.name).join('\n');
                fs.writeFileSync('models.txt', modelNames);
                console.log("Wrote models to models.txt");
            } else {
                console.log("No models found or error:", json);
            }
        } catch (e) {
            console.error("Error parsing response:", e);
            console.log("Raw:", data);
        }
    });
}).on('error', (e) => {
    console.error("Request error:", e);
});
