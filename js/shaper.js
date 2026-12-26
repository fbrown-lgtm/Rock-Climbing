// shaper.js: changing a wall made of connected panels (panel editor, steps 3 to 5).
// The top half changes the wall's data (see panels.js for what's in it), and
// the bottom half draws the helpers you see in the route maker: the yellow
// panel you picked, its + buttons, blue corner dots and two rings, and red for anything that's wrong.

import * as THREE from "three";
import { scene } from "./scene.js";
import { foldPanels, foldedPanelsOf, howFarOutside, sidesOf } from "./panels.js";

const front = 0.15; // how far out the front of the wall is, on the flat map

// The wall a new draft starts with: one square panel on the floor.
function onePanelWall() {
  return {
    points: { p1: { x: -1.5, y: 0 }, p2: { x: 1.5, y: 0 }, p3: { x: 1.5, y: 3 }, p4: { x: -1.5, y: 3 } },
    panels: [{ id: "panel1", points: ["p1", "p2", "p3", "p4"], angle: 0 }]
  };
}

function findPanel(panelWall, id) {
  return panelWall.panels.find(function (panel) {
    return panel.id === id;
  });
}

// --- Attaching a panel ---

// A new panel sticks out this far from the side it's attached to. If there's
// no room on the map, we try shorter ones, and ones that get narrower.
const newPanelDepths = [2, 1.5, 1, 0.5];
const newPanelTapers = [0, 0.15, 0.3]; // how much is cut off each end of the far side (0.3 = 30%)

// Where would a new panel's two far points go, on this side of a panel?
// (sideNumber 0 is from the panel's first point to its second, and so on.)
// Gives back the four points of the new panel, or null if there's no room.
function roomForPanel(panelWall, panel, sideNumber) {
  const start = panelWall.points[panel.points[sideNumber]];
  const end = panelWall.points[panel.points[(sideNumber + 1) % panel.points.length]];
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const alongX = (end.x - start.x) / length;
  const alongY = (end.y - start.y) / length;
  // The panel is on the left of its side, so outside is on the right.
  const outX = alongY;
  const outY = -alongX;

  for (const depth of newPanelDepths) {
    for (const taper of newPanelTapers) {
      const cut = taper * length;
      const farStart = { x: start.x + alongX * cut + outX * depth, y: start.y + alongY * cut + outY * depth };
      const farEnd = { x: end.x - alongX * cut + outX * depth, y: end.y - alongY * cut + outY * depth };
      // Counterclockwise, and the side it folds along comes first.
      const corners = [end, start, farStart, farEnd];
      const isAboveFloor = farStart.y > -0.001 && farEnd.y > -0.001;
      if (isAboveFloor && overlapsAPanel(panelWall, corners) === false) {
        return corners;
      }
    }
  }
  return null;
}

// Would a panel with these points lie on top of another one on the map?
function overlapsAPanel(panelWall, corners) {
  return panelWall.panels.some(function (panel) {
    return shapesOverlap(corners, cornersOf(panelWall, panel));
  });
}

// A panel's points as a list of map spots, going round it.
function cornersOf(panelWall, panel) {
  return panel.points.map(function (name) {
    return panelWall.points[name];
  });
}

// Two shapes without dents are apart if you can draw a straight line between
// them, and if you can, it can always go along one of their sides.
function shapesOverlap(corners, others) {
  return hasGapSide(corners, others) === false && hasGapSide(others, corners) === false;
}

// Does the first shape have a side with the whole second shape outside it?
function hasGapSide(corners, others) {
  for (let i = 0; i < corners.length; i = i + 1) {
    const start = corners[i];
    const end = corners[(i + 1) % corners.length];
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const allOutside = others.every(function (point) {
      // How far inside this side the point is. (Touching is fine: 0.001.)
      const inside = ((end.x - start.x) * (point.y - start.y) - (end.y - start.y) * (point.x - start.x)) / length;
      return inside < 0.001;
    });
    if (allOutside) {
      return true;
    }
  }
  return false;
}

