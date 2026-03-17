// ============================================
// Main Application
// ============================================

class App {
  constructor() {
    this.panes = [];
    this.container = document.getElementById('terminal-container');
    this.configModal = document.getElementById('config-modal');
    this.widgetModal = document.getElementById('widget-modal');
    this.widgetConfigModal = document.getElementById('widget-config-modal');
    this.selectedPaneId = null;
    this.selectedWidgetId = null;
    this.isAddingWidget = false;
    this.configuringWidget = null;
    
    this.init();
  }

  init() {
    config.applyTheme();
    this.renderPanes();
    this.setupEventListeners();
    this.setupKeyboard();
    this.startStatusBar();
    
    config.onChange((newConfig) => {
      this.renderPanes();
    });
  }

  renderPanes() {
    this.panes.forEach(p => p.destroy());
    this.panes = [];
    this.container.innerHTML = '';

    const panesConfig = config.getPanes();
    panesConfig.forEach((paneConfig, index) => {
      const pane = new Pane(paneConfig, index, panesConfig.length);
      this.panes.push(pane);
      this.container.appendChild(pane.render());
    });
  }

  setupEventListeners() {
    // Pane resize
    window.addEventListener('pane:resize', (e) => {
      const { paneId, size, nextPaneId, nextSize } = e.detail;
      config.resizePane(paneId, size);
      if (nextPaneId) {
        config.resizePane(nextPaneId, nextSize);
      }
    });

    // Pane remove
    window.addEventListener('pane:remove', (e) => {
      const { paneId } = e.detail;
      if (config.getPanes().length <= 1) {
        alert('cannot remove last pane');
        return;
      }
      config.removePane(paneId);
    });

    // Add widget to pane
    window.addEventListener('pane:add-widget', (e) => {
      this.selectedPaneId = e.detail.paneId;
      this.selectedWidgetId = null;
      this.isAddingWidget = true;
      this.showWidgetSelector();
    });

    // Widget change type
    window.addEventListener('widget:change-type', (e) => {
      this.selectedPaneId = e.detail.paneId;
      this.selectedWidgetId = e.detail.widgetId;
      this.isAddingWidget = false;
      this.showWidgetSelector();
    });

    // Widget remove
    window.addEventListener('widget:remove', (e) => {
      const { paneId, widgetId } = e.detail;
      config.removeWidgetFromPane(paneId, widgetId);
    });

    // Widget move (drag and drop)
    window.addEventListener('widget:move', (e) => {
      const { sourcePaneId, sourceWidgetId, targetPaneId, targetWidgetId, position } = e.detail;
      this.handleWidgetMove(sourcePaneId, sourceWidgetId, targetPaneId, targetWidgetId, position);
    });

    // Drag visual feedback
    window.addEventListener('widget:dragstart', () => {
      document.body.classList.add('dragging');
    });

    window.addEventListener('widget:dragend', () => {
      document.body.classList.remove('dragging');
    });

    // Widget config
    window.addEventListener('widget:config', (e) => {
      this.showWidgetConfigModal(e.detail.widget);
    });

    // Modal controls
    document.getElementById('modal-close').addEventListener('click', () => this.hideConfigModal());
    document.getElementById('widget-modal-close').addEventListener('click', () => this.hideWidgetModal());
    document.getElementById('add-pane').addEventListener('click', () => this.showWidgetSelectorForNewPane());
    document.getElementById('reset-panes').addEventListener('click', () => this.resetToDefaults());
    document.getElementById('theme-select').addEventListener('change', (e) => config.setTheme(e.target.value));

    // Widget config modal buttons
    document.getElementById('widget-config-close').addEventListener('click', () => this.hideWidgetConfigModal());
    document.getElementById('widget-config-cancel').addEventListener('click', () => this.hideWidgetConfigModal());
    document.getElementById('widget-config-save').addEventListener('click', () => this.saveWidgetConfig());

    // Modal background clicks
    this.configModal.addEventListener('click', (e) => {
      if (e.target === this.configModal) this.hideConfigModal();
    });
    this.widgetModal.addEventListener('click', (e) => {
      if (e.target === this.widgetModal) this.hideWidgetModal();
    });
    this.widgetConfigModal.addEventListener('click', (e) => {
      if (e.target === this.widgetConfigModal) this.hideWidgetConfigModal();
    });

    // Status bar buttons
    document.getElementById('quick-add-pane')?.addEventListener('click', () => this.showWidgetSelectorForNewPane());
    document.getElementById('open-settings')?.addEventListener('click', () => this.showConfigModal());
  }

