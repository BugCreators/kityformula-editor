import Utils from '../base/utils.js';
import kf from '../kf.js';

const defaults = {
  formula: { fontsize: 50, autoresize: false },
  ui: { zoom: true, maxzoom: 2, minzoom: 1 },
};

export default class KFEditor {
  constructor(container, options, components) {
    if (!container?.ownerDocument || typeof container.appendChild !== 'function') {
      throw new TypeError('An editor requires a DOM container.');
    }
    this.options = Utils.extend(true, {}, defaults, options);
    this.container = container;
    this.services = {};
    this.commands = {};
    this.components = {};
    this.FormulaClass = null;
    this.viewport = null;
    this.destroyed = false;
    this.focused = false;
    this._readyState = false;
    this._callbacks = [];
    this._events = new Map();
    this._cleanups = new Set();
    this._lastSource = null;

    this.whenReady = new Promise((resolve, reject) => {
      this._rejectReady = reject;
      Promise.resolve()
        .then(() => {
          this.assertAlive();
          return kf.ResourceManager.ready(undefined, this.options.resource);
        })
        .then((Formula) => {
          this.assertAlive();
          this.FormulaClass = Formula;
          for (const [name, Component] of Object.entries(components)) {
            this.components[name] = new Component(this, this.options[name]);
          }
          this.execCommand('render', this.options.value ?? '\\placeholder');
          this._readyState = true;
          this.observeResize();
        })
        .then(
          () => {
            resolve(this);
            const callbacks = this._callbacks.splice(0);
            for (const callback of callbacks) {
              if (this.isReady()) callback.call(this, this);
            }
            if (this.isReady()) {
              this.emit('ready', this);
              this.notifyStateChange();
            }
          },
          (error) => {
            reject(error);
            if (!this.destroyed) {
              this.error = error;
              this.release();
              try {
                this.emit('error', error);
              } finally {
                this._events.clear();
              }
            }
          },
        )
        .catch((error) => {
          // Observer exceptions must not tear down a successfully initialized editor.
          this.getDocument().defaultView.setTimeout(() => {
            throw error;
          });
        });
    });
    // Callback-only integrations can observe errors via the error event.
    this.whenReady.catch(() => {});
  }

  assertAlive() {
    if (this.destroyed) throw new Error('The editor has been destroyed.');
    if (this.error) throw this.error;
  }

  assertReady() {
    this.assertAlive();
    if (!this.isReady()) throw new Error('Await editor.whenReady before editing.');
  }

  isReady() {
    return this._readyState && !this.destroyed && !this.error;
  }

  ready(callback) {
    this.assertAlive();
    if (this.isReady()) callback.call(this, this);
    else this._callbacks.push(callback);
    return this;
  }

  getContainer() {
    return this.container;
  }

  getDocument() {
    return this.container.ownerDocument;
  }

  getFormulaClass() {
    return this.FormulaClass;
  }

  getOptions() {
    return this.options;
  }

  setViewport(viewport) {
    this.viewport = viewport;
  }

  getCanvasContainer() {
    return this.viewport.getCanvasContainer();
  }

  updateView() {
    this.viewport.updateCanvasView();
  }

  resize() {
    this.assertReady();
    this.viewport.resize?.();
    this.updateView();
  }

  observeResize() {
    const Observer = this.getDocument().defaultView.ResizeObserver;
    if (!Observer) return;
    const observer = new Observer(() => {
      if (this.isReady()) this.resize();
    });
    observer.observe(this.container);
    this.addCleanup(() => observer.disconnect());
  }

  addCleanup(cleanup) {
    this._cleanups.add(cleanup);
    return () => {
      if (this._cleanups.delete(cleanup)) cleanup();
    };
  }

  listen(target, type, handler) {
    return this.addCleanup(Utils.addEvent(target, type, handler));
  }

  listenCanvas(type, handler) {
    return this.listen(this.getCanvasContainer(), type, handler);
  }

  on(type, handler) {
    this.assertAlive();
    if (!this._events.has(type)) this._events.set(type, new Set());
    this._events.get(type).add(handler);
    return () => this.off(type, handler);
  }

  off(type, handler) {
    this._events.get(type)?.delete(handler);
  }

  emit(type, detail) {
    const handlers = Array.from(this._events.get(type) ?? []);
    for (const handler of handlers) handler(detail);
  }

  notifySourceChange() {
    const source = this.execCommand('get.source');
    if (source !== this._lastSource) {
      this._lastSource = source;
      this.emit('sourcechange', source);
      const Event = this.getDocument().defaultView.CustomEvent;
      this.container.dispatchEvent(new Event('sourcechange', { detail: source }));
    }
    this.notifyStateChange();
  }

  setFocused(focused) {
    if (focused === this.focused) return;
    this.focused = focused;
    this.emit('focuschange', focused);
    this.notifyStateChange();
  }

  getState() {
    const input = this.components.control?.components.listener.components.input;
    return {
      ready: this.isReady(),
      destroyed: this.destroyed,
      focused: this.focused,
      canUndo: !!input?.undoStack.length,
      canRedo: !!input?.redoStack.length,
      source: this._lastSource ?? '',
    };
  }

  notifyStateChange() {
    this.emit('statechange', this.getState());
  }

  render(source) {
    this.assertReady();
    if (source !== this.getSource()) this.execCommand('render', source);
  }

  getSource() {
    this.assertReady();
    return this.execCommand('get.source');
  }

  insert(source) {
    this.assertReady();
    this.focus();
    return this.requestService('control.insert.string', source);
  }

  focus() {
    this.assertReady();
    return this.execCommand('focus');
  }

  execute(command, ...args) {
    this.assertReady();
    return this.execCommand(command, ...args);
  }

  requestService(name, ...args) {
    this.assertAlive();
    const service = this.getService(name);
    return service.service[service.key](...args);
  }

  request(name) {
    this.assertAlive();
    return this.getService(name).service;
  }

  getService(name) {
    const service = this.services[name];
    if (!service) throw new Error('KFEditor: not found service, ' + name);
    return service;
  }

  registerService(name, provider, methods) {
    let key;
    const service = {};
    for (key of Object.keys(methods)) {
      service[key] =
        typeof methods[key] === 'function' ? methods[key].bind(provider) : methods[key];
    }
    this.services[name] = { key, service };
  }

  registerCommand(name, executor, execFn) {
    this.commands[name] = execFn.bind(executor);
  }

  execCommand(name, ...args) {
    this.assertAlive();
    const command = this.commands[name];
    if (!command) throw new Error('KFEditor: not found command, ' + name);
    return command(...args);
  }

  release() {
    for (const cleanup of [...this._cleanups].reverse()) cleanup();
    this._cleanups.clear();
    for (const component of Object.values(this.components).reverse()) component.destroy?.();
    this.components = {};
    this.services = {};
    this.commands = {};
    this.viewport = null;
    this.FormulaClass = null;
    this._callbacks.length = 0;
    this._readyState = false;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.focused = false;
    const error = new Error('Editor initialization was cancelled.');
    error.name = 'AbortError';
    this._rejectReady(error);
    this.release();
    try {
      this.notifyStateChange();
      this.emit('destroy');
    } finally {
      this._events.clear();
    }
  }
}