// Attach a new flat (angle 0) panel to a side. Gives back its id, or null if
// there's no room.
function attachPanel(panelWall, panelId, sideNumber) {
  const panel = findPanel(panelWall, panelId);
  const corners = roomForPanel(panelWall, panel, sideNumber);
  if (corners === null) {
    return null;
  }
  const startName = panel.points[sideNumber];
  const endName = panel.points[(sideNumber + 1) % panel.points.length];
  const id = newName("panel", panelWall.panels.map(function (other) { return other.id; }));
  panelWall.panels.push({
    id: id,
    points: [endName, startName, nameForPoint(panelWall, corners[2]), nameForPoint(panelWall, corners[3])],
    angle: 0,
    attachedTo: panelId
  });
  return id;
}

// The name of the point at this spot. If there's one already, the panels
// share it. If not, it's added.
function nameForPoint(panelWall, spot) {
  for (const [name, point] of Object.entries(panelWall.points)) {
    if (Math.hypot(point.x - spot.x, point.y - spot.y) < 0.001) {
      return name;
    }
  }
  const name = newName("p", Object.keys(panelWall.points));
  panelWall.points[name] = { x: spot.x, y: spot.y };
  return name;
}

// A name that isn't used yet, like "p5" or "panel3".
function newName(start, usedNames) {
  let number = 1;
  while (usedNames.includes(start + number)) {
    number = number + 1;
  }
  return start + number;
}

// --- Moving a point (step 4) ---

const shortestSide = 0.3;
const sharpestCorner = 15; // degrees

// Is something wrong with the panels that use this point? Gives back a message
// saying what, or "" if they're fine.
function whyPointIsBad(panelWall, pointName) {
  if (panelWall.points[pointName].y < -0.001) {
    return "A corner can't go under the floor.";
  }
  for (const panel of panelWall.panels) {
    if (panel.points.includes(pointName) === false) {
      continue; // this panel didn't change
    }
    const corners = cornersOf(panelWall, panel);
    const shapeProblem = whyShapeIsBad(corners);
    if (shapeProblem !== "") {
      return shapeProblem;
    }
    const overlaps = panelWall.panels.some(function (other) {
      return other !== panel && shapesOverlap(corners, cornersOf(panelWall, other));
    });
    if (overlaps) {
      return "A corner can't go there: two panels would cover each other on the flat map.";
    }
  }
  return "";
}

// Check one shape by going round its corners. At each one, look back along
// one side and forward along the next, and measure the angle between them.
function whyShapeIsBad(corners) {
  let angleTotal = 0;
  for (let i = 0; i < corners.length; i = i + 1) {
    const corner = corners[i];
    const before = corners[(i + corners.length - 1) % corners.length];
    const after = corners[(i + 1) % corners.length];
    const backX = before.x - corner.x;
    const backY = before.y - corner.y;
    const nextX = after.x - corner.x;
    const nextY = after.y - corner.y;
    if (Math.hypot(nextX, nextY) < shortestSide) {
      return "A side can't be shorter than " + shortestSide + ".";
    }
    // atan2 gives the angle to turn from "next" round to "back": 0 to 180 is
    // a normal corner, and below 0 is a dent.
    const angle = Math.atan2(nextX * backY - nextY * backX, nextX * backX + nextY * backY) * 180 / Math.PI;
    const isStraight = Math.abs(angle) > 179.999; // a corner in the middle of a straight side is fine
    if (angle < 0 && isStraight === false) {
      return "A panel can't have a dent.";
    }
    if (angle < sharpestCorner && isStraight === false) {
      return "That corner would be too sharp.";
    }
    angleTotal = angleTotal + Math.abs(angle);
  }
  // The corners of a triangle add up to 180 degrees, and each extra corner
  // adds 180 more. If they don't, the sides cross over each other (a star).
  if (Math.abs(angleTotal - (corners.length - 2) * 180) > 1) {
    return "A panel's sides can't cross.";
  }
  return "";
}

// The first panel stands on the floor along its first side, so those two
// points can only move sideways.
function isOnFloorSide(panelWall, pointName) {
  return panelWall.panels[0].points.slice(0, 2).includes(pointName);
}

