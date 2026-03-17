// ============================================
// Configuration System
// ============================================

const CONFIG_KEY = 'newtabio-config';

// Catppuccin Color Palettes
const THEMES = {
  mocha: {
    name: 'catppuccin-mocha',
    base: '#1e1e2e',
    mantle: '#181825',
    crust: '#11111b',
    surface0: '#313244',
    surface1: '#45475a',
    surface2: '#585b70',
    overlay0: '#6c7086',
    overlay1: '#7f849c',
    overlay2: '#9399b2',
    subtext0: '#a6adc8',
    subtext1: '#bac2de',
    text: '#cdd6f4',
    lavender: '#b4befe',
    blue: '#89b4fa',
    sapphire: '#74c7ec',
    sky: '#89dceb',
    teal: '#94e2d5',
    green: '#a6e3a1',
    yellow: '#f9e2af',
    peach: '#fab387',
    maroon: '#eba0ac',
    red: '#f38ba8',
    mauve: '#cba6f7',
    pink: '#f5c2e7',
    flamingo: '#f2cdcd',
    rosewater: '#f5e0dc',
  },
  macchiato: {
    name: 'catppuccin-macchiato',
    base: '#24273a',
    mantle: '#1e2030',
    crust: '#181926',
    surface0: '#363a4f',
    surface1: '#494d64',
    surface2: '#5b6078',
    overlay0: '#6e738d',
    overlay1: '#8087a2',
    overlay2: '#939ab7',
    subtext0: '#a5adcb',
    subtext1: '#b8c0e0',
    text: '#cad3f5',
    lavender: '#b7bdf8',
    blue: '#8aadf4',
    sapphire: '#7dc4e4',
    sky: '#91d7e3',
    teal: '#8bd5ca',
    green: '#a6da95',
    yellow: '#eed49f',
    peach: '#f5a97f',
    maroon: '#ee99a0',
    red: '#ed8796',
    mauve: '#c6a0f6',
    pink: '#f5bde6',
    flamingo: '#f0c6c6',
    rosewater: '#f4dbd6',
  },
  frappe: {
    name: 'catppuccin-frappe',
    base: '#303446',
    mantle: '#292c3c',
    crust: '#232634',
    surface0: '#414559',
    surface1: '#51576d',
    surface2: '#626880',
    overlay0: '#737994',
    overlay1: '#838ba7',
    overlay2: '#949cbb',
    subtext0: '#a5adce',
    subtext1: '#b5bfe2',
    text: '#c6d0f5',
    lavender: '#babbf1',
    blue: '#8caaee',
    sapphire: '#85c1dc',
    sky: '#99d1db',
    teal: '#81c8be',
    green: '#a6d189',
    yellow: '#e5c890',
    peach: '#ef9f76',
    maroon: '#ea999c',
    red: '#e78284',
    mauve: '#ca9ee6',
    pink: '#f4b8e4',
    flamingo: '#eebebe',
    rosewater: '#f2d5cf',
  },
  latte: {
    name: 'catppuccin-latte',
    base: '#eff1f5',
    mantle: '#e6e9ef',
    crust: '#dce0e8',
    surface0: '#ccd0da',
    surface1: '#bcc0cc',
    surface2: '#acb0be',
    overlay0: '#9ca0b0',
    overlay1: '#8c8fa1',
    overlay2: '#7c7f93',
    subtext0: '#6c6f85',
    subtext1: '#5c5f77',
    text: '#4c4f69',
    lavender: '#7287fd',
    blue: '#1e66f5',
    sapphire: '#209fb5',
    sky: '#04a5e5',
    teal: '#179299',
    green: '#40a02b',
    yellow: '#df8e1d',
    peach: '#fe640b',
    maroon: '#e64553',
    red: '#d20f39',
    mauve: '#8839ef',
    pink: '#ea76cb',
    flamingo: '#dd7878',
    rosewater: '#dc8a78',
  }
};

