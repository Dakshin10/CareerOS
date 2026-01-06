

async function main() {
    try {
        console.log("Testing /api/chat with repo context...");

        // We need a way to mock auth or we will get 401. 
        // Since we can't easily generate a valid session token here without a browser,
        // we might hit the 401. 
        // However, if the user IS authenticated and getting an error, it is likely 500.
        // Let's first check if we can even reach the endpoint.

        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer FAKE_TOKEN_FOR_TESTING'
            },
            body: JSON.stringify({
                messages: [{ role: 'user', content: 'List files in this repo' }],
                repo: 'Dakshin10/Stemly'
            })
        });

        console.log(`Status: ${response.status} ${response.statusText}`);
        const text = await response.text();
        console.log("Response:", text);

    } catch (error) {
        console.error("Request failed:", error);
    }
}

main();
