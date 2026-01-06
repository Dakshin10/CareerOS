import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"
import pool from "./db"

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        GitHub({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
        }),
    ],
    secret: process.env.AUTH_SECRET,
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async signIn({ user, account, profile }) {
            if (account?.provider === 'github') {
                try {
                    const client = await pool.connect();
                    try {
                        await client.query(`
              INSERT INTO users (email, name, image, github_id) 
              VALUES ($1, $2, $3, $4) 
              ON CONFLICT (email) DO UPDATE SET 
              name = EXCLUDED.name, 
              image = EXCLUDED.image, 
              github_id = EXCLUDED.github_id
            `, [user.email, user.name || '', user.image || '', profile?.id || '']);
                    } finally {
                        client.release();
                    }
                } catch (error) {
                    console.error("Database error during sign in:", error);
                    // Allow sign in even if DB fails for now? Or fail?
                    // Return true to allow login
                }
            }
            return true
        },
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
