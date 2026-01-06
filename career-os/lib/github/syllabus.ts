export type StudentLevel = 'Freshman' | 'Sophomore' | 'Junior' | 'Senior';

export const SYLLABUS: Record<StudentLevel, string[]> = {
    'Freshman': [
        'Arrays/Lists',
        'Loops',
        'SQL Queries',
        'REST API'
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
        'Promises'
    ],
    'Senior': [
        'Trees/Graphs',
        'Transactions',
        'Authentication'
    ]
};
