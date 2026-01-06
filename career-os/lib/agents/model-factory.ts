
import { ChatOpenAI } from '@langchain/openai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';

export type AIProvider = 'openai' | 'google';

interface ModelConfig {
    temperature?: number;
    modelName?: string;
    jsonMode?: boolean;
    overrideKeyName?: string; // e.g. 'ATS_GOOGLE_KEY'
}

export class ModelFactory {
    static getModel(config: ModelConfig = {}): BaseChatModel {
        // 1. Try Specific Override Key first
        let specificKey = config.overrideKeyName ? process.env[config.overrideKeyName] : undefined;

        const openAIKey = specificKey || process.env.OPENAI_API_KEY || process.env.OPEN_AI_API_KEY;
        const googleKey = specificKey || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;

        const isOpenAIValid = openAIKey?.startsWith('sk-');
        const isGoogleValid = googleKey?.startsWith('AIza');

        // Allow explicit override if needed, but defaults to checking validity

        // 1. Valid OpenAI Key?
        if (isOpenAIValid) {
            console.log("ModelFactory: Using AI Provider: OpenAI");
            return new ChatOpenAI({
                modelName: "gpt-4o-mini",
                openAIApiKey: openAIKey,
                temperature: config.temperature ?? 0.7,
                modelKwargs: config.jsonMode ? { response_format: { type: "json_object" } } : undefined
            }) as BaseChatModel;
        }

        // 2. Valid Google Key? (Prioritize this over the fallback!)
        if (isGoogleValid) {
            console.log("ModelFactory: Using Google Gemini. Model: gemini-flash-latest");
            return new ChatGoogleGenerativeAI({
                model: "gemini-flash-latest",
                maxOutputTokens: 2048,
                apiKey: googleKey,
                temperature: config.temperature ?? 0.7,
                maxRetries: 3,
                modelKwargs: config.jsonMode ? { responseMimeType: "application/json" } : undefined
            }) as BaseChatModel;
        }

        // 3. Fallback: User put Google Key in OpenAI variable (Common mistake)
        // Only verify this if we didn't find a valid Google key above
        if (openAIKey?.startsWith('AIza')) {
            console.log("ModelFactory: Fallback to Gemini (Key Mismatch). URL: gemini-flash-latest");
            return new ChatGoogleGenerativeAI({
                model: "gemini-flash-latest",
                maxOutputTokens: 2048,
                apiKey: openAIKey,
                temperature: config.temperature ?? 0.7,
                maxRetries: 3,
                modelKwargs: config.jsonMode ? { responseMimeType: "application/json" } : undefined
            }) as BaseChatModel;
        }

        throw new Error("No valid AI API Keys found. Please set OPENAI_API_KEY (starts with 'sk-') or GOOGLE_API_KEY (starts with 'AIza') in .env.local");
    }
}
