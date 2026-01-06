"use client"

import { useState } from "react"
import { Concept, ConceptCategory } from "@/lib/detector"
import { SYLLABUS, StudentLevel } from "@/lib/syllabus"
import { SUGGESTIONS } from "@/lib/suggestions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CheckCircle2, AlertTriangle, XCircle, BrainCircuit, FileCode, ChevronDown } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ConceptTable({ concepts, totalFiles }: { concepts: Concept[], totalFiles: number }) {
    const [level, setLevel] = useState<StudentLevel>('Sophomore');

    // Group concepts by category
    const categories: Record<ConceptCategory, Concept[]> = {
        'DSA': [],
        'Algorithms': [],
        'Database': [],
        'Web/Architecture': []
    };

    concepts.forEach(c => {
        if (categories[c.category]) {
            categories[c.category].push(c);
        }
    });

    // Helper to get maturity badge
    const getMaturity = (count: number, fileCount: number) => {
        if (fileCount >= 5) return { label: "Stable", color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", icon: CheckCircle2 };
        if (fileCount >= 1) return { label: "Developing", color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20", icon: AlertTriangle };
        return { label: "Missing", color: "bg-red-500/10 text-red-500 border-red-500/20", icon: XCircle };
    }

    // Dynamic Missing Concepts Logic
    const detectedNames = new Set(concepts.map(c => c.name));
    const expectedForLevel = SYLLABUS[level];
    const missingNames = expectedForLevel.filter(name => !detectedNames.has(name));

    return (
        <Card className="glass-card border-none text-white overflow-hidden">
            <CardHeader className="bg-black/20 border-b border-white/5 pb-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <BrainCircuit className="h-6 w-6 text-purple-400" />
                            Concepts & Skills Map
                        </CardTitle>
                        <p className="text-sm text-gray-400 mt-1">
                            {concepts.length} patterns detected across {totalFiles} files
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Level Selector */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10 h-8 gap-2">
                                    Level: {level} <ChevronDown className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-black/90 border-white/10 text-white">
                                {(Object.keys(SYLLABUS) as StudentLevel[]).map((l) => (
                                    <DropdownMenuItem key={l} onClick={() => setLevel(l)} className="hover:bg-purple-500/20 cursor-pointer">
                                        {l}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Badge variant="secondary" className="cursor-pointer hover:bg-white/10 transition-colors">
                            📥 Export JSON
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-6 space-y-8">
                {/* Detected Grid */}
                <div className="grid gap-8 md:grid-cols-2">
                    {Object.entries(categories).map(([category, items]) => (
                        <div key={category} className="space-y-4">
                            <h3 className="font-bold text-gray-200 flex items-center gap-2">
                                {category}
                            </h3>
                            <div className="space-y-0.5">
                                {items.length > 0 ? (
                                    <Accordion type="single" collapsible className="w-full">
                                        {items.map((concept, idx) => {
                                            const maturity = getMaturity(concept.count, concept.matches.length);

                                            return (
                                                <AccordionItem key={concept.name} value={concept.name} className="border-b border-white/5">
                                                    <AccordionTrigger className="hover:bg-white/5 px-2 rounded-md hover:no-underline py-3">
                                                        <div className="flex items-center justify-between w-full pr-4">
                                                            <div className="flex flex-col items-start gap-1">
                                                                <span className="font-medium text-gray-200">{concept.name}</span>
                                                                <span className="text-xs text-gray-500 font-normal">
                                                                    {concept.count} uses • {concept.firstUsed || 'Recent'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${maturity.color.replace('border', '')}`}>
                                                                    {maturity.label}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-2 pt-2 pb-4 bg-black/20 rounded-b-md">
                                                        <div className="space-y-3 pl-4 border-l-2 border-purple-500/20 ml-2">
                                                            <div className="text-xs text-gray-400 font-mono flex items-center gap-2">
                                                                <FileCode className="h-3 w-3" /> Found in {concept.matches.length} files:
                                                            </div>
                                                            <div className="space-y-2">
                                                                {concept.matches.slice(0, 5).map((match, i) => (
                                                                    <div key={i} className="text-sm">
                                                                        <div className="flex items-center justify-between text-gray-300">
                                                                            <span>{match.file.split('/').pop()}</span>
                                                                            <span className="text-xs text-gray-500">({match.count})</span>
                                                                        </div>
                                                                        {match.snippets?.[0] && (
                                                                            <div className="mt-1 bg-black/40 p-2 rounded text-xs font-mono text-purple-300 truncate opacity-80 border border-white/5">
                                                                                {match.snippets[0].substring(0, 60)}...
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {concept.matches.length > 5 && (
                                                                    <div className="text-xs text-gray-500 italic">
                                                                        + {concept.matches.length - 5} more files
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )
                                        })}
                                    </Accordion>
                                ) : (
                                    <div className="text-sm text-gray-600 italic px-2 py-2">No concepts detected</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Dynamic Missing Section */}
                <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="font-bold text-gray-200 mb-4 flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-red-500" />
                        Missing Concepts (Actionable Gaps for {level})
                    </h3>

                    {missingNames.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-4">
                            {missingNames.map((name) => (
                                <div key={name} className="flex flex-col gap-1 p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                                    <div className="flex items-center justify-between">
                                        <span className="text-gray-300 font-medium">{name}</span>
                                        <Badge variant="outline" className="border-red-500/30 text-red-400 text-[10px] h-5">
                                            Missing
                                        </Badge>
                                    </div>
                                    <span className="text-xs text-gray-500 italic">
                                        {SUGGESTIONS[name] || "Consider implementing this pattern."}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center p-6 bg-emerald-500/5 rounded-lg border border-emerald-500/20">
                            <span className="text-emerald-400 font-medium flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4" />
                                All core concepts for {level} level detected!
                            </span>
                        </div>
                    )}

                    {missingNames.length > 0 && (
                        <div className="flex gap-3 justify-center mt-6">
                            <Button variant="secondary" className="bg-purple-900/20 text-purple-300 hover:bg-purple-900/40 border border-purple-500/20">
                                📝 Exam Prep: {missingNames[0]}
                            </Button>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
