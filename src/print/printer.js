/*!
 * 打印服务
 */

export default class Printer {
  constructor(kfEditor) {
    this.kfEditor = kfEditor;
    this.initServices();
    this.initCommands();
  }

  initServices() {
    this.kfEditor.registerService('print.image', this, {
      printImage: this.printImage,
    });
  }

  initCommands() {
    this.kfEditor.registerCommand('get.image.data', this, this.getImageData);
  }

  printImage() {
    const formula = this.kfEditor.requestService('render.get.paper');
    this._formatCanvas();
    let callbackStarted = false;
    try {
      formula.toPNG((dataUrl) => {
        callbackStarted = true;
        let link;
        try {
          const document = formula.node.ownerDocument;
          link = document.createElement('a');
          link.href = dataUrl;
          link.download = 'formula.png';
          link.hidden = true;
          document.body.appendChild(link);
          link.click();
        } finally {
          link?.remove();
          this._restoreCanvas();
        }
      });
    } catch (error) {
      if (!callbackStarted) this._restoreCanvas();
      throw error;
    }
  }

  getImageData(cb) {
    const canvas = this.kfEditor.requestService('render.get.canvas');
    const formula = this.kfEditor.requestService('render.get.paper');
    this._formatCanvas();
    let callbackStarted = false;
    try {
      formula.toPNG((dataUrl) => {
        callbackStarted = true;
        try {
          cb({
            width: canvas.width,
            height: canvas.height,
            img: dataUrl,
          });
        } finally {
          this._restoreCanvas();
        }
      });
    } catch (error) {
      if (!callbackStarted) this._restoreCanvas();
      throw error;
    }
  }

  _formatCanvas() {
    const canvas = this.kfEditor.requestService('render.get.canvas');
    const rect = canvas.container.getRenderBox();
    canvas.node.setAttribute('width', rect.width);
    canvas.node.setAttribute('height', rect.height);
    this.kfEditor.requestService('render.clear.canvas.transform');
    this.kfEditor.requestService('control.cursor.hide');
    this.kfEditor.requestService('render.clear.select');
  }

  _restoreCanvas() {
    const canvas = this.kfEditor.requestService('render.get.canvas');
    canvas.node.setAttribute('width', '100%');
    canvas.node.setAttribute('height', '100%');
    this.kfEditor.requestService('render.revert.canvas.transform');
    if (this.kfEditor.requestService('syntax.has.cursor.info')) {
      this.kfEditor.requestService('control.reselect');
    }
  }
}
