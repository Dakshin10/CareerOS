
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ModelFactory } from './model-factory';
import { z } from 'zod';

// ─── Lazy init to prevent top-level crashes ──────────────────────────────────
const getModel = () => ModelFactory.getModel({
    temperature: 0.1,
    overrideKeyName: 'COACH_GOOGLE_KEY'
});

// ─── Zod Schema — The single source of truth for a roadmap node ──────────────
// Both the AI response and the fallback MUST conform to this shape.
const RoadmapNodeSchema = z.object({
    id: z.string(),
    level: z.enum(['NSQF Level 2', 'NSQF Level 3', 'NSQF Level 4', 'NSQF Level 5', 'NSQF Level 6']),
    title: z.string().min(3),
    description: z.string().min(5),
    duration: z.string(),
    status: z.enum(['completed', 'in-progress', 'locked']),
    topics: z.array(z.string()).min(1),
});

export type RoadmapNode = z.infer<typeof RoadmapNodeSchema>;

// ─── Robust JSON Extractor ────────────────────────────────────────────────────
// Finds the outermost JSON array in any string, even if the LLM adds
// preamble text, code fences, or trailing commentary.
function extractJsonArray(raw: string): any[] {
    // 1. Strip markdown code fences
    const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();

    // 2. Find the first '[' and the last matching ']'
    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');

    if (start === -1 || end === -1 || end < start) {
        throw new Error(`Path Builder: No valid JSON array found in LLM response. Raw: ${cleaned.substring(0, 200)}`);
    }

    return JSON.parse(cleaned.substring(start, end + 1));
}

// ─── Zod Validator + Sanitizer ───────────────────────────────────────────────
// Validates and fixes common LLM quirks (e.g. "L2" instead of "NSQF Level 2")
function validateAndSanitize(raw: any[]): RoadmapNode[] {
    // Normalize level strings the LLM might hallucinate
    const levelMap: Record<string, RoadmapNode['level']> = {
        'L2': 'NSQF Level 2', 'level 2': 'NSQF Level 2', '2': 'NSQF Level 2',
        'L3': 'NSQF Level 3', 'level 3': 'NSQF Level 3', '3': 'NSQF Level 3',
        'L4': 'NSQF Level 4', 'level 4': 'NSQF Level 4', '4': 'NSQF Level 4',
        'L5': 'NSQF Level 5', 'level 5': 'NSQF Level 5', '5': 'NSQF Level 5',
        'L6': 'NSQF Level 6', 'level 6': 'NSQF Level 6', '6': 'NSQF Level 6',
    };

    const normalized = raw.map((node: any, index: number) => {
        // Fix level format
        if (node.level && !node.level.startsWith('NSQF')) {
            const key = node.level.trim().toLowerCase().replace('nsqf ', '');
            node.level = levelMap[node.level] || levelMap[key] || `NSQF Level ${index + 2}`;
        }
        // Ensure id is a string
        if (typeof node.id === 'number') node.id = String(node.id);
        // Ensure topics is always an array
        if (!Array.isArray(node.topics)) node.topics = ['Core Concepts', 'Practical Application'];
        // Ensure status is valid
        if (!['completed', 'in-progress', 'locked'].includes(node.status)) node.status = 'locked';

        return node;
    });

    // Parse through Zod — filters out any nodes that are fundamentally broken
    const valid: RoadmapNode[] = [];
    for (const node of normalized) {
        const result = RoadmapNodeSchema.safeParse(node);
        if (result.success) {
            valid.push(result.data);
        } else {
            console.warn(`Path Builder [Zod]: Skipping malformed node (id: ${node.id}):`, result.error.flatten());
        }
    }

    if (valid.length === 0) {
        throw new Error('Path Builder [Zod]: All nodes failed validation. Falling back.');
    }

    return valid;
}

