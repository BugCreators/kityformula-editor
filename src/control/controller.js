/**
 * Created by hn on 14-4-11.
 */

import kity from '../kity.js';
import ListenerComponent from './listener.js';

var ControllerComponent = kity.createClass('ControllerComponent', {
  constructor: function (kfEditor) {
    this.kfEditor = kfEditor;

    this.components = {};

    this.initComponents();
  },

  initComponents: function () {
    this.components.listener = new ListenerComponent(this, this.kfEditor);
  },
});

export default ControllerComponent;
