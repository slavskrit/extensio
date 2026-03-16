// ============================================
// Google Calendar Widget
// ============================================

class CalendarWidget extends BaseWidget {
  getDefaultConfig() {
    return {
      maxResults: 10,
      showDeclined: false,
      timeMinHours: 0, // Start from now
      timeMaxDays: 7,  // Show next 7 days
    };
  }

  getName() {
    return 'calendar';
  }

  getIcon() {
    return '📅';
  }

  setupAutoRefresh() {
    // Refresh every 5 minutes
    this.refreshInterval = setInterval(() => this.refresh(), 300000);
  }

  async fetchData() {
    // Check if we have an access token
    let token = await this.getAuthToken();
    if (token && token.error) {
      throw new Error(token.message);
    }
    if (!token) {
      throw new Error('not authenticated - click to sign in');
    }

    try {
      const events = await this.fetchCalendarEvents(token);
      return { events, token };
    } catch (error) {
      if (error.status === 401) {
        // Token expired, clear and retry
        await this.clearAuthToken();
        throw new Error('session expired - click to sign in again');
      }
      throw error;
    }
  }

  async getAuthToken() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.identity) {
        // Not in extension context or identity not available
        resolve({ error: 'not_available', message: 'Chrome Identity API not available - must be installed as extension' });
        return;
      }

      chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (chrome.runtime.lastError) {
          resolve(null);
        } else {
          resolve(token);
        }
      });
    });
  }

  async clearAuthToken() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.identity) {
        resolve();
        return;
      }

      chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (token) {
          chrome.identity.removeCachedAuthToken({ token }, resolve);
        } else {
          resolve();
        }
      });
    });
  }

  async authenticate() {
    return new Promise((resolve, reject) => {
      if (typeof chrome === 'undefined' || !chrome.identity) {
        reject(new Error('Chrome Identity API not available. Calendar widget requires the extension to be installed from Chrome Web Store with proper OAuth configuration.'));
        return;
      }

      chrome.identity.getAuthToken({ interactive: true }, (token) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(token);
        }
      });
    });
  }

  async fetchCalendarEvents(token) {
    const now = new Date();
    const timeMin = new Date(now.getTime() + this.config.timeMinHours * 3600000);
    const timeMax = new Date(now.getTime() + this.config.timeMaxDays * 86400000);

    const params = new URLSearchParams({
      maxResults: this.config.maxResults,
      orderBy: 'startTime',
      singleEvents: 'true',
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
    });

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      const error = new Error('failed to fetch events');
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    
    // Filter out declined events if configured
    let events = data.items || [];
    if (!this.config.showDeclined) {
      events = events.filter(event => {
        const selfResponse = event.attendees?.find(a => a.self)?.responseStatus;
        return selfResponse !== 'declined';
      });
    }

    return events.map(event => ({
      id: event.id,
      summary: event.summary || '(no title)',
      description: event.description,
      location: event.location,
      start: event.start.dateTime ? new Date(event.start.dateTime) : new Date(event.start.date),
      end: event.end.dateTime ? new Date(event.end.dateTime) : new Date(event.end.date),
      allDay: !event.start.dateTime,
      status: event.status,
      htmlLink: event.htmlLink,
      colorId: event.colorId,
      calendarColor: event.organizer?.displayName,
    }));
  }

  renderContent(data) {
    if (!data || !data.events || data.events.length === 0) {
      this.contentEl.innerHTML = `
        <div class="widget-empty">
          no upcoming events
          <br><span style="font-size: 11px; color: var(--overlay0);">next ${this.config.timeMaxDays} days</span>
        </div>
      `;
      return;
    }

    const html = data.events.map(event => {
      const timeStr = this.formatEventTime(event);
      const isPast = event.end < new Date();
      const isHappening = event.start <= new Date() && event.end >= new Date();
      
      return `
        <a href="${event.htmlLink}" target="_blank" rel="noopener" class="calendar-event ${isHappening ? 'happening' : ''} ${isPast ? 'past' : ''}">
          <div class="calendar-event-time">${timeStr}</div>
          <div class="calendar-event-title" title="${event.description || ''}">${this.truncate(event.summary, 40)}</div>
          ${event.location ? `<div class="calendar-event-location">📍 ${this.truncate(event.location, 30)}</div>` : ''}
        </a>
      `;
    }).join('');

    this.contentEl.innerHTML = `<div class="calendar-list">${html}</div>`;
  }

  renderError(error) {
    const msg = error.message || '';
    
    if (msg.includes('not available') || msg.includes('Identity API')) {
      // API not available - show install notice
      this.contentEl.innerHTML = `
        <div class="calendar-auth">
          <p>⚠️ ${msg}</p>
          <p style="font-size: 11px; margin-top: 8px; color: var(--overlay0);">
            The Google Calendar widget requires the extension to be installed from Chrome Web Store with OAuth configuration.
          </p>
        </div>
      `;
    } else if (msg.includes('not authenticated') || msg.includes('sign in')) {
      this.contentEl.innerHTML = `
        <div class="calendar-auth">
          <p>${error.message}</p>
          <button class="btn btn-primary" id="calendar-signin">sign in with google</button>
        </div>
      `;
      
      this.contentEl.querySelector('#calendar-signin').addEventListener('click', async () => {
        try {
          await this.authenticate();
          this.refresh();
        } catch (e) {
          this.renderError(e);
        }
      });
    } else {
      super.renderError(error);
    }
  }

  formatEventTime(event) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today.getTime() + 86400000);
    const eventDate = new Date(event.start.getFullYear(), event.start.getMonth(), event.start.getDate());
    
    let dateLabel;
    if (eventDate.getTime() === today.getTime()) {
      dateLabel = 'today';
    } else if (eventDate.getTime() === tomorrow.getTime()) {
      dateLabel = 'tomorrow';
    } else {
      dateLabel = event.start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    if (event.allDay) {
      return `${dateLabel} · all day`;
    }

    const timeStr = event.start.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    
    return `${dateLabel} · ${timeStr}`;
  }

  truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }
}

// Register widget
WIDGET_REGISTRY.calendar = {
  id: 'calendar',
  name: 'calendar',
  description: 'google calendar events',
  defaultConfig: { maxResults: 10, timeMaxDays: 7 },
  class: 'CalendarWidget',
};
