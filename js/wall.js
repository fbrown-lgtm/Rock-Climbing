// wall.js: the climbing wall (steps 33 and 34). A wall is a stack of flat
// panels, one on top of the other. Each panel can be tipped at an angle:
//   angle 0        - straight up and down
//   angle below 0  - a slab: leans back, away from the climber
//   angle above 0  - an overhang: leans out, over the climber
// A route can list its panels from the bottom up, like:
//   wallPanels: [{ height: 3, angle: 0 }, { height: 4, angle: 30 }]
// A route without wallPanels gets one straight panel 10 tall.
//
// "Flat wall, bent picture" (step 34): the game rules all work on a FLAT,
// unfolded wall. There, y means how far up the wall's SURFACE a spot is,
// and z means how far out from the wall it is (holds 0.15, cubes 0.35,
// body 0.5). wallPoint() turns a flat spot into the real 3D spot on the
// bent wall, so things can be drawn there.
//
// Worlds (step 38): a world is one long strip of wall, with every climb of
// that world in its own lane, side by side. The climb you're on is always in
// the middle (x = 0), and the others are to its left and right. Each lane has
// its own panels, so a bent climb can sit next to a straight one.
// The game rules only ever see YOUR lane; the others are just for looks.
//
// Corners (step 49): a route can also have
//   rightCorner: { x: 0.5, angle: 90 }
// That's a fold going straight up the wall at flat x = 0.5. Everything to
// the right of it swings out toward the climber, like a book opened partway.
// angle is how open the corner is: 180 is flat, 90 is square like a room.
// Amy: a leftCorner works the same way for the part LEFT of its fold, and a
// route can have both (then you climb inside a three-sided box).
// (A route saved with the first version's "corner" gets it as a rightCorner.)

import * as THREE from "three";
import { scene } from "./scene.js";
import { game, allRoutes } from "./state.js";
import { worlds } from "./worlds.js";

const wallWidth = 6;        // left to right (x from -3 to 3) for a climb on its own
const laneWidth = 3;        // each climb's lane in a world strip
const joinWidth = 0.4;      // the bent strip that joins two lanes (part of each lane's 3)
const joinSteps = 80;       // how many little pieces the joining strip is made of
const wallThickness = 0.3;
const frontDepth = wallThickness / 2; // on the flat wall, the front face is at z = 0.15
const plainWall = [{ height: 10, angle: 0 }];

const wallMaterial = new THREE.MeshStandardMaterial({ color: "tan" });
// The joining strip between two lanes: a bit darker, so you can still see
// where one climb ends. DoubleSide: it's a thin sheet, seen from both sides.
const joinMaterial = new THREE.MeshStandardMaterial({ color: "#a8875a", side: THREE.DoubleSide });
const panelMeshes = []; // every panel, join strip and sign in the scene, so we can remove them later

// Your lane: how far the climber may go to each side of x = 0.
// Changed by buildWall (half of laneWidth, or of wallWidth for a lone climb).
let laneHalfWidth = wallWidth / 2;

// Every lane of the strip, from left to right, like
//   { route, centerX, panels }
// centerX is the middle of the lane (yours is 0), and panels is that
// lane's own panel layout (from layOutPanels).
let lanes = [];

// Where each panel is, worked out by layOutPanels. Each one is like
//   { startY, height, tilt, frontY, frontZ }
// startY        - how far up the wall's surface the panel starts (flat y)
// tilt          - its angle in radians
// frontY/frontZ - the real 3D spot of the bottom edge of its FRONT face.
//                 The panels join at their front faces, so there are no gaps.
let panels = [];

// Work out where each panel goes. Each panel starts where the one below ends.
function layOutPanels(panelList) {
  const laidOut = [];
  let startY = 0;      // flat: distance up the surface
  let frontY = 0;      // real height of this panel's bottom front edge
  let frontZ = frontDepth;
  for (const panel of panelList) {
    const tilt = panel.angle * Math.PI / 180; // degrees to radians
    laidOut.push({ startY: startY, height: panel.height, tilt: tilt, frontY: frontY, frontZ: frontZ });
    // Tipping the panel by "tilt" moves its top up by height * cos(tilt)
    // and out toward the climber by height * sin(tilt).
    startY = startY + panel.height;
    frontY = frontY + panel.height * Math.cos(tilt);
    frontZ = frontZ + panel.height * Math.sin(tilt);
  }
  return laidOut;
}
panels = layOutPanels(plainWall); // so wallPoint works before the first buildWall

