import Parser from '../parse/parser.js';
import Render from '../render/render.js';
import Position from '../position/position.js';
import Syntax from '../syntax/syntax.js';
import Control from '../control/controller.js';
import Print from '../print/printer.js';
import { registerAccents } from '../kf-ext/accents.js';
import { registerChemistry } from '../kf-ext/chemistry.js';
import { registerCombinatorics } from '../kf-ext/combinatorics.js';
import '../kf-ext/product.js';

registerAccents();
registerChemistry();
registerCombinatorics();

export function editorComponents(Viewport) {
  return {
    ui: Viewport,
    parser: Parser,
    render: Render,
    position: Position,
    syntax: Syntax,
    control: Control,
    print: Print,
  };
}