// Move a point to this map spot, or as far toward it as it can go. Every panel
// that uses the point changes. Gives back "" if it got there, or a message
// saying what stopped it.
const moveGrid = 0.1;      // points snap to a 0.1 grid, like holds
const pointSnapGap = 0.15; // and to another panel's point, if it's this close

function movePoint(panelWall, pointName, wanted) {
  const point = panelWall.points[pointName];
  const startX = point.x;
  const startY = point.y;
  let problem = "";
  // Try the whole way first, then three quarters, half and a quarter.
  for (const part of [1, 0.75, 0.5, 0.25]) {
    const spot = snapPoint(panelWall, pointName, {
      x: startX + (wanted.x - startX) * part,
      y: startY + (wanted.y - startY) * part
    });
    point.x = spot.x;
    point.y = spot.y;
    const newProblem = whyPointIsBad(panelWall, pointName);
    if (newProblem === "") {
      return problem;
    }
    if (problem === "") {
      problem = newProblem; // remember what stopped it from going the whole way
    }
  }
  point.x = startX; // nowhere on the way works, so it stays
  point.y = startY;
  return problem;
}

// Where a point really goes when you drop it here: on a close point of another
// panel (so the panels touch exactly), or else on the grid.
function snapPoint(panelWall, pointName, spot) {
  const y = isOnFloorSide(panelWall, pointName) ? 0 : spot.y;
  // The points of its own panels don't count: it can't sit on top of those.
  const ownPoints = [];
  for (const panel of panelWall.panels) {
    if (panel.points.includes(pointName)) {
      ownPoints.push(...panel.points);
    }
  }
  for (const [name, other] of Object.entries(panelWall.points)) {
    if (ownPoints.includes(name) === false && Math.hypot(other.x - spot.x, other.y - y) < pointSnapGap) {
      return { x: other.x, y: other.y };
    }
  }
  // Number(...toFixed(1)) turns 1.2000000001 into 1.2.
  return {
    x: Number((Math.round(spot.x / moveGrid) * moveGrid).toFixed(1)),
    y: Number((Math.round(y / moveGrid) * moveGrid).toFixed(1))
  };
}

// While you drag a point, which map spot is the mouse over? Gives back { x, y },
// or null if the laser misses. Moving a point can swing the panels attached
// after it, so we use the FIRST panel that has the point: that one holds still.
function pointSpotFromRay(panelWall, pointName, ray) {
  const panel = panelWall.panels.find(function (onePanel) {
    return onePanel.points.includes(pointName);
  });
  // Unfold the laser onto the flat map (like panelSpotFromRay in panels.js).
  const flatRay = ray.clone().applyMatrix4(foldPanels(panelWall, front)[panel.id].invert());
  const mapSheet = new THREE.Plane(new THREE.Vector3(0, 0, 1), -front); // the flat sheet z = front
  const hit = flatRay.intersectPlane(mapSheet, new THREE.Vector3());
  if (hit === null) {
    return null;
  }
  return { x: hit.x, y: hit.y };
}

// --- Adding and removing corners (step 5) ---

const fewestCorners = 3;
const mostCorners = 8;

// Can this side get a new corner in its middle? Not if it's a fold (a fold has
// to stay one straight line) or the side the first panel stands on.
function canAddCorner(panelWall, panel, sideNumber) {
  if (panel.points.length >= mostCorners) {
    return false;
  }
  if (panel.attachedTo === undefined && sideNumber === 0) {
    return false; // on the floor
  }
  const start = panelWall.points[panel.points[sideNumber]];
  const end = panelWall.points[panel.points[(sideNumber + 1) % panel.points.length]];
  const isLongEnough = Math.hypot(end.x - start.x, end.y - start.y) >= 2 * shortestSide;
  return isLongEnough && sidesOf(panel, panelWall)[sideNumber].isEdge;
}

