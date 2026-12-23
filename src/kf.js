import renderer from 'kityformula-render';
import { ExpressionRegistry } from 'kityformula-parser';
import amsMainFont from '../vendor/kityformula-render/resource/KF_AMS_MAIN.woff?url';
import amsCalFont from '../vendor/kityformula-render/resource/KF_AMS_CAL.woff?url';
import amsFrakFont from '../vendor/kityformula-render/resource/KF_AMS_FRAK.woff?url';
import amsBlackboardFont from '../vendor/kityformula-render/resource/KF_AMS_BB.woff?url';
import amsRomanFont from '../vendor/kityformula-render/resource/KF_AMS_ROMAN.woff?url';

renderer.setFontSources({
  'KF_AMS_MAIN.woff': amsMainFont,
  'KF_AMS_CAL.woff': amsCalFont,
  'KF_AMS_FRAK.woff': amsFrakFont,
  'KF_AMS_BB.woff': amsBlackboardFont,
  'KF_AMS_ROMAN.woff': amsRomanFont,
});

// One registry per editor module instance, shared by registration and assembly.
export const expressionRegistry = new ExpressionRegistry(renderer);
export default renderer;
