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

// ============================================
// World Clock Widget - Multiple Timezones
// ============================================

class WorldClockWidget extends BaseWidget {
  getDefaultConfig() {
    return {
      timezones: [
        { name: 'mtv', zone: 'America/Los_Angeles' },
        { name: 'dub', zone: 'Europe/Dublin' },
        { name: 'moscow', zone: 'Europe/Moscow' },
        { name: 'michigan', zone: 'America/Detroit' },
      ],
      showSeconds: false,
      format: '24h', // 24h or 12h
    };
  }

  getName() {
    return 'world-clock';
  }

  getIcon() {
    return '◴';
  }

  getConfigFields() {
    return [
      {
        name: 'timezones',
        label: 'timezones (json format)',
        type: 'text',
        placeholder: '[{"name":"mtv","zone":"America/Los_Angeles"}]',
        hint: 'format: [{"name":"label","zone":"Timezone/Name"}]',
      },
      {
        name: 'showSeconds',
        label: 'show seconds',
        type: 'select',
        options: [
          { value: 'true', label: 'yes' },
          { value: 'false', label: 'no' },
        ],
      },
      {
        name: 'format',
        label: 'time format',
        type: 'select',
        options: [
          { value: '24h', label: '24-hour' },
          { value: '12h', label: '12-hour' },
        ],
      },
    ];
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
    const timezones = this.config.timezones || this.getDefaultConfig().timezones;
    const showSeconds = this.config.showSeconds === true || this.config.showSeconds === 'true';
    const format = this.config.format || '24h';

    const clocksHtml = timezones.map(tz => {
      const time = this.getTimeInTimezone(tz.zone, showSeconds, format);
      return `
        <div class="world-clock-item">
          <div class="world-clock-name">${tz.name}</div>
          <div class="world-clock-time">${time}</div>
        </div>
      `;
    }).join('');

    this.contentEl.innerHTML = `
      <div class="world-clock-display">
        ${clocksHtml}
      </div>
    `;
  }

  getTimeInTimezone(timezone, showSeconds, format) {
    try {
      const now = new Date();
      const options = {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: format === '12h',
      };
      
      if (showSeconds) {
        options.second = '2-digit';
      }

      return now.toLocaleTimeString('en-US', options);
    } catch (e) {
      return '--:--';
    }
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

// Register widgets
WIDGET_REGISTRY.clock.class = 'ClockWidget';
WIDGET_REGISTRY.worldclock = {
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
};
