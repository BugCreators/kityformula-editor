/**
 * Created by hn on 14-3-17.
 */
// copy保护
const MAX_COPY_DEEP = 10;
const commonUtils = {
  extend(target, ...sources) {
    let isDeep = false;
    if (typeof target === 'boolean') {
      isDeep = target;
      target = sources.shift();
    }
    if (!target) {
      throw new Error('Utils: extend, target can not be empty');
    }
    commonUtils.each(sources, (src) => {
      if ((src && typeof src === 'object') || typeof src === 'function') {
        copy(isDeep, target, src);
      }
    });
    return target;
  },
  /**
   * 返回给定节点parent是否包含target节点
   * @param parent
   * @param target
   */
  contains(parent, target) {
    if (parent.contains) {
      return parent.contains(target);
    } else if (parent.compareDocumentPosition) {
      return !!(parent.compareDocumentPosition(target) & 16);
    }
  },
  getRect(node) {
    return node.getBoundingClientRect();
  },
  isArray(obj) {
    return Array.isArray(obj);
  },
  isString(obj) {
    return typeof obj === 'string';
  },
  proxy(fn, context) {
    return fn.bind(context);
  },
  each(obj, fn) {
    if (!obj) {
      return;
    }
    if ('length' in obj && typeof obj.length === 'number') {
      for (let i = 0, len = obj.length; i < len; i++) {
        if (fn.call(null, obj[i], i, obj) === false) {
          break;
        }
      }
    } else {
      for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          if (fn.call(null, obj[key], key, obj) === false) {
            break;
          }
        }
      }
    }
  },
};
function copy(isDeep, target, source, count) {
  count = count | 0;
  if (count > MAX_COPY_DEEP) {
    return source;
  }
  count++;
  commonUtils.each(source, (value, index) => {
    if (isDeep) {
      if (!value || (typeof value !== 'object' && typeof value !== 'function')) {
        target[index] = value;
      } else {
        target[index] = target[index] || (commonUtils.isArray(value) ? [] : {});
        target[index] = copy(isDeep, target[index], value, count);
      }
    } else {
      target[index] = value;
    }
  });
  return target;
}
export default commonUtils;
