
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

        if (isOpenAIValid) {
            console.log("Using AI Provider: OpenAI");
            return new ChatOpenAI({
                modelName: "gpt-4o-mini",
                openAIApiKey: openAIKey,
                temperature: config.temperature ?? 0.7,
                modelKwargs: config.jsonMode ? { response_format: { type: "json_object" } } : undefined
            }) as BaseChatModel;
        }

        // Handle Fallback / Misconfiguration: User put Google Key in OpenAI variable
        if (openAIKey?.startsWith('AIza')) {
            console.warn("⚠️ DETECTED GOOGLE GEMINI KEY IN OPENAI_API_KEY VARIABLE. Switching to Google Provider.");
            return new ChatGoogleGenerativeAI({
                model: "gemini-flash-latest",
                maxOutputTokens: 2048,
                apiKey: openAIKey,
                temperature: config.temperature ?? 0.7,
                maxRetries: 0,
            }) as BaseChatModel;
        }

        if (isGoogleValid) {
            console.log("Using AI Provider: Google Gemini");
            return new ChatGoogleGenerativeAI({
                model: "gemini-flash-latest",
                maxOutputTokens: 2048,
                apiKey: googleKey,
                temperature: config.temperature ?? 0.7,
                maxRetries: 0,
            }) as BaseChatModel;
        }

        throw new Error("No valid AI API Keys found. Please set OPENAI_API_KEY (starts with 'sk-') or GOOGLE_API_KEY (starts with 'AIza') in .env.local");
    }
}