// Available Widgets Registry
const WIDGET_REGISTRY = {
  topsites: {
    id: 'topsites',
    name: 'top-sites',
    description: 'most visited websites',
    defaultConfig: { limit: 20, showFavicon: true },
    class: 'TopSitesWidget',
  },
  stocks: {
    id: 'stocks',
    name: 'stocks',
    description: 'stock market data',
    defaultConfig: { symbols: ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'NVDA'] },
    class: 'StocksWidget',
  },
  weather: {
    id: 'weather',
    name: 'weather',
    description: 'local weather forecast',
    defaultConfig: { units: 'metric' },
    class: 'WeatherWidget',
  },
  clock: {
    id: 'clock',
    name: 'clock',
    description: 'digital clock & date',
    defaultConfig: { showSeconds: true, format: '24h' },
    class: 'ClockWidget',
  },
  worldclock: {
    id: 'worldclock',
    name: 'world-clock',
    description: 'multi-timezone horizontal clock',
    defaultConfig: {
      timezones: [
        { name: 'mtv', zone: 'America/Los_Angeles' },
        { name: 'dub', zone: 'Europe/Dublin' },
        { name: 'moscow', zone: 'Europe/Moscow' },
        { name: 'michigan', zone: 'America/Detroit' },
      ],
      showSeconds: false,
      format: '24h',
    },
    class: 'WorldClockWidget',
  },
  system: {
    id: 'system',
    name: 'system',
    description: 'system info (cpu, mem, battery)',
    defaultConfig: {},
    class: 'SystemWidget',
  },
};

