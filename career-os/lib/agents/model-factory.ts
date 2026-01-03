
import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';

export type AIProvider = 'openai' | 'google';

interface ModelConfig {
    temperature?: number;
    modelName?: string;
    jsonMode?: boolean;
}

export class ModelFactory {
    static getModel(config: ModelConfig = {}): BaseChatModel {
        const openAIKey = process.env.OPENAI_API_KEY;
        const googleKey = process.env.GOOGLE_API_KEY;

        // PRIORITIZE GOOGLE GEMINI if key exists (since OpenAI is hitting 429)
        if (googleKey) {
            console.log("Using AI Provider: Google Gemini");
            return new ChatGoogleGenerativeAI({
                model: "gemini-2.0-flash",
                maxOutputTokens: 2048,
                apiKey: googleKey,
                temperature: config.temperature ?? 0.7,
            }) as BaseChatModel;
        }

        // Fallback to OpenAI
        if (openAIKey) {
            console.log("Using AI Provider: OpenAI");
            return new ChatOpenAI({
                modelName: "gpt-4o-mini",
                openAIApiKey: openAIKey,
                temperature: config.temperature ?? 0.7,
                modelKwargs: config.jsonMode ? { response_format: { type: "json_object" } } : undefined
            }) as BaseChatModel;
        }

        throw new Error("No valid AI API Keys found (Checked OPENAI_API_KEY and GOOGLE_API_KEY).");
    }
}
