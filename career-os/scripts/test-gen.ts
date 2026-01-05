
import dotenv from 'dotenv';
import path from 'path';
import { generateProjects } from '../lib/agents/skill-coach';

// Load env
const envPath = path.resolve(process.cwd(), '.env.local');
dotenv.config({ path: envPath });

async function testGeneration() {
    console.log("🚀 Testing generateProjects with Gemini...");
    try {
        const projects = await generateProjects(3, "Frontend Developer", ["React", "API"]);
        console.log(`✅ Generated ${projects.length} projects:`);
        projects.forEach((p, i) => {
            console.log(`\n[Project ${i + 1}] ${p.title}`);
            console.log(`Description start: ${p.description.substring(0, 50)}...`);
        });
    } catch (e) {
        console.error("❌ Generation Failed:", e);
    }
}

testGeneration();
