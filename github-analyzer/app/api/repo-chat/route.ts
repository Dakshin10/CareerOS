import OpenAI from 'openai'
import { NextRequest, NextResponse } from 'next/server'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!
})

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

        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: system },
                ...messages.slice(-10) // Context window of last 10 messages
            ],
            max_tokens: 500,
            temperature: 0.7
        })

        return NextResponse.json({
            role: 'assistant',
            content: response.choices[0]?.message?.content || "No response generated."
        })
    } catch (error: any) {
        console.error('Chat error:', error.message)
        const isQuotaError = error.message?.includes('quota') || error.code === 'insufficient_quota';

        return NextResponse.json({
            role: 'assistant',
            content: `Error: ${isQuotaError ? 'OpenAI quota exceeded. Please check your billing at platform.openai.com/account/billing.' : 'Sorry, something went wrong. Please try again.'}`
        }, { status: 200 }) // Return 200 so the frontend displays the error message as a chat bubble
    }
}
