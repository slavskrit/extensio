// ============================================
// Pane (Tmux-like split container with stacked widgets)
// ============================================

class Pane {
  constructor(paneConfig, index, total) {
    this.config = paneConfig;
    this.index = index;
    this.total = total;
    this.element = null;
    this.widgets = new Map();
    this.resizer = null;
    this.isResizing = false;
  }

  render() {
    this.element = document.createElement('div');
    this.element.className = 'pane';
    this.element.dataset.paneId = this.config.id;
    this.applySize();

    const widgetsContainer = document.createElement('div');
    widgetsContainer.className = 'pane-widgets-container';
    this.element.appendChild(widgetsContainer);

    if (this.index < this.total - 1) {
      this.resizer = document.createElement('div');
      this.resizer.className = 'pane-resizer';
      this.resizer.title = 'drag to resize';
      this.element.appendChild(this.resizer);
      this.setupResizer();
    }

    this.renderWidgets(widgetsContainer);
    this.setupPaneDropZone();
    this.setupControls();

    return this.element;
  }

  applySize() {
    this.element.style.flex = `0 0 ${this.config.size}%`;
  }

  renderWidgets(container) {
    this.config.widgets.forEach((widgetConfig, index) => {
      this.createWidget(widgetConfig, container, index);
    });
  }

  createWidget(widgetConfig, container, index) {
    const widgetDef = WIDGET_REGISTRY[widgetConfig.type];
    if (!widgetDef) {
      const errorEl = document.createElement('div');
      errorEl.className = 'widget-error';
      errorEl.textContent = `unknown widget: ${widgetConfig.type}`;
      container.appendChild(errorEl);
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'widget-wrapper';
    wrapper.dataset.widgetId = widgetConfig.id;
    
    // Determine if this is the last widget in the pane
    const totalWidgets = this.config.widgets.length;
    const isLast = index === totalWidgets - 1;
    
    // Apply height: fixed pixel if set and not last, otherwise fill space
    if (!isLast && widgetConfig.config?.height >= 100) {
      wrapper.style.height = `${widgetConfig.config.height}px`;
      wrapper.style.flex = '0 0 auto';
      wrapper.style.overflowY = 'auto';
    } else {
      wrapper.style.flex = '1 1 auto';
      wrapper.style.minHeight = '100px';
    }
    
    // Add resizer handle if not the last widget
    if (!isLast) {
      const resizer = document.createElement('div');
      resizer.className = 'widget-resizer';
      resizer.title = 'drag to resize';
      wrapper.appendChild(resizer);
      this.setupWidgetResizer(resizer, wrapper, widgetConfig.id);
    }

    let widget;
    switch (widgetDef.class) {
      case 'TopSitesWidget':
        widget = new TopSitesWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'StocksWidget':
        widget = new StocksWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'NewsWidget':
        widget = new NewsWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'WeatherWidget':
        widget = new WeatherWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'ClockWidget':
        widget = new ClockWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'WorldClockWidget':
        widget = new WorldClockWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'SystemWidget':
        widget = new SystemWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'CalendarWidget':
        widget = new CalendarWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      case 'RedditWidget':
        widget = new RedditWidget(this.config.id, widgetConfig.id, widgetConfig.config);
        break;
      default:
        wrapper.innerHTML = `<div class="widget-error">widget not implemented: ${widgetDef.class}</div>`;
        container.appendChild(wrapper);
        return;
    }

    this.widgets.set(widgetConfig.id, widget);
    wrapper.appendChild(widget.render());
    container.appendChild(wrapper);

    this.setupWidgetDropZone(wrapper, widgetConfig.id);
  }

  getDragData() {
    return window._newtabioDragState;
  }

  setupWidgetDropZone(wrapper, widgetId) {
    wrapper.addEventListener('dragover', (e) => {
      const data = this.getDragData();
      if (!data || data.widgetId === widgetId) return;

      e.preventDefault();
      e.stopPropagation();

      const rect = wrapper.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;

      wrapper.classList.remove('drop-above', 'drop-below');
      if (e.clientY < midY) {
        wrapper.classList.add('drop-above');
      } else {
        wrapper.classList.add('drop-below');
      }
    });

    wrapper.addEventListener('dragleave', () => {
      wrapper.classList.remove('drop-above', 'drop-below');
    });

    wrapper.addEventListener('drop', (e) => {
      const data = this.getDragData();
      if (!data || data.widgetId === widgetId) {
        wrapper.classList.remove('drop-above', 'drop-below');
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      wrapper.classList.remove('drop-above', 'drop-below');

      const rect = wrapper.getBoundingClientRect();
      const position = e.clientY < rect.top + rect.height / 2 ? 'before' : 'after';

      window.dispatchEvent(new CustomEvent('widget:move', {
        detail: {
          sourcePaneId: data.paneId,
          sourceWidgetId: data.widgetId,
          targetPaneId: this.config.id,
          targetWidgetId: widgetId,
          position,
        }
      }));
    });
  }

  setupPaneDropZone() {
    const widgetsContainer = this.element.querySelector('.pane-widgets-container');

    widgetsContainer.addEventListener('dragover', (e) => {
      const data = this.getDragData();
      if (!data) return;

      // Don't accept if dragging within same pane with only 1 widget
      if (data.paneId === this.config.id && this.config.widgets.length <= 1) {
        return;
      }

      e.preventDefault();
      this.element.classList.add('pane-drop-target', 'drag-over');
    });

    widgetsContainer.addEventListener('dragleave', (e) => {
      // Check if we're actually leaving the container
      const rect = widgetsContainer.getBoundingClientRect();
      const x = e.clientX;
      const y = e.clientY;

      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        this.element.classList.remove('pane-drop-target', 'drag-over');
      }
    });

    widgetsContainer.addEventListener('drop', (e) => {
      const data = this.getDragData();
      if (!data) return;

      // Don't drop on self if same pane and only 1 widget
      if (data.paneId === this.config.id && this.config.widgets.length <= 1) {
        this.element.classList.remove('pane-drop-target', 'drag-over');
        return;
      }

      e.preventDefault();
      this.element.classList.remove('pane-drop-target', 'drag-over');

      window.dispatchEvent(new CustomEvent('widget:move', {
        detail: {
          sourcePaneId: data.paneId,
          sourceWidgetId: data.widgetId,
          targetPaneId: this.config.id,
          targetWidgetId: null,
          position: 'append',
        }
      }));
    });
  }

  setupResizer() {
    let startX = 0;
    let startWidth = 0;
    let nextPane = null;
    let nextStartWidth = 0;

    const onMouseDown = (e) => {
      this.isResizing = true;
      startX = e.clientX;

      const container = this.element.parentElement;
      const containerWidth = container.offsetWidth;
      startWidth = (this.element.offsetWidth / containerWidth) * 100;

      const allPanes = Array.from(container.querySelectorAll('.pane'));
      const currentIndex = allPanes.indexOf(this.element);
      nextPane = allPanes[currentIndex + 1];

      if (nextPane) {
        nextStartWidth = (nextPane.offsetWidth / containerWidth) * 100;
      }

      document.body.style.cursor = 'col-resize';
      this.resizer.classList.add('resizing');
      e.preventDefault();
    };

    const onMouseMove = (e) => {
      if (!this.isResizing) return;

      const container = this.element.parentElement;
      const containerWidth = container.offsetWidth;
      const deltaPixels = e.clientX - startX;
      const deltaPercent = (deltaPixels / containerWidth) * 100;

      const newSize = Math.max(15, Math.min(85, startWidth + deltaPercent));
      const actualDelta = newSize - startWidth;
      const nextNewSize = nextStartWidth - actualDelta;

      if (nextNewSize >= 15 && nextNewSize <= 85) {
        this.element.style.flex = `0 0 ${newSize}%`;
        if (nextPane) {
          nextPane.style.flex = `0 0 ${nextNewSize}%`;
        }
      }
    };

    const onMouseUp = () => {
      if (!this.isResizing) return;

      this.isResizing = false;
      document.body.style.cursor = '';
      this.resizer.classList.remove('resizing');

      const container = this.element.parentElement;
      const containerWidth = container.offsetWidth;

      const newSize = (this.element.offsetWidth / containerWidth) * 100;
      const nextNewSize = nextPane ? (nextPane.offsetWidth / containerWidth) * 100 : 0;

      window.dispatchEvent(new CustomEvent('pane:resize', {
        detail: {
          paneId: this.config.id,
          size: newSize,
          nextPaneId: nextPane?.dataset.paneId,
          nextSize: nextNewSize,
        }
      }));
    };

    this.resizer.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  setupControls() {
    const controls = document.createElement('div');
    controls.className = 'pane-controls';
    controls.innerHTML = `
      <button class="pane-btn" data-action="add-widget" title="add widget to pane">+</button>
      <button class="pane-btn" data-action="remove" title="close pane">×</button>
    `;

    this.element.appendChild(controls);

    controls.querySelector('[data-action="add-widget"]').addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('pane:add-widget', {
        detail: { paneId: this.config.id }
      }));
    });

