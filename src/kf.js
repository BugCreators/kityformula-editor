import renderer from 'kityformula-render';
import { ExpressionRegistry } from 'kityformula-parser';

// One registry per editor module instance, shared by registration and assembly.
export const expressionRegistry = new ExpressionRegistry(renderer);
export default renderer;