// Add a corner in the middle of a side. Gives back the new point's name.
// (The side is still straight until you drag the new corner.)
function addCorner(panelWall, panelId, sideNumber) {
  const panel = findPanel(panelWall, panelId);
  const start = panelWall.points[panel.points[sideNumber]];
  const end = panelWall.points[panel.points[(sideNumber + 1) % panel.points.length]];
  const name = newName("p", Object.keys(panelWall.points));
  panelWall.points[name] = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  // splice(where, 0, name) puts the name into the list without taking any out.
  // It goes right after the side's first point, so the order stays right.
  panel.points.splice(sideNumber + 1, 0, name);
  return name;
}

// Why can't this corner be removed? Gives back a message, or "" if it can.
function whyCantRemoveCorner(panelWall, panelId, pointName) {
  const panel = findPanel(panelWall, panelId);
  if (panel.points.length <= fewestCorners) {
    return "A panel needs at least " + fewestCorners + " corners.";
  }
  if (panel.attachedTo === undefined && isOnFloorSide(panelWall, pointName)) {
    return "The first panel stands on this corner, so it can't be removed.";
  }
  // The two sides that meet at this corner: the one before it, and its own.
  const place = panel.points.indexOf(pointName);
  const sides = sidesOf(panel, panelWall);
  const sideBefore = sides[(place + sides.length - 1) % sides.length];
  if (sides[place].isEdge === false || sideBefore.isEdge === false) {
    return "This corner is on a fold, so it can't be removed.";
  }
  const cornersLeft = cornersOf(panelWall, panel).filter(function (corner, i) {
    return i !== place;
  });
  return whyShapeIsBad(cornersLeft); // like a corner that gets too sharp
}

// Remove a corner: the corners next to it are joined by a straight side.
function removeCorner(panelWall, panelId, pointName) {
  const panel = findPanel(panelWall, panelId);
  panel.points = panel.points.filter(function (name) {
    return name !== pointName;
  });
  deleteUnusedPoints(panelWall); // (another panel might still use it)
}

// --- Deleting a panel ---

// This panel's id, and the ids of every panel attached after it. (A panel is
// always later in the list than the one it's attached to, so once is enough.)
function panelAndAttached(panelWall, panelId) {
  const ids = [panelId];
  for (const panel of panelWall.panels) {
    if (ids.includes(panel.attachedTo)) {
      ids.push(panel.id);
    }
  }
  return ids;
}

// Delete a panel and everything attached after it (or it would float).
function deletePanel(panelWall, panelId) {
  const goneIds = panelAndAttached(panelWall, panelId);
  panelWall.panels = panelWall.panels.filter(function (panel) {
    return goneIds.includes(panel.id) === false;
  });
  deleteUnusedPoints(panelWall);
}

// Throw away the points no panel uses any more.
function deleteUnusedPoints(panelWall) {
  for (const name of Object.keys(panelWall.points)) {
    const isUsed = panelWall.panels.some(function (panel) {
      return panel.points.includes(name);
    });
    if (isUsed === false) {
      delete panelWall.points[name];
    }
  }
}

// --- Problems ---

// Panels that can't be right: under the floor, or going through another panel.
// Gives back a list of their ids.
function findBadPanels(panelWall) {
  const folded = foldedPanelsOf(panelWall, front);
  const badIds = [];
  for (const panel of folded) {
    const isUnderFloor = panel.sides.some(function (side) {
      return realSpot(panel, side.x, side.y).y < -0.1; // (a tiny bit doesn't matter)
    });
    const goesThrough = folded.some(function (other) {
      return other !== panel && (sidesGoThrough(panel, other) || sidesGoThrough(other, panel));
    });
    if (isUnderFloor || goesThrough) {
      badIds.push(panel.id);
    }
  }
  return badIds;
}

function realSpot(folded, x, y) {
  return new THREE.Vector3(x, y, front).applyMatrix4(folded.matrix);
}

