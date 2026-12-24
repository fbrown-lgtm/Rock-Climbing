// panels.js: walls made of connected panels. (The older way, in wall.js,
// stacks panels one on top of the other. Here a panel can be attached to ANY
// side of another panel.)
//
// Think of a cardboard box unfolded on a table. That flat shape is the MAP:
// every panel is drawn on it, and x and y say where things are. Then each
// panel gets folded up along the side where it's attached.
//
// A panel wall has two parts:
//   points: named spots on the map, like  a: { x: -1.5, y: 0 }
//   panels: a list, like
//     { id: "main",  points: ["a", "b", "c", "d"], angle: 0 }
//     { id: "right", points: ["c", "b", "e", "f"], angle: 45, attachedTo: "main" }
//
// points     - the panel's points, going round it counterclockwise (the
//              opposite way to a clock's hands). The FIRST TWO are the side
//              it folds along. Two panels that use the same point share it,
//              so moving that point changes both of them.
// attachedTo - the panel it's folded from. The first panel has none: it folds
//              along the floor instead.
// angle      - how far it's folded, in degrees, compared to the panel it's
//              attached to: 0 is flat, above 0 comes toward the climber, and
//              below 0 goes away.
// A panel must come later in the list than the panel it's attached to.

import * as THREE from "three";

// (polygonOffset draws the panels as if they were a tiny bit further away, so
// the lines on their edges always show instead of flickering.)
const panelMaterial = new THREE.MeshStandardMaterial({
  color: "tan", polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
});
// Dark lines round each panel, so you can see where one ends and the next starts.
const outlineMaterial = new THREE.LineBasicMaterial({ color: "#3b2a14" });

// Work out how each panel moves from the map to its real place. Gives back
// an object like { main: matrix, right: matrix }. A matrix is a recipe for
// moving things: give it a spot on the map, and it gives back the real spot.
// frontZ is how far out the front of the flat wall is (panels fold there).
function foldPanels(panelWall, frontZ) {
  const matrices = {};
  for (const panel of panelWall.panels) {
    const start = panelWall.points[panel.points[0]]; // the two ends of the side it folds along
    const end = panelWall.points[panel.points[1]];
    const hingeSpot = new THREE.Vector3(start.x, start.y, frontZ);
    const hingeDirection = new THREE.Vector3(end.x - start.x, end.y - start.y, 0).normalize();
    const angle = panel.angle * Math.PI / 180; // degrees to radians

    // Turn round the hinge. A turn always goes round the spot (0, 0, 0), so:
    // slide the hinge there, turn, then slide it back. (Matrices are written
    // backwards: the last one here happens first.)
    const fold = new THREE.Matrix4().makeTranslation(hingeSpot);
    fold.multiply(new THREE.Matrix4().makeRotationAxis(hingeDirection, angle));
    fold.multiply(new THREE.Matrix4().makeTranslation(hingeSpot.clone().negate()));

    // Then do whatever the panel it's attached to does. That's why tilting
    // one panel also swings everything attached after it.
    if (panel.attachedTo !== undefined) {
      fold.premultiply(matrices[panel.attachedTo]);
    }
    matrices[panel.id] = fold;
  }
  return matrices;
}

// --- The panel wall you're climbing ---
// buildWall (wall.js) calls usePanelWall with the route's panel wall, or with
// null for an older wall. Then wall.js asks the functions below where things
// are. foldedPanels has one entry for each panel:
//   { id, matrix, unfold, out, sides }
// matrix - moves a spot from the map to its real place
// unfold - the other way round: from the real place back to the map
// out    - the arrow straight out from the panel's front, in the real world
// sides  - one for each side: a spot on it (x, y), the arrow pointing into
//          the panel (inX, inY), and isEdge: true if no panel is attached there
let foldedPanels = [];

function usePanelWall(panelWall, frontZ) {
  foldedPanels = [];
  if (panelWall !== null) {
    foldedPanels = foldedPanelsOf(panelWall, frontZ);
  }
}

// Fold a panel wall up, and give back that list.
function foldedPanelsOf(panelWall, frontZ) {
  const matrices = foldPanels(panelWall, frontZ);
  return panelWall.panels.map(function (panel) {
    const matrix = matrices[panel.id];
    return {
      id: panel.id,
      matrix: matrix,
      unfold: matrix.clone().invert(),
      out: new THREE.Vector3(0, 0, 1).transformDirection(matrix),
      sides: sidesOf(panel, panelWall)
    };
  });
}

function panelWallIsOn() {
  return foldedPanels.length > 0;
}

