export const DASHBOARD_TOUR = [
    {
        targetId: "tour-sidebar-logo",
        title: "Welcome to CareerOS",
        description: "This is your personal command center for career growth. Let's take a quick tour.",
        placement: "right"
    },
    {
        targetId: "tour-level-card",
        title: "Your NSQF Level",
        description: "This reflects your current verified skill level. Complete lessons and quizzes to level up from L2 to L6.",
        placement: "bottom"
    },
    {
        targetId: "tour-roadmap-card",
        title: "Skills Verified",
        description: "Track your progress! This shows exactly how many industry-standard skills you've mastered.",
        placement: "bottom"
    },
    {
        targetId: "tour-activity-chart",
        title: "Track Consistency",
        description: "Consistency is key! Watch your learning hours grow here every day.",
        placement: "top"
    },
    {
        targetId: "tour-nav-pathway",
        title: "Career Roadmap",
        description: "Explore your interactive, NSQF-aligned curriculum. Every node is a step toward your goal.",
        placement: "right"
    },
    {
        targetId: "tour-nav-learning",
        title: "Learning Journey",
        description: "Watch curated video playlists for each topic in your roadmap.",
        placement: "right"
    },
    {
        targetId: "tour-nav-portfolio",
        title: "Skill Demos",
        description: "Prove your skills by building real-world projects and getting AI feedback.",
        placement: "right"
    },
    {
        targetId: "tour-nav-memory",
        title: "My Memory",
        description: "Review everything you've learned. AI organizes your knowledge for easy recall.",
        placement: "right"
    },
    {
        targetId: "tour-nav-opportunities",
        title: "Opportunities",
        description: "Find jobs and internships that strictly match your verified skills.",
        placement: "right"
    },
    {
        targetId: "tour-nav-resume-builder",
        title: "Resume Builder",
        description: "Create ATS-friendly resumes tailored to your matched job opportunities.",
        placement: "right"
    },
    {
        targetId: "tour-nav-resume-checker",
        title: "ATS Checker",
        description: "Upload your existing resume to check its ATS score against specific job roles.",
        placement: "right"
    }
] as const;

export const TOURS = {
    dashboard: DASHBOARD_TOUR
};
