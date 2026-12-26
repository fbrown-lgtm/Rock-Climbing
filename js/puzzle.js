// puzzle.js: pulling a panel off a wall of connected panels, and clicking it
// onto another side, like a puzzle piece. (maker.js listens to the mouse.)
//
// When you pull a panel off, the wall splits in two:
//   rest  - the wall that stays, without that panel
//   piece - the panel in your hand, with every panel attached after it. It's
//           a small panel wall of its own, and the panel you hold comes first.
// Clicking the piece on joins the two into one wall again. If you let go
// anywhere else, the piece floats there. The draft keeps a list of these loose
// pieces, and each one is
//   { id, panelWall, holds, matrix }
// where matrix (16 numbers) says where it floats and which way it's turned.

import * as THREE from "three";
import { scene, camera, renderer } from "./scene.js";
import { foldPanels, foldedPanelsOf, howFarOutside, makePanelMeshes, sidesOf } from "./panels.js";
import { findPanel, findBadPanels, panelAndAttached, deletePanel, newName, nameForPoint, cornersOf, overlapsAPanel, whyShapeIsBad } from "./shaper.js";

const front = 0.15;     // how far out the front of the wall is, on the flat map
const thickness = 0.3;  // how thick a panel is
const clickGap = 70;    // how close two sides must be on the screen to click, in pixels

// A copy of a panel wall that can change without changing the first one.
function copyWall(panelWall) {
  return structuredClone(panelWall);
}

// The panel a hold is on: the one it's least outside of.
function panelUnderHold(folded, hold) {
  let closest = folded[0];
  for (const panel of folded) {
    if (howFarOutside(panel, hold.x, hold.y) < howFarOutside(closest, hold.x, hold.y)) {
      closest = panel;
    }
  }
  return closest;
}

// Split a wall in two. holds is the list of holds: the ones on the piece go
// along with it. Gives back { rest, restHolds, piece, pieceHolds, matrix },
// where matrix says how the piece was folded, so it can be drawn the same way.
function pullOff(panelWall, panelId, holds) {
  const pieceIds = panelAndAttached(panelWall, panelId);
  const folded = foldedPanelsOf(panelWall, front);
  function isOnPiece(hold) {
    return pieceIds.includes(panelUnderHold(folded, hold).id);
  }

  const rest = copyWall(panelWall);
  deletePanel(rest, panelId);
  const piece = copyWall(panelWall);
  piece.panels = piece.panels.filter(function (panel) {
    return pieceIds.includes(panel.id);
  });
  delete piece.panels[0].attachedTo; // it's in your hand now
  piece.panels[0].angle = 0;
  delete piece.turn; // (matrix below has the wall's turn in it already)
  return {
    rest: rest,
    restHolds: holds.filter(function (hold) { return isOnPiece(hold) === false; }),
    piece: piece,
    pieceHolds: holds.filter(isOnPiece),
    matrix: foldPanels(panelWall, front)[panelId]
  };
}

// Which panel comes first in a piece? The one that clicks on, because every
// other panel is attached after it. So if a different one clicks on, the ones
// between it and the old first panel have to swap: each was attached to the
// next, and now it's the other way round. The folds stay just the same.
// Gives back a new piece with panelId first.
function withPanelFirst(piece, panelId) {
  const changed = copyWall(piece);
  let panel = findPanel(changed, panelId);
  let newParent = null; // the panel this one gets attached to now (null = none: it's first)
  let newAngle = 0;
  let foldStart = null; // the point its new fold side starts at
  while (panel !== undefined) {
    const oldParent = findPanel(changed, panel.attachedTo); // undefined for the old first panel
    const oldAngle = panel.angle;
    const foldEnd = panel.points[1]; // the old parent goes along this same fold the opposite way
    if (newParent !== null) {
      // Start going round it from the side it's folded along now.
      const place = panel.points.indexOf(foldStart);
      panel.points = panel.points.slice(place).concat(panel.points.slice(0, place));
    }
    panel.attachedTo = newParent === null ? undefined : newParent.id;
    panel.angle = newAngle;
    newParent = panel;
    newAngle = oldAngle;
    foldStart = foldEnd;
    panel = oldParent;
  }

  // A panel has to come later in the list than the one it's attached to.
  const sorted = [findPanel(changed, panelId)];
  for (let i = 0; i < sorted.length; i = i + 1) {
    for (const other of changed.panels) {
      if (other.attachedTo === sorted[i].id) {
        sorted.push(other); // (the loop gets to this one later)
      }
    }
  }
  changed.panels = sorted;
  return changed;
}

