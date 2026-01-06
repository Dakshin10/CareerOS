import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest, NextResponse } from 'next/server'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const { messages, repoContext } = await req.json()

        // Construct system prompt
        const system = `GitHub Repo: ${repoContext?.repoName || 'Unknown'}
${JSON.stringify(repoContext || {})}
Description: ${repoContext?.description || 'No description'}
Languages: ${repoContext?.languages || 'Unknown'}
Stars: ${repoContext?.stars || 0}

Answer ONLY about this repo. Be concise and helpful.`

        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        // Convert messages to Gemini format
        const history = messages.slice(-10).map((msg: any) => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const chat = model.startChat({
            history: history.slice(0, -1),
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.7
            }
        });

        const lastMessage = messages[messages.length - 1]?.content || '';
        const result = await chat.sendMessage(`${system}\n\nUser: ${lastMessage}`);
        const response = result.response;

        return NextResponse.json({
            role: 'assistant',
            content: response.text() || "No response generated."
        })
    } catch (error: any) {
        console.error('Chat error:', error.message)
        const isQuotaError = error.message?.includes('quota') || error.message?.includes('RESOURCE_EXHAUSTED');

        return NextResponse.json({
            role: 'assistant',
            content: `Error: ${isQuotaError ? 'Gemini quota exceeded. Please check your API usage.' : 'Sorry, something went wrong. Please try again.'}`
        }, { status: 200 }) // Return 200 so the frontend displays the error message as a chat bubble
    }
}