// Does the first panel go through the second one? We unfold the first panel's
// sides back onto the second one's flat map. There, the second panel is at
// z = front, so a side that crosses it has one end in front and one behind.
function sidesGoThrough(first, second) {
  const crossings = [];
  for (let i = 0; i < first.sides.length; i = i + 1) {
    const nextSide = first.sides[(i + 1) % first.sides.length];
    const start = realSpot(first, first.sides[i].x, first.sides[i].y).applyMatrix4(second.unfold);
    const end = realSpot(first, nextSide.x, nextSide.y).applyMatrix4(second.unfold);
    const startOut = start.z - front;
    const endOut = end.z - front;
    // One end has to be behind it, and the other in front of it (or right on it).
    if (Math.min(startOut, endOut) > -0.02 || Math.max(startOut, endOut) < -0.001) {
      continue;
    }
    crossings.push(start.lerp(end, startOut / (startOut - endOut)));
  }
  // The panel cuts through along the line between its two crossings. Its ends
  // could be right on the second panel's sides, so check its middle too.
  if (crossings.length === 2) {
    crossings.push(crossings[0].clone().lerp(crossings[1], 0.5));
  }
  return crossings.some(function (crossing) {
    return howFarOutside(second, crossing.x, crossing.y) < -0.02; // (only touching at the sides is fine)
  });
}

// Cracks: places where two panels touch on the flat map, but not in the real
// world, because they're folded different ways. Gives back a list of
// [real spot, real spot] lines to draw.
const crackPieces = 20; // each side is checked in this many pieces
const smallestCrack = 0.05;

function findCracks(panelWall) {
  const folded = foldedPanelsOf(panelWall, front);
  const lines = [];
  for (const panel of folded) {
    for (let i = 0; i < panel.sides.length; i = i + 1) {
      const side = panel.sides[i];
      if (side.isEdge === false) {
        continue; // a fold: another panel is attached here
      }
      const next = panel.sides[(i + 1) % panel.sides.length];
      for (let piece = 0; piece < crackPieces; piece = piece + 1) {
        const start = { x: side.x + (next.x - side.x) * piece / crackPieces, y: side.y + (next.y - side.y) * piece / crackPieces };
        const end = { x: side.x + (next.x - side.x) * (piece + 1) / crackPieces, y: side.y + (next.y - side.y) * (piece + 1) / crackPieces };
        // A spot just past the middle of this piece. Is it on another panel?
        const x = (start.x + end.x) / 2 - side.inX * 0.01;
        const y = (start.y + end.y) / 2 - side.inY * 0.01;
        const isCrack = folded.some(function (other) {
          return other !== panel && howFarOutside(other, x, y) < 0 &&
            realSpot(other, x, y).distanceTo(realSpot(panel, x, y)) > smallestCrack;
        });
        if (isCrack) {
          lines.push([realSpot(panel, start.x, start.y), realSpot(panel, end.x, end.y)]);
        }
      }
    }
  }
  return lines;
}

// How much a panel really leans, in words.
function leanText(panelWall, panelId) {
  const out = new THREE.Vector3(0, 0, 1).transformDirection(foldPanels(panelWall, front)[panelId]);
  const lean = Math.round(-Math.asin(Math.max(-1, Math.min(1, out.y))) * 180 / Math.PI);
  if (lean === 0) {
    return "straight up and down";
  }
  if (lean < 0) {
    return "a slab, leaning back " + -lean + "\u00b0";
  }
  return "an overhang, leaning out " + lean + "\u00b0";
}

// --- The helpers you see in the route maker ---

const pickedMaterial = new THREE.MeshBasicMaterial({ color: "gold", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
const badMaterial = new THREE.MeshBasicMaterial({ color: "red", transparent: true, opacity: 0.5, side: THREE.DoubleSide });
const crackMaterial = new THREE.MeshBasicMaterial({ color: "red" });
const helpers = [];     // everything drawn by showHelpers
const plusButtons = []; // just the + buttons, for clicks
const cornerDots = [];  // just the blue dots, for dragging
const smallDots = [];   // just the small dots, for pulling out a new corner
const rings = [];       // the rings you can drag (see addRing)

// A round button picture, drawn on a little hidden canvas: a green + or a
// plain blue dot.
function makeButtonMaterial(color, hasPlus) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const pen = canvas.getContext("2d");
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(32, 32, 30, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = "white";
  if (hasPlus) {
    pen.fillRect(14, 27, 36, 10);
    pen.fillRect(27, 14, 10, 36);
  }
  // A sprite always faces the camera. depthTest false: never hidden by a wall.
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthTest: false });
}
const plusMaterial = makeButtonMaterial("green", true);
const dotMaterial = makeButtonMaterial("royalblue", false);
const pickedDotMaterial = makeButtonMaterial("orange", false);
const smallDotMaterial = makeButtonMaterial("white", false);