// A route's panels from the bottom up (a plain wall if it doesn't say).
function panelsOf(route) {
  let laidOut = layOutPanels(plainWall);
  if (route.wallPanels !== undefined) {
    laidOut = layOutPanels(route.wallPanels);
  }
  // Step 49: the list also remembers the route's corners, if it has any.
  // Each one is like { x, turn, direction }: turn is how far the part
  // outside the fold swings round (0 for flat, a quarter turn for a square
  // corner), and direction is 1 for a right corner, -1 for a left one.
  // A left corner turns the other way round, so its turn is below 0.
  const corners = [];
  const left = route.leftCorner;
  const right = route.rightCorner || route.corner; // "corner" = an old right corner
  if (left !== undefined && left.angle < 180) {
    corners.push({ x: left.x, turn: -(180 - left.angle) * Math.PI / 180, direction: -1 });
  }
  if (right !== undefined && right.angle < 180) {
    corners.push({ x: right.x, turn: (180 - right.angle) * Math.PI / 180, direction: 1 });
  }
  if (corners.length > 0) {
    laidOut.corners = corners;
  }
  return laidOut;
}

// A lane's panels. Its corner's x is moved over by the lane's own middle,
// because the other lanes are drawn to the left and right of yours.
function panelsOfLane(route, centerX) {
  const laidOut = panelsOf(route);
  for (const corner of cornersOf(laidOut)) {
    corner.x = corner.x + centerX;
  }
  return laidOut;
}

// --- Corners (step 49) ---
// Near the fold, parts that stand out from the wall (the body, the cubes)
// turn a bit at a time over this distance on each side, so they don't
// jump from facing one wall to facing the other.
const cornerBlend = 0.4;

// A panel list's corners (an empty list if it has none).
function cornersOf(panelList) {
  return panelList.corners || [];
}

// How far past a corner's fold a flat x is (below 0: not past it).
function pastFoldOf(corner, x) {
  return (x - corner.x) * corner.direction;
}

// How far the wall's surface is turned round (radians) at flat x: none
// between the folds, and the whole corner's turn past a fold.
function wallTurnAt(x, panelList = panels) {
  for (const corner of cornersOf(panelList)) {
    if (pastFoldOf(corner, x) > 0) {
      return corner.turn;
    }
  }
  return 0;
}

// The same, but turning smoothly near each fold: for things that stick out
// from the wall, like the climber. In a corner itself it's half the turn,
// so they face right into the corner.
function outTurnAt(x, panelList = panels) {
  let turn = 0;
  for (const corner of cornersOf(panelList)) {
    const part = (pastFoldOf(corner, x) + cornerBlend) / (2 * cornerBlend); // 0 to 1 across the blend
    turn = turn + corner.turn * Math.max(0, Math.min(1, part));
  }
  return turn;
}

// How long the wall past a corner's fold is, out to your lane's edge.
function cornerWallLength(corner) {
  return laneHalfWidth - corner.x * corner.direction;
}

// A panel's three directions, with its right side turned round by "turn":
// side (along the wall to the right), up (up its slope) and out (straight
// out from its front face). With turn 0 they're the plain panel's.
// The turn goes round the panel's "up" line, toward the climber.
function panelDirections(panel, turn) {
  const cos = Math.cos(panel.tilt);
  const sin = Math.sin(panel.tilt);
  const up = new THREE.Vector3(0, cos, sin);
  const plainOut = new THREE.Vector3(0, -sin, cos);
  const plainSide = new THREE.Vector3(1, 0, 0);
  const side = plainSide.clone().multiplyScalar(Math.cos(turn)).addScaledVector(plainOut, Math.sin(turn));
  const out = plainOut.clone().multiplyScalar(Math.cos(turn)).addScaledVector(plainSide, -Math.sin(turn));
  return { side: side, up: up, out: out };
}