// Join the piece to the wall. The side { panelId, sideNumber } of the piece goes
// onto the wall's side wallSide, which looks the same. Gives back
// { panelWall, holds, clickedId }, or { problem } with a message if it doesn't
// fit there.
function clickOn(pulled, pieceSide, wallSide) {
  const targetId = wallSide.panelId;
  const targetSide = wallSide.sideNumber;
  const target = findPanel(pulled.rest, targetId);
  const piece = withPanelFirst(pulled.piece, pieceSide.panelId);
  const held = piece.panels[0];
  const heldSide = pieceSide.sideNumber;
  // Both panels go round counterclockwise, so where they touch, their sides go
  // opposite ways: the start of one side meets the END of the other.
  const startName = held.points[heldSide];
  const endName = held.points[(heldSide + 1) % held.points.length];
  const wallStartName = target.points[(targetSide + 1) % target.points.length];
  const wallEndName = target.points[targetSide];
  const side = {
    from: piece.points[startName], to: piece.points[endName],
    wallFrom: pulled.rest.points[wallStartName], wallTo: pulled.rest.points[wallEndName]
  };

  // First keep the piece's shape, and stretch or shrink just the side that
  // clicks on. If that makes a bad shape, stretch the whole piece sideways.
  let points = null;
  let isStretched = false;
  for (const stretch of [false, true]) {
    isStretched = stretch;
    points = {};
    for (const [name, point] of Object.entries(piece.points)) {
      points[name] = movedSpot(point, side, stretch);
    }
    points[startName] = { x: side.wallFrom.x, y: side.wallFrom.y };
    points[endName] = { x: side.wallTo.x, y: side.wallTo.y };
    if (whyPieceIsBad(piece, points) === "") {
      break;
    }
  }
  const shapeProblem = whyPieceIsBad(piece, points);
  if (shapeProblem !== "") {
    return { problem: "It doesn't fit there. " + shapeProblem };
  }
  for (const panel of piece.panels) {
    const corners = panel.points.map(function (name) { return points[name]; });
    if (corners.some(function (corner) { return corner.y < -0.001; })) {
      return { problem: "It doesn't fit there: it would go under the floor on the flat map." };
    }
    if (overlapsAPanel(pulled.rest, corners)) {
      return { problem: "It doesn't fit there: it would cover another panel on the flat map." };
    }
  }

  // It fits. Add its points and panels to a copy of the wall.
  const panelWall = copyWall(pulled.rest);
  const newNames = {};
  newNames[startName] = wallStartName; // these two are shared with the wall
  newNames[endName] = wallEndName;
  for (const [name, point] of Object.entries(points)) {
    if (newNames[name] === undefined && pieceUsesPoint(piece, name)) {
      newNames[name] = nameForPoint(panelWall, point);
    }
  }
  const newIds = freshIds(pulled.rest, piece);
  for (const panel of piece.panels) {
    const names = panel.points.map(function (name) { return newNames[name]; });
    const added = { id: newIds[panel.id], points: names, angle: panel.angle, attachedTo: newIds[panel.attachedTo] };
    if (panel === held) {
      // A panel folds along its first side, so start going round it from there.
      added.points = names.slice(heldSide).concat(names.slice(0, heldSide));
      added.attachedTo = targetId;
    }
    panelWall.panels.push(added);
  }
  const movedHolds = pulled.pieceHolds.map(function (hold) {
    const spot = movedSpot(hold, side, isStretched);
    return Object.assign({}, hold, { x: roundOff(spot.x), y: roundOff(spot.y) });
  });
  // Keep the way the piece was turned, as far as its new fold allows. But not if
  // that would push it through another panel.
  const clicked = findPanel(panelWall, newIds[held.id]);
  const badWhenFlat = findBadPanels(panelWall).length;
  clicked.angle = angleToKeep(pulled.piece, pieceSide.panelId, wallSide, panelWall, targetId);
  if (findBadPanels(panelWall).length > badWhenFlat) {
    clicked.angle = 0;
  }
  return { panelWall: panelWall, holds: pulled.restHolds.concat(movedHolds), clickedId: clicked.id };
}

