import sysconf from '../sysconf.js';

const cellSelector = '[data-environment-cell]';
const cursor = sysconf.cursorCharacter;
const commands = new Set(['row.insert', 'row.delete', 'column.insert', 'column.delete']);

export function locateGrid(syntax, groupId) {
  if (!groupId) return null;
  const node = syntax.getObjectTree().mapping[groupId]?.objGroup.node;
  const cell = node?.closest(cellSelector);
  const gridNode = cell?.parentElement.closest('[data-environment]');
  if (!gridNode) return null;
  const grid = syntax.getObjectTree().mapping[gridNode.id].strGroup;
  const index = grid.operand.findIndex((entry) => entry.attr.id === cell.id);
  return {
    grid,
    index,
    row: Math.floor(index / grid.columns),
    column: index % grid.columns,
  };
}

export function selectGridCells(syntax, firstId, lastId) {
  const first = locateGrid(syntax, firstId);
  const last = locateGrid(syntax, lastId);
  if (!first || first.grid !== last?.grid || first.index === last.index) return false;
  syntax.updateCursor(lastId, 0);
  const startRow = Math.min(first.row, last.row);
  const endRow = Math.max(first.row, last.row);
  const startColumn = Math.min(first.column, last.column);
  const endColumn = Math.max(first.column, last.column);
  const rows = [];
  for (let row = startRow; row <= endRow; row += 1) {
    rows.push(
      first.grid.operand.slice(
        row * first.grid.columns + startColumn,
        row * first.grid.columns + endColumn + 1,
      ),
    );
  }
  syntax.gridSelection = { grid: first.grid, rows };
  rows.flat().forEach((cell) => {
    syntax.getGroupObject(cell.attr.id).node.setAttribute('data-cell-selected', 'true');
  });
  return true;
}

export function clearGridSelection(syntax) {
  syntax.gridSelection?.rows.flat().forEach((cell) => {
    syntax.getGroupObject(cell.attr.id).node.removeAttribute('data-cell-selected');
  });
  syntax.gridSelection = null;
}

export function gridSelectionSource(syntax) {
  const selection = syntax.gridSelection;
  if (!selection) return null;
  const rows = selection.rows.map((row) =>
    row
      .map((cell) => {
        if (cell.operand.length === 1 && cell.operand[0]?.name === 'placeholder') return '';
        const cellSource = syntax.kfEditor.requestService('parser.latex.serialization', cell);
        return cellSource.slice(1, -1);
      })
      .join('&'),
  );
  return '\\begin{matrix}' + rows.join('\\\\') + '\\end{matrix}';
}

export function replaceGridSelection(syntax, latex) {
  const selection = syntax.gridSelection;
  if (!selection) return null;
  const { rows } = selection;
  const values = latex
    ? syntax.kfEditor.requestService('parser.parse', latex, false).tree.operand
    : [];
  const sourceGrid = values.length === 1 && values[0]?.name === 'environment' ? values[0] : null;
  const snapshots = rows.flat().map((cell) => cell.operand);
  try {
    rows.forEach((row, r) =>
      row.forEach((cell, c) => {
        const replacement = sourceGrid
          ? c < sourceGrid.columns && sourceGrid.operand[r * sourceGrid.columns + c]?.operand
          : r === 0 && c === 0 && values;
        cell.operand = replacement?.length ? replacement.slice() : [placeholder()];
      }),
    );
    const first = rows[0][0];
    first.operand.unshift(cursor);
    if (first.operand[1]?.name === 'placeholder') first.operand.push(cursor);
    return syntax.getSource();
  } finally {
    rows.flat().forEach((cell, index) => {
      cell.operand = snapshots[index];
    });
  }
}

export function editGridSource(syntax, action) {
  if (!commands.has(action)) return null;
  const location = locateGrid(syntax, syntax.getCursorRecord().groupId);
  if (!location || !location.grid.environment) return null;
  const { grid, row, column } = location;
  const { columns, operand, rowLengths, callFn, spec } = grid;
  const gaps = [...callFn.setGrid[3]];
  const rows = rowLengths.map((_, r) => operand.slice(r * columns, (r + 1) * columns));
  let nextRow = row;
  let nextColumn = column;
  let nextSpec = spec;

  if (action === 'row.insert') {
    nextRow += 1;
    rows.splice(nextRow, 0, Array.from({ length: columns }, emptyCell));
    gaps.splice(Math.min(nextRow, gaps.length), 0, '');
  } else if (action === 'row.delete' && rows.length > 1) {
    rows.splice(row, 1);
    gaps.splice(Math.min(row, gaps.length - 1), 1);
    nextRow = Math.min(row, rows.length - 1);
  } else if (action === 'column.insert' && grid.environment !== 'gathered') {
    nextColumn += 1;
    rows.forEach((cells) => cells.splice(nextColumn, 0, emptyCell()));
    nextSpec = adjustSpec(spec, column, true);
  } else if (action === 'column.delete' && columns > 1) {
    rows.forEach((cells) => cells.splice(column, 1));
    nextColumn = Math.min(column, columns - 2);
    nextSpec = adjustSpec(spec, column, false);
  } else {
    return null;
  }
  if (rows.length * rows[0].length > 1000) return null;

  const target = rows[nextRow][nextColumn];
  rows[nextRow][nextColumn] = {
    ...target,
    operand:
      target.operand[0]?.name === 'placeholder'
        ? [cursor, ...target.operand, cursor]
        : [cursor, ...target.operand],
  };
  grid.operand = rows.flat();
  grid.columns = rows[0].length;
  grid.rowLengths = rows.map((cells) => cells.length);
  grid.spec = nextSpec;
  grid.callFn = { setGrid: [grid.environment, nextSpec, grid.columns, gaps] };
  try {
    return syntax.getSource();
  } finally {
    Object.assign(grid, { columns, operand, rowLengths, callFn, spec });
  }
}

function placeholder() {
  return { name: 'placeholder', operand: [] };
}

function emptyCell() {
  return { name: 'combination', attr: {}, operand: [placeholder()] };
}

function adjustSpec(spec, column, insert) {
  const alignments = [...spec.matchAll(/[lcr]/g)];
  const position = alignments[column]?.index;
  if (!spec || position === undefined) return spec;
  if (insert) return spec.slice(0, position + 1) + spec[position] + spec.slice(position + 1);
  return alignments.length > 1 ? spec.slice(0, position) + spec.slice(position + 1) : 'c';
}
