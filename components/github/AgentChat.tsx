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
        <Card className="flex flex-col h-[600px] w-full max-w-4xl mx-auto bg-card border-border shadow-xl">
            <CardHeader className="border-b border-border pb-4">
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                    <Bot className="h-6 w-6 text-primary" />
                    Agent Engineer
                    {initialRepo && (
                        <span className="text-xs font-mono text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/30">
                            {initialRepo}
                        </span>
                    )}
                    <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                        Read-Only Mode
                    </span>
                </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 p-0 overflow-hidden relative">
                <div ref={scrollRef} className="h-full overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4 opacity-50">
                            <FileCode className="h-16 w-16" />
                            <p>Ask me to explain any file in your repositories.</p>
                        </div>
                    )}

                    {messages.map(m => (
                        <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`
                        max-w-[80%] rounded-2xl px-4 py-3 text-sm
                        ${m.role === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-br-none'
                                    : 'bg-muted text-foreground rounded-bl-none border border-border'}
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
                                            <div key={toolCallId} className="mt-2 text-xs bg-background/50 p-2 rounded border border-border">
                                                <span className="text-emerald-500 font-bold">🔧 Tool: {toolInvocation.toolName}</span>
                                                {result ? (
                                                    <span className="ml-2 text-muted-foreground">Completed</span>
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
                            <div className="bg-muted rounded-2xl px-4 py-3 rounded-bl-none border border-border">
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>

            <CardFooter className="p-4 border-t border-border bg-card">
                <form onSubmit={(e) => {
                    console.log("Submitting chat...", input);
                    handleSubmit(e);
                }} className="flex gap-2 w-full">
                    <Input
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Ex: List files in 'my-repo' and explain auth.ts..."
                        className="bg-background border-border text-foreground focus-visible:ring-primary"
                    />
                    <Button type="submit" disabled={isLoading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
}

