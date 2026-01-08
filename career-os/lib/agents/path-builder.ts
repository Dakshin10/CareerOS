
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ModelFactory } from './model-factory';

// Lazy init to prevent top-level crashes
const getModel = () => ModelFactory.getModel({
    temperature: 0.1,
    overrideKeyName: 'COACH_GOOGLE_KEY'
});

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

    // 4. Emerging Tech (Blockchain, Quantum, IoT, VR)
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
    if (r.includes('mobile') || r.includes('app') || r.includes('flutter') || has('ios') || r.includes('android')) {
        return {
            l2: ["Programming (Dart/Swift)", "Mobile UX Basics", "IDE Setup", "Layouts"],
            l3: ["State Management", "API Consumption", "Navigation Patterns", "Debugging"],
            l4: ["Native Modules", "Performance Profiling", "App Store Deploy", "Animations"],
            l5: ["Architecture Patterns", "CI/CD for Mobile", "Security Best Practices", "Cross-Platform Arch"]
        };
    }

    // 6. Backend Engineering (NEW)
    if (r.includes('backend') || r.includes('back-end') || r.includes('server') || has('db') || r.includes('database')) {
        return {
            l2: ["HTTP & DNS Basics", "Command Line (Bash)", "Git Version Control", "Programming Basics (JS/Python)"],
            l3: ["Node.js / Python", "Express / FastAPI", "SQL Basics (PostgreSQL)", "REST API Design"],
            l4: ["Database Modeling", "Auth & Security (JWT)", "Docker & Containers", "Caching (Redis)"],
            l5: ["Microservices Pattern", "System Design", "Message Queues (Kafka)", "GraphQL / gRPC"]
        };
    }

    // Default Web/Software
    return {
        l2: ["Internet Basics", "HTML5 Structure", "CSS Styling", "VS Code Setup"],
        l3: ["JavaScript Basics", "Git & GitHub", "Responsive Design", "DOM Manipulation"],
        l4: ["React / Next.js", "API Integration", "Tailwind CSS", "State Management"],
        l5: ["System Architecture", "Performance Optimization", "CI/CD Pipelines", "Team Leadership"]
    };
};

export async function buildPath(profile: any, targetRole: string) {
    const MAX_RETRIES = 3;
    let attempt = 0;

    while (attempt < MAX_RETRIES) {
        try {
            // Validation handled by ModelFactory
            console.log(`Path Builder: AI Generation Attempt ${attempt + 1}/${MAX_RETRIES} for ${targetRole}`);

            const response = await getModel().invoke([
                new SystemMessage(`You are an NSQF Path Builder Expert. 
                Create a highly detailed, technical career roadmap (L2 to L6) for the target role: "${targetRole}".
                
                Analyze the User Profile (Qualification/Degree).
                - ALWAYS start the roadmap at NSQF Level 2 as 'in-progress'.
                - Do NOT mark any levels as 'completed' automatically. The user needs to verify all skills.
                
                We cover: Cyber Security, AI/ML (RAG, Agents), Data, Cloud, DevOps, Quantum, IoT/Robotics, Blockchain, AR/VR, Mobile.
                
                Output JSON array of nodes:
                [{ "id": "1", "level": "L2", "title": "...", "description": "...", "duration": "...", "status": "completed" | "in-progress" | "locked", "topics": [...] }]`),
                new HumanMessage(`Profile: ${JSON.stringify(profile)}\nTarget Role: ${targetRole}`)
            ]);

            return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());

        } catch (error: any) {
            console.error(`Path Builder Attempt ${attempt + 1} Failed:`, error.message || error);

            // Check for Rate Limit (429) or Overloaded (503)
            const isRateLimit = error.message?.includes("429") || error.message?.includes("Quota") || error.status === 429;

            if (isRateLimit && attempt < MAX_RETRIES - 1) {
                // SMARTER BACKOFF: Parse 'retryDelay' from error if available (e.g. "retryDelay":"9s")
                let waitTime = 5000 * Math.pow(2, attempt); // Default: 5s, 10s, 20s

                const retryMatch = error.message?.match(/retryDelay"?\s*:\s*"?(\d+)s/);
                if (retryMatch && retryMatch[1]) {
                    waitTime = (parseInt(retryMatch[1]) + 1) * 1000; // Wait requested time + 1s buffer
                    console.log(`Path Builder: Usage Limit. Server requested wait: ${retryMatch[1]}s`);
                }

                console.log(`Path Builder: Waiting ${waitTime}ms before retry...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
                attempt++;
                continue;
            }

            // If not rate limit, or max retries reached, break to fallback
            break;
        }
    }

    // FALLBACK (Only if AI totally fails)
    console.warn("Path Builder [AI Failed] - Switching to Fallback Mode.");
    const data = getDomainData(targetRole);

    return [
        {
            id: "1", level: "NSQF Level 2", title: `${targetRole} Foundations`, description: `Core fundamentals and literacy for ${targetRole}.`, duration: "4 weeks", status: "in-progress",
            topics: data.l2
        },
        {
            id: "2", level: "NSQF Level 3", title: `Junior ${targetRole} Associate`, description: "Working knowledge of essential tools and frameworks.", duration: "6 weeks", status: "locked",
            topics: data.l3
        },
        {
            id: "3", level: "NSQF Level 4", title: `Professional ${targetRole}`, description: "Independent execution and problem solving.", duration: "10 weeks", status: "locked",
            topics: data.l4
        },
        {
            id: "4", level: "NSQF Level 5", title: `Senior ${targetRole} Specialist`, description: "Architecture, strategy, and advanced implementations.", duration: "14 weeks", status: "locked",
            topics: data.l5
        },
        { id: "5", level: "NSQF Level 6", title: `Lead ${targetRole} Architect`, description: "Leadership, innovation, and complex systems design.", duration: "16 weeks", status: "locked", topics: ["Executive Strategy", "Innovation", "Mentorship", "Industry Leadership"] }
    ];
}