// ─── Domain Data for High-Quality Fallback ───────────────────────────────────
const getDomainData = (role: string) => {
    const r = role.toLowerCase();
    const has = (keyword: string) => new RegExp(`\\b${keyword}\\b`, 'i').test(r);

    // 1. AI & Data Ecosystem
    if (has('ai') || r.includes('artificial') || r.includes('machine learning') || has('ml') || r.includes('neural') || r.includes('deep learning')) {
        return {
            l2: ["Python for AI", "Linear Algebra Basics", "Data Handling", "Jupyter Notebooks"],
            l3: ["Supervised Learning", "Neural Networks Intro", "Scikit-Learn", "Data Visualization"],
            l4: ["Deep Learning (CNNs/RNNs)", "PyTorch / TensorFlow", "Computer Vision Basics", "NLP Foundations"],
            l5: ["Transformer Models", "RAG Agentic Systems", "MLOps Pipelines", "Generative AI"]
        };
    }
    if (r.includes('data') || has('da')) {
        return {
            l2: ["Excel & Spreadsheets", "Data Literacy", "SQL Basics", "Statistics 101"],
            l3: ["Advanced SQL", "Python for Data", "Data Cleaning", "Tableau/PowerBI"],
            l4: ["Exploratory Analysis", "ETL Pipelines", "Big Data Tools", "A/B Testing"],
            l5: ["Data Modeling", "Predictive Analytics", "Data Warehousing", "Governance"]
        };
    }

    // 2. Cyber Security & Networks
    if (r.includes('cyber') || r.includes('security') || r.includes('hacking') || r.includes('pentest')) {
        return {
            l2: ["Networking Basics (OSI)", "Linux Command Line", "Cyber Ethics", "Virtualization"],
            l3: ["Network Security", "Cryptography Basics", "Vulnerability Scanning", "Bash Scripting"],
            l4: ["Ethical Hacking", "SOC Operations", "Incident Response", "Firewall Config"],
            l5: ["Malware Analysis", "Cloud Security", "Zero Trust Arch", "CISSP Domains"]
        };
    }
    if (r.includes('network') || r.includes('sysadmin') || r.includes('system') || has('it')) {
        return {
            l2: ["Hardware Basics", "IP Addressing", "Windows Server", "Cabling Standards"],
            l3: ["Routing & Switching", "Active Directory", "Linux Admin", "Network Monitoring"],
            l4: ["Cloud Networking", "Virtualization (VMware)", "VPN/Firewalls", "Scripting (Powershell)"],
            l5: ["Hybrid Cloud Arch", "DevSecOps", "Disaster Recovery", "Network Automation"]
        };
    }

    // 3. Cloud & DevOps
    if (r.includes('cloud') || has('aws') || r.includes('azure') || r.includes('devops')) {
        return {
            l2: ["Cloud Concepts", "Linux Basics", "Git Version Control", "Shell Scripting"],
            l3: ["AWS/Azure Core Services", "Docker Basics", "CI/CD Intro", "Server Management"],
            l4: ["Kubernetes (K8s)", "Terraform (IaC)", "Monitoring (Prometheus)", "Microservices"],
            l5: ["Cloud Architecture", "Site Reliability Eng", "FinOps", "Multi-Cloud Strategy"]
        };
    }

    // 4. Emerging Tech
    if (r.includes('block') || r.includes('chain') || r.includes('crypto') || has('web3')) {
        return {
            l2: ["Blockchain Theory", "Cryptography", "Decentralization", "Wallets Setup"],
            l3: ["Smart Contracts", "Solidity/Rust", "Web3.js", "Ethereum VM"],
            l4: ["DApp Development", "Consensus Algorithms", "DeFi Protocols", "Security Auditing"],
            l5: ["Zero Knowledge Proofs", "Layer 2 Solutions", "Tokenomics", "Gov Systems"]
        };
    }
    if (r.includes('quantum')) {
        return {
            l2: ["Quantum Physics Intro", "Linear Algebra", "Complex Numbers", "Qubit Basics"],
            l3: ["Quantum Gates", "Q# / Qiskit", "Superposition", "Entanglement"],
            l4: ["Quantum Algorithms", "Shor's Algorithm", "Error Correction", "Quantum Crypto"],
            l5: ["Quantum Hardware", "Post-Quantum Crypto", "Research Methods", "QML"]
        };
    }
    if (has('iot') || r.includes('embedded') || r.includes('robot')) {
        return {
            l2: ["Electronics Basics", "C Programming", "Arduino/RPi", "Sensors & Actuators"],
            l3: ["Microcontrollers", "RTOS Basics", "Circuit Design", "IoT Protocols (MQTT)"],
            l4: ["Embedded Linux", "PCB Design", "Edge Computing", "Motor Control"],
            l5: ["Robotics Operating Sys", "Industrial IoT", "Firmware Security", "Autonomous Nav"]
        };
    }
    if (has('ar') || has('vr') || has('xr') || r.includes('game') || r.includes('unity') || r.includes('unreal')) {
        return {
            l2: ["3D Math Basics", "C# / C++", "Unity/Unreal Install", "Game Loop"],
            l3: ["Asset Integration", "Physics Engines", "Lighting & Shaders", "UI Systems"],
            l4: ["VR Interaction SDKs", "Multiplayer Netcode", "Performance Opt", "AR Foundation"],
            l5: ["Graphics Programming", "Procedural Gen", "Spatial Computing", "Metaverse Arch"]
        };
    }

    // 5. App Dev & Web
    if (r.includes('mobile') || r.includes('flutter') || has('ios') || r.includes('android')) {
        return {
            l2: ["Programming (Dart/Swift)", "Mobile UX Basics", "IDE Setup", "Layouts"],
            l3: ["State Management", "API Consumption", "Navigation Patterns", "Debugging"],
            l4: ["Native Modules", "Performance Profiling", "App Store Deploy", "Animations"],
            l5: ["Architecture Patterns", "CI/CD for Mobile", "Security Best Practices", "Cross-Platform Arch"]
        };
    }

    // 6. Backend Engineering
    if (r.includes('backend') || r.includes('back-end') || r.includes('server') || has('db') || r.includes('database')) {
        return {
            l2: ["HTTP & DNS Basics", "Command Line (Bash)", "Git Version Control", "Programming Basics (JS/Python)"],
            l3: ["Node.js / Python", "Express / FastAPI", "SQL Basics (PostgreSQL)", "REST API Design"],
            l4: ["Database Modeling", "Auth & Security (JWT)", "Docker & Containers", "Caching (Redis)"],
            l5: ["Microservices Pattern", "System Design", "Message Queues (Kafka)", "GraphQL / gRPC"]
        };
    }

    // Default: Web / Full-Stack
    return {
        l2: ["Internet Basics", "HTML5 Structure", "CSS Styling", "VS Code Setup"],
        l3: ["JavaScript Basics", "Git & GitHub", "Responsive Design", "DOM Manipulation"],
        l4: ["React / Next.js", "API Integration", "Tailwind CSS", "State Management"],
        l5: ["System Architecture", "Performance Optimization", "CI/CD Pipelines", "Team Leadership"]
    };
};

