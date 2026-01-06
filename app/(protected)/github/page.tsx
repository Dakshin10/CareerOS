import { auth } from "@/lib/github/auth"
import { redirect } from "next/navigation"
import { getGitHubProfile, getUserRepos } from "@/lib/github/github"
import ProfileCard from "@/components/github/ProfileCard"
import { Button } from "@/components/ui/button"
import { LogOut, Activity, GitFork } from "lucide-react"
import { signOut } from "@/lib/github/auth"
import RepoFocusView from "@/components/github/RepoFocusView"
import Link from "next/link"

export default async function GithubProfilePage() {
  const session = await auth()

  if (!session?.accessToken) {
    // redirect("/login") // TODO: Redirect to NextAuth Login or handle via Sidebar
    // For now, let's redirect to the main login or offer a sign-in button
  }

  // If no session, these will fail. we should handle that.
  const profile = session?.accessToken ? await getGitHubProfile(session.accessToken) : null
  const repos = session?.accessToken ? await getUserRepos(session.accessToken) : []

  if (!session?.accessToken) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">GitHub Access Required</h1>
          <p className="text-muted-foreground">Please sign in with GitHub to view analytics.</p>
          <form
            action={async () => {
              "use server"
              await auth() // This might not trigger signin directly unless we use signIn helper
              // actually imports need to be correct.
            }}
          >
            {/* We need a sign in button component or server action here */}
            <p>Please configure GitHub Auth</p>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6 text-foreground text-base">
      <header className="mb-12 flex justify-between items-center max-w-7xl mx-auto py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
            <Activity className="text-primary-foreground h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            GitHub <span className="text-primary">Intelligence</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">

          <form action={async () => {
            "use server"
            await signOut({ redirectTo: "/" })
          }}>
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-muted rounded-full">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </form>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {profile && <ProfileCard profile={profile} />}

        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <GitFork className="h-5 w-5 text-primary" />
            Your Repositories
          </h2>
          <RepoFocusView repos={repos} />
        </div>
      </main>
    </div>
  )
}