function hideHelpers() {
  for (const helper of helpers) {
    scene.remove(helper);
    if (helper.isSprite !== true) {
      helper.geometry.dispose(); // (all sprites share one shape, so keep that)
    }
  }
  helpers.length = 0;
  plusButtons.length = 0;
  cornerDots.length = 0;
  smallDots.length = 0;
  rings.length = 0;
}

function addHelper(helper) {
  scene.add(helper);
  helpers.push(helper);
}

// Color one panel: a see-through sheet just in front of it.
function colorPanel(panelWall, panelId, material) {
  const outline = findPanel(panelWall, panelId).points.map(function (name) {
    return new THREE.Vector2(panelWall.points[name].x, panelWall.points[name].y);
  });
  const sheet = new THREE.ShapeGeometry(new THREE.Shape(outline));
  sheet.translate(0, 0, front + 0.01);
  sheet.applyMatrix4(foldPanels(panelWall, front)[panelId]);
  addHelper(new THREE.Mesh(sheet, material));
}

// Draw the helpers. pickedId is the picked panel, and pickedPoint is the picked
// corner's point (null = none).
const plusDistance = 0.3; // how far outside its side each + is

function showHelpers(panelWall, pickedId, pickedPoint) {
  hideHelpers();
  for (const id of findBadPanels(panelWall)) {
    colorPanel(panelWall, id, badMaterial);
  }
  for (const [start, end] of findCracks(panelWall)) {
    const tube = new THREE.TubeGeometry(new THREE.LineCurve3(start, end), 1, 0.03, 6);
    addHelper(new THREE.Mesh(tube, crackMaterial));
  }
  if (pickedId === null) {
    return;
  }

  colorPanel(panelWall, pickedId, pickedMaterial);
  // A + next to each side that has room for another panel, and a small white dot
  // on each side that can get a new corner (step 5).
  const panel = findPanel(panelWall, pickedId);
  const matrix = foldPanels(panelWall, front)[pickedId];
  const sides = sidesOf(panel, panelWall);
  for (let i = 0; i < panel.points.length; i = i + 1) {
    const start = panelWall.points[panel.points[i]];
    const end = panelWall.points[panel.points[(i + 1) % panel.points.length]];
    const middleX = (start.x + end.x) / 2;
    const middleY = (start.y + end.y) / 2;
    if (roomForPanel(panelWall, panel, i) !== null) {
      // (inX and inY point into the panel, so minus goes outside.)
      const plus = addButton(plusMaterial, 0.35,
        middleX - sides[i].inX * plusDistance, middleY - sides[i].inY * plusDistance, matrix);
      plus.userData.sideNumber = i;
      plusButtons.push(plus);
    }
    if (canAddCorner(panelWall, panel, i)) {
      const smallDot = addButton(smallDotMaterial, 0.18, middleX, middleY, matrix);
      smallDot.userData.splitSide = i;
      smallDots.push(smallDot);
    }
  }
  addPanelRings(panelWall, panel, matrix);
  // A blue dot on each corner, to drag (step 4). The picked one is orange.
  for (const name of panel.points) {
    const point = panelWall.points[name];
    const dot = addButton(name === pickedPoint ? pickedDotMaterial : dotMaterial, 0.25, point.x, point.y, matrix);
    dot.userData.pointName = name;
    cornerDots.push(dot);
  }
}

