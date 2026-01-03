import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

const model = new ChatOpenAI({
    modelName: "gpt-4o-mini", // In real app, use gpt-4-vision-preview for images
    temperature: 0.3,
});

export async function verifySkill(skill: string, proofUrl: string, proofText: string) {
    const response = await model.invoke([
        new SystemMessage(`You are a Skill Coach. Verify the learner's skill based on the proof provided (URL/Text). valid proof includes GitHub links, deployed URLs, or detailed descriptions.
    Score from 0-100.
    Output JSON: { "score": number, "verified": boolean, "feedback": "string" }`),
        new HumanMessage(`Skill: ${skill}\nProof URL: ${proofUrl}\nProof Description: ${proofText}`)
    ]);

    return JSON.parse(response.content.toString().replace(/```json/g, '').replace(/```/g, '').trim());
}
