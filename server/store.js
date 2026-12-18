/**
 * Crash-safe JSON persistence. Writes to a temp file in the same directory,
 * fsyncs it, then renames over the target, so a crash or full disk mid-write
 * can never leave a truncated portfolio/ledger/alerts file behind.
 */
const fs = require('fs');
const path = require('path');

function writeFileAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeSync(fd, content);
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  try {
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    throw e;
  }
}

function writeJsonAtomic(file, data, pretty = true) {
  writeFileAtomic(file, pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data));
}

module.exports = { writeFileAtomic, writeJsonAtomic };
