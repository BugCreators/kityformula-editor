import '../assets/styles/base.css';
import '../assets/styles/ui.css';
import '../assets/styles/scrollbar.css';
import kf from './kf.js';
import KFEditor from './editor/editor.js';
import EditorFactory from './editor/factory.js';
import UI from './ui/ui.js';
import Parser from './parse/parser.js';
import Render from './render/render.js';
import Position from './position/position.js';
import Syntax from './syntax/syntax.js';
import Control from './control/controller.js';
import Print from './print/printer.js';
import { registerFormula } from './kf-ext/register-formula.js';
import { registerAccents } from './kf-ext/accents.js';

registerAccents();

KFEditor.registerComponents('ui', UI);
KFEditor.registerComponents('parser', Parser);
KFEditor.registerComponents('render', Render);
KFEditor.registerComponents('position', Position);
KFEditor.registerComponents('syntax', Syntax);
KFEditor.registerComponents('control', Control);
KFEditor.registerComponents('print', Print);

kf.EditorFactory = EditorFactory;

export { EditorFactory, registerFormula };
export { vectorFormula } from './kf-ext/vector.js';
