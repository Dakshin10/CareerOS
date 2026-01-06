import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// Define Concept Categories
export type ConceptCategory = 'DSA' | 'Algorithms' | 'Database' | 'Web/Architecture';

export interface ConceptMatch {
    file: string;
    count: number;
    snippets: string[];
}

export interface Concept {
    name: string;
    category: ConceptCategory;
    pattern?: RegExp; // Optional for client-side usage
    count: number;
    matches: ConceptMatch[];
    firstUsed?: string; // Date string (e.g., "Mar 15")
}

// Initialize Concepts
const getInitialConcepts = (): Concept[] => [
    // DSA
    { name: "Arrays/Lists", category: "DSA", pattern: /Array\.prototype|map\(|filter\(|forEach\(|\[.*\]/g, count: 0, matches: [] },
    { name: "Loops", category: "DSA", pattern: /(for|while)\s*\(/g, count: 0, matches: [] },
    { name: "Maps/Objects", category: "DSA", pattern: /Map\s*\(|Object\.(entries|values|keys)|dict\s*\(|\{.*\}/g, count: 0, matches: [] },

    // Algorithms
    { name: "Async/Await", category: "Algorithms", pattern: /async\s+function|async\s+\(|await\s+/g, count: 0, matches: [] },
    { name: "Promises", category: "Algorithms", pattern: /\.then\(|new\s+Promise/g, count: 0, matches: [] },
    { name: "Recursion", category: "Algorithms", pattern: /(function\s+\w+\([^)]*\)\s*\{.*?\1)|(def\s+(\w+)\s*\(.*\):.*\3\()/gs, count: 0, matches: [] },
    { name: "Trees/Graphs", category: "Algorithms", pattern: /(class\s+Node|adjacency|depthFirst|breadthFirst|TreeNode|Graph)/gi, count: 0, matches: [] },

    // Database
    { name: "SQL Queries", category: "Database", pattern: /SELECT.*FROM|INSERT\s+INTO|UPDATE\s+.*SET|DELETE\s+FROM/gi, count: 0, matches: [] },
    { name: "Joins", category: "Database", pattern: /JOIN|INNER JOIN|LEFT JOIN/gi, count: 0, matches: [] },
    { name: "Transactions", category: "Database", pattern: /(BEGIN TRANSACTION|COMMIT;|ROLLBACK;|sql\.transaction)/gi, count: 0, matches: [] },

    // Web
    { name: "REST API", category: "Web/Architecture", pattern: /(GET|POST|PUT|DELETE)\s+|(app|router)\.(get|post|put|delete)\(/gi, count: 0, matches: [] },
    { name: "Error Handling", category: "Web/Architecture", pattern: /try\s*\{|catch\s*\(|throw\s+new\s+Error/g, count: 0, matches: [] },
    { name: "Authentication", category: "Web/Architecture", pattern: /Auth|Login|Bearer|JWT|Session/gi, count: 0, matches: [] },
];

export interface AnalysisResult {
    concepts: Concept[];
    totalFilesScanned: number;
}

export function detectConcepts(files: { path: string, content: string }[]): AnalysisResult {
    const concepts = getInitialConcepts();

    files.forEach(file => {
        concepts.forEach(concept => {
            // Reset regex state
            concept.pattern.lastIndex = 0;

            const fileMatches = file.content.match(concept.pattern);
            if (fileMatches) {
                concept.count += fileMatches.length;

                // Store detailed match info
                concept.matches.push({
                    file: file.path,
                    count: fileMatches.length,
                    snippets: fileMatches.slice(0, 3) // Store top 3 snippets
                });
            }
        });
    });

    return {
        concepts: concepts.filter(c => c.count > 0).sort((a, b) => b.count - a.count),
        totalFilesScanned: files.length
    };
}
