// olddrafts.js: turning old drafts into connected panels (the last step of the
// panel editor). Before connected panels, a draft's wall was a list of rows,
// from the bottom up, like
//   wallPanels: [{ height: 3, angle: 0 }, { height: 7, angle: 30, rightCorner: { x: 1, angle: 90 } }]
// Each row was 6 wide. Its angle was how far it leans, and a corner is where
// its left or right part folds toward you.
//
// On the flat map, the new wall covers exactly the same place as the old one,
// so every hold keeps its x and y.

import { nameForPoint } from "./shaper.js";

const oldWallHalfWidth = 3; // the rows went from x = -3 to 3
const closestFolds = 0.3;   // folds closer together than this become one fold
const biggestFold = 90;     // connected panels can't fold more than this

// The draft's rows, like { height, angle, left, right }: left and right are its
// folds, like { x: 1, fold: 90 } (90 degrees toward you), or null for none.
// In the oldest drafts the corners were on the whole draft instead (and the very
// first ones had one "corner": a right one), so every row without its own gets those.
function rowsOf(work) {
  const oldRows = work.wallPanels || [{ height: 10, angle: 0 }]; // (no list = the old plain wall)
  return oldRows.map(function (row) {
    return {
      height: row.height,
      angle: row.angle,
      left: foldOf(row.leftCorner || work.leftCorner),
      right: foldOf(row.rightCorner || work.rightCorner || work.corner)
    };
  });
}

// A corner of 180 degrees is flat, and one of 90 is folded 90 toward you.
function foldOf(corner) {
  if (corner === undefined || corner.angle >= 180) {
    return null;
  }
  return { x: corner.x, fold: 180 - corner.angle };
}

// Every x where any row has a fold, from left to right. A fold very close to
// one we already have moves over to it, or there would be tiny thin panels.
function foldPlaces(rows) {
  const places = [];
  for (const row of rows) {
    for (const side of [row.left, row.right]) {
      if (side === null) {
        continue;
      }
      const close = places.find(function (x) {
        return Math.abs(side.x - x) < closestFolds;
      });
      if (close === undefined) {
        places.push(side.x);
      } else {
        side.x = close;
      }
    }
  }
  return places.sort(function (a, b) { return a - b; });
}

// How far a column folds at x, if this side's fold is there (0 = flat).
function foldAt(side, x) {
  if (side === null || side.x !== x) {
    return 0;
  }
  return side.fold;
}

// Will the new wall look the same as the old one? Without corners it always
// does. With corners it only does if every row has the same ones and goes
// straight up. (The old wall filled the holes between rows that fold in
// different ways. Connected panels are flat, so there it can leave a crack.)
function keepsItsShape(work) {
  const rows = rowsOf(work);
  const hasFolds = rows.some(function (row) { return row.left !== null || row.right !== null; });
  if (hasFolds === false) {
    return true;
  }
  return rows.every(function (row) {
    return row.angle === 0 &&
      JSON.stringify([row.left, row.right]) === JSON.stringify([rows[0].left, rows[0].right]);
  });
}

// Make a wall of connected panels from an old draft. Every row is cut into
// columns at the fold places. One column is the "trunk": its panels are attached
// from the bottom up. The other columns are attached to its left and right.
function panelWallFromRows(work) {
  const rows = rowsOf(work);
  const edges = [-oldWallHalfWidth].concat(foldPlaces(rows), [oldWallHalfWidth]);
  const trunk = trunkColumn(rows, edges);
  const panelWall = { points: {}, panels: [] };

  // Add one panel. corners are its map spots, counterclockwise, and the first
  // two are the side it's attached by. Gives back its id.
  function addPanel(corners, angle, attachedTo) {
    const panel = {
      id: "panel" + (panelWall.panels.length + 1),
      points: corners.map(function (corner) { return nameForPoint(panelWall, corner); }),
      angle: Math.max(-biggestFold, Math.min(biggestFold, angle))
    };
    if (attachedTo !== null) {
      panel.attachedTo = attachedTo;
    }
    panelWall.panels.push(panel);
    return panel.id;
  }

  let bottom = 0;        // how far up the wall this row starts
  let angleBelow = 0;    // the row below's lean
  let trunkBelow = null; // the row below's trunk panel
  for (const row of rows) {
    const top = bottom + row.height;
    // The old angle was the row's lean. The new one is compared to the panel
    // it's attached to, so take away the lean of the row below.
    const trunkId = addPanel([
      { x: edges[trunk], y: bottom }, { x: edges[trunk + 1], y: bottom },
      { x: edges[trunk + 1], y: top }, { x: edges[trunk], y: top }
    ], row.angle - angleBelow, trunkBelow);

    // To the right of the trunk: each column is attached by its left side.
    let nextTo = trunkId;
    for (let c = trunk + 1; c < edges.length - 1; c = c + 1) {
      nextTo = addPanel([
        { x: edges[c], y: top }, { x: edges[c], y: bottom },
        { x: edges[c + 1], y: bottom }, { x: edges[c + 1], y: top }
      ], foldAt(row.right, edges[c]), nextTo);
    }
    // To the left of it: each column is attached by its right side.
    nextTo = trunkId;
    for (let c = trunk - 1; c >= 0; c = c - 1) {
      nextTo = addPanel([
        { x: edges[c + 1], y: bottom }, { x: edges[c + 1], y: top },
        { x: edges[c], y: top }, { x: edges[c], y: bottom }
      ], foldAt(row.left, edges[c + 1]), nextTo);
    }

    bottom = top;
    angleBelow = row.angle;
    trunkBelow = trunkId;
  }
  return panelWall;
}

// Which column is the trunk? The one that's between the left and right folds
// in the most rows (and the widest one, if there's a tie).
function trunkColumn(rows, edges) {
  let best = 0;
  let bestScore = -1;
  for (let c = 0; c < edges.length - 1; c = c + 1) {
    const middle = (edges[c] + edges[c + 1]) / 2;
    const rowsBetween = rows.filter(function (row) {
      const isPastLeft = row.left !== null && middle < row.left.x;
      const isPastRight = row.right !== null && middle > row.right.x;
      return isPastLeft === false && isPastRight === false;
    });
    const width = edges[c + 1] - edges[c];
    const score = rowsBetween.length * 100 + width;
    if (score > bestScore) {
      best = c;
      bestScore = score;
    }
  }
  return best;
}

export { panelWallFromRows, keepsItsShape };
