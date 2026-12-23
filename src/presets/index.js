import createToolbarElements from './definitions.js';
import { localize } from '../i18n.js';
import { getFormulaToolbarEntries } from '../kf-ext/register-formula.js';
import { supplementalPresets } from './supplemental.js';

const categoryIds = [
  'presets',
  'fractions',
  'scripts',
  'radicals',
  'integrals',
  'operators',
  'brackets',
  'functions',
];
const symbolIds = ['basic', 'greek', 'relations', 'letters', 'arrows', 'scripts-letters'];
const glyphs = ['ƒ', 'a/b', 'x²', '√', '∫', '∑', '( )', 'sin'];
const symbolGlyphs = ['±', 'α', '≠', 'ℏ', '↗', 'ℬ'];

/** A UI-independent catalog. Legacy and Vue interfaces read the same definitions. */
export function getPresetCategories(locale = 'zh_cn') {
  const categories = [];
  let structureIndex = 0;
  for (const element of createToolbarElements(locale)) {
    if (!element.options?.box) continue;
    const symbols = element.type === 2;
    if (symbols) {
      element.options.box.group.forEach((group, index) => {
        categories.push(
          convertGroup(symbolIds[index], group.title, symbolGlyphs[index], 'symbols', [group]),
        );
      });
    } else {
      const index = structureIndex++;
      categories.push(
        convertGroup(
          categoryIds[index],
          element.options.button.label,
          glyphs[index],
          'structures',
          element.options.box.group,
        ),
      );
    }
  }
  return mergePresetCategories(categories, supplementalPresets(locale));
}

function convertGroup(id, label, glyph, section, groups) {
  return {
    id,
    label,
    glyph,
    section,
    groups: groups.flatMap((group) =>
      group.items.map((subgroup, groupIndex) => ({
        id: id + '-' + groupIndex,
        label: subgroup.title,
        items: subgroup.content.map((entry, index) => {
          const data = entry.item ?? entry;
          const source = data.val ?? data.key;
          return {
            id: id + '-' + groupIndex + '-' + index,
            label:
              entry.label ??
              data.text ??
              (section === 'symbols'
                ? source
                : subgroup.title + (subgroup.content.length > 1 ? ' ' + (index + 1) : '')),
            source,
            keywords: [label, subgroup.title, source],
            preview:
              data.img && data.pos
                ? {
                    src: data.img,
                    x: data.pos.x,
                    y: data.pos.y,
                    width: data.size?.width ?? 32,
                    height: data.size?.height ?? 32,
                  }
                : undefined,
          };
        }),
      })),
    ),
  };
}

export function getFormulaPresetCategory(locale = 'zh_cn') {
  return {
    id: 'extensions',
    label: localize('扩展', locale),
    glyph: '✧',
    section: 'extensions',
    groups: [
      {
        id: 'registered-formulas',
        label: localize('自定义公式', locale),
        items: getFormulaToolbarEntries().map(({ command, label, template, preview }) => ({
          id: 'formula-' + command,
          label: localize(label, locale),
          source: template,
          keywords: [command],
          preview: preview?.img
            ? {
                src: preview.img,
                x: preview.pos?.x ?? 0,
                y: preview.pos?.y ?? 0,
                width: preview.size?.width ?? 56,
                height: preview.size?.height ?? 75,
              }
            : undefined,
        })),
      },
    ],
  };
}

/** Append categories or groups by stable ID, rejecting ambiguous item IDs. */
export function mergePresetCategories(...catalogs) {
  const categories = new Map();
  for (const catalog of catalogs) {
    for (const category of catalog) {
      if (!category.id || !category.label || !Array.isArray(category.groups)) {
        throw new TypeError('Preset categories require id, label and groups.');
      }
      if (
        category.section !== undefined &&
        !['structures', 'symbols', 'extensions'].includes(category.section)
      ) {
        throw new TypeError('Preset section must be structures, symbols or extensions.');
      }
      const existing = categories.get(category.id);
      const next = { ...existing, ...category, groups: [...(existing?.groups ?? [])] };
      for (const group of category.groups) {
        if (!group.id || !Array.isArray(group.items))
          throw new TypeError('Preset groups require id and items.');
        for (const item of group.items) {
          if (!item.id || !item.label || typeof item.source !== 'string' || !item.source.trim()) {
            throw new TypeError('Preset items require id, label and non-empty source.');
          }
        }
        const index = next.groups.findIndex((entry) => entry.id === group.id);
        if (index === -1) next.groups.push({ ...group, items: [...group.items] });
        else
          next.groups[index] = {
            ...next.groups[index],
            ...group,
            items: [...next.groups[index].items, ...group.items],
          };
      }
      categories.set(category.id, next);
    }
  }
  const ids = new Set();
  for (const category of categories.values()) {
    for (const group of category.groups) {
      for (const item of group.items) {
        if (ids.has(item.id)) throw new Error('Duplicate preset ID: ' + item.id);
        ids.add(item.id);
      }
    }
  }
  return [...categories.values()];
}