  handleWidgetMove(sourcePaneId, sourceWidgetId, targetPaneId, targetWidgetId, position) {
    const sourcePane = config.getPane(sourcePaneId);
    const targetPane = config.getPane(targetPaneId);
    if (!sourcePane || !targetPane) return;

    // Find target index
    let targetIndex = null;
    if (position === 'append') {
      targetIndex = targetPane.widgets.length;
    } else if (targetWidgetId) {
      targetIndex = targetPane.widgets.findIndex(w => w.id === targetWidgetId);
      if (position === 'after') targetIndex++;
    }

    // Same pane reordering
    if (sourcePaneId === targetPaneId && targetIndex !== null) {
      const currentIndex = sourcePane.widgets.findIndex(w => w.id === sourceWidgetId);
      if (currentIndex === targetIndex || currentIndex === targetIndex - 1) return;
    }

    config.moveWidget(sourcePaneId, sourceWidgetId, targetPaneId, targetIndex);
  }

  setupKeyboard() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        this.showConfigModal();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        this.showWidgetSelectorForNewPane();
      }
      if (e.key === 'Escape') {
        this.hideConfigModal();
        this.hideWidgetModal();
        this.hideWidgetConfigModal();
      }
    });
  }

  startStatusBar() {
    this.updateStatusBar();
    setInterval(() => this.updateStatusBar(), 1000);
    this.updateWeatherBrief();
    setInterval(() => this.updateWeatherBrief(), 600000);
  }

  updateStatusBar() {
    const now = new Date();
    document.getElementById('clock').textContent = now.toLocaleTimeString('en-US', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
    });

    const start = performance.timing?.navigationStart || Date.now();
    const diff = Date.now() - start;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    document.getElementById('uptime').textContent = `up ${hours}:${String(minutes).padStart(2, '0')}`;

    // Count total widgets across all panes
    const totalWidgets = config.getPanes().reduce((sum, p) => sum + (p.widgets?.length || 0), 0);
    const paneCount = config.getPanes().length;
    document.getElementById('session-name').textContent = `${paneCount} panes · ${totalWidgets} widgets`;
  }

  async updateWeatherBrief() {
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?` +
          `latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&` +
          `current=temperature_2m&timezone=auto`
        );
        const data = await res.json();
        document.getElementById('weather-brief').textContent = `${Math.round(data.current.temperature_2m)}°C`;
      }, () => {
        document.getElementById('weather-brief').textContent = '--°C';
      });
    } catch (e) {
      document.getElementById('weather-brief').textContent = '--°C';
    }
  }

  showConfigModal() {
    this.renderConfigPaneList();
    document.getElementById('theme-select').value = config.get().theme;
    this.configModal.classList.remove('hidden');
  }

  hideConfigModal() {
    this.configModal.classList.add('hidden');
  }

  renderConfigPaneList() {
    const container = document.getElementById('pane-configs');
    const panes = config.getPanes();
    
    container.innerHTML = panes.map((pane, i) => {
      const widgetNames = pane.widgets.map(w => {
        const def = WIDGET_REGISTRY[w.type];
        return def ? def.name : w.type;
      }).join(', ');
      
      return `
        <div class="config-pane-item">
          <span class="config-pane-num">${i + 1}</span>
          <span class="config-pane-info">
            <span class="config-pane-size">${Math.round(pane.size)}%</span>
            <span class="config-pane-widgets">${widgetNames || 'empty'}</span>
          </span>
          <button class="config-pane-remove" data-pane="${pane.id}">×</button>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.config-pane-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        if (panes.length > 1) {
          config.removePane(btn.dataset.pane);
          this.renderConfigPaneList();
        }
      });
    });
  }

  showWidgetSelectorForNewPane() {
    this.selectedPaneId = null;
    this.selectedWidgetId = null;
    this.isAddingWidget = false;
    this.showWidgetSelector();
  }

  showWidgetSelector() {
    const grid = document.getElementById('widget-grid');
    
    grid.innerHTML = Object.values(WIDGET_REGISTRY).map(widget => `
      <button class="widget-option" data-widget="${widget.id}">
        <span class="widget-option-name">${widget.name}</span>
        <span class="widget-option-desc">${widget.description}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.widget-option').forEach(btn => {
      btn.addEventListener('click', () => this.selectWidget(btn.dataset.widget));
    });

    this.widgetModal.classList.remove('hidden');
  }

  hideWidgetModal() {
    this.widgetModal.classList.add('hidden');
    this.selectedPaneId = null;
    this.selectedWidgetId = null;
    this.isAddingWidget = false;
  }

  selectWidget(widgetType) {
    if (this.selectedPaneId && this.selectedWidgetId && !this.isAddingWidget) {
      // Change existing widget type
      config.changeWidgetType(this.selectedPaneId, this.selectedWidgetId, widgetType);
    } else if (this.selectedPaneId && this.isAddingWidget) {
      // Add widget to existing pane
      config.addWidgetToPane(this.selectedPaneId, widgetType);
    } else {
      // Add new pane with this widget
      config.addPane(widgetType);
    }
    this.hideWidgetModal();
  }

  resetToDefaults() {
    if (confirm('Reset all panes to default configuration?')) {
      config.reset();
      this.renderPanes();
      if (!this.configModal.classList.contains('hidden')) {
        this.renderConfigPaneList();
      }
    }
  }

  showWidgetConfigModal(widget) {
    this.configuringWidget = widget;
    const fields = widget.getConfigFields();
    const form = document.getElementById('widget-config-form');
    
    document.getElementById('widget-config-title').textContent = `configure ${widget.getName()}`;
    
    form.innerHTML = fields.map(field => {
      const value = widget.config[field.name] ?? '';
      
      if (field.type === 'select') {
        return `
          <div class="form-field" data-field="${field.name}">
            <label>${field.label}</label>
            <select name="${field.name}">
              ${field.options.map(opt => `
                <option value="${opt.value}" ${String(value) === String(opt.value) ? 'selected' : ''}>${opt.label}</option>
              `).join('')}
            </select>
            ${field.hint ? `<span class="hint">${field.hint}</span>` : ''}
          </div>
        `;
      }
      
      if (field.type === 'number') {
        return `
          <div class="form-field" data-field="${field.name}">
            <label>${field.label}</label>
            <input type="number" name="${field.name}" value="${value || field.min || 0}" 
              ${field.min !== undefined ? `min="${field.min}"` : ''}
              ${field.max !== undefined ? `max="${field.max}"` : ''}>
            ${field.hint ? `<span class="hint">${field.hint}</span>` : ''}
          </div>
        `;
      }
      
      // Default text input
      return `
        <div class="form-field" data-field="${field.name}">
          <label>${field.label}</label>
          <input type="text" name="${field.name}" value="${value}" placeholder="${field.placeholder || ''}">
          ${field.hint ? `<span class="hint">${field.hint}</span>` : ''}
        </div>
      `;
    }).join('');
    
    // Handle conditional fields
    fields.forEach(field => {
      if (field.showWhen) {
        const fieldEl = form.querySelector(`[data-field="${field.name}"]`);
        const shouldShow = field.showWhen(widget.config);
        fieldEl.style.display = shouldShow ? 'flex' : 'none';
      }
    });
    
    // Add change listeners for conditional fields
    form.querySelectorAll('select').forEach(select => {
      select.addEventListener('change', () => {
        const currentValues = {};
        fields.forEach(field => {
          const el = form.querySelector(`[name="${field.name}"]`);
          if (el) currentValues[field.name] = el.value;
        });
        
        fields.forEach(field => {
          if (field.showWhen) {
            const fieldEl = form.querySelector(`[data-field="${field.name}"]`);
            const shouldShow = field.showWhen(currentValues);
            fieldEl.style.display = shouldShow ? 'flex' : 'none';
          }
        });
      });
    });
    
    this.widgetConfigModal.classList.remove('hidden');
  }

  hideWidgetConfigModal() {
    this.widgetConfigModal.classList.add('hidden');
    this.configuringWidget = null;
  }

  saveWidgetConfig() {
    if (!this.configuringWidget) return;
    
    const form = document.getElementById('widget-config-form');
    const fields = this.configuringWidget.getConfigFields();
    const newConfig = {};
    
    // Debug: log form HTML
    console.log('Form HTML:', form.innerHTML);
    
    // Get all form values using querySelector for reliability
    fields.forEach(field => {
      const input = form.querySelector(`[name="${field.name}"]`);
      if (input) {
        let value = input.value;
        console.log(`Field ${field.name}:`, value, '(type:', field.type + ')');
        
        // Convert value based on field type
        if (field.type === 'number') {
          value = parseInt(value, 10) || field.min || 0;
        } else if (field.name === 'limit') {
          // Special case for limit - always convert to number
          value = parseInt(value, 10) || 20;
        } else if (value === 'true') {
          value = true;
        } else if (value === 'false') {
          value = false;
        }
        
        newConfig[field.name] = value;
      } else {
        console.warn(`Field ${field.name} not found in form`);
      }
    });
    
    console.log('Saving widget config:', newConfig);
    
    // Save to global config - this triggers a re-render
    config.updateWidgetConfig(
      this.configuringWidget.paneId,
      this.configuringWidget.widgetId,
      newConfig
    );
    
    this.hideWidgetConfigModal();
  }
}

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new App());
} else {
  new App();
}
