// ============================================
// Top Sites Widget
// ============================================

class TopSitesWidget extends BaseWidget {
  getDefaultConfig() {
    return { limit: 20, showFavicon: true };
  }

  getName() {
    return 'top-sites';
  }

  getIcon() {
    return '◎';
  }

  async fetchData() {
    const limit = parseInt(this.config.limit, 10) || 20;
    
    // Check if running as Chrome extension
    if (typeof chrome !== 'undefined' && chrome.topSites) {
      return new Promise((resolve) => {
        chrome.topSites.get((sites) => {
          resolve(sites.slice(0, limit));
        });
      });
    }
    
    // Demo data for testing outside extension
    return [
      { url: 'https://github.com', title: 'GitHub' },
      { url: 'https://stackoverflow.com', title: 'Stack Overflow' },
      { url: 'https://reddit.com', title: 'Reddit' },
      { url: 'https://youtube.com', title: 'YouTube' },
      { url: 'https://twitter.com', title: 'Twitter' },
      { url: 'https://gmail.com', title: 'Gmail' },
      { url: 'https://google.com', title: 'Google' },
      { url: 'https://docs.google.com', title: 'Google Docs' },
      { url: 'https://notion.so', title: 'Notion' },
      { url: 'https://figma.com', title: 'Figma' },
      { url: 'https://vercel.com', title: 'Vercel' },
      { url: 'https://netlify.com', title: 'Netlify' },
      { url: 'https://developer.mozilla.org', title: 'MDN' },
      { url: 'https://wikipedia.org', title: 'Wikipedia' },
      { url: 'https://amazon.com', title: 'Amazon' },
      { url: 'https://linkedin.com', title: 'LinkedIn' },
      { url: 'https://discord.com', title: 'Discord' },
      { url: 'https://slack.com', title: 'Slack' },
      { url: 'https://calendar.google.com', title: 'Calendar' },
      { url: 'https://github.com/trending', title: 'GitHub Trending' },
      { url: 'https://excalidraw.com', title: 'Excalidraw' },
      { url: 'https://replit.com', title: 'Replit' },
      { url: 'https://codesandbox.io', title: 'CodeSandbox' },
      { url: 'https://stackoverflow.com/questions', title: 'Stack Questions' },
      { url: 'https://dev.to', title: 'Dev.to' },
      { url: 'https://medium.com', title: 'Medium' },
      { url: 'https://substack.com', title: 'Substack' },
      { url: 'https://producthunt.com', title: 'Product Hunt' },
      { url: 'https://showhn.com', title: 'Show HN' },
      { url: 'https://indiehackers.com', title: 'Indie Hackers' },
    ].slice(0, limit);
  }

  renderContent(sites) {
    if (!sites || sites.length === 0) {
      this.contentEl.innerHTML = '<div class="widget-empty">no sites found</div>';
      return;
    }

    const limit = parseInt(this.config.limit, 10) || 20;
    const maxTitleLen = limit > 15 ? 20 : 30;
    const showFavicon = this.config.showFavicon !== false && this.config.showFavicon !== 'false';

    const html = sites.map((site, i) => {
      const domain = new URL(site.url).hostname.replace('www.', '');
      const favicon = showFavicon 
        ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
        : null;
      const index = String(i + 1).padStart(2, '0');
      const title = this.truncate(site.title, maxTitleLen);
      
      return `
        <a href="${site.url}" class="site-item" title="${site.title}">
          <span class="site-index">${index}</span>
          ${favicon ? `<img class="site-favicon" src="${favicon}" alt="" loading="lazy">` : ''}
          <span class="site-title">${title}</span>
          <span class="site-domain">${domain}</span>
        </a>
      `;
    }).join('');

    this.contentEl.innerHTML = `<div class="site-list">${html}</div>`;
  }

  // Configuration UI fields
  getConfigFields() {
    return [
      {
        name: 'limit',
        type: 'select',
        label: 'number of sites',
        options: [
          { value: 5, label: '5 sites' },
          { value: 10, label: '10 sites' },
          { value: 15, label: '15 sites' },
          { value: 20, label: '20 sites' },
          { value: 30, label: '30 sites' },
        ],
      },
      {
        name: 'showFavicon',
        type: 'select',
        label: 'show favicons',
        options: [
          { value: 'true', label: 'yes' },
          { value: 'false', label: 'no' },
        ],
      },
    ];
  }
}

// Register widget
WIDGET_REGISTRY.topsites.class = 'TopSitesWidget';
