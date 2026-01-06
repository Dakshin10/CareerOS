import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        GitHub({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
        }),
    ],
    pages: {
        signIn: "/github",
    },
    callbacks: {
        async jwt({ token, account, profile }) {
            if (account) {
                token.accessToken = account.access_token
            }
            if (profile) {
                token.username = (profile as any).login;
            }
            return token
        },
        async session({ session, token }) {
            session.accessToken = token.accessToken
            if (session.user) {
                session.user.id = token.sub as string
                // @ts-ignore
                session.user.username = token.username
            }
            return session
        },
    },
})
