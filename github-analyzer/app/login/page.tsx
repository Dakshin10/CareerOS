import { signIn } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Github } from "lucide-react"

export default function LoginPage() {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-[#0a0a0a]">
            <Card className="w-[350px] border-[#1a1a1a] bg-[#1a1a1a] text-white">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">CareerOS Intelligence</CardTitle>
                    <CardDescription className="text-gray-400">
                        Sign in to analyze your GitHub profile
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        action={async () => {
                            "use server"
                            await signIn("github", { redirectTo: "/githubprofile" })
                        }}
                    >
                        <Button className="w-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white border-0" type="submit">
                            <Github className="mr-2 h-4 w-4" />
                            Sign in with GitHub
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
