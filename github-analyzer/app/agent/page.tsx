import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import AgentChat from "@/components/AgentChat"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface AgentPageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function AgentPage(props: AgentPageProps) {
    const searchParams = await props.searchParams;
    const session = await auth()
    const repoName = typeof searchParams.repo === 'string' ? searchParams.repo : undefined;

    // @ts-ignore
    if (!session?.accessToken) {
        redirect("/login")
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] p-6 text-white text-base">
            <header className="mb-8 flex justify-between items-center max-w-7xl mx-auto">
                <div className="flex items-center gap-4">
                    <Link href="/githubprofile">
                        <Button variant="ghost" className="text-gray-400 hover:text-white pl-0">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Profile
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">
                            AI Engineering Agent
                        </h1>
                        {repoName && (
                            <div className="flex items-center gap-2 mt-1 text-sm text-gray-400">
                                <span className="bg-[#2a2a2a] px-2 py-0.5 rounded text-white border border-[#333]">
                                    {repoName}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto">
                {/* @ts-ignore */}
                <AgentChat initialRepo={repoName} accessToken={session?.accessToken} />
            </main>
        </div>
    )
}
