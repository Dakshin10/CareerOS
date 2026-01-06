import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getGitHubProfile, getUserRepos } from "@/lib/github"
import ProfileCard from "@/components/ProfileCard"
import { Button } from "@/components/ui/button"
import { LogOut, Activity, GitFork } from "lucide-react"
import { signOut } from "@/lib/auth"
import RepoFocusView from "@/components/RepoFocusView"
import Link from "next/link"

export default async function GithubProfilePage() {
    const session = await auth()

    if (!session?.accessToken) {
        redirect("/login")
    }

    const profile = await getGitHubProfile(session.accessToken)
    const repos = await getUserRepos(session.accessToken)

    return (
        <div className="min-h-screen p-6 text-white text-base">
            <header className="mb-12 flex justify-between items-center max-w-7xl mx-auto py-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-900/20">
                        <Activity className="text-white h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-white">
                        GitHub <span className="text-[#7c3aed]">Intelligence</span>
                    </h1>
                </div>

                <div className="flex items-center gap-4">

                    <form action={async () => {
                        "use server"
                        await signOut({ redirectTo: "/login" })
                    }}>
                        <Button variant="ghost" className="text-gray-400 hover:text-white hover:bg-white/5 rounded-full">
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                        </Button>
                    </form>
                </div>
            </header>

            <main className="max-w-7xl mx-auto space-y-8">
                <ProfileCard profile={profile} />

                <div className="space-y-4">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <GitFork className="h-5 w-5 text-purple-400" />
                        Your Repositories
                    </h2>
                    <RepoFocusView repos={repos} />
                </div>
            </main>
        </div>
    )
}
