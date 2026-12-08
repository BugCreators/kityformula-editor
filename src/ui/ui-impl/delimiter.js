/*!
 * 分割符
 */

import $$ from './ui-utils.js';
const PREFIX = 'kf-editor-ui-';
class Delimiter {
  constructor(doc) {
    this.doc = doc;
    this.element = this.createDilimiter();
  }

  setToolbar() {
    // do nothing
  }

  createDilimiter() {
    const dilimiterNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'delimiter',
    });
    dilimiterNode.appendChild(
      $$.ele(this.doc, 'div', {
        className: PREFIX + 'delimiter-line',
      }),
    );
    return dilimiterNode;
  }

  attachTo(container) {
    container.appendChild(this.element);
  }
}
export default Delimiter;
