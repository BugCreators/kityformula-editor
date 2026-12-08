/**
 * Created by hn on 14-4-11.
 */

import LocationComponent from './location.js';
import InputComponent from './input.js';
import SelectionComponent from './selection.js';
export default class ListenerComponent {
  constructor(parentComponent, kfEditor) {
    this.parentComponent = parentComponent;
    this.kfEditor = kfEditor;
    this.components = {};
    this.initComponents();
  }

  initComponents() {
    this.components.location = new LocationComponent(this, this.kfEditor);
    this.components.selection = new SelectionComponent(this, this.kfEditor);
    this.components.input = new InputComponent(this, this.kfEditor);
  }
}