// Which panel is this flat height on? Below the floor counts as the first
// panel, and above the top counts as the last one.
// (panelList is optional: leave it out to use your own lane's panels.)
function panelAt(y, panelList = panels) {
  for (const panel of panelList) {
    if (y < panel.startY + panel.height) {
      return panel;
    }
  }
  return panelList[panelList.length - 1];
}

// How much the wall is tipped (in radians) at this flat height.
function tiltAt(y, panelList = panels) {
  return panelAt(y, panelList).tilt;
}

// Turn a flat spot (x, y up the surface, z out from the wall) into the real
// 3D spot on the bent wall. x never changes. Going up the panel moves along
// its slope (cos, sin), and going out moves along the panel's "out" direction,
// which is the slope turned a quarter turn (-sin, cos).
// (panelList is optional, like in panelAt.)
function wallPoint(x, y, z, panelList = panels) {
  const panel = panelAt(y, panelList);
  const along = y - panel.startY;  // how far up this panel
  const out = z - frontDepth;      // how far out from its front face
  const cos = Math.cos(panel.tilt);
  const sin = Math.sin(panel.tilt);
  const corners = cornersOf(panelList);
  if (corners.length === 0) {
    return new THREE.Vector3(
      x,
      panel.frontY + along * cos - out * sin,
      panel.frontZ + along * sin + out * cos
    );
  }
  // Step 49, corners: walk along the middle wall to a fold, then along the
  // turned wall past it the rest of the way, then go out from the wall.
  // (Inside the wall, out below 0, it always uses the surface's own turn.)
  const spot = new THREE.Vector3(x, panel.frontY + along * cos, panel.frontZ + along * sin);
  for (const corner of corners) {
    const pastFold = pastFoldOf(corner, x);
    if (pastFold > 0) {
      spot.x = corner.x; // the middle wall ends at the fold...
      // ...and the rest goes along the turned wall, away from the fold.
      spot.addScaledVector(panelDirections(panel, corner.turn).side, pastFold * corner.direction);
    }
  }
  let turn = wallTurnAt(x, panelList);
  if (out > 0) {
    turn = outTurnAt(x, panelList);
  }
  spot.addScaledVector(panelDirections(panel, turn).out, out);
  return spot;
}

// The other way round, for dragging: where does this laser (ray) hit the
// bent sheet that's z out from the wall? Puts the FLAT spot in "target"
// and gives it back, or gives back null if the laser misses every panel.
function flatSpotFromRay(ray, z, target) {
  let bestDistance = Infinity;
  const hit = new THREE.Vector3();
  for (let i = 0; i < panels.length; i = i + 1) {
    const panel = panels[i];
    const cos = Math.cos(panel.tilt);
    const sin = Math.sin(panel.tilt);
    // This panel's sheet: a flat plane z out from its front face.
    const corner = wallPoint(0, panel.startY, z);
    const outDirection = new THREE.Vector3(0, -sin, cos);
    const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(outDirection, corner);
    if (ray.intersectPlane(sheet, hit) === null) {
      continue; // the laser never reaches this sheet
    }
    // How far up the panel the laser hit. It must be on this panel (the
    // first panel also goes on below the floor, and the last above the top).
    const along = (hit.y - corner.y) * cos + (hit.z - corner.z) * sin;
    const isFirst = i === 0;
    const isLast = i === panels.length - 1;
    if ((along < 0 && isFirst === false) || (along > panel.height && isLast === false)) {
      continue;
    }
    // Step 49: with corners, this sheet is only the part between the folds.
    const isPastAFold = cornersOf(panels).some(function (corner) {
      return pastFoldOf(corner, hit.x) > 0;
    });
    if (isPastAFold) {
      continue;
    }
    // The closest panel the laser hits is the one you see.
    const distance = hit.distanceTo(ray.origin);
    if (distance < bestDistance) {
      bestDistance = distance;
      target.set(hit.x, panel.startY + along, z);
    }
  }
  // Step 49: the wall past each corner's fold is a sheet of its own, turned round.
  for (const fold of cornersOf(panels)) {
    for (let i = 0; i < panels.length; i = i + 1) {
      const panel = panels[i];
      const turned = panelDirections(panel, fold.turn);
      // The bottom of the fold on this panel, then z out from the turned wall.
      const foldBottom = wallPoint(fold.x, panel.startY, frontDepth);
      const corner = foldBottom.clone().addScaledVector(turned.out, z - frontDepth);
      const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(turned.out, corner);
      if (ray.intersectPlane(sheet, hit) === null) {
        continue;
      }
      const fromCorner = hit.clone().sub(corner);
      const along = fromCorner.dot(turned.up);
      // How far past the fold (away from the middle wall) the laser hit.
      const pastFold = fromCorner.dot(turned.side) * fold.direction;
      const isFirst = i === 0;
      const isLast = i === panels.length - 1;
      if ((along < 0 && isFirst === false) || (along > panel.height && isLast === false) || pastFold < 0) {
        continue;
      }
      const distance = hit.distanceTo(ray.origin);
      if (distance < bestDistance) {
        bestDistance = distance;
        target.set(fold.x + pastFold * fold.direction, panel.startY + along, z);
      }
    }
  }
  if (bestDistance === Infinity) {
    return null;
  }
  return target;
}

