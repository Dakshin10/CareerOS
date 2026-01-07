import { ModelFactory } from './model-factory';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

const model = ModelFactory.getModel({
    temperature: 0.2,
    overrideKeyName: 'GOOGLE_API_KEY'
});

export async function profileLearner(githubData: any, quizAnswers: any) {
    const response = await model.invoke([
        new SystemMessage(`You are a Career Profiler. Analyze GitHub activity and quiz answers to build a comprehensive learner profile.
    Output JSON: {
      "skills": ["..."],
      "education_level": "...",
      "interests": ["..."],
      "recommended_path": "Full Stack Developer" | "Data Scientist" | "DevOps",
      "pace": "fast" | "moderate" | "slow"
    }`),
        new HumanMessage(`GitHub: ${JSON.stringify(githubData)}\nQuiz: ${JSON.stringify(quizAnswers)}`)
    ]);

    return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());
}
