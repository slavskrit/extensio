// ============================================
// Weather Widget
// ============================================

class WeatherWidget extends BaseWidget {
  getDefaultConfig() {
    return { 
      units: 'metric',
      refreshInterval: 600000,
      view: 'current',
      days: 7,
    };
  }

  getName() {
    return this.config.view === 'weekly' ? 'forecast' : 'weather';
  }

  getIcon() {
    return '☁';
  }

  setupAutoRefresh() {
    if (this.config.refreshInterval) {
      this.refreshInterval = setInterval(() => this.refresh(), this.config.refreshInterval);
    }
  }

  async fetchData() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        resolve(this.getMockData());
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const data = await this.fetchWeatherData(latitude, longitude);
            resolve(data);
          } catch (e) {
            resolve(this.getMockData());
          }
        },
        () => resolve(this.getMockData()),
        { timeout: 5000 }
      );
    });
  }

  async fetchWeatherData(lat, lon) {
    const units = this.config.units === 'metric' ? 'celsius' : 'fahrenheit';
    const windUnit = this.config.units === 'metric' ? 'kmh' : 'mph';
    const days = this.config.days || 7;
    
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?` +
      `latitude=${lat}&longitude=${lon}&` +
      `current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,apparent_temperature&` +
      `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&` +
      `temperature_unit=${units}&wind_speed_unit=${windUnit}&timezone=auto&forecast_days=${days}`
    );

    if (!response.ok) throw new Error('weather fetch failed');
    
    const data = await response.json();
    
    return {
      current: {
        temp: Math.round(data.current.temperature_2m),
        feelsLike: Math.round(data.current.apparent_temperature),
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        code: data.current.weather_code,
      },
      daily: data.daily,
      location: this.getLocationName(data.timezone),
    };
  }

  getLocationName(timezone) {
    if (!timezone) return 'Local';
    
    const timezoneMap = {
      'America/Los_Angeles': 'Pacific Time',
      'America/Denver': 'Mountain Time',
      'America/Chicago': 'Central Time',
      'America/New_York': 'Eastern Time',
      'America/Toronto': 'Toronto',
      'America/Sao_Paulo': 'São Paulo',
      'Europe/London': 'London',
      'Europe/Paris': 'Paris',
      'Europe/Berlin': 'Berlin',
      'Europe/Moscow': 'Moscow',
      'Asia/Dubai': 'Dubai',
      'Asia/Kolkata': 'India',
      'Asia/Bangkok': 'Bangkok',
      'Asia/Singapore': 'Singapore',
      'Asia/Shanghai': 'Shanghai',
      'Asia/Tokyo': 'Tokyo',
      'Asia/Seoul': 'Seoul',
      'Australia/Sydney': 'Sydney',
      'Pacific/Auckland': 'Auckland',
    };
    
    if (timezoneMap[timezone]) return timezoneMap[timezone];
    
    const parts = timezone.split('/');
    if (parts.length >= 2) {
      return parts[parts.length - 1].replace(/_/g, ' ');
    }
    return timezone;
  }

  getMockData() {
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const today = new Date();
    
    return {
      current: {
        temp: 22,
        feelsLike: 24,
        humidity: 65,
        wind: 12,
        code: 1,
      },
      daily: {
        time: Array.from({ length: 7 }, (_, i) => {
          const d = new Date(today);
          d.setDate(d.getDate() + i);
          return d.toISOString().split('T')[0];
        }),
        weather_code: [1, 2, 3, 61, 0, 1, 2],
        temperature_2m_max: [24, 26, 23, 20, 25, 27, 26],
        temperature_2m_min: [18, 19, 17, 15, 16, 18, 19],
        precipitation_probability_max: [10, 20, 80, 90, 5, 15, 30],
      },
      location: 'Local',
    };
  }

  getWeatherIcon(code) {
    const icons = {
      0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
      45: '🌫️', 48: '🌫️',
      51: '🌦️', 53: '🌦️', 55: '🌧️',
      61: '🌧️', 63: '🌧️', 65: '🌧️',
      71: '🌨️', 73: '🌨️', 75: '❄️',
      77: '🌨️',
      80: '🌦️', 81: '🌧️', 82: '🌧️',
      85: '🌨️', 86: '❄️',
      95: '⛈️', 96: '⛈️', 99: '⛈️',
    };
    return icons[code] || '☁️';
  }

  getWeatherDesc(code) {
    const descs = {
      0: 'clear', 1: 'mainly clear', 2: 'partly cloudy', 3: 'overcast',
      45: 'foggy', 48: 'foggy',
      51: 'drizzle', 53: 'drizzle', 55: 'heavy drizzle',
      61: 'light rain', 63: 'rain', 65: 'heavy rain',
      71: 'light snow', 73: 'snow', 75: 'heavy snow',
      80: 'showers', 81: 'showers', 82: 'heavy showers',
      95: 'thunderstorm', 96: 'thunderstorm', 99: 'thunderstorm',
    };
    return descs[code] || 'cloudy';
  }

  renderContent(data) {
    if (this.config.view === 'weekly') {
      this.renderWeeklyView(data);
    } else {
      this.renderCurrentView(data);
    }
  }

  renderCurrentView(data) {
    const icon = this.getWeatherIcon(data.current.code);
    const desc = this.getWeatherDesc(data.current.code);
    const unit = this.config.units === 'metric' ? '°C' : '°F';
    const speedUnit = this.config.units === 'metric' ? 'km/h' : 'mph';
    
    const maxToday = Math.round(data.daily.temperature_2m_max[0]);
    const minToday = Math.round(data.daily.temperature_2m_min[0]);
    
    this.contentEl.innerHTML = `
      <div class="weather-main">
        <div class="weather-temp-large">
          <span class="weather-icon-large">${icon}</span>
          <span class="temp-value">${data.current.temp}${unit}</span>
        </div>
        <div class="weather-desc">${desc}</div>
        <div class="weather-location">${data.location}</div>
      </div>
      <div class="weather-details">
        <div class="weather-row">
          <span>feels like</span>
          <span>${data.current.feelsLike}${unit}</span>
        </div>
        <div class="weather-row">
          <span>high / low</span>
          <span>${maxToday}° / ${minToday}°</span>
        </div>
        <div class="weather-row">
          <span>humidity</span>
          <span>${data.current.humidity}%</span>
        </div>
        <div class="weather-row">
          <span>wind</span>
          <span>${data.current.wind} ${speedUnit}</span>
        </div>
      </div>
    `;
  }

  renderWeeklyView(data) {
    const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find min/max temps for scaling
    const allTemps = [...data.daily.temperature_2m_max, ...data.daily.temperature_2m_min];
    const minTemp = Math.min(...allTemps);
    const maxTemp = Math.max(...allTemps);
    const tempRange = maxTemp - minTemp || 1;
    
    // Build ASCII-style chart
    const rows = [];
    const numRows = 6;
    
    // Header row with temps
    const headerRow = data.daily.time.map((dateStr, i) => {
      const max = Math.round(data.daily.temperature_2m_max[i]);
      return `<span class="chart-temp-high">${max}°</span>`;
    }).join('');
    rows.push(`<div class="chart-row chart-header">${headerRow}</div>`);
    
    // Emoji row
    const emojiRow = data.daily.time.map((dateStr, i) => {
      const icon = this.getWeatherIcon(data.daily.weather_code[i]);
      return `<span class="chart-emoji">${icon}</span>`;
    }).join('');
    rows.push(`<div class="chart-row chart-emojis">${emojiRow}</div>`);
    
    // Low temps row
    const lowRow = data.daily.time.map((dateStr, i) => {
      const min = Math.round(data.daily.temperature_2m_min[i]);
      return `<span class="chart-temp-low">${min}°</span>`;
    }).join('');
    rows.push(`<div class="chart-row chart-lows">${lowRow}</div>`);
    
    // Build vertical bars using emoji blocks
    for (let row = numRows; row >= 1; row--) {
      const rowTemp = minTemp + (tempRange * (row - 1) / numRows);
      const line = data.daily.time.map((dateStr, i) => {
        const max = data.daily.temperature_2m_max[i];
        const min = data.daily.temperature_2m_min[i];
        const rainProb = data.daily.precipitation_probability_max[i];
        
        // Determine what to show
        if (rowTemp > max) {
          return '<span class="chart-empty"> </span>';
        } else if (rowTemp > (max + min) / 2) {
          return `<span class="chart-block chart-hot">${rainProb > 30 ? '💧' : '█'}</span>`;
        } else if (rowTemp > min) {
          return `<span class="chart-block chart-warm">${rainProb > 30 ? '💧' : '▓'}</span>`;
        } else {
          return `<span class="chart-block chart-cold">${rainProb > 30 ? '💧' : '░'}</span>`;
        }
      }).join('');
      rows.push(`<div class="chart-row">${line}</div>`);
    }
    
    // Day names row
    const dayRow = data.daily.time.map((dateStr, i) => {
      const [year, month, day] = dateStr.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      const isToday = date.getTime() === today.getTime();
      const dayName = isToday ? 'today' : days[date.getDay()];
      return `<span class="chart-day ${isToday ? 'today' : ''}">${dayName}</span>`;
    }).join('');
    rows.push(`<div class="chart-row chart-days">${dayRow}</div>`);
    
    this.contentEl.innerHTML = `
      <div class="weather-header">${data.location}</div>
      <div class="weather-chart">${rows.join('')}</div>
    `;
  }

  getConfigFields() {
    return [
      {
        name: 'view',
        type: 'select',
        label: 'view mode',
        options: [
          { value: 'current', label: 'current weather' },
          { value: 'weekly', label: '7-day forecast' },
        ],
      },
      {
        name: 'units',
        type: 'select',
        label: 'units',
        options: [
          { value: 'metric', label: 'metric (°C, km/h)' },
          { value: 'imperial', label: 'imperial (°F, mph)' },
        ],
      },
      {
        name: 'days',
        type: 'select',
        label: 'forecast days',
        options: [
          { value: 3, label: '3 days' },
          { value: 5, label: '5 days' },
          { value: 7, label: '7 days' },
        ],
        showWhen: (config) => config.view === 'weekly',
      },
    ];
  }
}

// Register widget
WIDGET_REGISTRY.weather.class = 'WeatherWidget';