// Which routes go on the strip with this one? All the routes of its world,
// in the world's order. A route that's in no world (the route maker's, or
// one you made) stands on its own.
function stripRoutesFor(route) {
  // Your saved climbs (step 42): all of them side by side, in the order they
  // are in allRoutes.
  if (route.madeByYou) {
    return allRoutes.filter(function (oneRoute) {
      return oneRoute.madeByYou;
    });
  }
  for (const world of worlds) {
    if (world.routeIds.includes(route.id)) {
      const stripRoutes = [];
      for (const routeId of world.routeIds) {
        const found = allRoutes.find(function (oneRoute) {
          return oneRoute.id === routeId;
        });
        if (found !== undefined) {
          stripRoutes.push(found);
        }
      }
      return stripRoutes;
    }
  }
  return [route];
}

// Take away the old wall and build a new one for game.route: its whole
// world strip, with game.route's lane in the middle.
function buildWall() {
  for (const oldPart of panelMeshes) {
    scene.remove(oldPart);
    oldPart.geometry.dispose();
    if (oldPart.userData.isSign) {
      oldPart.material.map.dispose(); // the sign's picture
    }
    if (oldPart.userData.hasOwnMaterial) {
      oldPart.material.dispose();
    }
  }
  panelMeshes.length = 0; // empty the list

  const stripRoutes = stripRoutesFor(game.route);
  const isStrip = stripRoutes.length > 1;
  let width = wallWidth;       // the room each lane takes up
  let panelWidth = wallWidth;  // the lane's own panels (a bit less, on a strip)
  if (isStrip && game.route.madeByYou) {
    // Your own climbs (step 42) were made on the route maker's 6 wide wall,
    // so each lane keeps that width, with a join between them.
    width = wallWidth + joinWidth;
    panelWidth = wallWidth;
  } else if (isStrip) {
    width = laneWidth;
    panelWidth = laneWidth - joinWidth;
  }
  laneHalfWidth = panelWidth / 2; // the climber stays on your lane's own panels

  // Work out each lane: your lane at 0, the others laneWidth apart.
  const yourPlace = stripRoutes.indexOf(game.route);
  lanes = [];
  for (let i = 0; i < stripRoutes.length; i = i + 1) {
    lanes.push({
      route: stripRoutes[i],
      centerX: (i - yourPlace) * width,
      panels: panelsOfLane(stripRoutes[i], (i - yourPlace) * width),
      // Each lane gets its own copy of the wall's color, so one lane can
      // light up on its own (see lightUpLane).
      material: wallMaterial.clone()
    });
  }
  panels = panelsOf(game.route); // the rules use your lane's panels

  for (let i = 0; i < lanes.length; i = i + 1) {
    const lane = lanes[i];
    // Step 49: a lane with corners gets a box per panel on each side of
    // each fold. Each piece is [left edge, right edge] in flat x.
    const leftEdge = lane.centerX - panelWidth / 2;
    const rightEdge = lane.centerX + panelWidth / 2;
    const cuts = [leftEdge]; // where pieces start and end, left to right
    for (const corner of cornersOf(lane.panels)) {
      if (corner.x > leftEdge && corner.x < rightEdge) {
        cuts.push(corner.x);
      }
    }
    cuts.push(rightEdge);
    cuts.sort(function (a, b) {
      return a - b;
    });
    const pieces = [];
    for (let c = 0; c < cuts.length - 1; c = c + 1) {
      pieces.push([cuts[c], cuts[c + 1]]);
    }
    for (const panel of lane.panels) {
      const middleY = panel.startY + panel.height / 2;
      for (const [pieceLeft, pieceRight] of pieces) {
        const middleX = (pieceLeft + pieceRight) / 2;
        const shape = new THREE.BoxGeometry(pieceRight - pieceLeft, panel.height, wallThickness);
        const mesh = new THREE.Mesh(shape, lane.material);
        // The middle of the box: halfway up the panel, and half the thickness
        // back from the front face (on the flat wall, that's z = 0).
        mesh.position.copy(wallPoint(middleX, middleY, 0, lane.panels));
        // Turning around the x axis (the left-right line) tips the top toward +z.
        mesh.rotation.x = panel.tilt;
        // Step 49: a piece past a corner's fold is turned round too.
        mesh.rotation.y = -wallTurnAt(middleX, lane.panels);
        if (panel === lane.panels[0] && pieceLeft === leftEdge) {
          mesh.userData.hasOwnMaterial = true; // dispose the lane's color once, with its first panel
        }
        scene.add(mesh);
        panelMeshes.push(mesh);
      }
    }
    // Join this lane smoothly to the next one (not after the last lane).
    if (i < lanes.length - 1) {
      addJoin(lane, lanes[i + 1], panelWidth);
    }
    if (isStrip) {
      addSign(lane);
    }
  }
}

