/**
 * Created by hn on 14-4-1.
 */

const Utils = {
  ele(doc, name, options) {
    if (name === 'text') {
      return doc.createTextNode(options);
    }
    const node = doc.createElement(name);
    options.className && (node.className = options.className);
    if (options.content) {
      node.innerHTML = options.content;
    }
    return node;
  },
  getRectBox(node) {
    return node.getBoundingClientRect();
  },
  on(target, type, fn) {
    target.addEventListener(type, fn);
    return this;
  },
  delegate(target, selector, type, fn) {
    target.addEventListener(type, (event) => {
      const element =
        event.target.nodeType === Node.ELEMENT_NODE ? event.target : event.target.parentElement;
      const match = element?.closest(selector);
      if (match && match !== target && target.contains(match)) {
        fn.call(match, event, match);
      }
    });
    return this;
  },
  getClassList(node) {
    return node.classList;
  },
};

export default Utils;
