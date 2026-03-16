// ============================================
// System Info Widget
// ============================================

class SystemWidget extends BaseWidget {
  getDefaultConfig() {
    return { 
      showBattery: true,
      showMemory: true,
    };
  }

  getName() {
    return 'system';
  }

  getIcon() {
    return '⚙';
  }

  render() {
    const el = super.render();
    this.startMonitoring();
    return el;
  }

  startMonitoring() {
    this.updateSystemInfo();
    this.refreshInterval = setInterval(() => this.updateSystemInfo(), 5000);
  }

  async updateSystemInfo() {
    const info = {
      battery: null,
      memory: null,
      cores: navigator.hardwareConcurrency || '?',
    };

    // Battery API
    if (this.config.showBattery && 'getBattery' in navigator) {
      try {
        const battery = await navigator.getBattery();
        info.battery = {
          level: Math.round(battery.level * 100),
          charging: battery.charging,
        };
      } catch (e) {
        // Battery API not available
      }
    }

    // Memory API (Chrome only)
    if (this.config.showMemory && 'memory' in performance) {
      const mem = performance.memory;
      info.memory = {
        used: Math.round(mem.usedJSHeapSize / 1048576),
        total: Math.round(mem.totalJSHeapSize / 1048576),
      };
    }

    this.renderSystemInfo(info);
  }

  renderSystemInfo(info) {
    let html = '<div class="system-info">';
    
    // CPU Cores
    html += `
      <div class="system-row">
        <span class="system-label">cpu cores</span>
        <span class="system-value">${info.cores}</span>
      </div>
    `;

    // Battery
    if (info.battery) {
      const batteryIcon = info.battery.charging ? '⚡' : '🔋';
      html += `
        <div class="system-row">
          <span class="system-label">battery</span>
          <span class="system-value">${batteryIcon} ${info.battery.level}%</span>
        </div>
      `;
    }

    // Memory
    if (info.memory) {
      const percent = Math.round((info.memory.used / info.memory.total) * 100);
      html += `
        <div class="system-row">
          <span class="system-label">memory</span>
          <span class="system-value">${info.memory.used} / ${info.memory.total} MB (${percent}%)</span>
        </div>
        <div class="memory-bar">
          <div class="memory-fill" style="width: ${percent}%"></div>
        </div>
      `;
    }

    // User Agent (brief)
    const ua = navigator.userAgent;
    const browser = ua.includes('Chrome') ? 'chrome' : 
                    ua.includes('Firefox') ? 'firefox' : 
                    ua.includes('Safari') ? 'safari' : 'browser';
    
    html += `
      <div class="system-row">
        <span class="system-label">browser</span>
        <span class="system-value">${browser}</span>
      </div>
    `;

    html += '</div>';
    this.contentEl.innerHTML = html;
  }

  // Override fetchData since we handle updates manually
  async fetchData() {
    return null;
  }

  renderContent() {
    // Handled by updateSystemInfo
  }

  renderLoading() {
    this.contentEl.innerHTML = '<div class="widget-loading">initializing...</div>';
  }
}

// Register widget
WIDGET_REGISTRY.system.class = 'SystemWidget';
