// ============================================
// Stocks Widget
// ============================================

class StocksWidget extends BaseWidget {
  getDefaultConfig() {
    return { 
      symbols: ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX'],
      refreshInterval: 60000, // 1 minute
    };
  }

  getName() {
    return 'stocks';
  }

  getIcon() {
    return '$';
  }

  setupAutoRefresh() {
    if (this.config.refreshInterval) {
      this.refreshInterval = setInterval(() => this.refresh(), this.config.refreshInterval);
    }
  }

  async fetchData() {
    // Using Yahoo Finance API (unofficial)
    const symbols = this.config.symbols.join(',');
    
    try {
      // Try to fetch from Yahoo Finance
      const response = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${symbols}?interval=1d&range=1d`
      );
      
      if (!response.ok) throw new Error('fetch failed');
      
      const data = await response.json();
      
      // Parse response - Yahoo returns different format for single vs multiple
      const results = Array.isArray(data.chart.result) 
        ? data.chart.result 
        : [data.chart.result];
      
      return results.map(r => ({
        symbol: r.meta.symbol,
        price: r.meta.regularMarketPrice,
        prevClose: r.meta.previousClose,
        change: r.meta.regularMarketPrice - r.meta.previousClose,
        changePercent: ((r.meta.regularMarketPrice - r.meta.previousClose) / r.meta.previousClose) * 100,
      }));
    } catch (e) {
      // Return mock data if API fails
      return this.getMockData();
    }
  }

  getMockData() {
    const mockPrices = {
      'AAPL': 178.35, 'GOOGL': 141.80, 'MSFT': 378.91, 'AMZN': 178.15,
      'TSLA': 238.45, 'NVDA': 875.28, 'META': 505.68, 'NFLX': 628.50,
    };
    
    return this.config.symbols.map(symbol => {
      const basePrice = mockPrices[symbol] || 100 + Math.random() * 400;
      const change = (Math.random() - 0.5) * 10;
      return {
        symbol,
        price: basePrice,
        prevClose: basePrice - change,
        change,
        changePercent: (change / basePrice) * 100,
      };
    });
  }

  renderContent(stocks) {
    if (!stocks || stocks.length === 0) {
      this.contentEl.innerHTML = '<div class="widget-empty">no stock data</div>';
      return;
    }

    const html = stocks.map(stock => {
      const isPositive = stock.change >= 0;
      const colorClass = isPositive ? 'positive' : 'negative';
      const arrow = isPositive ? '▲' : '▼';
      
      return `
        <div class="stock-item ${colorClass}">
          <span class="stock-symbol">${stock.symbol}</span>
          <span class="stock-price">${this.formatCurrency(stock.price)}</span>
          <span class="stock-change">
            ${arrow} ${Math.abs(stock.change).toFixed(2)} (${this.formatPercent(stock.changePercent)})
          </span>
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `<div class="stock-list">${html}</div>`;
  }

  // Configuration UI fields
  getConfigFields() {
    return [
      {
        name: 'symbols',
        type: 'text',
        label: 'stock symbols',
        placeholder: 'e.g., AAPL, GOOGL, MSFT, TSLA',
        hint: 'comma-separated list of stock symbols',
      },
    ];
  }

  // Override updateConfig to handle symbols string
  updateConfig(newConfig) {
    if (newConfig.symbols && typeof newConfig.symbols === 'string') {
      // Parse comma-separated string into array
      newConfig.symbols = newConfig.symbols
        .split(/[,\s]+/)  // Split by comma or whitespace
        .map(s => s.trim().toUpperCase())
        .filter(s => s.length > 0);
    }
    super.updateConfig(newConfig);
  }
}

// Register widget
WIDGET_REGISTRY.stocks.class = 'StocksWidget';