// ─── Structured Fallback (Matches RoadmapNode schema exactly) ────────────────
function buildFallback(targetRole: string): RoadmapNode[] {
    const data = getDomainData(targetRole);
    return [
        { id: '1', level: 'NSQF Level 2', title: `${targetRole} — Foundations`, description: `Core fundamentals and digital literacy for ${targetRole}.`, duration: '4 weeks', status: 'in-progress', topics: data.l2 },
        { id: '2', level: 'NSQF Level 3', title: `Junior ${targetRole} Associate`, description: 'Working knowledge of essential tools and frameworks.', duration: '6 weeks', status: 'locked', topics: data.l3 },
        { id: '3', level: 'NSQF Level 4', title: `Professional ${targetRole}`, description: 'Independent execution and real-world problem solving.', duration: '10 weeks', status: 'locked', topics: data.l4 },
        { id: '4', level: 'NSQF Level 5', title: `Senior ${targetRole} Specialist`, description: 'Architecture, strategy, and advanced implementations.', duration: '14 weeks', status: 'locked', topics: data.l5 },
        { id: '5', level: 'NSQF Level 6', title: `Lead ${targetRole} Architect`, description: 'Leadership, innovation, and complex systems design.', duration: '16 weeks', status: 'locked', topics: ['Executive Strategy', 'Innovation Leadership', 'Mentorship & Coaching', 'Industry Impact'] },
    ];
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export async function buildPath(profile: any, targetRole: string): Promise<RoadmapNode[]> {
    const MAX_RETRIES = 3;
    let attempt = 0;

    while (attempt < MAX_RETRIES) {
        try {
            console.log(`Path Builder: AI Generation Attempt ${attempt + 1}/${MAX_RETRIES} for "${targetRole}"`);

            const response = await getModel().invoke([
                new SystemMessage(`You are an expert NSQF Career Path Builder for India's vocational learners.
                
Generate a career roadmap with EXACTLY 5 nodes (NSQF Level 2 to Level 6) for the target role: "${targetRole}".

STRICT RULES:
- ALWAYS start at "NSQF Level 2" as "in-progress".
- ALL other levels MUST be "locked".
- Do NOT mark any level as "completed" automatically.
- "level" field MUST be one of: "NSQF Level 2", "NSQF Level 3", "NSQF Level 4", "NSQF Level 5", "NSQF Level 6"
- "status" field MUST be one of: "completed", "in-progress", "locked"
- "id" MUST be a string: "1", "2", "3", "4", "5"

Domains covered: Cyber Security, AI/ML (RAG, Agents), Data, Cloud, DevOps, Quantum, IoT/Robotics, Blockchain, AR/VR, Mobile, Web, Backend.

Output ONLY a valid JSON array. No preamble, no markdown fences, no trailing text.
Schema for each node:
{
  "id": "1",
  "level": "NSQF Level 2",
  "title": "...",
  "description": "...",
  "duration": "X weeks",
  "status": "in-progress",
  "topics": ["Topic 1", "Topic 2", "Topic 3", "Topic 4"]
}`),
                new HumanMessage(`Profile: ${JSON.stringify(profile)}\nTarget Role: ${targetRole}`)
            ]);

            // Step 1: Extract the JSON array robustly
            const rawArray = extractJsonArray(response.content.toString());

            // Step 2: Validate and sanitize against Zod schema
            const validated = validateAndSanitize(rawArray);

            console.log(`Path Builder: AI Success — ${validated.length} valid nodes returned.`);
            return validated;

        } catch (error: any) {
            console.error(`Path Builder Attempt ${attempt + 1} Failed:`, error.message || error);

            const isRateLimit = error.message?.includes('429') || error.message?.includes('Quota') || error.status === 429;
            const isValidationError = error.message?.includes('Zod') || error.message?.includes('No valid JSON array');

            if (isRateLimit) {
                console.warn('Path Builder: Rate Limit Hit. Switching to Fallback immediately.');
                break;
            }

            if (isValidationError) {
                console.warn('Path Builder: AI output failed validation. Retrying with stricter prompt...');
            }

            if (attempt < MAX_RETRIES - 1) {
                await new Promise(resolve => setTimeout(resolve, 1200 * (attempt + 1))); // Exponential backoff
                attempt++;
                continue;
            }
            break;
        }
    }

    // ─── FALLBACK: Only if AI completely fails ────────────────────────────────
    console.warn(`Path Builder [FALLBACK]: AI failed after ${MAX_RETRIES} attempts. Using structured template for "${targetRole}".`);
    return buildFallback(targetRole);
}
