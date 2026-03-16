// ============================================
// Clock Widget
// ============================================

class ClockWidget extends BaseWidget {
  getDefaultConfig() {
    return { 
      showSeconds: true,
      format: '24h', // 24h or 12h
    };
  }

  getName() {
    return 'clock';
  }

  getIcon() {
    return '◷';
  }

  render() {
    const el = super.render();
    this.startClock();
    return el;
  }

  startClock() {
    this.updateClock();
    this.refreshInterval = setInterval(() => this.updateClock(), 1000);
  }

  updateClock() {
    const now = new Date();
    
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    let ampm = '';
    
    if (this.config.format === '12h') {
      ampm = hours >= 12 ? ' PM' : ' AM';
      hours = hours % 12 || 12;
    }
    
    hours = String(hours).padStart(2, '0');
    
    const timeStr = this.config.showSeconds 
      ? `${hours}:${minutes}:${seconds}${ampm}`
      : `${hours}:${minutes}${ampm}`;
    
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    
    const dateStr = `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`;
    
    this.contentEl.innerHTML = `
      <div class="clock-display">
        <div class="clock-time">${timeStr}</div>
        <div class="clock-date">${dateStr}</div>
      </div>
    `;
  }

  // Override fetchData since we don't need it
  async fetchData() {
    return null;
  }

  renderContent() {
    // Handled by updateClock
  }

  renderLoading() {
    // Handled by updateClock
  }
}

// Register widget
WIDGET_REGISTRY.clock.class = 'ClockWidget';
