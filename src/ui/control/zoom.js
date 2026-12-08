/*!
 * 滚动缩放控制器
 */

const DEFAULT_OPTIONS = {
  min: 1,
  max: 2,
};
class ScrollZoomController {
  constructor(parentComponent, kfEditor, target, options) {
    this.kfEditor = kfEditor;
    this.target = target;
    this.zoom = 1;
    this.step = 0.05;
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.initEvent();
  }

  initEvent() {
    const kfEditor = this.kfEditor;
    const min = this.options.min;
    const max = this.options.max;
    const step = this.step;
    this.kfEditor.listen(this.target, 'wheel', (e) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        // 缩小
        this.zoom -= this.zoom * step;
      } else {
        // 放大
        this.zoom += this.zoom * step;
      }
      this.zoom = Math.max(this.zoom, min);
      this.zoom = Math.min(this.zoom, max);
      kfEditor.requestService('render.set.canvas.zoom', this.zoom);
    });
  }
}
export default ScrollZoomController;
