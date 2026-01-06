"use client"

import { useChat } from '@ai-sdk/react';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Bot, User, Send, Loader2, FileCode } from "lucide-react"
import { useEffect, useRef } from 'react';

export default function AgentChat({ initialRepo, accessToken }: { initialRepo?: string, accessToken?: string }) {
    // @ts-ignore
    const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
        body: { repo: initialRepo },
        headers: accessToken ? { 'Authorization': `Bearer ${accessToken}` } : undefined
    });
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Chat initialized with repo context
    }, [initialRepo, accessToken]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <Card className="flex flex-col h-[600px] w-full max-w-4xl mx-auto bg-[#1a1a1a] border-[#333] shadow-xl">
            <CardHeader className="border-b border-[#333] pb-4">
                <CardTitle className="flex items-center gap-2 text-white">
                    <Bot className="h-6 w-6 text-[#7c3aed]" />
                    Agent Engineer
                    {initialRepo && (
                        <span className="text-xs font-mono text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded border border-blue-500/30">
                            {initialRepo}
                        </span>
                    )}
                    <span className="text-xs font-normal text-gray-400 bg-[#2a2a2a] px-2 py-0.5 rounded-full border border-[#444]">
                        Read-Only Mode
                    </span>
                </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 p-0 overflow-hidden relative">
                <div ref={scrollRef} className="h-full overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4 opacity-50">
                            <FileCode className="h-16 w-16" />
                            <p>Ask me to explain any file in your repositories.</p>
                        </div>
                    )}

                    {messages.map(m => (
                        <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`
                        max-w-[80%] rounded-2xl px-4 py-3 text-sm
                        ${m.role === 'user'
                                    ? 'bg-[#7c3aed] text-white rounded-br-none'
                                    : 'bg-[#2a2a2a] text-gray-100 rounded-bl-none border border-[#444]'}
                    `}>
                                <div className="flex items-center gap-2 mb-1 opacity-50 text-xs">
                                    {m.role === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                                    <span>{m.role === 'user' ? 'You' : 'Agent'}</span>
                                </div>
                                <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                                    {m.content}
                                    {m.toolInvocations?.map((toolInvocation) => {
                                        const toolCallId = toolInvocation.toolCallId;
                                        // @ts-ignore
                                        const result = toolInvocation.result;
                                        return (
                                            <div key={toolCallId} className="mt-2 text-xs bg-black/30 p-2 rounded border border-white/10">
                                                <span className="text-emerald-400 font-bold">🔧 Tool: {toolInvocation.toolName}</span>
                                                {result ? (
                                                    <span className="ml-2 text-gray-500">Completed</span>
                                                ) : (
                                                    <span className="ml-2 animate-pulse text-yellow-500">Running...</span>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                    {error && (
                        <div className="flex justify-center p-4">
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-2 rounded-lg text-sm max-w-lg">
                                <p className="font-bold">Error:</p>
                                <p>{error.message}</p>
                            </div>
                        </div>
                    )}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-[#2a2a2a] rounded-2xl px-4 py-3 rounded-bl-none border border-[#444]">
                                <Loader2 className="h-4 w-4 animate-spin text-[#7c3aed]" />
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>

            <CardFooter className="p-4 border-t border-[#333] bg-[#1a1a1a]">
                <form onSubmit={(e) => {
                    console.log("Submitting chat...", input);
                    handleSubmit(e);
                }} className="flex gap-2 w-full">
                    <Input
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Ex: List files in 'my-repo' and explain auth.ts..."
                        className="bg-[#0a0a0a] border-[#333] text-white focus-visible:ring-[#7c3aed]"
                    />
                    <Button type="submit" disabled={isLoading} className="bg-[#7c3aed] hover:bg-[#6d28d9]">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
}
