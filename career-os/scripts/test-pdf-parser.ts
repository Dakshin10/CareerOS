import { parsePDF } from '../lib/pdf-parser';
import fs from 'fs';
import path from 'path';

async function test() {
    console.log("Testing PDF Parser with Polyfills...");
    try {
        // Create a dummy PDF-like buffer (header only, parser might fail on format but shouldn't crash on DOMMatrix)
        const dummyBuffer = Buffer.from("%PDF-1.7\n%EOF");

        // Or if we need a real one, we can try to generate one or just use dummy data 
        // that allows pdf-parse to at least start and hit the polyfills

        // Lazy load to prevent top-level crashes if module is missing/incompatible
        const pdf = require('pdf-parse');
        console.log("PDF Parser Import Type:", typeof pdf);
        console.log("PDF Parser Import Keys:", Object.keys(pdf));
        console.log("Is it a function?", typeof pdf === 'function');

        const data = await pdf(dummyBuffer);
        console.log("Parsed result:", data.text);
        console.log("SUCCESS: Did not crash with DOMMatrix error.");
    } catch (e) {
        console.error("FAILED: Crashed with error:", e);
    }
}

test();
