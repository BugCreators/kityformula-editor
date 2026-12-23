import { localize } from '../i18n.js';

export function supplementalPresets(locale) {
  const group = (id, label, entries) => ({
    id,
    label: localize(label, locale),
    items: entries.map(([key, title, source]) => ({
      id: key,
      label: localize(title, locale),
      source,
      keywords: [label, key, source],
    })),
  });

  return [
    {
      id: 'presets',
      label: localize('预设', locale),
      glyph: 'ƒ',
      section: 'structures',
      groups: [
        group('preset-matrices', '矩阵与方程组', [
          ['matrices-matrix', '无括号矩阵', '\\begin{matrix}a&b\\\\c&d\\end{matrix}'],
          ['matrices-pmatrix', '圆括号矩阵', '\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}'],
          ['matrices-bmatrix', '方括号矩阵', '\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}'],
          ['matrices-vmatrix', '行列式', '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}'],
          ['matrices-cases', '分段函数', 'f(x)=\\begin{cases}x&x>0\\\\-x&x<0\\end{cases}'],
          ['matrices-aligned', '多行对齐', '\\begin{aligned}a&=b+c\\\\d&=e+f\\end{aligned}'],
          ['matrices-array', '增广矩阵', '\\begin{array}{cc|c}a&b&c\\\\d&e&f\\end{array}'],
          ['matrices-align', '多行等式对齐', '\\begin{align}a&=b\\\\c&=d\\end{align}'],
          ['matrices-gather', '多行公式居中', '\\begin{gather}a=b\\\\c=d\\end{gather}'],
        ]),
        group('preset-accents', '重音与向量', [
          ['accents-vec', '短向量', '\\vec{\\placeholder}'],
          ['accents-overrightarrow', '长向量', '\\overrightarrow{\\placeholder}'],
          ['accents-dot', '点重音', '\\dot{\\placeholder}'],
          ['accents-overline', '上划线', '\\overline{\\placeholder}'],
          ['accents-widehat', '宽帽子', '\\widehat{\\placeholder}'],
        ]),
        group('preset-limits-derivatives', '极限与导数', [
          ['limits-derivatives-sine-limit', '重要极限', '\\lim_{x\\to0}\\frac{\\sin x}{x}=1'],
          [
            'limits-derivatives-chain-rule',
            '链式求导',
            '\\frac{dy}{dx}=\\frac{dy}{du}\\frac{du}{dx}',
          ],
          ['limits-derivatives-partial-derivative', '偏导数', '\\frac{\\partial f}{\\partial x}'],
          ['limits-derivatives-definite-integral', '定积分', '\\int_{a}^{b}f(x)dx=F(b)-F(a)'],
        ]),
        group('preset-probability-statistics', '概率与统计', [
          [
            'probability-statistics-addition-rule',
            '事件并的概率',
            'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)',
          ],
          [
            'probability-statistics-expectation',
            '离散型随机变量的期望',
            'E(X)=\\sum_{i=1}^{n}{x_i p_i}',
          ],
          [
            'probability-statistics-sample-mean',
            '样本平均数',
            '\\overline{x}=\\frac{1}{n}\\sum_{i=1}^{n}x_i',
          ],
          ['probability-statistics-variance', '随机变量的方差', 'D(X)=E((X-E(X))^2)'],
        ]),
        group('preset-sequences', '数列与求和', [
          ['sequences-arithmetic-progression', '等差数列通项', 'a_n=a_1+(n-1)d'],
          ['sequences-arithmetic-sum', '等差数列求和', 'S_n=\\frac{n(a_1+a_n)}{2}'],
          ['sequences-geometric-sum', '等比数列求和', 'S_n=\\frac{a_1(1-q^n)}{1-q}'],
          ['sequences-natural-number-sum', '自然数求和', '\\sum_{i=1}^{n}i=\\frac{n(n+1)}{2}'],
        ]),
        group('preset-combinatorics-products', '组合与连乘', [
          [
            'combinatorics-products-binomial-coefficient',
            '组合数对称性质',
            '\\binom{n}{k}=\\binom{n}{n-k}',
          ],
          ['combinatorics-products-factorial-product', '自然数连乘', '\\prod_{i=1}^{n}i=n!'],
        ]),
        group('preset-analytic-geometry', '解析几何', [
          ['analytic-geometry-distance', '两点间距离', 'AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'],
          ['analytic-geometry-slope', '直线斜率', 'k=\\frac{y_2-y_1}{x_2-x_1}'],
          ['analytic-geometry-circle', '圆的标准方程', '(x-a)^2+(y-b)^2=r^2'],
          ['analytic-geometry-arc', '弧的记号', '\\widehat{AB}'],
        ]),
        group('preset-chemistry-units', '化学与单位', [
          ['showcase-reaction', '化学反应式', '\\ce{CH3CH2CH2Br + NaOH -> CH3CH2CH2OH + NaBr}'],
          [
            'showcase-reaction-arrow',
            '带条件的反应箭头',
            '\\ce{A + B \\xrightarrow[\\Delta]{H2O} C}',
          ],
          [
            'showcase-equilibrium',
            '可逆反应',
            '\\ce{CH3COOH \\underset{\\lower{7mu}{\\Delta}}{\\overset{\\text{heat}}{\\longrightleftharpoons}} CH3COOCH3}',
          ],
          ['showcase-quantity', '科学计数与单位', '\\pu{6.022e23 mol^{-1}}'],
        ]),
      ],
    },
  ];
}
