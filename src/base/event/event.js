// Weak keys avoid retaining detached inputs, panels and their editor instances.
const listeners = new WeakMap();

const EventListener = {
  addEvent(target, type, handler) {
    let events = listeners.get(target);
    if (!events) listeners.set(target, (events = new Map()));
    let entry = events.get(type);
    if (!entry) {
      entry = {
        handlers: new Set(),
        dispatch(event) {
          const synthetic = /^(?:before|after)/.test(type);
          if (!synthetic && !EventListener.trigger(event.target, 'before' + type)) return;
          const handlers = Array.from(entry.handlers);
          for (const callback of handlers) {
            if (callback.call(event.target, event) === false) {
              event.preventDefault();
              return;
            }
          }
          if (!synthetic) EventListener.trigger(event.target, 'after' + type);
        },
      };
      events.set(type, entry);
      target.addEventListener(type, entry.dispatch, false);
    }
    entry.handlers.add(handler);
    return () => EventListener.removeEvent(target, type, handler);
  },

  removeEvent(target, type, handler) {
    const events = listeners.get(target);
    const entry = events?.get(type);
    if (!entry) return;
    entry.handlers.delete(handler);
    if (!entry.handlers.size) {
      target.removeEventListener(type, entry.dispatch, false);
      events.delete(type);
      if (!events.size) listeners.delete(target);
    }
  },

  trigger(target, type, event) {
    const doc = target.ownerDocument ?? target;
    const Event = doc.defaultView.Event;
    return target.dispatchEvent(event || new Event(type, { bubbles: true, cancelable: true }));
  },
};

export default EventListener;
