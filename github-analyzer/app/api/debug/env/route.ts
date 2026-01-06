import { NextResponse } from "next/server";

export async function GET() {
    return NextResponse.json({
        openai_key_configured: !!process.env.OPENAI_API_KEY,
        openai_key_prefix: process.env.OPENAI_API_KEY ? process.env.OPENAI_API_KEY.substring(0, 3) + "..." : "MISSING",
        github_id_configured: !!process.env.GITHUB_ID,
        postgres_url_configured: !!process.env.POSTGRES_URL,
        auth_secret_configured: !!process.env.AUTH_SECRET,
    });
}
