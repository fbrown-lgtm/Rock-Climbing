// turns.js: turning panels a second way in the route maker. One ring folds a
// panel round the side it's attached by, and the other ring uses this. There are
// three kinds of panel, and each turns in its own way:
//   - a loose piece isn't attached to anything, so it just turns (turnPiece)
//   - the first panel stays on the floor, and the whole wall turns with it, like
//     a door on a post (panelWall.turn, used by foldPanels in panels.js)
//   - any other panel shares a side with the panel it's attached to. To turn
//     without coming off, that side has to tilt (turnAttached)

import * as THREE from "three";
import { foldPanels } from "./panels.js";
import { copyWall, biggestAngle } from "./edges.js";
import { findPanel, panelAndAttached, whyPointIsBad, findBadPanels } from "./shaper.js";

const biggestTurn = 80;   // the most the whole wall can turn left or right, in degrees
const smallestFold = 5;   // a panel flatter than this can't turn
const toRadians = Math.PI / 180;

// --- The first panel ---

// Turn the whole wall. More degrees = its right side comes toward you.
function turnWall(panelWall, degrees) {
  const wall = copyWall(panelWall);
  const turn = (wall.turn || 0) - degrees; // (older drafts don't have a turn)
  wall.turn = Math.max(-biggestTurn, Math.min(biggestTurn, turn));
  return wall;
}

// --- A panel attached to another one ---

// Can this panel turn at all? If it's flat with the panel it's attached to,
// tilting the side they share doesn't turn it.
function isTooFlatToTurn(panel) {
  return Math.abs(panel.angle) < smallestFold;
}

// Turn an attached panel by this many degrees, or as close as it can get (each
// try is one step closer to 0). Gives back { panelWall, degrees, moveSpot }.
// moveSpot says where a map spot on the turned panels goes, so its holds can too.
function turnAttached(panelWall, panelId, degrees, step) {
  const badBefore = findBadPanels(panelWall).length;
  const [startName, endName] = findPanel(panelWall, panelId).points;
  const start = panelWall.points[startName];
  const end = panelWall.points[endName];
  const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };

  for (let size = Math.abs(degrees); size > 0.001; size = size - step) {
    const tryDegrees = Math.sign(degrees) * size;
    // The shared side tilts round its middle, or round one of its ends if there's
    // no room for that.
    for (const pivot of [middle, start, end]) {
      const turned = tiltSharedSide(panelWall, panelId, tryDegrees, pivot);
      if (turned !== null && findBadPanels(turned.panelWall).length <= badBefore) {
        return { panelWall: turned.panelWall, degrees: tryDegrees, moveSpot: turned.moveSpot };
      }
    }
  }
  return { panelWall: copyWall(panelWall), degrees: 0, moveSpot: function (spot) { return spot; } };
}

