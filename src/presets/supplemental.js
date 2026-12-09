import { localize } from '../i18n.js';

export function supplementalPresets(locale) {
  const category = (id, label, glyph, entries) => ({
    id,
    label: localize(label, locale),
    glyph,
    section: 'structures',
    groups: [
      {
        id: id + '-templates',
        label: localize(label, locale),
        items: entries.map(([key, title, source]) => ({
          id: id + '-' + key,
          label: localize(title, locale),
          source,
          keywords: [label, key],
        })),
      },
    ],
  });
  return [
    category('matrices', '矩阵与方程组', '▦', [
      ['matrix', '无括号矩阵', '\\begin{matrix}a&b\\\\c&d\\end{matrix}'],
      ['pmatrix', '圆括号矩阵', '\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}'],
      ['bmatrix', '方括号矩阵', '\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}'],
      ['vmatrix', '行列式', '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}'],
      ['cases', '分段函数', 'f(x)=\\begin{cases}x&x>0\\\\-x&x<0\\end{cases}'],
      ['aligned', '多行对齐', '\\begin{aligned}a&=b+c\\\\d&=e+f\\end{aligned}'],
      ['array', '增广矩阵', '\\begin{array}{cc|c}a&b&c\\\\d&e&f\\end{array}'],
    ]),
    category('accents', '重音与向量', 'â', [
      ['vec', '短向量', '\\vec{\\placeholder}'],
      ['overrightarrow', '长向量', '\\overrightarrow{\\placeholder}'],
      ['dot', '点重音', '\\dot{\\placeholder}'],
    ]),
  ];
}
