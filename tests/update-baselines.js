#!/usr/bin/env node
/**
 * Update baseline screenshots
 * 
 * Usage:
 *   node tests/update-baselines.js [pattern]
 * 
 * Examples:
 *   node tests/update-baselines.js           # Update all baselines
 *   node tests/update-baselines.js default   # Update only default-* baselines
 *   node tests/update-baselines.js desktop   # Update only *-desktop baselines
 */

const fs = require('fs');
const path = require('path');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
const BASELINE_DIR = path.join(SCREENSHOTS_DIR, 'baseline');

const pattern = process.argv[2];

// Ensure baseline directory exists
if (!fs.existsSync(BASELINE_DIR)) {
  fs.mkdirSync(BASELINE_DIR, { recursive: true });
}

// Get all screenshot files (not in baseline)
const screenshots = fs.readdirSync(SCREENSHOTS_DIR)
  .filter(file => file.endsWith('.png') && !file.startsWith('baseline/'))
  .filter(file => !pattern || file.includes(pattern));

if (screenshots.length === 0) {
  console.log('No screenshots found to update.');
  process.exit(0);
}

console.log(`Updating ${screenshots.length} baseline(s)...\n`);

screenshots.forEach(file => {
  const sourcePath = path.join(SCREENSHOTS_DIR, file);
  const targetPath = path.join(BASELINE_DIR, file);
  
  fs.copyFileSync(sourcePath, targetPath);
  console.log(`✓ ${file}`);
});

console.log('\n✅ Baselines updated!');
console.log(`Location: ${BASELINE_DIR}`);