// The two rings around the middle of the picked panel or loose piece. Dragging
// one turns the piece like a wheel (see startRingDrag in maker.js).
//   purple: tips it toward you or away from you (the x axis)
//   blue:   turns it left or right (the y axis)
// A panel attached on the top folds by tipping, but one attached on the left or
// right folds by turning. So which ring folds a panel depends on its side.
// Only the half in front of its own panel is there, and other panels can hide it too.
// (transparent: drawn after the yellow)
const tipRingMaterial = new THREE.MeshBasicMaterial({ color: "purple", transparent: true });
const turnRingMaterial = new THREE.MeshBasicMaterial({ color: "blue", transparent: true });
const gripMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false });
const ringPart = 0.75;     // how much of the way from the middle to the closest side
const smallestRing = 0.4;
const ringThickness = 0.045;
const gripThickness = 0.1;

// Draw one ring round the real spot "middle". axis (1 long) is the line it turns
// round, like a wheel's axle, and out is the arrow straight out of the panel. kind
// is "fold", "turn", "tip piece" or "turn piece".
function addRing(kind, material, middle, axis, radius, out) {
  // Which half is in front of the panel? The one that goes furthest out. (A panel
  // that lies flat inside its ring has no front half, so then it's the whole ring.)
  const frontArrow = out.clone().addScaledVector(axis, -out.dot(axis));
  const isFlatInRing = frontArrow.length() < 0.1;
  if (isFlatInRing) {
    frontArrow.set(1, 0, 0).addScaledVector(axis, -axis.x); // any way along the ring is fine
  }
  frontArrow.normalize();
  const howMuch = isFlatInRing ? 2 * Math.PI : Math.PI; // the whole way round, or half

  const shape = new THREE.TorusGeometry(radius, ringThickness, 8, 64, howMuch);
  // The grip is a fatter ring you can't see, so it's easy to grab.
  const grip = new THREE.TorusGeometry(radius, gripThickness, 8, 64, howMuch);

  // These shapes turn round z and go from x over y. Turn them so z becomes the
  // axis, and y the front.
  const turned = new THREE.Matrix4().makeBasis(frontArrow.clone().cross(axis), frontArrow, axis);
  const parts = [[shape, material], [grip, gripMaterial]].map(function ([ring, itsMaterial]) {
    ring.applyMatrix4(turned);
    ring.translate(middle.x, middle.y, middle.z);
    const part = new THREE.Mesh(ring, itsMaterial);
    part.renderOrder = 2; // drawn last, on top of the buttons
    addHelper(part);
    return part;
  });
  rings.push({ kind: kind, middle: middle, axis: axis, radius: radius, grip: parts[1] });
}

// The middle of a panel: the average of its corners, on the flat map.
function middleOf(corners) {
  const middle = { x: 0, y: 0 };
  for (const corner of corners) {
    middle.x = middle.x + corner.x / corners.length;
    middle.y = middle.y + corner.y / corners.length;
  }
  return middle;
}

// How big should a panel's rings be? A bit smaller than the panel, so they don't
// cover its dots and + buttons.
function ringSize(panelWall, panel, middle) {
  const distances = sidesOf(panel, panelWall).map(function (side) {
    return (middle.x - side.x) * side.inX + (middle.y - side.y) * side.inY;
  });
  return Math.max(smallestRing, Math.min(...distances) * ringPart);
}

function addPanelRings(panelWall, panel, matrix) {
  const corners = cornersOf(panelWall, panel);
  const middle = middleOf(corners);
  const radius = ringSize(panelWall, panel, middle);
  const realMiddle = new THREE.Vector3(middle.x, middle.y, front).applyMatrix4(matrix);
  const out = new THREE.Vector3(0, 0, 1).transformDirection(matrix);

  // One ring folds the panel round the side it's attached by (its first side), so
  // that ring's axis goes the same way as the side.
  const [start, end] = corners;
  const isOnTheSide = Math.abs(end.y - start.y) > Math.abs(end.x - start.x); // attached on the left or right
  const side = new THREE.Vector3(end.x - start.x, end.y - start.y, 0).transformDirection(matrix);
  addRing("fold", isOnTheSide ? turnRingMaterial : tipRingMaterial, realMiddle, side, radius, out);

  // The other ring turns it the other way (see turns.js). The first panel turns
  // round a line that goes straight up and down.
  const isFirst = panel.attachedTo === undefined;
  const otherAxis = isFirst ? new THREE.Vector3(0, -1, 0) : side.clone().cross(out);
  addRing("turn", isOnTheSide ? tipRingMaterial : turnRingMaterial, realMiddle, otherAxis, radius, out);
}