// The fold angle that turns a panel (nearly) the way it's turned in your hand.
// Folding only turns it round the side it clicks onto, so any other turn is lost.
const angleStep = 5; // degrees

function angleToKeep(piece, pieceId, wallSide, panelWall, targetId) {
  const flat = new THREE.Vector3(0, 0, 1);
  const inHandMatrix = inHand.matrixWorld.clone().multiply(foldPanels(piece, front)[pieceId]);
  const pieceOut = flat.clone().transformDirection(inHandMatrix); // straight out of each front
  const wallOut = flat.clone().transformDirection(foldPanels(panelWall, front)[targetId]);
  const side = wallSide.start.clone().sub(wallSide.end).normalize(); // (the piece goes along it the opposite way)
  pieceOut.addScaledVector(side, -pieceOut.dot(side)); // leave out the turn it can't keep
  if (pieceOut.length() < 0.1) {
    return 0;
  }
  const angle = Math.atan2(wallOut.clone().cross(pieceOut).dot(side), wallOut.dot(pieceOut)) * 180 / Math.PI;
  return Math.max(-90, Math.min(90, Math.round(angle / angleStep) * angleStep));
}

// Ids for the piece's panels on the wall. They stay the same, unless the wall
// has a panel with that id already. Gives back an object like { panel1: "panel4" }.
function freshIds(panelWall, piece) {
  const usedIds = panelWall.panels.map(function (panel) { return panel.id; });
  const pieceIds = piece.panels.map(function (panel) { return panel.id; });
  const newIds = {};
  for (const id of pieceIds) {
    newIds[id] = usedIds.includes(id) ? newName("panel", usedIds.concat(pieceIds)) : id;
    usedIds.push(newIds[id]);
  }
  return newIds;
}

// Where a map spot on the piece goes when its side clicks onto the wall's side.
// We measure how far the spot is ALONG the piece's side (from its middle) and
// how far IN from it, then measure the same amounts from the wall's side.
function movedSpot(spot, side, stretch) {
  const length = Math.hypot(side.to.x - side.from.x, side.to.y - side.from.y);
  const alongX = (side.to.x - side.from.x) / length;
  const alongY = (side.to.y - side.from.y) / length;
  const fromMiddleX = spot.x - (side.from.x + side.to.x) / 2;
  const fromMiddleY = spot.y - (side.from.y + side.to.y) / 2;
  let along = fromMiddleX * alongX + fromMiddleY * alongY;
  const inside = -fromMiddleX * alongY + fromMiddleY * alongX; // "in" is a quarter turn left of "along"

  const wallLength = Math.hypot(side.wallTo.x - side.wallFrom.x, side.wallTo.y - side.wallFrom.y);
  const wallAlongX = (side.wallTo.x - side.wallFrom.x) / wallLength;
  const wallAlongY = (side.wallTo.y - side.wallFrom.y) / wallLength;
  if (stretch) {
    along = along * wallLength / length;
  }
  return {
    x: (side.wallFrom.x + side.wallTo.x) / 2 + along * wallAlongX - inside * wallAlongY,
    y: (side.wallFrom.y + side.wallTo.y) / 2 + along * wallAlongY + inside * wallAlongX
  };
}

