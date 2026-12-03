/**
 * Created by hn on 14-4-11.
 */

import kity from '../kity.js';
import LocationComponent from './location.js';
import InputComponent from './input.js';
import SelectionComponent from './selection.js';

export default kity.createClass('MoveComponent', {
  constructor: function (parentComponent, kfEditor) {
    this.parentComponent = parentComponent;
    this.kfEditor = kfEditor;

    this.components = {};

    this.initComponents();
  },

  initComponents: function () {
    this.components.location = new LocationComponent(this, this.kfEditor);
    this.components.selection = new SelectionComponent(this, this.kfEditor);
    this.components.input = new InputComponent(this, this.kfEditor);
  },
});