// How tall a lane's wall is, measured up its surface (flat y).
function laneHeight(lane) {
  const top = lane.panels[lane.panels.length - 1];
  return top.startY + top.height;
}

// The strip that joins two lanes side by side. Their walls can have
// different angles (a straight one next to an overhang), so the strip bends
// from the left lane's edge over to the right lane's edge. It's made of many
// thin pieces from bottom to top: at each step, the same fraction of the way
// up both walls, joined with two triangles.
function addJoin(leftLane, rightLane, panelWidth) {
  const leftX = leftLane.centerX + panelWidth / 2;   // the left lane's right edge
  const rightX = rightLane.centerX - panelWidth / 2; // the right lane's left edge
  const leftHeight = laneHeight(leftLane);
  const rightHeight = laneHeight(rightLane);

  // Two points at each step: one on each lane's front face (flat z = 0.15).
  const corners = [];
  for (let step = 0; step <= joinSteps; step = step + 1) {
    const part = step / joinSteps; // 0 at the bottom, 1 at the top
    const leftPoint = wallPoint(leftX, part * leftHeight, frontDepth, leftLane.panels);
    const rightPoint = wallPoint(rightX, part * rightHeight, frontDepth, rightLane.panels);
    corners.push(leftPoint.x, leftPoint.y, leftPoint.z);
    corners.push(rightPoint.x, rightPoint.y, rightPoint.z);
  }

  // Each piece between step and step + 1 is a four-sided patch: two triangles.
  // (Corner numbers: 2 * step is the left point, 2 * step + 1 the right one.)
  const triangles = [];
  for (let step = 0; step < joinSteps; step = step + 1) {
    const left = 2 * step;
    const right = 2 * step + 1;
    const upLeft = 2 * step + 2;
    const upRight = 2 * step + 3;
    triangles.push(left, right, upRight);
    triangles.push(left, upRight, upLeft);
  }

  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  shape.setIndex(triangles);
  shape.computeVertexNormals(); // so the light shades it properly
  const join = new THREE.Mesh(shape, joinMaterial);
  scene.add(join);
  panelMeshes.push(join);
}