// Is one of the piece's panels a bad shape with these points? Gives back a
// message, or "" if they're all fine.
function whyPieceIsBad(piece, points) {
  for (const panel of piece.panels) {
    const problem = whyShapeIsBad(cornersOf({ points: points }, panel));
    if (problem !== "") {
      return problem;
    }
    // Stretching a side can also push two of its own panels together.
    const others = piece.panels.filter(function (other) { return other !== panel; });
    if (overlapsAPanel({ points: points, panels: others }, cornersOf({ points: points }, panel))) {
      return "Its own panels would cover each other.";
    }
  }
  return "";
}

function pieceUsesPoint(piece, name) {
  return piece.panels.some(function (panel) {
    return panel.points.includes(name);
  });
}

function roundOff(number) {
  return Number(number.toFixed(3)); // turns 1.2000000001 into 1.2
}

// --- The piece in your hand ---

const inHandMaterial = new THREE.MeshBasicMaterial({ color: "gold", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
const badFitMaterial = new THREE.MeshBasicMaterial({ color: "red", transparent: true, opacity: 0.5, side: THREE.DoubleSide });
const clickSideMaterial = new THREE.MeshBasicMaterial({ color: "deepskyblue", depthTest: false });
const ballMaterial = new THREE.MeshStandardMaterial(); // (makePieceGroup sets its color)
const badSideMaterial = new THREE.MeshBasicMaterial({ color: "red", depthTest: false });

let inHand = null;     // a THREE.Group with the piece's panels (null = nothing in your hand)
let sideMarker = null; // the lit-up side

// Build a piece's 3D shapes, placed in the real world by matrix. Gives back a
// THREE.Group. A ball shows where each of its holds is.
function makePieceGroup(panelWall, holds, holdColor, matrix) {
  const group = new THREE.Group();
  for (const part of makePanelMeshes(panelWall, front, thickness)) {
    part.userData.isPanel = part.isMesh === true; // (the dark outlines aren't)
    group.add(part);
  }
  // Colored sheets, just in front of the panels.
  const matrices = foldPanels(panelWall, front);
  for (const panel of panelWall.panels) {
    const outline = cornersOf(panelWall, panel).map(function (corner) {
      return new THREE.Vector2(corner.x, corner.y);
    });
    const sheet = new THREE.ShapeGeometry(new THREE.Shape(outline));
    sheet.translate(0, 0, front + 0.01);
    sheet.applyMatrix4(matrices[panel.id]);
    const sheetMesh = new THREE.Mesh(sheet, inHandMaterial);
    sheetMesh.userData.isColorSheet = true;
    group.add(sheetMesh);
  }
  const folded = foldedPanelsOf(panelWall, front);
  ballMaterial.color.set(holdColor);
  for (const hold of holds) {
    const panel = panelUnderHold(folded, hold);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08), ballMaterial);
    ball.position.set(hold.x, hold.y, front).applyMatrix4(panel.matrix);
    group.add(ball);
  }
  group.applyMatrix4(matrix);
  return group;
}

function removeGroup(group) {
  for (const part of group.children) {
    part.geometry.dispose();
  }
  scene.remove(group);
}

// Draw the piece where it is now. moveInHand moves it from there.
function drawInHand(pulled, holdColor) {
  inHand = makePieceGroup(pulled.piece, pulled.pieceHolds, holdColor, pulled.matrix);
  scene.add(inHand);
  pulled.startPosition = inHand.position.clone();
}

// Move the piece by this much in the real world, and color it.
function moveInHand(pulled, move, isBadFit) {
  inHand.position.copy(pulled.startPosition).add(move);
  for (const part of inHand.children) {
    if (part.userData.isColorSheet) {
      part.material = isBadFit ? badFitMaterial : inHandMaterial;
    }
  }
}

function showInHand(isShown) {
  inHand.visible = isShown;
}

function clearHand() {
  if (inHand !== null) {
    removeGroup(inHand);
    inHand = null;
  }
  markSide(null, false);
}

