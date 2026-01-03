export async function parsePDF(buffer: Buffer): Promise<string> {
    try {
        // Lazy load to prevent top-level crashes if module is missing/incompatible
        const pdf = require('pdf-parse');
        const data = await pdf(buffer);
        return data.text;
    } catch (error) {
        console.error('PDF Parse Error:', error);
        // Return empty string instead of throwing to allow partial specific processing
        return "";
    }
}
