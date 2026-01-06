const pdfParse = require('pdf-parse');
console.log("Type:", typeof pdfParse);
console.log("Keys:", Object.keys(pdfParse));
console.log("Is Default Function?", typeof pdfParse.default === 'function');
console.log("Is Self Function?", typeof pdfParse === 'function');

// Try to invoke it
try {
    if (typeof pdfParse === 'function') {
        console.log("Invoking directly...");
        // pdfParse(Buffer.from("dummy")); 
        console.log("Direct invocation didn't crash immediately (mock)");
    } else if (pdfParse.default && typeof pdfParse.default === 'function') {
        console.log("Invoking .default...");
        // pdfParse.default(Buffer.from("dummy"));
        console.log(".default invocation didn't crash immediately (mock)");
    }
} catch (e) {
    console.log("Invocation error:", e.message);
}
