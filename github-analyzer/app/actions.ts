"use server"

import { auth } from "@/lib/auth"
import { analyzeProfileSkills } from "@/lib/skill-analyzer"

export async function analyzeSelectedRepositories(selectedRepoNames: string[], allRepos: any[]) {
    const session = await auth()

    // @ts-ignore
    if (!session?.accessToken || !session.user?.id) {
        throw new Error("Unauthorized")
    }

    // Filter the full repo objects based on names
    const selectedRepos = allRepos.filter(r => selectedRepoNames.includes(r.name))

    // Call the existing logic
    // @ts-ignore
    return await analyzeProfileSkills(selectedRepos, session.accessToken, session.user.id)
}
