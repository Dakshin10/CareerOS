
import 'dotenv/config';
import { evaluateProject } from '../lib/agents/skill-coach';

async function main() {
    console.log("Starting Test...");
    const project = {
        title: "Test Project",
        description: "Test Description",
        deliverables: ["index.html"],
        rubric: { "Test": 100 }
    };
    const files = [{ name: "index.html", content: "<html></html>" }];

    try {
        const result = await evaluateProject(project, files);
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (e) {
        console.error("Fatal Error:", e);
    }
}

main();
