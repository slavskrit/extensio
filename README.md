# Nova Tab v2 🖥️

A terminal-inspired new tab page for Chrome with customizable widgets, tmux-like panes, and Catppuccin color schemes.

![Terminal Style](preview.png)

## Features

### 🎨 Terminal Aesthetic
- Clean, minimal terminal UI
- **4 Catppuccin themes**: Mocha, Macchiato, Frappé, Latte
- JetBrains Mono font for that authentic feel
- Tmux-like status bar with clock, weather, and uptime

### 📦 Widgets
All widgets are modular and customizable:

| Widget | Description | Data Source |
|--------|-------------|-------------|
| `top-sites` | Your 20 most visited websites | Chrome topSites API |
| `stocks` | Stock market prices & changes | Yahoo Finance API |
| `news` | Top tech headlines | Hacker News API |
| `weather` | Local weather & forecast | Open-Meteo API |
| `clock` | Digital clock with date | Local |

### 🪟 Tmux-like Panes
- **Default**: 3 vertical panes (top-sites | stocks | news)
- **Resize**: Hover between panes and drag to resize
- **Customize**: Add/remove panes, change widgets
- **Persist**: Layout and settings saved locally

## Installation

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder
5. Open a new tab!

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + ,` | Open settings |
| `Ctrl/Cmd + Shift + A` | Add new pane |
| `Esc` | Close modals |

## Configuration

Click the ⚙️ button on any widget to change it, or use the config modal to:
- Change theme (Catppuccin variants)
- Add/remove panes
- Rearrange layout

### Default Config

```javascript
{
  theme: 'mocha',
  panes: [
    { widget: 'topsites', size: 33.33 },
    { widget: 'stocks', size: 33.33 },
    { widget: 'news', size: 33.34 },
  ]
}
```

## Customization

### Adding New Widgets

1. Create `js/widgets/your-widget.js`:
```javascript
class YourWidget extends BaseWidget {
  getName() { return 'your-widget'; }
  getIcon() { return '◆'; }
  
  async fetchData() {
    // Return data
  }
  
  renderContent(data) {
    // Render to this.contentEl
  }
}

WIDGET_REGISTRY['your-widget'] = {
  id: 'your-widget',
  name: 'your-widget',
  description: 'description',
  class: 'YourWidget',
};
```

2. Include in `newtab.html`:
```html
<script src="js/widgets/your-widget.js"></script>
```

### Custom Themes

Edit CSS variables in `newtab.css` or modify `THEMES` object in `js/config.js`.

## File Structure

```
nova-tab/
├── manifest.json
├── newtab.html
├── newtab.css
├── js/
│   ├── config.js          # Config & themes
│   ├── app.js             # Main app
│   ├── pane.js            # Pane/split management
│   └── widgets/
│       ├── base.js        # Base widget class
│       ├── topsites.js
│       ├── stocks.js
│       ├── news.js
│       ├── weather.js
│       └── clock.js
└── icons/
```

## APIs Used

- **Weather**: [Open-Meteo](https://open-meteo.com/) (free, no key)
- **Stocks**: Yahoo Finance (unofficial)
- **News**: [Hacker News API](https://github.com/HackerNews/API) (free)
- **Favicons**: Google S2 service

## Testing

### Automated Tests (GitHub Actions)

Every push and PR runs:
- ✅ JavaScript syntax validation
- ✅ Manifest.json validation
- ✅ File structure checks
- ✅ Unit tests
- 📸 Screenshot regression tests

### Running Tests Locally

```bash
# Install test dependencies
npm install puppeteer pixelmatch pngjs

# Run unit tests
node tests/widgets.test.js

# Run screenshot tests (requires Chrome)
node tests/screenshot.test.js

# Update baseline screenshots
node tests/update-baselines.js
```

### Screenshot Testing

Visual regression testing compares UI against baseline images:
- **3 viewports**: Desktop, laptop, tablet
- **Multiple configs**: Different themes and widget combinations
- **1% threshold**: Fails if >1% pixels differ

Baseline images stored in `tests/screenshots/baseline/`.

## Privacy

- All data stored locally (localStorage)
- No tracking or analytics
- Weather uses browser geolocation (optional)

## License

MIT
