// Polyfill for pdf-parse / pdfjs-dist in Node environment
if (typeof Promise.withResolvers === 'undefined') {
    // @ts-ignore
    Promise.withResolvers = function () {
        let resolve, reject;
        const promise = new Promise((res, rej) => {
            resolve = res;
            reject = rej;
        });
        return { promise, resolve, reject };
    };
}

// Comprehensive browser mocks for pdfjs-dist in Node
const glob = (typeof globalThis !== 'undefined' ? globalThis : global) as any;

if (!glob.DOMMatrix) {
    glob.DOMMatrix = class DOMMatrix {
        a: number = 1; b: number = 0; c: number = 0; d: number = 1; e: number = 0; f: number = 0;
        constructor() { }
    };
}
if (!glob.Path2D) {
    glob.Path2D = class Path2D { constructor() { } };
}
if (!glob.ImageData) {
    glob.ImageData = class ImageData { constructor() { } };
}
if (!glob.HTMLCanvasElement) {
    glob.HTMLCanvasElement = class HTMLCanvasElement { };
}
if (!glob.requestAnimationFrame) {
    glob.requestAnimationFrame = (cb: any) => setTimeout(cb, 10);
}
if (!glob.cancelAnimationFrame) {
    glob.cancelAnimationFrame = (id: any) => clearTimeout(id);
}

export async function parsePDF(buffer: Buffer): Promise<string> {
    try {
        // Lazy load & Defensive import strategy
        let pdf = require('pdf-parse');

        // Recursively unwrap .default or other wrappers until we find the function
        let depth = 0;
        while (typeof pdf !== 'function' && pdf !== null && depth < 5) {
            if (pdf.default) {
                pdf = pdf.default;
            } else {
                // If it's an object without default, maybe break to avoid infinite loops if structure is weird
                // But let's check if it's the module namespace object
                break;
            }
            depth++;
        }



        if (typeof pdf !== 'function') {
            console.error("PDF-Parse FAILURE. Type:", typeof pdf);
            throw new Error("Could not load pdf-parse function. Please verify node_modules.");
        }

        const data = await pdf(buffer);
        return data.text;
    } catch (error) {
        console.error('PDF Parse Error:', error);
        // Return empty string instead of throwing to allow partial specific processing
        return "";
    }
}
