import KFEditor from './editor/editor.js';
import CanvasViewport from './editor/viewport.js';
import { editorComponents } from './editor/components.js';

export function createEditorCore(container, options) {
  return new KFEditor(container, options, editorComponents(CanvasViewport));
}

export { registerFormula } from './kf-ext/register-formula.js';