    controls.querySelector('[data-action="remove"]').addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('pane:remove', {
        detail: { paneId: this.config.id }
      }));
    });
  }

  addWidget(widgetConfig) {
    const container = this.element.querySelector('.pane-widgets-container');
    this.createWidget(widgetConfig, container, this.widgets.size);
  }

  removeWidget(widgetId) {
    const widget = this.widgets.get(widgetId);
    if (widget) {
      widget.destroy();
      this.widgets.delete(widgetId);
    }

    const wrapper = this.element.querySelector(`[data-widget-id="${widgetId}"]`);
    if (wrapper) wrapper.remove();
  }

  setupWidgetResizer(resizer, wrapper, widgetId) {
    let startY = 0;
    let startHeight = 0;
    let isResizing = false;

    const onMouseDown = (e) => {
      isResizing = true;
      startY = e.clientY;
      startHeight = wrapper.offsetHeight;
      document.body.style.cursor = 'ns-resize';
      resizer.classList.add('resizing');
      document.body.style.userSelect = 'none';
      e.preventDefault();
    };

    const onMouseMove = (e) => {
      if (!isResizing) return;
      const delta = e.clientY - startY;
      const newHeight = Math.max(150, startHeight + delta);
      wrapper.style.height = `${newHeight}px`;
      wrapper.style.flex = '0 0 auto';
    };

    const onMouseUp = () => {
      if (!isResizing) return;
      isResizing = false;
      document.body.style.cursor = '';
      resizer.classList.remove('resizing');
      document.body.style.userSelect = '';
      
      // Save height
      const finalHeight = wrapper.offsetHeight;
      config.updateWidgetConfig(this.config.id, widgetId, { height: finalHeight });
    };

    resizer.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }

  destroy() {
    this.widgets.forEach(widget => widget.destroy());
    this.widgets.clear();
    if (this.element) {
      this.element.remove();
    }
  }
}
