const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { writeFileAtomic, writeJsonAtomic } = require('./store');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-store-'));
const file = path.join(dir, 'nested', 'x.json');

writeJsonAtomic(file, { a: 1 });
assert.deepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { a: 1 });

// Overwrite replaces the whole file and leaves no temp files behind.
writeFileAtomic(file, '{"b":2}');
assert.deepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { b: 2 });
assert.deepStrictEqual(fs.readdirSync(path.dirname(file)), ['x.json']);

fs.rmSync(dir, { recursive: true, force: true });
console.log('Atomic store: write, overwrite and temp cleanup passed');
