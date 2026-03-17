// ============================================
// Base Widget Class
// ============================================

// Global drag state
window._newtabioDragState = null;

class BaseWidget {
  constructor(paneId, widgetId, config = {}) {
    this.paneId = paneId;
    this.widgetId = widgetId;
    this.config = { ...this.getDefaultConfig(), ...config };
    this.element = null;
    this.contentEl = null;
    this.headerEl = null;
    this.isLoading = false;
    this.error = null;
    this.data = null;
    this.refreshInterval = null;
    this.collapsed = false;
  }

  getDefaultConfig() {
    return {};
  }

  getName() {
    return 'widget';
  }

  getIcon() {
    return '□';
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'widget';
    this.element.dataset.widgetId = this.widgetId;
    this.element.innerHTML = `
      <div class="widget-header" title="drag to move/reorder">
        <span class="widget-icon">${this.getIcon()}</span>
        <span class="widget-name">${this.getName()}</span>
        <button class="widget-btn widget-config-btn" data-action="config" title="settings">⚙</button>
        <div class="widget-actions">
          <button class="widget-btn" data-action="collapse" title="collapse/expand">−</button>
          <button class="widget-btn" data-action="refresh" title="refresh">↻</button>
          <button class="widget-btn" data-action="change" title="change widget">⊘</button>
          <button class="widget-btn" data-action="remove" title="remove widget">×</button>
        </div>
      </div>
      <div class="widget-content">
        <div class="widget-loading"><span class="spinner">⠋</span> loading...</div>
      </div>
    `;

    this.contentEl = this.element.querySelector('.widget-content');
    this.headerEl = this.element.querySelector('.widget-header');

    // Bind actions
    this.element.querySelector('[data-action="refresh"]').addEventListener('click', () => this.refresh());
    this.element.querySelector('[data-action="change"]').addEventListener('click', () => this.showWidgetSelector());
    this.element.querySelector('[data-action="remove"]').addEventListener('click', () => this.remove());
    this.element.querySelector('[data-action="config"]').addEventListener('click', () => this.showConfig());
    
    const collapseBtn = this.element.querySelector('[data-action="collapse"]');
    collapseBtn.addEventListener('click', () => this.toggleCollapse());

    // Setup drag and drop
    this.setupDragAndDrop();

    // Initial load
    this.refresh();
    this.setupAutoRefresh();

    return this.element;
  }

  setupDragAndDrop() {
    // Track drag start on mousedown
    this.headerEl.addEventListener('mousedown', (e) => {
      if (e.target.closest('.widget-btn')) return;
      this.element.draggable = true;
    });

    this.headerEl.addEventListener('mouseup', () => {
      this.element.draggable = false;
    });

    this.element.addEventListener('dragstart', (e) => {
      if (!this.element.draggable) {
        e.preventDefault();
        return;
      }

      // Set global drag state
      window._newtabioDragState = {
        paneId: this.paneId,
        widgetId: this.widgetId,
        type: this.constructor.name,
      };
      
      // Also set data transfer (for cross-window, though we don't need it)
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', JSON.stringify(window._newtabioDragState));
      
      // Visual feedback
      const wrapper = this.element.closest('.widget-wrapper');
      if (wrapper) wrapper.classList.add('dragging');
      document.body.classList.add('dragging');
      
      window.dispatchEvent(new CustomEvent('widget:dragstart', {
        detail: window._newtabioDragState
      }));
    });

    this.element.addEventListener('dragend', () => {
      this.element.draggable = false;
      
      const wrapper = this.element.closest('.widget-wrapper');
      if (wrapper) wrapper.classList.remove('dragging');
      document.body.classList.remove('dragging');
      
      // Clear global state
      window._newtabioDragState = null;
      
      // Clear all drop indicators
      document.querySelectorAll('.widget-wrapper').forEach(w => {
        w.classList.remove('drop-above', 'drop-below');
      });
      document.querySelectorAll('.pane').forEach(p => {
        p.classList.remove('pane-drop-target', 'drag-over');
      });
      
      window.dispatchEvent(new CustomEvent('widget:dragend', {
        detail: { paneId: this.paneId, widgetId: this.widgetId }
      }));
    });
  }

