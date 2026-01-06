async function main() {
    try {
        console.log("Testing API Route: http://localhost:3000/api/chat");
        const response = await fetch("http://localhost:3000/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                messages: [{ role: "user", content: "debug_ping" }]
            }),
        });

        console.log("Status:", response.status);
        if (!response.ok) {
            const text = await response.text();
            console.error("Error Body:", text);
            return;
        }

        const text = await response.text();
        console.log("Response:", text);
    } catch (error) {
        console.error("Fetch failed:", error);
    }
}

main();
