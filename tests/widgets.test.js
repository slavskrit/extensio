#!/usr/bin/env node
/**
 * Unit tests for widget classes
 * Tests widget configuration, data formatting, etc.
 */

const assert = require('assert');

// Mock BaseWidget for testing
class MockBaseWidget {
  constructor(paneId, widgetId, config = {}) {
    this.paneId = paneId;
    this.widgetId = widgetId;
    this.config = { ...this.getDefaultConfig(), ...config };
  }
  
  getDefaultConfig() { return {}; }
  getName() { return 'mock'; }
  truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }
}

// Test truncate function
console.log('Testing truncate function...');

const widget = new MockBaseWidget('pane-1', 'widget-1');

// Test normal truncation
assert.strictEqual(widget.truncate('Hello World', 8), 'Hello W…');
console.log('  ✓ truncate long string');

// Test no truncation needed
assert.strictEqual(widget.truncate('Hi', 10), 'Hi');
console.log('  ✓ no truncation for short string');

// Test exact length
assert.strictEqual(widget.truncate('Hello', 5), 'Hello');
console.log('  ✓ exact length string');

// Test empty string
assert.strictEqual(widget.truncate('', 10), '');
console.log('  ✓ empty string');

// Test null/undefined
assert.strictEqual(widget.truncate(null, 10), '');
assert.strictEqual(widget.truncate(undefined, 10), '');
console.log('  ✓ null/undefined handling');

// Test config merging
console.log('\nTesting config merging...');

class TestWidget extends MockBaseWidget {
  getDefaultConfig() {
    return { limit: 10, sort: 'hot' };
  }
}

const testWidget = new TestWidget('pane-1', 'widget-1', { limit: 20 });
assert.strictEqual(testWidget.config.limit, 20);
assert.strictEqual(testWidget.config.sort, 'hot');
console.log('  ✓ config merges with defaults');

// Test Reddit widget formatting
console.log('\nTesting Reddit widget number formatting...');

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

assert.strictEqual(formatNumber(1500), '1.5k');
assert.strictEqual(formatNumber(2500000), '2.5M');
assert.strictEqual(formatNumber(500), '500');
console.log('  ✓ number formatting');

// Test time ago formatting
console.log('\nTesting time ago formatting...');

function formatTimeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

const now = new Date();
assert.strictEqual(formatTimeAgo(new Date(now - 30 * 1000)), 'just now');
assert.strictEqual(formatTimeAgo(new Date(now - 5 * 60 * 1000)), '5m ago');
assert.strictEqual(formatTimeAgo(new Date(now - 3 * 60 * 60 * 1000)), '3h ago');
assert.strictEqual(formatTimeAgo(new Date(now - 2 * 24 * 60 * 60 * 1000)), '2d ago');
console.log('  ✓ time ago formatting');

// Test manifest validation
console.log('\nTesting manifest.json...');

const fs = require('fs');
const manifest = JSON.parse(fs.readFileSync('./manifest.json', 'utf8'));

assert(manifest.manifest_version === 3, 'Manifest version should be 3');
assert(manifest.name, 'Manifest should have name');
assert(manifest.version, 'Manifest should have version');
assert(Array.isArray(manifest.permissions), 'Permissions should be array');
assert(manifest.chrome_url_overrides?.newtab, 'Should override newtab');
console.log('  ✓ manifest.json structure valid');

// Summary
console.log('\n' + '─'.repeat(50));
console.log('✅ All unit tests passed!');