// Default Configuration - 3 panes with stacked widgets
const DEFAULT_CONFIG = {
  theme: 'mocha',
  panes: [
    {
      id: 'pane-0',
      size: 33.33,
      widgets: [
        { id: 'widget-0-0', type: 'topsites', config: { limit: 15 } },
      ],
    },
    {
      id: 'pane-1',
      size: 33.33,
      widgets: [
        { id: 'widget-1-0', type: 'stocks', config: { symbols: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'] } },
        { id: 'widget-1-1', type: 'clock', config: {} },
      ],
    },
    {
      id: 'pane-2',
      size: 33.34,
      widgets: [
        { id: 'widget-2-0', type: 'reddit', config: { subreddit: 'technology', sort: 'hot' } },
        { id: 'widget-2-1', type: 'weather', config: { view: 'weekly' } },
      ],
    },
  ],
};

// Config Manager
class ConfigManager {
  constructor() {
    this.config = this.load();
    this.listeners = [];
  }

  load() {
    try {
      const saved = localStorage.getItem(CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Migrate old config format (single widget per pane)
        return this.migrateConfig({ ...DEFAULT_CONFIG, ...parsed });
      }
    } catch (e) {
      console.error('Failed to load config:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }

  migrateConfig(config) {
    // Check if using old format (widget property on pane)
    config.panes = config.panes.map(pane => {
      if (pane.widget && !pane.widgets) {
        // Convert old format to new
        return {
          ...pane,
          widgets: [{
            id: `${pane.id}-widget-0`,
            type: pane.widget,
            config: pane.config || {},
          }],
          widget: undefined,
          config: undefined,
        };
      }
      return pane;
    });
    return config;
  }

  save() {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(this.config));
      this.notifyListeners();
    } catch (e) {
      console.error('Failed to save config:', e);
    }
  }

  get() {
    return this.config;
  }

  getTheme() {
    return THEMES[this.config.theme] || THEMES.mocha;
  }

  setTheme(theme) {
    if (THEMES[theme]) {
      this.config.theme = theme;
      this.save();
      this.applyTheme();
    }
  }

  applyTheme() {
    const theme = this.getTheme();
    const root = document.documentElement;
    
    Object.entries(theme).forEach(([key, value]) => {
      if (key !== 'name') {
        root.style.setProperty(`--${key}`, value);
      }
    });
    
    root.setAttribute('data-theme', this.config.theme);
  }

  getPanes() {
    return this.config.panes;
  }

  getPane(paneId) {
    return this.config.panes.find(p => p.id === paneId);
  }

  getWidget(paneId, widgetId) {
    const pane = this.getPane(paneId);
    if (!pane) return null;
    return pane.widgets.find(w => w.id === widgetId);
  }

  addPane(widgetType, widgetConfig = {}) {
    const widget = WIDGET_REGISTRY[widgetType];
    if (!widget) return null;

    const newPane = {
      id: `pane-${Date.now()}`,
      size: 100 / (this.config.panes.length + 1),
      widgets: [{
        id: `widget-${Date.now()}`,
        type: widgetType,
        config: { ...widget.defaultConfig, ...widgetConfig },
      }],
    };

    // Redistribute sizes
    const newSize = 100 / (this.config.panes.length + 1);
    this.config.panes.forEach(p => p.size = newSize);

    this.config.panes.push(newPane);
    this.save();
    return newPane;
  }

  removePane(paneId) {
    const index = this.config.panes.findIndex(p => p.id === paneId);
    if (index === -1) return;

    this.config.panes.splice(index, 1);
    
    // Redistribute sizes
    if (this.config.panes.length > 0) {
      const newSize = 100 / this.config.panes.length;
      this.config.panes.forEach(p => p.size = newSize);
    }
    
    this.save();
  }

  resizePane(paneId, newSize) {
    const pane = this.config.panes.find(p => p.id === paneId);
    if (!pane) return;

    const index = this.config.panes.indexOf(pane);
    const nextPane = this.config.panes[index + 1];
    
    if (nextPane) {
      const delta = newSize - pane.size;
      if (nextPane.size - delta >= 10) {
        pane.size = newSize;
        nextPane.size -= delta;
        this.save();
      }
    }
  }

  // Widget management within panes
  addWidgetToPane(paneId, widgetType, widgetConfig = {}) {
    const pane = this.getPane(paneId);
    const widget = WIDGET_REGISTRY[widgetType];
    if (!pane || !widget) return null;

    const newWidget = {
      id: `widget-${Date.now()}`,
      type: widgetType,
      config: { ...widget.defaultConfig, ...widgetConfig },
    };

    pane.widgets.push(newWidget);
    this.save();
    return newWidget;
  }

  removeWidgetFromPane(paneId, widgetId) {
    const pane = this.getPane(paneId);
    if (!pane) return;

    const index = pane.widgets.findIndex(w => w.id === widgetId);
    if (index !== -1) {
      pane.widgets.splice(index, 1);
      
      // If pane is empty, add an empty placeholder or remove pane
      if (pane.widgets.length === 0) {
        this.removePane(paneId);
      } else {
        this.save();
      }
    }
  }

  moveWidget(sourcePaneId, sourceWidgetId, targetPaneId, targetIndex = null) {
    const sourcePane = this.getPane(sourcePaneId);
    const targetPane = this.getPane(targetPaneId);
    if (!sourcePane || !targetPane) return;

    const widgetIndex = sourcePane.widgets.findIndex(w => w.id === sourceWidgetId);
    if (widgetIndex === -1) return;

    const widget = sourcePane.widgets[widgetIndex];
    
    // Remove from source
    sourcePane.widgets.splice(widgetIndex, 1);
    
    // Add to target
    if (targetIndex !== null) {
      targetPane.widgets.splice(targetIndex, 0, widget);
    } else {
      targetPane.widgets.push(widget);
    }
    
    // Remove source pane if empty
    if (sourcePane.widgets.length === 0) {
      this.removePane(sourcePaneId);
    } else {
      this.save();
    }
  }

  reorderWidget(paneId, widgetId, newIndex) {
    const pane = this.getPane(paneId);
    if (!pane) return;

    const currentIndex = pane.widgets.findIndex(w => w.id === widgetId);
    if (currentIndex === -1) return;

    const widget = pane.widgets[currentIndex];
    pane.widgets.splice(currentIndex, 1);
    pane.widgets.splice(newIndex, 0, widget);
    
    this.save();
  }

  updateWidgetConfig(paneId, widgetId, newConfig) {
    const widget = this.getWidget(paneId, widgetId);
    if (widget) {
      widget.config = { ...widget.config, ...newConfig };
      this.save();
    }
  }

  changeWidgetType(paneId, widgetId, newType) {
    const widget = this.getWidget(paneId, widgetId);
    const widgetDef = WIDGET_REGISTRY[newType];
    if (widget && widgetDef) {
      widget.type = newType;
      widget.config = { ...widgetDef.defaultConfig };
      this.save();
    }
  }

  onChange(callback) {
    this.listeners.push(callback);
  }

  notifyListeners() {
    this.listeners.forEach(cb => cb(this.config));
  }

  reset() {
    this.config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    this.save();
    return this.config;
  }
}

// Global config instance
const config = new ConfigManager();
