"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, GitFork, Calendar, X, ExternalLink, Bot, Activity } from "lucide-react"
import { useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RepoChat } from "@/components/github/RepoChat"

interface Repo {
    id: number
    name: string
    description: string | null
    html_url: string
    stargazers_count: number
    language: string | null
    updated_at: string
    pushed_at: string
    fork: boolean
    full_name: string
}

export default function RepoFocusView({ repos }: { repos: Repo[] }) {
    const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null)
    const router = useRouter()

    const handleRepoClick = (repo: Repo) => {
        setSelectedRepo(repo)
    }

    const closeFocus = () => setSelectedRepo(null)

    return (
        <div className="relative min-h-[500px]">
            {/* Background Layer - Blurs when repo selected */}
            <div className={`transition-all duration-500 ease-in-out ${selectedRepo ? "blur-xl scale-95 opacity-50 brightness-50 pointer-events-none" : ""}`}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {repos.map((repo) => (
                        <Card
                            key={repo.id}
                            onClick={() => handleRepoClick(repo)}
                            className="glass-card cursor-pointer group border-none bg-card/40 hover:bg-card/60"
                        >
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <CardTitle className="text-foreground group-hover:text-primary transition-colors truncate font-bold text-lg">
                                        {repo.name}
                                    </CardTitle>
                                    {repo.fork && <Badge variant="outline" className="text-xs border-primary/30 text-primary bg-primary/10">Fork</Badge>}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground text-sm line-clamp-2 h-10 leading-relaxed">
                                    {repo.description || "No description available"}
                                </p>
                            </CardContent>
                            <CardFooter className="flex justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1"><Star className="h-3 w-3" /> {repo.stargazers_count}</span>
                                    <span className="flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                        {repo.language || "N/A"}
                                    </span>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Focus Modal Overlay */}
            <AnimatePresence>
                {selectedRepo && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        {/* Invisible backdrop click to close */}
                        <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={closeFocus} />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="w-full max-w-2xl z-50 pointer-events-auto max-h-[85vh] flex"
                        >
                            <Card className="bg-card border-primary shadow-xl border-2 w-full flex flex-col overflow-hidden">
                                <CardHeader className="border-b border-border">
                                    <div className="flex justify-between items-center">
                                        <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
                                            {selectedRepo.name}
                                            <a href={selectedRepo.html_url} target="_blank" className="text-muted-foreground hover:text-foreground">
                                                <ExternalLink className="h-5 w-5" />
                                            </a>
                                        </CardTitle>
                                        <Button variant="ghost" onClick={closeFocus} className="hover:bg-red-500/20 hover:text-red-500">
                                            <X className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                                    <p className="text-muted-foreground text-lg">
                                        {selectedRepo.description || "No description provided."}
                                    </p>

                                    <Tabs defaultValue="chat" className="w-full">
                                        <TabsList className="grid w-full grid-cols-3 bg-background/40 border border-border mb-4 h-12">
                                            <TabsTrigger value="chat" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground h-9">
                                                <Bot className="mr-2 h-4 w-4" /> AI Agent
                                            </TabsTrigger>
                                            <TabsTrigger value="structure" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white h-9">
                                                <GitFork className="mr-2 h-4 w-4" /> Structure
                                            </TabsTrigger>
                                            <TabsTrigger value="github" className="data-[state=active]:bg-muted data-[state=active]:text-foreground h-9">
                                                <ExternalLink className="mr-2 h-4 w-4" /> GitHub
                                            </TabsTrigger>
                                        </TabsList>

                                        {/* TAB 1: AI Chat */}
                                        <TabsContent value="chat" className="mt-0">
                                            <RepoChat repo={selectedRepo} />
                                        </TabsContent>

                                        {/* TAB 2: Structure Info */}
                                        <TabsContent value="structure" className="mt-0 space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-background/40 rounded-lg border border-border text-center">
                                                    <div className="text-2xl font-bold text-foreground mb-1">{selectedRepo.stargazers_count}</div>
                                                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Stars</div>
                                                </div>
                                                <div className="p-4 bg-background/40 rounded-lg border border-border text-center">
                                                    <div className="text-2xl font-bold text-foreground mb-1">{selectedRepo.fork ? "Yes" : "No"}</div>
                                                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Is Fork</div>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                                <h4 className="text-blue-500 font-semibold mb-2 flex items-center gap-2">
                                                    <Activity className="h-4 w-4" /> Deep Analysis Available
                                                </h4>
                                                <p className="text-sm text-muted-foreground mb-4">
                                                    View full structure grade, learning milestones, and bug analysis for this repository.
                                                </p>
                                                <Button
                                                    className="w-full bg-blue-600 hover:bg-blue-500 h-10"
                                                    onClick={() => router.push(`/repo/${selectedRepo.name}`)}
                                                >
                                                    View Full Analysis <ExternalLink className="ml-2 h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TabsContent>

                                        {/* TAB 3: GitHub Link */}
                                        <TabsContent value="github" className="mt-0">
                                            <div className="h-[300px] flex flex-col items-center justify-center space-y-4 bg-background/40 rounded-lg border border-border">
                                                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center">
                                                    <ExternalLink className="h-8 w-8 text-muted-foreground" />
                                                </div>
                                                <div className="text-center">
                                                    <h3 className="text-lg font-medium text-foreground">View on GitHub</h3>
                                                    <p className="text-sm text-muted-foreground mt-1">Open original repository in new tab</p>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    className="border-border hover:bg-muted"
                                                    onClick={() => window.open(selectedRepo.html_url, '_blank')}
                                                >
                                                    Open {selectedRepo.name}
                                                </Button>
                                            </div>
                                        </TabsContent>
                                    </Tabs>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}

