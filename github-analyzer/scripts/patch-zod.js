const fs = require('fs');
const path = require('path');

const zodPath = path.resolve(__dirname, '../node_modules/zod');
const pkgPath = path.join(zodPath, 'package.json');
const v3JsPath = path.join(zodPath, 'v3.js');
const v3DtsPath = path.join(zodPath, 'v3.d.ts');

if (!fs.existsSync(pkgPath)) {
    console.error('Zod package.json not found at:', pkgPath);
    process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

// 1. Create v3.js shim
fs.writeFileSync(v3JsPath, "module.exports = require('./lib/index.js');");
console.log('Created v3.js shim');

// 2. Create v3.d.ts shim
fs.writeFileSync(v3DtsPath, "export * from './index';");
console.log('Created v3.d.ts shim');

// 3. Create v4.js shim (for newer AI SDKs)
fs.writeFileSync(path.join(zodPath, 'v4.js'), "module.exports = require('./lib/index.js');");
console.log('Created v4.js shim');

// 4. Create v4.d.ts shim
fs.writeFileSync(path.join(zodPath, 'v4.d.ts'), "export * from './index';");
console.log('Created v4.d.ts shim');

// 5. Update package.json exports
if (!pkg.exports) {
    pkg.exports = {
        ".": "./lib/index.js",
        "./package.json": "./package.json"
    };
}

// Ensure ./v3 and ./v4 are in exports
pkg.exports['./v3'] = "./v3.js";
pkg.exports['./v4'] = "./v4.js";

// Ensure root export is correct (sometimes it's object, sometimes string)
if (typeof pkg.exports['.'] === 'undefined') {
    // If exports was . or string originally, normalization might be needed
    // But usually adding ./v3 alongside is fine if structure is object
}

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
console.log('Updated zod package.json exports:', pkg.exports);
