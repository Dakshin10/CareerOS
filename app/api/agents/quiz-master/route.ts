import { NextRequest, NextResponse } from 'next/server';
import { ChatOpenAI } from '@langchain/openai';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';

// Initialize the model (lazy init pattern)
const getModel = () => {
    return new ChatOpenAI({
        modelName: "gpt-4o-mini", // Fast & Cost-effective for simple MCQs
        temperature: 0.3, // Lower temp for factual questions
        openAIApiKey: process.env.OPENAI_API_KEY
    });
};

export async function POST(req: NextRequest) {
    try {
        const { topic, role, level } = await req.json();

        // Fallback for missing keys
        if (!process.env.OPENAI_API_KEY) {
            return NextResponse.json(getFallbackQuiz(topic), { status: 200 });
        }

        const model = getModel();

        const response = await model.invoke([
            new SystemMessage(`You are an expert technical interviewer and educator.
            Create a mini-quiz of 5 Multiple Choice Questions (MCQs) to test the user's understanding of the given topic.
            
            Target Audience: Aspiring ${role} at ${level || 'Beginner'} level.
            Focus: Practical knowledge, core concepts, and scenario-based thinking.
            
            Output JSON Array ONLY:
            [
              {
                "question": "Question text here?",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctIndex": 0, // 0-3
                "explanation": "Brief explanation why A is correct."
              }
            ]`),
            new HumanMessage(`Topic: ${topic}`)
        ]);

        const content = response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim();
        const quiz = JSON.parse(content);

        return NextResponse.json(quiz);

    } catch (error) {
        console.error("Quiz Master Failure:", error);
        return NextResponse.json(getFallbackQuiz("General"), { status: 200 });
    }
}

// Fallback logic if API fails
function getFallbackQuiz(topic: string) {
    return [
        {
            question: `What is a key benefit of mastering ${topic}?`,
            options: ["Improved efficiency", "Increased complexity", "Slower performance", "More bugs"],
            correctIndex: 0,
            explanation: "Mastering core concepts generally leads to better efficiency and problem-solving."
        },
        {
            question: "Which of the following describes a best practice in this field?",
            options: ["Guessing blindly", "Following documentation", "ignoring errors", "Copying code without understanding"],
            correctIndex: 1,
            explanation: "Documentation provides the most reliable source of truth for implementation."
        },
        {
            question: "Why is verification important?",
            options: ["It wastes time", "It ensures correctness", "It looks cool", "No reason"],
            correctIndex: 1,
            explanation: "Verification confirms that your skill meets the required standards."
        }
    ];
}
