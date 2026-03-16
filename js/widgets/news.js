// ============================================
// News Widget
// ============================================

class NewsWidget extends BaseWidget {
  getDefaultConfig() {
    return { 
      category: 'technology', // general, business, technology, science
      limit: 10,
      refreshInterval: 300000, // 5 minutes
    };
  }

  getName() {
    return 'news';
  }

  getIcon() {
    return '☰';
  }

  setupAutoRefresh() {
    if (this.config.refreshInterval) {
      this.refreshInterval = setInterval(() => this.refresh(), this.config.refreshInterval);
    }
  }

  async fetchData() {
    // Using Hacker News API for tech news
    if (this.config.category === 'technology') {
      return this.fetchHackerNews();
    }
    
    // Use a news API (this would need an API key in production)
    // For now, return mock data
    return this.getMockData();
  }

  async fetchHackerNews() {
    try {
      // Fetch top stories
      const topResponse = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
      const topIds = await topResponse.json();
      
      // Fetch details for top N stories
      const stories = await Promise.all(
        topIds.slice(0, this.config.limit).map(async (id) => {
          const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
          return res.json();
        })
      );
      
      return stories.filter(s => s && s.title).map(s => ({
        title: s.title,
        url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
        source: s.url ? new URL(s.url).hostname.replace('www.', '') : 'news.ycombinator.com',
        score: s.score,
        comments: s.descendants || 0,
        time: new Date(s.time * 1000),
      }));
    } catch (e) {
      return this.getMockData();
    }
  }

  getMockData() {
    const sources = ['TechCrunch', 'The Verge', 'Wired', 'Ars Technica', 'Hacker News'];
    const titles = [
      'AI breakthrough in protein folding prediction',
      'New Rust-based web framework gains popularity',
      'Major cloud provider announces price cuts',
      'Open source project reaches 100k stars on GitHub',
      'New vulnerability discovered in popular library',
      'Tech giant acquires startup for $1B',
      'Programming language popularity rankings released',
      'New chip architecture promises 50% efficiency gain',
      'Developer tools survey results published',
      'Quantum computing milestone achieved',
    ];
    
    return titles.slice(0, this.config.limit).map((title, i) => ({
      title,
      url: '#',
      source: sources[i % sources.length],
      score: Math.floor(Math.random() * 1000) + 100,
      comments: Math.floor(Math.random() * 500),
      time: new Date(Date.now() - Math.random() * 86400000),
    }));
  }

  renderContent(news) {
    if (!news || news.length === 0) {
      this.contentEl.innerHTML = '<div class="widget-empty">no news available</div>';
      return;
    }

    const html = news.map((item, i) => {
      const index = String(i + 1).padStart(2, '0');
      const title = this.truncate(item.title, 60);
      const time = this.formatTimeAgo(item.time);
      
      return `
        <a href="${item.url}" class="news-item" target="_blank" rel="noopener">
          <span class="news-index">${index}</span>
          <div class="news-content">
            <span class="news-title">${title}</span>
            <span class="news-meta">
              ${item.source} · ${time}
              ${item.score ? `· ↑${item.score}` : ''}
              ${item.comments ? `· 💬 ${item.comments}` : ''}
            </span>
          </div>
        </a>
      `;
    }).join('');

    this.contentEl.innerHTML = `<div class="news-list">${html}</div>`;
  }

  formatTimeAgo(date) {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}

// Register widget
WIDGET_REGISTRY.news.class = 'NewsWidget';
