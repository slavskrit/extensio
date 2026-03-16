// ============================================
// Reddit Widget
// ============================================

class RedditWidget extends BaseWidget {
  getDefaultConfig() {
    return {
      subreddit: 'programming',     // Default subreddit
      sort: 'hot',                  // hot, top, new, rising, controversial
      time: 'day',                  // hour, day, week, month, year, all (for top/controversial)
      limit: 10,
      showThumbnails: false,
    };
  }

  getName() {
    return `r/${this.config.subreddit}`;
  }

  getIcon() {
    return '🤖';
  }

  setupAutoRefresh() {
    // Refresh every 5 minutes
    this.refreshInterval = setInterval(() => this.refresh(), 300000);
  }

  async fetchData() {
    const { subreddit, sort, time, limit } = this.config;
    
    // Build Reddit API URL
    let url = `https://www.reddit.com/r/${subreddit}/${sort}.json?limit=${limit}`;
    
    // Add time parameter for top and controversial
    if ((sort === 'top' || sort === 'controversial') && time) {
      url += `&t=${time}`;
    }

    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`subreddit r/${subreddit} not found`);
        }
        if (response.status === 403) {
          throw new Error(`r/${subreddit} is private or quarantined`);
        }
        throw new Error(`reddit API error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.data || !data.data.children) {
        throw new Error('invalid response from reddit');
      }

      return data.data.children.map(child => {
        const post = child.data;
        return {
          id: post.id,
          title: post.title,
          author: post.author,
          subreddit: post.subreddit,
          score: post.score,
          comments: post.num_comments,
          permalink: `https://reddit.com${post.permalink}`,
          url: post.url,
          thumbnail: post.thumbnail && post.thumbnail !== 'self' && post.thumbnail !== 'default' 
            ? post.thumbnail 
            : null,
          created: new Date(post.created_utc * 1000),
          isSelf: post.is_self,
          domain: post.domain,
          stickied: post.stickied,
          over18: post.over_18,
          pinned: post.pinned,
        };
      });
    } catch (error) {
      // Return mock data for testing if fetch fails
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        return this.getMockData();
      }
      throw error;
    }
  }

  getMockData() {
    return [
      {
        id: '1',
        title: 'What is everyone working on this week?',
        author: 'AutoModerator',
        subreddit: this.config.subreddit,
        score: 245,
        comments: 89,
        permalink: '#',
        url: '#',
        thumbnail: null,
        created: new Date(Date.now() - 3600000),
        isSelf: true,
        domain: 'self.programming',
        stickied: true,
        over18: false,
      },
      {
        id: '2',
        title: 'Rust 1.75 released with async fn in traits',
        author: 'rust_fan',
        subreddit: this.config.subreddit,
        score: 1523,
        comments: 234,
        permalink: '#',
        url: '#',
        thumbnail: null,
        created: new Date(Date.now() - 7200000),
        isSelf: false,
        domain: 'rust-lang.org',
        stickied: false,
        over18: false,
      },
      {
        id: '3',
        title: 'The future of AI-assisted coding',
        author: 'tech_sage',
        subreddit: this.config.subreddit,
        score: 892,
        comments: 156,
        permalink: '#',
        url: '#',
        thumbnail: null,
        created: new Date(Date.now() - 18000000),
        isSelf: true,
        domain: 'self.programming',
        stickied: false,
        over18: false,
      },
    ].slice(0, this.config.limit);
  }

  renderContent(posts) {
    if (!posts || posts.length === 0) {
      this.contentEl.innerHTML = '<div class="widget-empty">no posts found</div>';
      return;
    }

    const html = posts.map((post, i) => {
      const index = String(i + 1).padStart(2, '0');
      const timeAgo = this.formatTimeAgo(post.created);
      const score = this.formatNumber(post.score);
      
      // Determine link URL - use permalink for self posts, external URL otherwise
      const linkUrl = post.isSelf ? post.permalink : post.url;
      const linkTarget = post.isSelf ? '_self' : '_blank';
      
      // Styling for different post types
      const stickiedClass = post.stickied ? 'stickied' : '';
      const nsfwClass = post.over18 ? 'nsfw' : '';
      
      return `
        <a href="${linkUrl}" target="${linkTarget}" rel="noopener" class="reddit-post ${stickiedClass} ${nsfwClass}">
          <div class="reddit-votes">
            <span class="vote-arrow">▲</span>
            <span class="vote-count">${score}</span>
          </div>
          <div class="reddit-content">
            <div class="reddit-title">
              ${post.stickied ? '<span class="reddit-badge">📌</span>' : ''}
              ${post.over18 ? '<span class="reddit-badge nsfw-badge">NSFW</span>' : ''}
              ${this.truncate(post.title, 80)}
            </div>
            <div class="reddit-meta">
              ${this.config.showThumbnails && post.thumbnail ? 
                `<img src="${post.thumbnail}" class="reddit-thumb" alt="">` : ''}
              <span class="reddit-domain">${post.domain}</span>
              <span class="reddit-separator">·</span>
              <span class="reddit-author">u/${post.author}</span>
              <span class="reddit-separator">·</span>
              <span class="reddit-time">${timeAgo}</span>
              <span class="reddit-separator">·</span>
              <span class="reddit-comments">💬 ${post.comments}</span>
            </div>
          </div>
        </a>
      `;
    }).join('');

    const sortLabel = this.getSortLabel();
    
    this.contentEl.innerHTML = `
      <div class="reddit-header-info">
        <span class="reddit-sort">${sortLabel}</span>
        <a href="https://reddit.com/r/${this.config.subreddit}" target="_blank" rel="noopener" class="reddit-visit">
          visit r/${this.config.subreddit} →
        </a>
      </div>
      <div class="reddit-list">${html}</div>
    `;
  }

  getSortLabel() {
    const { sort, time } = this.config;
    const sortNames = {
      hot: 'hot',
      new: 'new',
      rising: 'rising',
      top: `top (${time})`,
      controversial: `controversial (${time})`,
    };
    return sortNames[sort] || sort;
  }

  formatTimeAgo(date) {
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

  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  }

  truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  // Configuration UI fields
  getConfigFields() {
    return [
      {
        name: 'subreddit',
        type: 'text',
        label: 'subreddit',
        placeholder: 'e.g., programming, technology, news',
      },
      {
        name: 'sort',
        type: 'select',
        label: 'sort by',
        options: [
          { value: 'hot', label: 'hot' },
          { value: 'new', label: 'new' },
          { value: 'rising', label: 'rising' },
          { value: 'top', label: 'top' },
          { value: 'controversial', label: 'controversial' },
        ],
      },
      {
        name: 'time',
        type: 'select',
        label: 'time period (for top/controversial)',
        options: [
          { value: 'hour', label: 'past hour' },
          { value: 'day', label: 'past 24 hours' },
          { value: 'week', label: 'past week' },
          { value: 'month', label: 'past month' },
          { value: 'year', label: 'past year' },
          { value: 'all', label: 'all time' },
        ],
        showWhen: (config) => config.sort === 'top' || config.sort === 'controversial',
      },
      {
        name: 'limit',
        type: 'number',
        label: 'number of posts',
        min: 5,
        max: 25,
      },
    ];
  }
}

// Register widget
WIDGET_REGISTRY.reddit = {
  id: 'reddit',
  name: 'reddit',
  description: 'reddit posts from any subreddit',
  defaultConfig: { subreddit: 'programming', sort: 'hot', time: 'day', limit: 10 },
  class: 'RedditWidget',
};