// Light up one route's lane (the menu does this when the mouse is over its
// card), or give null to turn every lane back to normal. "emissive" is a
// color the material gives off by itself, so it glows even in shadow.
const laneGlow = new THREE.Color("#6a4a10");
const noGlow = new THREE.Color("black");

function lightUpLane(route) {
  for (const lane of lanes) {
    if (lane.route === route) {
      lane.material.emissive.copy(laneGlow);
    } else {
      lane.material.emissive.copy(noGlow);
    }
  }
}

// A little tag on the wall next to the start holds (Amy: it used to be a
// sign on the floor). It shows the route's name, its grade, and its grading
// score (the "difficulty" number in the route file, if it has one). The words
// are drawn on a hidden canvas, which becomes the tag's picture.
const tagWidth = 0.8;
const tagHeight = 0.5;
const tagHeightUp = 1.0; // how high up the wall the tag's middle is

// Amy: the tag is the wall's own color (tan), and it's lit like the wall,
// so it looks painted on. The canvas is big (1024 wide) so the words are sharp.
const tagScale = 3.2; // the canvas and its words are this many times bigger than before

function addSign(lane) {
  const canvas = document.createElement("canvas");
  canvas.width = 320 * tagScale;
  canvas.height = 200 * tagScale;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "tan"; // the same color as the wall
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.strokeStyle = "#3b2a14";
  pen.lineWidth = 8 * tagScale;
  pen.strokeRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#3b2a14"; // dark brown words
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  // The name, made smaller if it's too wide to fit.
  let nameSize = 44 * tagScale;
  pen.font = "bold " + nameSize + "px sans-serif";
  while (pen.measureText(lane.route.name).width > canvas.width - 24 * tagScale && nameSize > 16 * tagScale) {
    nameSize = nameSize - 2 * tagScale;
    pen.font = "bold " + nameSize + "px sans-serif";
  }
  pen.fillText(lane.route.name, canvas.width / 2, 50 * tagScale);
  pen.font = "bold " + 56 * tagScale + "px sans-serif";
  pen.fillText(lane.route.grade, canvas.width / 2, 115 * tagScale);
  if (lane.route.difficulty !== undefined) {
    pen.font = 30 * tagScale + "px sans-serif";
    pen.fillText("Score " + lane.route.difficulty, canvas.width / 2, 168 * tagScale);
  }

  const picture = new THREE.CanvasTexture(canvas);
  picture.colorSpace = THREE.SRGBColorSpace; // so "tan" comes out the same tan as the wall
  picture.anisotropy = 8;                    // stays sharp when seen at an angle
  // Lit like the wall (MeshStandardMaterial), so it matches the wall's shade.
  const material = new THREE.MeshStandardMaterial({ map: picture });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(tagWidth, tagHeight), material);

  // Just left of the left-most start hold, stuck flat on the wall.
  let leftMostX = 0;
  for (const limb of ["leftHand", "rightHand", "leftFoot", "rightFoot"]) {
    const hold = lane.route.holds.find(function (oneHold) {
      return oneHold.id === lane.route.startPositions[limb];
    });
    if (hold !== undefined) {
      leftMostX = Math.min(leftMostX, hold.x);
    }
  }
  // (But never hanging off the left edge of the wall.)
  const tagX = Math.max(leftMostX - 0.25 - tagWidth / 2, -laneHalfWidth + tagWidth / 2 + 0.05);
  sign.position.copy(wallPoint(lane.centerX + tagX, tagHeightUp, 0.16, lane.panels));
  sign.rotation.x = tiltAt(tagHeightUp, lane.panels);
  sign.rotation.y = -wallTurnAt(lane.centerX + tagX, lane.panels); // step 49
  sign.userData.isSign = true;
  scene.add(sign);
  panelMeshes.push(sign);
}

export { buildWall, wallPoint, tiltAt, flatSpotFromRay, lanes, laneHalfWidth, lightUpLane, panels, wallTurnAt, outTurnAt, panelDirections, cornersOf, cornerWallLength };
