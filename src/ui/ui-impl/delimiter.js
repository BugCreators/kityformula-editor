/*!
 * 分割符
 */

import kity from '../../kity.js';
import $$ from './ui-utils.js';

var PREFIX = 'kf-editor-ui-',
  Delimiter = kity.createClass('Delimiter', {
    constructor: function (doc) {
      this.doc = doc;
      this.element = this.createDilimiter();
    },

    setToolbar: function () {
      // do nothing
    },

    createDilimiter: function () {
      var dilimiterNode = $$.ele(this.doc, 'div', {
        className: PREFIX + 'delimiter',
      });

      dilimiterNode.appendChild(
        $$.ele(this.doc, 'div', {
          className: PREFIX + 'delimiter-line',
        }),
      );

      return dilimiterNode;
    },

    attachTo: function (container) {
      container.appendChild(this.element);
    },
  });

export default Delimiter;
