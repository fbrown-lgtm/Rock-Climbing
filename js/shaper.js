// shaper.js: changing a wall made of connected panels (panel editor, step 3).
// The top half changes the wall's data (see panels.js for what's in it), and
// the bottom half draws the helpers you see in the route maker: the yellow
// panel you picked, its + buttons, and red for anything that's wrong.

import * as THREE from "three";
import { scene } from "./scene.js";
import { foldPanels, foldedPanelsOf, howFarOutside } from "./panels.js";

const front = 0.15; // how far out the front of the wall is, on the flat map

// The wall a new panel draft starts with: one square panel on the floor.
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
    const others = panel.points.map(function (name) {
      return panelWall.points[name];
    });
    // Two shapes without dents are apart if you can draw a straight line
    // between them, and if you can, it can always go along one of their sides.
    return hasGapSide(corners, others) === false && hasGapSide(others, corners) === false;
  });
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
  // Throw away the points no panel uses any more.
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

// The + picture, drawn on a little hidden canvas.
function makePlusMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "green";
  pen.beginPath();
  pen.arc(32, 32, 30, 0, 2 * Math.PI);
  pen.fill();
  pen.fillStyle = "white";
  pen.fillRect(14, 27, 36, 10);
  pen.fillRect(27, 14, 10, 36);
  // A sprite always faces the camera. depthTest false: never hidden by a wall.
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), depthTest: false });
}
const plusMaterial = makePlusMaterial();

function hideHelpers() {
  for (const helper of helpers) {
    scene.remove(helper);
    if (helper.isSprite !== true) {
      helper.geometry.dispose(); // (all sprites share one shape, so keep that)
    }
  }
  helpers.length = 0;
  plusButtons.length = 0;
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

// Draw the helpers. pickedId is the picked panel (null = none).
function showHelpers(panelWall, pickedId) {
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
  // A + on each side that has room for another panel.
  const panel = findPanel(panelWall, pickedId);
  const matrix = foldPanels(panelWall, front)[pickedId];
  for (let i = 0; i < panel.points.length; i = i + 1) {
    if (roomForPanel(panelWall, panel, i) === null) {
      continue;
    }
    const start = panelWall.points[panel.points[i]];
    const end = panelWall.points[panel.points[(i + 1) % panel.points.length]];
    const plus = new THREE.Sprite(plusMaterial);
    plus.position.set((start.x + end.x) / 2, (start.y + end.y) / 2, front + 0.05).applyMatrix4(matrix);
    plus.scale.set(0.35, 0.35, 1);
    plus.renderOrder = 1; // drawn after the walls
    plus.userData.sideNumber = i;
    addHelper(plus);
    plusButtons.push(plus);
  }
}

// Which side's + did this laser hit? Gives back the side's number, or null.
function plusUnderLaser(raycaster) {
  const hits = raycaster.intersectObjects(plusButtons);
  if (hits.length === 0) {
    return null;
  }
  return hits[0].object.userData.sideNumber;
}

export {
  onePanelWall, findPanel, attachPanel, panelAndAttached, deletePanel, findBadPanels, findCracks, leanText,
  showHelpers, hideHelpers, plusUnderLaser
};