// A panel's sides, going round it.
function sidesOf(panel, panelWall) {
  const sides = [];
  for (let i = 0; i < panel.points.length; i = i + 1) {
    const startName = panel.points[i];
    const endName = panel.points[(i + 1) % panel.points.length]; // after the last point comes the first
    const start = panelWall.points[startName];
    const end = panelWall.points[endName];
    const length = Math.hypot(end.x - start.x, end.y - start.y);

    // Is it a fold? Either this panel is attached here, or another is.
    const isOwnFold = i === 0 && panel.attachedTo !== undefined;
    const isOthersFold = panelWall.panels.some(function (other) {
      return other.attachedTo === panel.id &&
        other.points.slice(0, 2).includes(startName) && other.points.slice(0, 2).includes(endName);
    });
    sides.push({
      x: start.x,
      y: start.y,
      // The points go counterclockwise, so the panel is always on the left
      // of its side: the side's own direction, turned a quarter turn left.
      inX: -(end.y - start.y) / length,
      inY: (end.x - start.x) / length,
      isEdge: isOwnFold === false && isOthersFold === false
    });
  }
  return sides;
}

// How far inside a side this map spot is (below 0: outside it).
function insideSide(side, x, y) {
  return (x - side.x) * side.inX + (y - side.y) * side.inY;
}

// How far outside a panel this map spot is. Below 0 means it's on the panel:
// -0.3 is 0.3 in from the closest side. A spot is on the panel only if it's
// inside EVERY side, so the worst side decides. (That works because panels
// have no dents.)
function howFarOutside(folded, x, y) {
  let outside = -Infinity;
  for (const side of folded.sides) {
    outside = Math.max(outside, -insideSide(side, x, y));
  }
  return outside;
}

// The panel a map spot is on, or the closest one if it's off the wall.
function panelUnder(x, y) {
  let closest = null;
  let leastOutside = Infinity;
  for (const folded of foldedPanels) {
    const outside = howFarOutside(folded, x, y);
    if (outside < leastOutside) {
      leastOutside = outside;
      closest = folded;
    }
  }
  return closest;
}

function isOnPanels(x, y) {
  // (0.001 of wiggle room for tiny rounding errors.)
  return howFarOutside(panelUnder(x, y), x, y) <= 0.001;
}

// The id of the panel at this map spot, or null if it's off the wall.
function panelIdAt(x, y) {
  if (isOnPanels(x, y) === false) {
    return null;
  }
  return panelUnder(x, y).id;
}

// A map spot's real 3D spot. z is how far out from the wall it is.
function panelPointAt(x, y, z, frontZ) {
  const own = panelUnder(x, y);
  if (z <= frontZ && howFarOutside(own, x, y) <= 0) {
    return new THREE.Vector3(x, y, z).applyMatrix4(own.matrix); // on the wall, or inside it
  }

  // The spot right behind it, on the wall's front. The body can be over a gap
  // between panels (its spot is between the hands and feet). There it's a mix
  // of where each panel would put it, and the closest panels count the most.
  const front = new THREE.Vector3(x, y, frontZ);
  const spot = new THREE.Vector3();
  if (howFarOutside(own, x, y) <= 0) {
    spot.copy(front).applyMatrix4(own.matrix);
  } else {
    let total = 0;
    for (const folded of foldedPanels) {
      const weight = 1 / howFarOutside(folded, x, y) ** 4;
      spot.addScaledVector(front.clone().applyMatrix4(folded.matrix), weight);
      total = total + weight;
    }
    spot.divideScalar(total);
  }
  // Then go out from the wall.
  return spot.addScaledVector(smoothOutAt(x, y), z - frontZ);
}

// Which way is "out" for something that sticks out from the wall, like the
// body? In the middle of a panel, it's the panel's own "out". Within foldBlend
// of another panel it's a mix, so the body turns smoothly across a fold
// instead of jumping.
const foldBlend = 0.4;

function smoothOutAt(x, y) {
  const mixed = new THREE.Vector3();
  for (const folded of foldedPanels) {
    const near = Math.max(0, howFarOutside(folded, x, y) + foldBlend);
    const weight = 1 / (near * near + 0.001); // closer counts more (0.001: never divide by 0)
    mixed.addScaledVector(folded.out, weight);
  }
  return mixed.normalize();
}

// How much the wall leans at a map spot, in radians: below 0 is a slab, above
// 0 an overhang. The more its "out" arrow points down, the more it overhangs.
function panelLeanAt(x, y) {
  return -Math.asin(Math.max(-1, Math.min(1, panelUnder(x, y).out.y)));
}

// How far round the wall is turned at a map spot, in radians: 0 faces
// straight out, and above 0 faces more to the left.
function panelTurnAt(x, y) {
  const out = panelUnder(x, y).out;
  return Math.atan2(-out.x, out.z);
}

