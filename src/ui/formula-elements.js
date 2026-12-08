import { localize } from '../i18n.js';
import elementType from './ui-impl/def/ele-type.js';
import { getFormulaToolbarEntries } from '../kf-ext/register-formula.js';

export function getFormulaToolbarElements(locale) {
  return getFormulaToolbarEntries().map(({ label, icon, preview, template }) => {
    const title = localize(label, locale);
    return {
      type: elementType.DRAPDOWN_BOX,
      options: {
        button: { label: title, icon },
        box: {
          width: 332,
          group: [
            {
              title,
              items: [
                {
                  title,
                  content: [
                    {
                      item: { ...preview, val: template, text: title },
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    };
  });
}
