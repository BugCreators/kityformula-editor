/**
 * Created by hn on 14-4-11.
 */

import ListenerComponent from './listener.js';
class ControllerComponent {
  constructor(kfEditor) {
    this.kfEditor = kfEditor;
    this.components = {};
    this.initComponents();
  }

  initComponents() {
    this.components.listener = new ListenerComponent(this, this.kfEditor);
  }
}
export default ControllerComponent;