// For clicking and dragging: where does this laser (ray) hit the wall, or a
// sheet z out from it? Puts the map spot in "target" and gives it back, or
// gives back null if it misses. Each panel is easy to check on the map, where
// it's flat, so we unfold the laser instead of folding the panel.
function panelSpotFromRay(ray, z, target) {
  let best = null;
  for (const folded of foldedPanels) {
    const flatRay = ray.clone().applyMatrix4(folded.unfold);
    const distance = (z - flatRay.origin.z) / flatRay.direction.z; // how far along the laser
    if (Number.isFinite(distance) === false || distance <= 0) {
      continue; // it goes along the sheet, or away from it
    }
    const hit = flatRay.at(distance, new THREE.Vector3());
    // Next to a panel counts too (then the cube stops at the wall's edge). But
    // a hit ON a panel always wins, and then the closest one to the camera.
    const outside = Math.max(0, howFarOutside(folded, hit.x, hit.y));
    if (best === null || outside < best.outside || (outside === best.outside && distance < best.distance)) {
      best = { outside: outside, distance: distance, hit: hit };
    }
  }
  if (best === null) {
    return null;
  }
  return target.set(best.hit.x, best.hit.y, z);
}

// Keep a cube on the wall, at least "gap" from its edges. (Folds aren't
// edges: you can go right over them.) Changes the spot, and gives back true
// if it had to move.
function keepOnPanels(spot, gap) {
  let closest = null;
  let shortest = Infinity;
  for (const folded of foldedPanels) {
    const moved = pushOntoPanel(folded, spot, gap);
    const distance = Math.hypot(moved.x - spot.x, moved.y - spot.y);
    if (distance < shortest) {
      shortest = distance;
      closest = moved;
    }
  }
  if (shortest < 0.001) {
    return false; // it was fine already
  }
  spot.x = closest.x;
  spot.y = closest.y;
  return true;
}

// Push a spot in from every side it's outside of. Being pushed in from one
// side can put it outside another, so go round a few times.
function pushOntoPanel(folded, spot, gap) {
  const moved = { x: spot.x, y: spot.y };
  for (let round = 0; round < 20; round = round + 1) {
    for (const side of folded.sides) {
      const room = side.isEdge ? gap : 0;
      const tooFar = room - insideSide(side, moved.x, moved.y);
      if (tooFar > 0) {
        moved.x = moved.x + side.inX * tooFar;
        moved.y = moved.y + side.inY * tooFar;
      }
    }
  }
  return moved;
}

// Keep a real 3D spot (the camera, or part of the body) out of the panels. If
// it's in line with a panel and less than "clearance" in front of it, or up to
// "deepest" behind it, this gives back the arrow that pushes it out.
// Otherwise it gives back null.
function pushFromPanels(spot, clearance, deepest, frontZ) {
  const moved = spot.clone();
  for (const folded of foldedPanels) {
    const onMap = moved.clone().applyMatrix4(folded.unfold);
    const outAmount = onMap.z - frontZ;
    const isInLine = howFarOutside(folded, onMap.x, onMap.y) <= 0;
    if (isInLine && outAmount < clearance && outAmount > -deepest) {
      moved.addScaledVector(folded.out, clearance - outAmount);
    }
  }
  if (moved.equals(spot)) {
    return null;
  }
  return moved.sub(spot);
}

// Make the 3D shapes for a panel wall. Gives back a list of them (wall.js
// adds them to the scene).
function makePanelMeshes(panelWall, frontZ, thickness) {
  const matrices = foldPanels(panelWall, frontZ);
  const meshes = [];
  for (const panel of panelWall.panels) {
    // Draw the panel's outline on the flat map...
    const outline = new THREE.Shape(panel.points.map(function (name) {
      const point = panelWall.points[name];
      return new THREE.Vector2(point.x, point.y);
    }));
    // ...give it a thickness, so it's a solid board with its front at frontZ...
    const board = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
    board.translate(0, 0, frontZ - thickness);
    // ...then fold it into place.
    board.applyMatrix4(matrices[panel.id]);

    const mesh = new THREE.Mesh(board, panelMaterial);
    mesh.userData.panelId = panel.id; // remember which panel this is
    meshes.push(mesh);
    meshes.push(new THREE.LineSegments(new THREE.EdgesGeometry(board), outlineMaterial));
  }
  return meshes;
}

export {
  foldPanels, makePanelMeshes, usePanelWall, panelWallIsOn, isOnPanels, panelPointAt, panelLeanAt, panelTurnAt,
  panelSpotFromRay, keepOnPanels, pushFromPanels, foldedPanelsOf, howFarOutside, panelIdAt
};