// The two rings on a loose piece. It tips round its own left-right line, and turns
// round a line that goes straight up and down, both through its first panel's middle.
function showPieceRings(piece) {
  const matrix = new THREE.Matrix4().fromArray(piece.matrix);
  const panel = piece.panelWall.panels[0];
  const middle = middleOf(cornersOf(piece.panelWall, panel));
  const radius = ringSize(piece.panelWall, panel, middle);
  const realMiddle = new THREE.Vector3(middle.x, middle.y, front).applyMatrix4(matrix);
  const right = new THREE.Vector3(1, 0, 0).transformDirection(matrix);
  const out = new THREE.Vector3(0, 0, 1).transformDirection(matrix);
  addRing("tip piece", tipRingMaterial, realMiddle, right, radius, out);
  addRing("turn piece", turnRingMaterial, realMiddle, new THREE.Vector3(0, -1, 0), radius, out);
}

// Did this laser hit a ring? Gives back { ring, spot }: the ring (see addRing) and
// the spot that was hit, or null if it missed. The grips are fat, so where the
// rings cross it can hit both. Then it's the ring you aimed at best. You can't grab
// a part you can't see: wallDistance is how far away the closest panel is.
function ringUnderLaser(raycaster, wallDistance) {
  const hits = raycaster.intersectObjects(rings.map(function (ring) { return ring.grip; }));
  let best = null; // (hits are sorted: the closest to you comes first)
  for (const hit of hits) {
    const ring = rings.find(function (one) { return one.grip === hit.object; });
    // The closest spot right on the thin ring, and how far the laser missed it.
    const arrow = hit.point.clone().sub(ring.middle);
    arrow.addScaledVector(ring.axis, -arrow.dot(ring.axis)).setLength(ring.radius);
    const spot = ring.middle.clone().add(arrow);
    const missedBy = raycaster.ray.distanceToPoint(spot);
    if (spot.distanceTo(raycaster.ray.origin) > wallDistance + ringThickness) {
      continue; // it's behind a panel
    }
    if (best === null || missedBy < best.missedBy - 0.03) { // (0.03: about the same, so keep the closer one)
      best = { ring: ring, spot: spot, missedBy: missedBy };
    }
  }
  return best;
}

// Put a round button at a map spot on the picked panel.
function addButton(material, size, x, y, matrix) {
  const button = new THREE.Sprite(material);
  button.position.set(x, y, front + 0.05).applyMatrix4(matrix);
  button.scale.set(size, size, 1);
  button.renderOrder = 1; // drawn after the walls
  addHelper(button);
  return button;
}

// Which side's + did this laser hit? Gives back the side's number, or null.
function plusUnderLaser(raycaster) {
  const hits = raycaster.intersectObjects(plusButtons);
  if (hits.length === 0) {
    return null;
  }
  return hits[0].object.userData.sideNumber;
}

// Which corner's dot did it hit? Gives back the point's name, or null.
function dotUnderLaser(raycaster) {
  const hits = raycaster.intersectObjects(cornerDots);
  if (hits.length === 0) {
    return null;
  }
  return hits[0].object.userData.pointName;
}

// Which side's small white dot did it hit? Gives back the side's number, or null.
function smallDotUnderLaser(raycaster) {
  const hits = raycaster.intersectObjects(smallDots);
  if (hits.length === 0) {
    return null;
  }
  return hits[0].object.userData.splitSide;
}

export {
  canAddCorner, addCorner, removeCorner, whyCantRemoveCorner, smallDotUnderLaser,
  movePoint, pointSpotFromRay, dotUnderLaser, onePanelWall, findPanel, attachPanel, panelAndAttached, deletePanel, findBadPanels, findCracks, leanText,
  showHelpers, showPieceRings, hideHelpers, plusUnderLaser, ringUnderLaser,
  newName, nameForPoint, cornersOf, overlapsAPanel, whyShapeIsBad, whyPointIsBad
};