// Light up a side of the wall: side is { start, end } in the real world, or
// null for none.
function markSide(side, isBadFit) {
  if (sideMarker !== null) {
    scene.remove(sideMarker);
    sideMarker.geometry.dispose();
    sideMarker = null;
  }
  if (side === null) {
    return;
  }
  const tube = new THREE.TubeGeometry(new THREE.LineCurve3(side.start, side.end), 1, 0.04, 8);
  sideMarker = new THREE.Mesh(tube, isBadFit ? badSideMaterial : clickSideMaterial);
  sideMarker.renderOrder = 1; // drawn after the walls
  scene.add(sideMarker);
}

// --- Which sides are close? ---

// Every side of these panels that has no other panel on it, as
// { panelId, sideNumber, start, end } with its two ends in the real world.
// (toReal moves a spot from the wall's own place to where it is now.)
function freeSides(panelWall, panels, toReal) {
  const matrices = foldPanels(panelWall, front);
  const list = [];
  for (const panel of panels) {
    const sides = sidesOf(panel, panelWall);
    for (let i = 0; i < sides.length; i = i + 1) {
      const isOnFloor = toReal === null && panel.attachedTo === undefined && i === 0; // the first panel stands on this one
      if (sides[i].isEdge === false || isOnFloor) {
        continue;
      }
      const next = sides[(i + 1) % sides.length];
      const start = new THREE.Vector3(sides[i].x, sides[i].y, front).applyMatrix4(matrices[panel.id]);
      const end = new THREE.Vector3(next.x, next.y, front).applyMatrix4(matrices[panel.id]);
      if (toReal !== null) {
        start.applyMatrix4(toReal);
        end.applyMatrix4(toReal);
      }
      list.push({ panelId: panel.id, sideNumber: i, start: start, end: end });
    }
  }
  return list;
}

// Where the middle of a side is on the screen, in pixels. null if it's behind the camera.
function middleOnScreen(side) {
  const middle = side.start.clone().lerp(side.end, 0.5).project(camera);
  if (middle.z > 1) {
    return null;
  }
  const box = renderer.domElement.getBoundingClientRect();
  return { x: (middle.x + 1) / 2 * box.width, y: (1 - middle.y) / 2 * box.height };
}

// Which side of the piece is closest to a free side of the wall, on the
// screen? Gives back { pieceSide, target }, or null if none are close enough.
function closestSides(pulled) {
  inHand.updateMatrixWorld();
  const pieceSides = freeSides(pulled.piece, pulled.piece.panels, inHand.matrixWorld);
  const wallSides = freeSides(pulled.rest, pulled.rest.panels, null);
  let closest = null;
  let shortest = clickGap;
  for (const pieceSide of pieceSides) {
    const a = middleOnScreen(pieceSide);
    for (const wallSide of wallSides) {
      const b = middleOnScreen(wallSide);
      if (a === null || b === null) {
        continue;
      }
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance < shortest) {
        shortest = distance;
        closest = { pieceSide: pieceSide, target: wallSide };
      }
    }
  }
  return closest;
}

// --- Loose pieces ---

const looseGroups = []; // what's drawn: one THREE.Group for each loose piece

// Draw every loose piece. pickedId is the one you clicked (null = none): it's gold.
function showLoosePieces(pieces, pickedId, holdColor) {
  for (const group of looseGroups) {
    removeGroup(group);
  }
  looseGroups.length = 0;
  for (const piece of pieces) {
    const group = makePieceGroup(piece.panelWall, piece.holds, holdColor, new THREE.Matrix4().fromArray(piece.matrix));
    for (const part of group.children) {
      if (part.userData.isColorSheet) {
        part.visible = piece.id === pickedId;
      }
    }
    group.userData.pieceId = piece.id;
    scene.add(group);
    group.updateMatrixWorld(); // so a laser can hit it straight away
    looseGroups.push(group);
  }
}