  toggleCollapse() {
    this.collapsed = !this.collapsed;
    this.element.classList.toggle('collapsed', this.collapsed);
    const btn = this.element.querySelector('[data-action="collapse"]');
    btn.textContent = this.collapsed ? '+' : '−';
    this.contentEl.style.display = this.collapsed ? 'none' : 'block';
  }

  async fetchData() {
    return null;
  }

  renderContent(data) {
    this.contentEl.innerHTML = '<div class="widget-empty">no data</div>';
  }

  renderError(error) {
    this.contentEl.innerHTML = `
      <div class="widget-error">
        <span class="error-icon">✗</span>
        <span class="error-text">${error.message || 'error'}</span>
      </div>
    `;
  }

  renderLoading() {
    this.contentEl.innerHTML = '<div class="widget-loading"><span class="spinner">⠋</span> loading...</div>';
  }

  async refresh() {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.renderLoading();

    try {
      this.data = await this.fetchData();
      this.renderContent(this.data);
      this.error = null;
    } catch (err) {
      this.error = err;
      this.renderError(err);
    } finally {
      this.isLoading = false;
    }
  }

  setupAutoRefresh() {
    // Override in subclasses
  }

  clearAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  showWidgetSelector() {
    window.dispatchEvent(new CustomEvent('widget:change-type', {
      detail: { paneId: this.paneId, widgetId: this.widgetId }
    }));
  }

  remove() {
    window.dispatchEvent(new CustomEvent('widget:remove', {
      detail: { paneId: this.paneId, widgetId: this.widgetId }
    }));
  }

  showConfig() {
    window.dispatchEvent(new CustomEvent('widget:config', {
      detail: { widget: this, paneId: this.paneId, widgetId: this.widgetId }
    }));
  }

  getConfigFields() {
    return [];
  }

  setupResizeHandle() {
    const handle = this.element.querySelector('.widget-resize-handle');
    const wrapper = this.element.closest('.widget-wrapper');
    if (!handle || !wrapper) return;

    let startY = 0;
    let startHeight = 0;
    let isResizing = false;

    handle.addEventListener('mousedown', (e) => {
      isResizing = true;
      startY = e.clientY;
      startHeight = wrapper.offsetHeight;
      
      // Prevent text selection
      document.body.style.cursor = 'ns-resize';
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
      handle.classList.add('resizing');
      
      e.preventDefault();
      e.stopPropagation();
      return false;
    });

    const onMouseMove = (e) => {
      if (!isResizing) return;
      
      const delta = e.clientY - startY;
      const newHeight = Math.max(100, startHeight + delta);
      
      wrapper.style.height = `${newHeight}px`;
      wrapper.style.flex = '0 0 auto';
      wrapper.style.minHeight = '100px';
      
      e.preventDefault();
    };

    const onMouseUp = (e) => {
      if (!isResizing) return;
      
      isResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.body.style.webkitUserSelect = '';
      handle.classList.remove('resizing');
      
      // Save height to config
      const finalHeight = wrapper.offsetHeight;
      config.updateWidgetConfig(this.paneId, this.widgetId, { height: finalHeight });
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    
    // Apply saved height if exists
    if (this.config.height && this.config.height >= 100) {
      wrapper.style.height = `${this.config.height}px`;
      wrapper.style.flex = '0 0 auto';
      wrapper.style.minHeight = '100px';
      wrapper.style.overflowY = 'auto';
    }
  }

  destroy() {
    this.clearAutoRefresh();
    if (this.element) {
      this.element.remove();
    }
  }

  truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? str.slice(0, maxLen - 1) + '…' : str;
  }

  formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(num);
  }

  formatPercent(num) {
    const sign = num >= 0 ? '+' : '';
    return `${sign}${num.toFixed(2)}%`;
  }
}
