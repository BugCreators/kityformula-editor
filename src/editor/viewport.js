/** The host owns this element; the engine owns only its SVG and input. */
export default class CanvasViewport {
  constructor(editor) {
    this.editor = editor;
    editor.setViewport(this);
  }

  getCanvasContainer() {
    return this.editor.getContainer();
  }

  updateCanvasView() {
    const editor = this.editor;
    const canvas = editor.requestService('render.get.canvas');
    const width = this.getCanvasContainer().getBoundingClientRect().width;
    const overflow = canvas.getContentContainer().getRenderBox('paper').width > width;
    editor.requestService(overflow ? 'render.disable.relocation' : 'render.enable.relocation');
    editor.requestService('render.relocation');
    if (overflow && editor.requestService('syntax.has.cursor.info')) {
      const cursor = editor.requestService('control.get.cursor.location');
      editor.requestService('render.set.canvas.offset', Math.max(0, cursor.x + 20 - width));
    }
  }
}
