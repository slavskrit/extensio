# Screenshot Tests

This directory contains visual regression tests for the newtabio extension using Puppeteer and Pixelmatch.

## Running Tests Locally

```bash
# Install dependencies
npm install

# Run screenshot tests
node tests/screenshot.test.js
```

## Test Structure

```
tests/
├── screenshot.test.js       # Main test script
├── screenshots/             # Generated screenshots
│   └── baseline/           # Reference images for comparison
├── diffs/                  # Difference images (when tests fail)
└── README.md              # This file
```

## How It Works

1. **Launch Browser**: Starts Chrome with the extension loaded as unpacked
2. **Multiple Viewports**: Tests at desktop (1920x1080), laptop (1440x900), and tablet (768x1024)
3. **Multiple Configurations**: Tests different themes and widget combinations
4. **Screenshot Comparison**: Compares current screenshots with baseline images
5. **Threshold**: Fails if more than 1% of pixels differ

## Updating Baselines

If visual changes are intentional, update the baseline images:

```bash
# Copy new screenshots to baseline
node tests/update-baselines.js
```

Or manually:
```bash
cp tests/screenshots/default-desktop.png tests/screenshots/baseline/
```

## CI/CD

Tests run automatically on:
- Every push to `main` or `master`
- Every pull request

### Artifacts

- **screenshots**: All generated screenshots
- **screenshot-diffs**: Difference images (only on failure)

## Debugging Failures

1. Check the diff images in `tests/diffs/`
2. Compare current vs baseline in `tests/screenshots/`
3. If changes are intentional, update baselines
4. If changes are bugs, fix the code

## Adding New Tests

To add a new configuration test, edit `screenshot.test.js`:

```javascript
const CONFIGS = [
  // ... existing configs
  { 
    name: 'my-new-config', 
    setup: async (page) => {
      await page.evaluate(() => {
        localStorage.setItem('newtabio-config', JSON.stringify({
          // Your config here
        }));
      });
    }
  },
];
```
