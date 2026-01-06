export interface CareerProfile {
    educationLevel: '10th' | '12th' | 'ITI' | 'Diploma' | 'Degree';
    sectorInterest: string[];
    priorSkills: string[];
    location: string;
    timeAvailability: string;
    careerAspiration: string;
}

export interface SkillProgress {
    completed: string[];
    pending: string[];
    verified: boolean;
}

export interface NSQFLevel {
    level: number;
    role: string;
    description: string;
    duration: string;
    requiredSkills: string[];
    outcomes: string[];
}

export interface PathwayStep {
    id: string;
    title: string;
    nsqfLevel: number;
    description: string;
    skillsAcquired: string[];
    duration: string;
    certification?: string;
}

export interface GeneratedPathway {
    targetRole: string;
    steps: PathwayStep[];
    reasoning: string;
    totalDuration: string;
}

export interface Opportunity {
    id: string;
    role: string;
    sector: string;
    location: string;
    applyScore: number; // 0-100
    source: string;
    link: string;
}

// Learning Journey Types
export interface QuizQuestion {
    id: string;
    question: string;
    options: string[];
    correctAnswer: number; // index
}

export interface Lesson {
    id: string;
    title: string;
    type: 'video' | 'text' | 'quiz';
    content: string; // URL for video, markdown for text
    duration: string;
    completed: boolean;
    quiz?: QuizQuestion[];
}

export interface Module {
    id: string;
    title: string;
    description: string;
    nsqfLevel: number;
    status: 'locked' | 'not-started' | 'in-progress' | 'completed';
    progress: number; // percentage
    lessons: Lesson[];
}
