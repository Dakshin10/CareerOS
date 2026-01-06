export type StudentLevel = 'Freshman' | 'Sophomore' | 'Junior' | 'Senior';

export const SYLLABUS: Record<StudentLevel, string[]> = {
    'Freshman': [
        'Arrays/Lists',
        'Loops',
        'SQL Queries',
        'REST API' // Basic fetch
    ],
    'Sophomore': [
        'Maps/Objects',
        'Async/Await',
        'Joins',
        'Error Handling',
        'Authentication'
    ],
    'Junior': [
        'Recursion',
        'Transactions',
        'Trees/Graphs',
        'Promises' // Advanced promise handling
    ],
    'Senior': [
        // In a real app, we'd have more complex ones like 'Microservices', 'Docker', etc.
        // potentially reuse some existing regexes or add new ones if we had them.
        // For now, let's use what we can detect or placeholders.
        'Trees/Graphs',
        'Transactions',
        'Authentication'
        // We might not detect 'Microservices' easily with regex yet, so sticking to detectable ones
        // + 'Recursion' as a must-have for seniors too.
    ]
};
