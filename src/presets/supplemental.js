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
      ['align', '多行等式对齐', '\\begin{align}a&=b\\\\c&=d\\end{align}'],
      ['gather', '多行公式居中', '\\begin{gather}a=b\\\\c=d\\end{gather}'],
      ['array', '增广矩阵', '\\begin{array}{cc|c}a&b&c\\\\d&e&f\\end{array}'],
    ]),
    category('accents', '重音与向量', 'â', [
      ['vec', '短向量', '\\vec{\\placeholder}'],
      ['overrightarrow', '长向量', '\\overrightarrow{\\placeholder}'],
      ['dot', '点重音', '\\dot{\\placeholder}'],
      ['overline', '上划线', '\\overline{\\placeholder}'],
      ['widehat', '宽帽子', '\\widehat{\\placeholder}'],
    ]),
    category('limits-derivatives', '极限与导数', 'lim', [
      ['sine-limit', '重要极限', '\\lim_{x\\to0}\\frac{\\sin x}{x}=1'],
      ['chain-rule', '链式求导', '\\frac{dy}{dx}=\\frac{dy}{du}\\frac{du}{dx}'],
      ['partial-derivative', '偏导数', '\\frac{\\partial f}{\\partial x}'],
      ['definite-integral', '定积分', '\\int_{a}^{b}f(x)dx=F(b)-F(a)'],
    ]),
    category('probability-statistics', '概率与统计', 'P', [
      ['addition-rule', '事件并的概率', 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)'],
      ['expectation', '离散型随机变量的期望', 'E(X)=\\sum_{i=1}^{n}{x_i p_i}'],
      ['sample-mean', '样本平均数', '\\overline{x}=\\frac{1}{n}\\sum_{i=1}^{n}x_i'],
      ['variance', '随机变量的方差', 'D(X)=E((X-E(X))^2)'],
    ]),
    category('sequences', '数列与求和', 'Σ', [
      ['arithmetic-progression', '等差数列通项', 'a_n=a_1+(n-1)d'],
      ['arithmetic-sum', '等差数列求和', 'S_n=\\frac{n(a_1+a_n)}{2}'],
      ['geometric-sum', '等比数列求和', 'S_n=\\frac{a_1(1-q^n)}{1-q}'],
      ['natural-number-sum', '自然数求和', '\\sum_{i=1}^{n}i=\\frac{n(n+1)}{2}'],
    ]),
    category('combinatorics-products', '组合与连乘', '∏', [
      ['binomial-coefficient', '组合数对称性质', '\\binom{n}{k}=\\binom{n}{n-k}'],
      ['factorial-product', '自然数连乘', '\\prod_{i=1}^{n}i=n!'],
    ]),
    category('analytic-geometry', '解析几何', '△', [
      ['distance', '两点间距离', 'AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}'],
      ['slope', '直线斜率', 'k=\\frac{y_2-y_1}{x_2-x_1}'],
      ['circle', '圆的标准方程', '(x-a)^2+(y-b)^2=r^2'],
      ['arc', '弧的记号', '\\widehat{AB}'],
    ]),
  ];
}
