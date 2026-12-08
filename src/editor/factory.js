/**
 * 编辑器工厂方法
 * 用于创建编辑器
 */

import KFEditor from './editor.js';
import UI from '../ui/ui.js';
import { editorComponents } from './components.js';
import { registerFormula } from '../kf-ext/register-formula.js';

/* ------------------------------- 编辑器装饰对象 */
class EditorWrapper {
  constructor(container, options) {
    this.editor = new KFEditor(container, options, editorComponents(UI));
    this.whenReady = this.editor.whenReady;
  }

  destroy() {
    this.editor.destroy();
  }

  ready(callback) {
    this.editor.ready(callback);
    return this;
  }
}
export default {
  registerFormula,
  create(container, options) {
    return new EditorWrapper(container, options);
  },
};
