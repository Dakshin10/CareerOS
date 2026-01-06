"use client"

import { useChat } from "@ai-sdk/react"
import { Send, Sparkles, Bot } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRef, useEffect, useState } from "react"

interface RepoChatProps {
    repo: any
}

export function RepoChat({ repo }: RepoChatProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [messages, setMessages] = useState<any[]>([])
    const [localInput, setLocalInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)

    // Prepare context
    const repoContext = {
        repoName: repo.name,
        description: repo.description,
        languages: repo.language,
        stars: repo.stargazers_count
    }

    // Auto-scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!localInput.trim() || isLoading) return

        const userMessage = { id: Date.now().toString(), role: "user", content: localInput }
        setMessages(prev => [...prev, userMessage])
        setLocalInput("")
        setIsLoading(true)

        try {
            const response = await fetch("/api/repo-chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                    repoContext
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || response.statusText)
            }

            const assistantMessage = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.content
            }

            setMessages(prev => [...prev, assistantMessage])

        } catch (error) {
            console.error("Chat error:", error)
            setMessages(prev => [...prev, { id: Date.now().toString(), role: "assistant", content: "Sorry, I encountered an error. Please try again." }])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col h-[350px] border border-white/10 rounded-lg bg-black/40 overflow-hidden">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-3 opacity-70">
                        <div className="p-3 bg-purple-500/10 rounded-full">
                            <Bot className="w-8 h-8 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-gray-200 font-medium">Ask about {repo.name}</p>
                            <p className="text-sm text-gray-500 max-w-[250px] mx-auto mt-1">
                                "What is this repo for?" <br />
                                "What tech stack does it use?"
                            </p>
                        </div>
                    </div>
                )}

                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.role === 'user'
                                ? 'bg-purple-600 text-white rounded-tr-sm'
                                : 'bg-white/10 text-gray-200 rounded-tl-sm'
                                }`}
                        >
                            {m.content}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-white/10 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 bg-black/60 shrink-0">
                <div className="relative flex gap-2">
                    <Input
                        value={localInput}
                        onChange={(e) => setLocalInput(e.target.value)}
                        placeholder={`Ask AI about ${repo.name}...`}
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus-visible:ring-purple-500/50"
                        disabled={isLoading}
                        autoFocus
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={isLoading || !localInput.trim()}
                        className="bg-purple-600 hover:bg-purple-500 text-white shrink-0"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </form>
        </div>
    )
}