// Which loose piece does the laser hit first? Gives back { id, spot, distance },
// or null.
function pieceUnderLaser(raycaster) {
  let closest = null;
  for (const group of looseGroups) {
    const panels = group.children.filter(function (part) { return part.userData.isPanel; });
    const hits = raycaster.intersectObjects(panels, false);
    if (hits.length > 0 && (closest === null || hits[0].distance < closest.distance)) {
      closest = { id: group.userData.pieceId, spot: hits[0].point, distance: hits[0].distance };
    }
  }
  return closest;
}

// Pick up a loose piece: the same kind of object as pullOff gives back.
function pickUp(piece, panelWall, holds) {
  return {
    rest: panelWall,
    restHolds: holds,
    piece: piece.panelWall,
    pieceHolds: piece.holds,
    matrix: new THREE.Matrix4().fromArray(piece.matrix)
  };
}

// You let go of the piece in your hand away from the wall: make it a loose
// piece that floats right there (but never under the floor).
function letGoOfPiece(pulled, id) {
  inHand.updateMatrixWorld();
  const matrix = liftOffFloor(pulled.piece, inHand.matrixWorld.clone());
  return { id: id, panelWall: pulled.piece, holds: pulled.pieceHolds, matrix: matrix.toArray() };
}

// Move a piece up if it's in the floor. Changes matrix, and gives it back.
function liftOffFloor(piece, matrix) {
  const box = boxAround(piece, matrix);
  if (box.min.y < lowestPiece) {
    matrix.premultiply(new THREE.Matrix4().makeTranslation(0, lowestPiece - box.min.y, 0));
  }
  return matrix;
}

// The box that just fits round a piece (or the wall) in the real world.
function boxAround(panelWall, matrix) {
  const matrices = foldPanels(panelWall, front);
  const box = new THREE.Box3();
  for (const panel of panelWall.panels) {
    for (const corner of cornersOf(panelWall, panel)) {
      box.expandByPoint(new THREE.Vector3(corner.x, corner.y, front).applyMatrix4(matrices[panel.id]).applyMatrix4(matrix));
    }
  }
  return box;
}

// A new square piece, floating next to the wall. It goes on the right or the
// left, wherever it's closer to the middle, and past the other loose pieces.
const newPieceSize = 2;
const pieceGap = 0.5;     // how far from the wall and from the other pieces
const lowestPiece = 0.1;  // how far above the floor

function newPiece(id, panelWall, pieces) {
  const boxes = pieces.map(function (piece) {
    return boxAround(piece.panelWall, new THREE.Matrix4().fromArray(piece.matrix));
  });
  const wallBox = boxAround(panelWall, new THREE.Matrix4());
  const rightX = freeX(wallBox.max.x + pieceGap + newPieceSize / 2, 1, boxes);
  const leftX = freeX(wallBox.min.x - pieceGap - newPieceSize / 2, -1, boxes);
  const x = rightX <= -leftX ? rightX : leftX;
  const half = newPieceSize / 2;
  return {
    id: id,
    panelWall: {
      points: { p1: { x: -half, y: 0 }, p2: { x: half, y: 0 }, p3: { x: half, y: newPieceSize }, p4: { x: -half, y: newPieceSize } },
      panels: [{ id: "panel1", points: ["p1", "p2", "p3", "p4"], angle: 0 }]
    },
    holds: [],
    matrix: new THREE.Matrix4().makeTranslation(x, 0.5, 0).toArray()
  };
}

// Starting at x, go sideways (direction 1 = right, -1 = left) until a new piece
// there wouldn't touch any of these boxes.
function freeX(x, direction, boxes) {
  const room = newPieceSize / 2 + pieceGap / 2;
  while (boxes.some(function (box) { return box.min.x < x + room && box.max.x > x - room; })) {
    x = x + direction * 0.25;
  }
  return x;
}

export {
  pullOff, clickOn, drawInHand, moveInHand, showInHand, clearHand, markSide, closestSides,
  showLoosePieces, pieceUnderLaser, pickUp, letGoOfPiece, liftOffFloor, newPiece
};
