import { db } from '@vercel/postgres';

export async function addToMemory(learnerId: string, actionType: string, actionData: any) {
    // In a real implementation, this would update the JSONB[] column in Postgres
    // For prototype, we'll just log it or simulate DB interaction

    console.log(`[Memory Agent] Storing action for ${learnerId}:`, actionType, actionData);

    // Example SQL (commented out until DB connection is verified)
    // await client.sql`UPDATE learners SET memory = array_append(memory, ${JSON.stringify({ type: actionType, data: actionData, date: new Date() })}) WHERE id = ${learnerId}`;

    return { success: true, stored: true };
}

export async function getMemory(learnerId: string) {
    // Mock return
    return [
        { type: "LOGIN", date: "2023-10-27T10:00:00Z" }
    ];
}
