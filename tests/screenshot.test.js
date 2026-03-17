#!/usr/bin/env node
/**
 * Screenshot comparison tests for newtabio extension
 * 
 * This script:
 * 1. Loads the extension as an unpacked extension in Puppeteer
 * 2. Takes screenshots of the new tab page
 * 3. Compares them with baseline images
 * 4. Fails if differences exceed threshold
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const pixelmatch = require('pixelmatch');
const { PNG } = require('pngjs');

const EXTENSION_PATH = path.join(__dirname, '..');
const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
const BASELINE_DIR = path.join(SCREENSHOTS_DIR, 'baseline');
const DIFFS_DIR = path.join(__dirname, 'diffs');

// Ensure directories exist
[SCREENSHOTS_DIR, BASELINE_DIR, DIFFS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Viewports to test
const VIEWPORTS = [
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'laptop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
];

// Widget configurations to test
const CONFIGS = [
  { name: 'default', setup: null },
  { name: 'dark-theme', setup: async (page) => {
    await page.evaluate(() => {
      localStorage.setItem('newtabio-config', JSON.stringify({
        theme: 'mocha',
        panes: [
          { id: 'pane-0', size: 33.33, widgets: [{ id: 'w1', type: 'clock', config: {} }] },
          { id: 'pane-1', size: 33.33, widgets: [{ id: 'w2', type: 'weather', config: { view: 'current' } }] },
          { id: 'pane-2', size: 33.34, widgets: [{ id: 'w3', type: 'topsites', config: { limit: 10 } }] },
        ]
      }));
    });
  }},
  { name: 'light-theme', setup: async (page) => {
    await page.evaluate(() => {
      localStorage.setItem('newtabio-config', JSON.stringify({
        theme: 'latte',
        panes: [
          { id: 'pane-0', size: 33.33, widgets: [{ id: 'w1', type: 'clock', config: {} }] },
          { id: 'pane-1', size: 33.33, widgets: [{ id: 'w2', type: 'weather', config: { view: 'weekly' } }] },
          { id: 'pane-2', size: 33.34, widgets: [{ id: 'w3', type: 'stocks', config: {} }] },
        ]
      }));
    });
  }},
];

async function takeScreenshot(page, viewportName, configName) {
  const filename = `${configName}-${viewportName}.png`;
  const screenshotPath = path.join(SCREENSHOTS_DIR, filename);
  
  await page.screenshot({ 
    path: screenshotPath,
    fullPage: false,
    type: 'png'
  });
  
  console.log(`  ✓ Screenshot saved: ${filename}`);
  return screenshotPath;
}

async function compareScreenshots(currentPath, baselinePath, diffPath) {
  const currentImg = PNG.sync.read(fs.readFileSync(currentPath));
  const baselineImg = PNG.sync.read(fs.readFileSync(baselinePath));
  
  const { width, height } = currentImg;
  
  if (width !== baselineImg.width || height !== baselineImg.height) {
    console.log(`    ⚠ Image sizes differ: ${width}x${height} vs ${baselineImg.width}x${baselineImg.height}`);
    return { match: false, diffPixels: -1, totalPixels: width * height };
  }
  
  const diff = new PNG({ width, height });
  
  const diffPixels = pixelmatch(
    currentImg.data,
    baselineImg.data,
    diff.data,
    width,
    height,
    {
      threshold: 0.1, // 0.1 = 10% color difference threshold
      includeAA: false,
    }
  );
  
  const totalPixels = width * height;
  const diffPercentage = (diffPixels / totalPixels) * 100;
  
  // Save diff image if there are differences
  if (diffPixels > 0) {
    fs.writeFileSync(diffPath, PNG.sync.write(diff));
  }
  
  // Fail if more than 1% of pixels differ
  const match = diffPercentage < 1.0;
  
  return { match, diffPixels, totalPixels, diffPercentage };
}

async function runTests() {
  console.log('🚀 Starting screenshot tests...\n');
  
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      `--disable-extensions-except=${EXTENSION_PATH}`,
      `--load-extension=${EXTENSION_PATH}`,
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ],
  });
  
  let failedTests = 0;
  
  try {
    for (const config of CONFIGS) {
      console.log(`Testing configuration: ${config.name}`);
      
      for (const viewport of VIEWPORTS) {
        console.log(`  Viewport: ${viewport.name} (${viewport.width}x${viewport.height})`);
        
        const page = await browser.newPage();
        await page.setViewport({ width: viewport.width, height: viewport.height });
        
        // Setup configuration if needed
        if (config.setup) {
          await page.goto('about:blank');
          await config.setup(page);
        }
        
        // Navigate to new tab page
        await page.goto('chrome://newtab/');
        
        // Wait for widgets to load
        await page.waitForTimeout(3000);
        
        // Take screenshot
        const screenshotPath = await takeScreenshot(page, viewport.name, config.name);
        
        // Compare with baseline
        const baselinePath = path.join(BASELINE_DIR, path.basename(screenshotPath));
        const diffPath = path.join(DIFFS_DIR, path.basename(screenshotPath));
        
        if (fs.existsSync(baselinePath)) {
          const result = await compareScreenshots(screenshotPath, baselinePath, diffPath);
          
          if (result.match) {
            console.log(`    ✓ Screenshots match (${result.diffPixels} pixels differ, ${result.diffPercentage.toFixed(2)}%)`);
          } else {
            console.log(`    ✗ Screenshots differ! ${result.diffPixels} pixels (${result.diffPercentage.toFixed(2)}%)`);
            console.log(`      Diff saved to: ${diffPath}`);
            failedTests++;
          }
        } else {
          console.log(`    ⚠ No baseline found. Screenshot saved as new baseline candidate.`);
          // Copy current screenshot to baseline for future comparison
          fs.copyFileSync(screenshotPath, baselinePath);
          console.log(`      Created baseline: ${baselinePath}`);
        }
        
        await page.close();
      }
      
      console.log('');
    }
  } finally {
    await browser.close();
  }
  
  // Summary
  console.log('─'.repeat(50));
  if (failedTests === 0) {
    console.log('✅ All screenshot tests passed!');
    process.exit(0);
  } else {
    console.log(`❌ ${failedTests} screenshot test(s) failed`);
    console.log('\nTo update baselines, copy files from tests/screenshots/ to tests/screenshots/baseline/');
    process.exit(1);
  }
}

// Run tests
runTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