// One try: tilt the shared side round the map spot "pivot". Gives back
// { panelWall, moveSpot }, or null if a panel would get a bad shape.
//
// Everything here is measured from the panel it's attached to, as if that one
// was flat on the map (so its "out" arrow is 0, 0, 1).
function tiltSharedSide(oldWall, panelId, degrees, pivot) {
  const panelWall = copyWall(oldWall);
  const panel = findPanel(panelWall, panelId);
  const [startName, endName] = panel.points;
  const start = panelWall.points[startName];
  const end = panelWall.points[endName];

  // Which way does the panel face now, and after the turn? It turns round the
  // arrow that lies on the panel and points straight away from the shared side.
  const flatOut = new THREE.Vector3(0, 0, 1);
  const oldSide = new THREE.Vector3(end.x - start.x, end.y - start.y, 0).normalize();
  const oldFold = new THREE.Matrix4().makeRotationAxis(oldSide, panel.angle * toRadians);
  const oldOut = flatOut.clone().applyMatrix4(oldFold);
  const turnRound = oldSide.clone().cross(oldOut);
  const turn = new THREE.Matrix4().makeRotationAxis(turnRound, degrees * toRadians);
  const newOut = oldOut.clone().applyMatrix4(turn);

  // Two flat panels always meet along a line that's square to both their "out"
  // arrows. So that's where the shared side has to go.
  const newSide = flatOut.clone().cross(newOut).normalize();
  if (newSide.dot(oldSide) < 0) {
    newSide.negate(); // the same way round as before
  }
  const newAngle = Math.atan2(flatOut.clone().cross(newOut).dot(newSide), newOut.z) / toRadians;
  if (Math.abs(newAngle) > biggestAngle(panel)) {
    return null;
  }
  panel.angle = newAngle;

  // Where does a spot on the panel go on the map? Fold it up the old way, turn
  // it, and unfold it the new way.
  const unfold = new THREE.Matrix4().makeRotationAxis(newSide, -newAngle * toRadians);
  const onMap = unfold.multiply(turn).multiply(oldFold);
  function moveSpot(spot) {
    const moved = new THREE.Vector3(spot.x - pivot.x, spot.y - pivot.y, 0).applyMatrix4(onMap);
    return { x: pivot.x + moved.x, y: pivot.y + moved.y };
  }

  // The panel and everything attached after it turn, but not the shared side.
  const movedNames = [];
  for (const id of panelAndAttached(panelWall, panelId)) {
    for (const name of findPanel(panelWall, id).points) {
      if (name !== startName && name !== endName && movedNames.includes(name) === false) {
        movedNames.push(name);
      }
    }
  }
  for (const name of movedNames) {
    panelWall.points[name] = moveSpot(panelWall.points[name]);
  }

  // The ends of the shared side slide along the next sides of the panel it's
  // attached to, so those sides keep their direction.
  const names = findPanel(panelWall, panel.attachedTo).points;
  for (const [name, otherName] of [[startName, endName], [endName, startName]]) {
    const place = names.indexOf(name);
    const before = names[(place + names.length - 1) % names.length];
    const after = names[(place + 1) % names.length];
    const slideAlong = before === otherName ? after : before;
    const spot = whereLinesCross(pivot, newSide, oldWall.points[name], oldWall.points[slideAlong]);
    if (spot === null) {
      return null;
    }
    panelWall.points[name] = spot;
  }
  const stillSameWay = (panelWall.points[endName].x - panelWall.points[startName].x) * newSide.x +
    (panelWall.points[endName].y - panelWall.points[startName].y) * newSide.y > 0;
  if (stillSameWay === false) {
    return null; // the ends slid past each other
  }

  keepAboveFloor(panelWall, panel, newSide);
  const hasBadShape = movedNames.concat([startName, endName]).some(function (name) {
    return whyPointIsBad(panelWall, name) !== "";
  });
  return hasBadShape ? null : { panelWall: panelWall, moveSpot: moveSpot };
}

// Where the line through "spot" (going along "direction") crosses the line
// through lineStart and lineEnd. null if they never really cross.
function whereLinesCross(spot, direction, lineStart, lineEnd) {
  const lineX = lineEnd.x - lineStart.x;
  const lineY = lineEnd.y - lineStart.y;
  const cross = direction.x * lineY - direction.y * lineX;
  if (Math.abs(cross) < 0.05 * Math.hypot(lineX, lineY)) {
    return null; // almost the same direction
  }
  const distance = ((lineStart.x - spot.x) * lineY - (lineStart.y - spot.y) * lineX) / cross;
  return { x: spot.x + direction.x * distance, y: spot.y + direction.y * distance };
}

// A turned panel that stands on the floor would poke through it. Slide its low
// corners up, the same way the shared side goes, until they're on the floor.
function keepAboveFloor(panelWall, panel, side) {
  if (Math.abs(side.y) < 0.5) {
    return; // the shared side is nearly level, so sliding wouldn't lift them
  }
  const direction = side.y > 0 ? side : side.clone().negate(); // the way up
  const matrix = foldPanels(panelWall, 0)[panel.id];
  const realUp = direction.clone().transformDirection(matrix).y; // how much higher each step really is
  for (const name of panel.points.slice(2)) {
    const point = panelWall.points[name];
    const realY = new THREE.Vector3(point.x, point.y, 0).applyMatrix4(matrix).y;
    let slide = Math.max(0, -point.y / direction.y);
    if (realUp > 0.3) {
      slide = Math.max(slide, -realY / realUp);
    }
    point.x = point.x + direction.x * slide;
    point.y = point.y + direction.y * slide;
  }
}

// --- A loose piece ---

// Turn a floating piece round its middle. ring is one of the piece's rings from
// shaper.js. Gives back its new matrix.
function turnPiece(matrix, ring, degrees) {
  const turned = new THREE.Matrix4().makeTranslation(ring.middle);
  turned.multiply(new THREE.Matrix4().makeRotationAxis(ring.axis, degrees * toRadians));
  turned.multiply(new THREE.Matrix4().makeTranslation(ring.middle.clone().negate()));
  return turned.multiply(new THREE.Matrix4().fromArray(matrix));
}

export { turnWall, turnAttached, isTooFlatToTurn, turnPiece, biggestTurn };
