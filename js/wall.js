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
// Amy: each PANEL can have its own corners, like
//   wallPanels: [{ height: 3, angle: 0 }, { height: 7, angle: 0, rightCorner: { x: 0.5, angle: 90 } }]
// Where two panels fold differently, the bottom of the upper panel is a
// "twist": the wall slides smoothly from one shape to the other (see
// twistHeight). It's real wall, so holds can go there too.
// (Corners on the whole route, from before, are copied onto every panel.
// A route saved with the first version's "corner" gets it as a rightCorner.)

import * as THREE from "three";
import { hasVolumeShape, volumeReach } from "./volumes.js";
import { scene, floor, floorWidth, roundFloor } from "./scene.js";
import { game, allRoutes } from "./state.js";
import { worlds, isPartOfWorld } from "./worlds.js";
import { wallPicture, wallPictureForLane } from "./walltexture.js";
import {
  makePanelMeshes, usePanelWall, panelWallIsOn, panelPointAt, panelReachBetween, panelCornerAngle, panelLeanAt,
  panelFacingAt, panelOutAt, panelSpotFromRay, pushFromPanels, pushOutOfBoards, foldedPanelsOf, howFarOutside, panelUnder, pushOntoPanel,
  movePanelWall, panelMaterial
} from "./panels.js";

const wallWidth = 6;        // left to right (x from -3 to 3) for a climb on its own
const laneWidth = 3;        // each climb's lane in a world strip
const joinWidth = 0.4;      // the bent strip that joins two lanes (part of each lane's 3)
const joinSteps = 80;       // how many little pieces the joining strip is made of
const wallThickness = 0.3;
const frontDepth = wallThickness / 2; // on the flat wall, the front face is at z = 0.15
const plainWall = [{ height: 10, angle: 0 }];

// The tan paint and the bolt holes are a picture (step 59, see walltexture.js).
const wallMaterial = new THREE.MeshStandardMaterial({ map: wallPicture });
// The joining strip between two lanes: a bit darker, so you can still see
// where one climb ends. DoubleSide: it's a thin sheet, seen from both sides.
const joinMaterial = new THREE.MeshStandardMaterial({ color: "#a8875a", side: THREE.DoubleSide });
const panelMeshes = []; // every panel, join strip and sign in the scene, so we can remove them later

// Your lane goes from laneLeft to laneRight (your climb's middle is x = 0), and
// the climber has to stay between them. buildWall changes them for every climb.
let laneLeft = -wallWidth / 2;
let laneRight = wallWidth / 2;

// Every lane of the strip, from left to right, like
//   { route, centerX, left, right, panels, room, material }
// centerX is where the lane's own x = 0 is (yours is 0), and panels is that
// lane's own panel layout (from layOutPanels). left and right are the lane's
// edges, measured from its own middle (like -0.75 and 0.85). room is how much space its wall
// takes up (see roomForLane). A lane made of connected panels has panelWall
// too, and its panels are folded by panels.js instead.
let lanes = [];

// Where each panel is, worked out by layOutPanels. Each one is like
//   { startY, height, tilt, frontY, frontZ }
// startY        - how far up the wall's surface the panel starts (flat y)
// tilt          - its angle in radians
// frontY/frontZ - the real 3D spot of the bottom edge of its FRONT face.
//                 The panels join at their front faces, so there are no gaps.
let panels = [];

// Work out where each panel goes. Each panel starts where the one below ends.
// route is only used for its corners (see cornersFor).
function layOutPanels(panelList, route = {}) {
  const laidOut = [];
  let startY = 0;      // flat: distance up the surface
  let frontY = 0;      // real height of this panel's bottom front edge
  let frontZ = frontDepth;
  for (const panel of panelList) {
    const tilt = panel.angle * Math.PI / 180; // degrees to radians
    const laidOutPanel = { startY: startY, height: panel.height, tilt: tilt, frontY: frontY, frontZ: frontZ,
      corners: cornersFor(panel, route) };
    // Amy: if this panel folds differently from the one below, its bottom
    // part twists from the lower panel's shape into its own.
    const below = laidOut[laidOut.length - 1];
    if (below !== undefined && sameCorners(below.corners, laidOutPanel.corners) === false) {
      laidOutPanel.twistFrom = below;
      // Amy: a big change gets a taller twist, so it's a slope (about 45
      // degrees or steeper), not a flat shelf. At least twistHeight, and at
      // most half the panel.
      const change = biggestChange(below, laidOutPanel);
      laidOutPanel.twistHeight = Math.min(Math.max(twistHeight, change), panel.height / 2);
    }
    laidOut.push(laidOutPanel);
    // Tipping the panel by "tilt" moves its top up by height * cos(tilt)
    // and out toward the climber by height * sin(tilt).
    startY = startY + panel.height;
    frontY = frontY + panel.height * Math.cos(tilt);
    frontZ = frontZ + panel.height * Math.sin(tilt);
  }
  return laidOut;
}

// The shortest a twist between two differently folded panels can be (Amy).
const twistHeight = 0.5;

// How far apart the lower panel's top edge and the upper panel's bottom
// edge are, at the spot along the wall where they're furthest apart.
function biggestChange(below, panel) {
  let biggest = 0;
  for (let x = -3; x <= 3; x = x + 0.25) {
    const lowerTop = panelPoint(below, x, below.height, 0);
    const upperBottom = panelPoint(panel, x, 0, 0);
    biggest = Math.max(biggest, lowerTop.distanceTo(upperBottom));
  }
  return biggest;
}

// A panel's corners, as a list like [{ x, turn, direction }]: turn is how
// far the part outside the fold swings round (0 for flat, a quarter turn
// for a square corner), and direction is 1 for a right corner, -1 for a
// left one. A left corner turns the other way round, so its turn is below 0.
// A panel without its own corners uses the route's (from before Amy's change).
function cornersFor(panel, route) {
  let left = panel.leftCorner;
  if (left === undefined) {
    left = route.leftCorner;
  }
  let right = panel.rightCorner;
  if (right === undefined) {
    right = route.rightCorner || route.corner; // "corner" = an old right corner
  }
  const corners = [];
  if (left !== undefined && left.angle < 180) {
    corners.push({ x: left.x, turn: -(180 - left.angle) * Math.PI / 180, direction: -1 });
  }
  if (right !== undefined && right.angle < 180) {
    corners.push({ x: right.x, turn: (180 - right.angle) * Math.PI / 180, direction: 1 });
  }
  return corners;
}

// Do two panels fold the same way?
function sameCorners(cornersA, cornersB) {
  if (cornersA.length !== cornersB.length) {
    return false;
  }
  return cornersA.every(function (corner, i) {
    return corner.x === cornersB[i].x && corner.turn === cornersB[i].turn;
  });
}

panels = layOutPanels(plainWall); // so wallPoint works before the first buildWall

// A route's panels from the bottom up (a plain wall if it doesn't say).
function panelsOf(route) {
  if (route.wallPanels !== undefined) {
    return layOutPanels(route.wallPanels, route);
  }
  return layOutPanels(plainWall, route);
}

// A lane's panels. Its corners' x is moved over by the lane's own middle,
// because the other lanes are drawn to the left and right of yours.
function panelsOfLane(route, centerX) {
  const laidOut = panelsOf(route);
  for (const panel of laidOut) {
    for (const corner of panel.corners) {
      corner.x = corner.x + centerX;
    }
  }
  return laidOut;
}

// --- Corners (step 49) ---
// Near the fold, parts that stand out from the wall (the body, the cubes)
// turn a bit at a time over this distance on each side, so they don't
// jump from facing one wall to facing the other.
const cornerBlend = 0.4;

// The corners of the panel at this flat height.
function cornersAt(y, panelList = panels) {
  return panelAt(y, panelList).corners;
}

// How far past a corner's fold a flat x is (below 0: not past it).
function pastFoldOf(corner, x) {
  return (x - corner.x) * corner.direction;
}

// How far a panel's surface is turned round (radians) at flat x: none
// between the folds, and the whole corner's turn past a fold.
function surfaceTurnOf(corners, x) {
  for (const corner of corners) {
    if (pastFoldOf(corner, x) > 0) {
      return corner.turn;
    }
  }
  return 0;
}

// The same, but turning smoothly near each fold: for things that stick out
// from the wall, like the climber. In a corner itself it's half the turn,
// so they face right into the corner.
function blendedTurnOf(corners, x) {
  let turn = 0;
  for (const corner of corners) {
    const part = (pastFoldOf(corner, x) + cornerBlend) / (2 * cornerBlend); // 0 to 1 across the blend
    turn = turn + corner.turn * Math.max(0, Math.min(1, part));
  }
  return turn;
}

// In a panel's twist, how far through it this flat height is (0 at the
// bottom, 1 at the top), or null if it isn't in a twist.
function twistPart(panel, y) {
  if (panel.twistFrom === undefined) {
    return null;
  }
  const along = y - panel.startY;
  if (along >= panel.twistHeight) {
    return null;
  }
  return Math.max(0, along / panel.twistHeight);
}

// How long the wall past a corner's fold is, out to your lane's edge.
function cornerWallLength(corner) {
  return corner.direction > 0 ? laneRight - corner.x : corner.x - laneLeft;
}

// A panel's three directions, with the wall past a fold turned round by
// "turn": side (along the wall to the right), up (up its slope) and out
// (straight out from its front face). With turn 0 they're the plain panel's.
// Amy: "side" always stays level (it turns round a straight-up line), so on
// a tilted panel the folded part leans with the panel but its bottom edge
// stays level instead of drooping. (Then side and up aren't quite square to
// each other: see sheetAmounts.)
function panelDirections(panel, turn) {
  const up = new THREE.Vector3(0, Math.cos(panel.tilt), Math.sin(panel.tilt));
  const side = new THREE.Vector3(Math.cos(turn), 0, Math.sin(turn));
  const out = new THREE.Vector3().crossVectors(side, up).normalize();
  return { side: side, up: up, out: out };
}

// How far a spot is up, along and out from a sheet's anchor spot, in the
// sheet's own directions. "fromAnchor" is the arrow from the anchor to the
// spot. Because side and up may not be square (see panelDirections), the
// up and along amounts are found together (two equations, two unknowns).
function sheetAmounts(fromAnchor, directions) {
  const k = directions.up.dot(directions.side); // 0 when they're square
  const onUp = fromAnchor.dot(directions.up);
  const onSide = fromAnchor.dot(directions.side);
  return {
    up: (onUp - k * onSide) / (1 - k * k),
    side: (onSide - k * onUp) / (1 - k * k),
    out: fromAnchor.dot(directions.out)
  };
}

// Which way the wall faces at a flat spot (x, y, z), as a turn for a 3D
// part (a quaternion). It looks at where wallPoint puts spots just to the
// side and just above, so it works everywhere: on panels, past folds, in
// twists. Out from the wall (z above 0.15) it turns smoothly near folds,
// like wallPoint does, so the climber faces into a corner.
function wallFacing(x, y, z, panelList = panels, fixesCracks = true) {
  const step = 0.01;
  const side = wallPoint(x + step, y, z, panelList).sub(wallPoint(x - step, y, z, panelList)).normalize();
  const up = wallPoint(x, y + step, z, panelList).sub(wallPoint(x, y - step, z, panelList));
  const out = new THREE.Vector3().crossVectors(side, up).normalize();
  if (fixesCracks && panelList === panels && panelWallIsOn()) {
    // In a narrow crack, spots out from its two walls cross over in the middle, so left
    // and right swapped there and the body faced INTO the crack (Amy). So on connected
    // panels, "out" comes from the panels themselves, and "side" follows from it.
    out.copy(panelOutAt(x, y));
    side.crossVectors(up, out).normalize();
    out.crossVectors(side, up).normalize(); // make it square again
  }
  const squareUp = new THREE.Vector3().crossVectors(out, side);
  const turn = new THREE.Matrix4().makeBasis(side, squareUp, out);
  return new THREE.Quaternion().setFromRotationMatrix(turn);
}

// The arrow straight out from the wall right behind a flat spot. (wallFacing mixes two
// panels near a fold, but this is only the panel the spot is on.)
function wallOutBehind(x, y) {
  if (panelWallIsOn()) {
    return panelUnder(x, y).out.clone();
  }
  return new THREE.Vector3(0, 0, 1).applyQuaternion(wallFacing(x, y, frontDepth));
}

// Stemming (step 50): the angle of the corner between two flat spots, in
// whole degrees, like a corner's own angle: 90 is square like a room, and 180
// means both spots' walls face the same way. leftSpot is the one further left.
function cornerAngleBetween(leftSpot, rightSpot) {
  if (panelWallIsOn()) {
    return panelCornerAngle(leftSpot.x, leftSpot.y, rightSpot.x, rightSpot.y, frontDepth);
  }
  const leftTurn = wallTurnAt(leftSpot);
  const rightTurn = wallTurnAt(rightSpot);
  return Math.round(180 - (rightTurn - leftTurn) * 180 / Math.PI);
}

// How far round (in radians) the wall is turned at a flat spot: 0 faces
// straight out, above 0 faces more to the left. It uses the arrow pointing out
// of the wall, and leaves out its up-and-down part, so slabs and overhangs
// don't matter. (It works on twists too, because wallFacing does.)
function wallTurnAt(spot) {
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(wallFacing(spot.x, spot.y, frontDepth));
  return Math.atan2(-out.x, out.z);
}

// How far apart two spots are sideways, straight across (Amy). On the flat
// map, two spots on facing walls of a corner look far apart, because x goes
// all the way round the fold. But an arm or a leg goes straight across. So at
// a corner this measures between the real 3D spots, both at height y (where
// the cubes are, a little out from the wall). It's never more than the flat
// distance, and without corners it's exactly the flat distance.
// Like xA - xB, it's below 0 if xA is left of xB.
const cubeDepth = 0.35;
function sideGap(xA, xB, y) {
  const flatGap = xA - xB;
  if (panelWallIsOn()) {
    return Math.sign(flatGap) * panelReachBetween(xA, y, xB, y, cubeDepth, frontDepth);
  }
  const isPlain = cornersAt(y).length === 0 && twistPart(panelAt(y), y) === null;
  if (isPlain) {
    return flatGap;
  }
  const straight = wallPoint(xA, y, cubeDepth).distanceTo(wallPoint(xB, y, cubeDepth));
  return Math.sign(flatGap) * Math.min(Math.abs(flatGap), straight);
}

// How far an arm or a leg has to reach between two map spots: from a hold to
// the shoulder or hip (or to another hold). Every reach rule asks this. On a
// flat wall it's just Pythagoras. On a wall of connected panels it goes
// straight across every fold that bends toward you. On the older walls it goes
// straight across corners, but still along the wall going up and down, so the
// built-in climbs are as hard as they always were.
function reachBetween(holdX, holdY, x, y) {
  if (panelWallIsOn()) {
    return panelReachBetween(holdX, holdY, x, y, cubeDepth, frontDepth);
  }
  const dx = sideGap(holdX, x, holdY);
  const dy = holdY - y;
  return Math.sqrt(dx * dx + dy * dy);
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

// How much the wall is really tipped (in radians) at a flat spot (Amy): below
// 0 is a slab, above 0 an overhang. On a plain panel that's just its tilt.
// But a twist, or a tilted panel's wall past a fold, faces its own way. There
// we look at the arrow straight out of the wall: the more it points up, the
// more it's a slab, and the more it points down, the more it's an overhang.
function wallAngleAt(x, y) {
  if (panelWallIsOn()) {
    return panelLeanAt(x, y);
  }
  const isPlain = cornersAt(y).length === 0 && twistPart(panelAt(y), y) === null;
  if (isPlain) {
    return tiltAt(y);
  }
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(wallFacing(x, y, frontDepth));
  return -Math.asin(Math.max(-1, Math.min(1, out.y))); // (kept from -1 to 1 because of rounding)
}

// Which way the camera should face at a flat spot: tilt is how much the wall
// leans, and turn is how far round it's turned (only for connected panels: the
// older walls work out their turn in main.js, from their corners).
function cameraFacingAt(x, y) {
  if (panelWallIsOn()) {
    return panelFacingAt(x, y);
  }
  return { tilt: tiltAt(y), turn: null };
}

// Turn a flat spot (x, y up the surface, z out from the wall) into the real
// 3D spot on the bent wall. x never changes. Going up the panel moves along
// its slope (cos, sin), and going out moves along the panel's "out" direction,
// which is the slope turned a quarter turn (-sin, cos).
// (panelList is optional, like in panelAt. Another lane's panels can be of
// either kind: stacked ones, or connected ones folded by panels.js.)
function wallPoint(x, y, z, panelList = panels) {
  if (panelList === panels && panelWallIsOn()) {
    return panelPointAt(x, y, z, frontDepth);
  }
  if (panelList[0].matrix !== undefined) { // only connected panels have a matrix
    return panelPointAt(x, y, z, frontDepth, panelList);
  }
  const panel = panelAt(y, panelList);
  const along = y - panel.startY;  // how far up this panel
  const out = z - frontDepth;      // how far out from its front face
  const part = twistPart(panel, y);
  if (part === null) {
    return panelPoint(panel, x, along, out);
  }
  // In a twist (Amy): partway between the top edge of the panel below and
  // the top of the twist on this panel, so the wall has no gaps.
  const low = panelPoint(panel.twistFrom, x, panel.twistFrom.height, out);
  const high = panelPoint(panel, x, panel.twistHeight, out);
  const mixed = low.lerp(high, part);
  if (out <= 0) {
    return mixed; // on the wall (or inside it)
  }
  // Out from the wall (Amy): the two panels' "out" directions can partly
  // cancel, and then the climber sank into the twist. So here "out" is
  // straight out from the twist's own slope. Near its bottom and top edges
  // it goes over to the panels' way a bit at a time, so nothing jumps.
  const straightOut = twistSurface(panel, x, part).addScaledVector(twistOut(panel, x, part), out);
  const fromEdge = Math.min(part, 1 - part) * panel.twistHeight;
  return mixed.lerp(straightOut, Math.min(1, fromEdge / twistEdgeBlend));
}
const twistEdgeBlend = 0.2; // this far from a twist's edge, "out" is fully its own

// A spot on a twist's front face: part is how far up the twist (0 to 1).
function twistSurface(panel, x, part) {
  const low = panelPoint(panel.twistFrom, x, panel.twistFrom.height, 0);
  const high = panelPoint(panel, x, panel.twistHeight, 0);
  return low.lerp(high, part);
}

// The arrow straight out from a twist at a spot: at a right angle to both the
// way sideways and the way up along its front face.
function twistOut(panel, x, part) {
  const step = 0.01;
  const side = twistSurface(panel, x + step, part).sub(twistSurface(panel, x - step, part));
  const up = twistSurface(panel, x, part + step).sub(twistSurface(panel, x, part - step));
  return side.cross(up).normalize();
}

// The 3D spot on one panel: x along it, "along" up it from its bottom, and
// "out" from its front face. With corners (step 49): walk along the middle
// wall to a fold, then along the turned wall past it the rest of the way,
// then go out from the wall. (Inside the wall, out below 0, it always uses
// the surface's own turn.)
function panelPoint(panel, x, along, out) {
  const cos = Math.cos(panel.tilt);
  const sin = Math.sin(panel.tilt);
  const spot = new THREE.Vector3(x, panel.frontY + along * cos, panel.frontZ + along * sin);
  for (const corner of panel.corners) {
    const pastFold = pastFoldOf(corner, x);
    if (pastFold > 0) {
      spot.x = corner.x; // the middle wall ends at the fold...
      // ...and the rest goes along the turned wall, away from the fold.
      spot.addScaledVector(panelDirections(panel, corner.turn).side, pastFold * corner.direction);
    }
  }
  let turn = surfaceTurnOf(panel.corners, x);
  if (out > 0) {
    turn = blendedTurnOf(panel.corners, x);
  }
  spot.addScaledVector(panelDirections(panel, turn).out, out);
  return spot;
}

// The other way round, for dragging: where does this laser (ray) hit the
// bent sheet that's z out from the wall? Puts the FLAT spot in "target"
// and gives it back, or gives back null if the laser misses every panel.
function flatSpotFromRay(ray, z, target) {
  if (panelWallIsOn()) {
    return panelSpotFromRay(ray, z, target);
  }
  let bestDistance = Infinity;
  const hit = new THREE.Vector3();
  const out = z - frontDepth;
  for (let i = 0; i < panels.length; i = i + 1) {
    const panel = panels[i];
    const isFirst = i === 0;
    const isLast = i === panels.length - 1;
    // A twist (Amy) is checked below, so this panel's flat sheets start above it.
    let lowestAlong = 0;
    if (panel.twistFrom !== undefined) {
      lowestAlong = panel.twistHeight;
    }
    // Each panel has a flat sheet for its middle wall, and one for the wall
    // past each corner's fold (step 49), turned round.
    const sheets = [{ turn: 0, fold: null }];
    for (const corner of panel.corners) {
      sheets.push({ turn: corner.turn, fold: corner });
    }
    for (const sheetInfo of sheets) {
      const directions = panelDirections(panel, sheetInfo.turn);
      // A spot on this sheet: the bottom of the panel (at the fold, for a
      // corner's sheet), then out from the wall.
      let anchorX = 0;
      if (sheetInfo.fold !== null) {
        anchorX = sheetInfo.fold.x;
      }
      const anchor = new THREE.Vector3(anchorX, panel.frontY, panel.frontZ).addScaledVector(directions.out, out);
      const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(directions.out, anchor);
      if (ray.intersectPlane(sheet, hit) === null) {
        continue; // the laser never reaches this sheet
      }
      // How far up the panel the laser hit. It must be on this panel (the
      // first panel also goes on below the floor, and the last above the top).
      const amounts = sheetAmounts(hit.clone().sub(anchor), directions);
      const along = amounts.up;
      if ((along < lowestAlong && isFirst === false) || (along > panel.height && isLast === false)) {
        continue;
      }
      // The flat x of the hit, which must be on this sheet's part of the wall.
      let x = hit.x;
      if (sheetInfo.fold === null) {
        const isPastAFold = panel.corners.some(function (corner) {
          return pastFoldOf(corner, x) > 0;
        });
        if (isPastAFold) {
          continue;
        }
      } else {
        const fold = sheetInfo.fold;
        const pastFold = amounts.side * fold.direction; // away from the middle wall
        if (pastFold < 0) {
          continue;
        }
        x = fold.x + pastFold * fold.direction;
      }
      // The closest panel the laser hits is the one you see.
      const distance = hit.distanceTo(ray.origin);
      if (distance < bestDistance) {
        bestDistance = distance;
        target.set(x, panel.startY + along, z);
      }
    }
  }
  // The twists (Amy) are curved, so we ask Three.js where the laser hits
  // their shapes. Each corner of a twist's shape remembers its flat x and y
  // (its "uv"), so the hit tells us the flat spot.
  if (twistMeshes.length > 0) {
    twistLaser.ray.copy(ray);
    const twistHits = twistLaser.intersectObjects(twistMeshes);
    if (twistHits.length > 0 && twistHits[0].distance < bestDistance) {
      bestDistance = twistHits[0].distance;
      target.set(twistHits[0].uv.x, twistHits[0].uv.y, z);
    }
  }
  if (bestDistance === Infinity) {
    return null;
  }
  return target;
}
const twistLaser = new THREE.Raycaster();
const twistMeshes = []; // your lane's twists, for flatSpotFromRay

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
    if (isPartOfWorld(route, world)) {
      if (world.wallSections !== undefined) {
        return climbsOnSections(world.wallSections); // this wall came before its climbs (step 66)
      }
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

// Put the climbs on a wall that came first (step 67): a section that has a climb
// (the climb's sectionId says which section) is swapped for that climb. A
// section without a climb stays bare. If two climbs share a section, the one you're
// on goes there, or else the first one. (climbsOnSameWall finds the other one.)
function climbsOnSections(sections) {
  return sections.map(function (section) {
    if (game.route.sectionId === section.id) {
      return game.route;
    }
    const climb = allRoutes.find(function (oneRoute) {
      return oneRoute.sectionId === section.id;
    });
    return climb === undefined ? section : climb;
  });
}

// Every climb on this climb's part of the wall, also itself, always in the same
// order. Most climbs have their part alone. Crab Walk and Hermit Crab share one:
// they have the same start, and then the path splits (Amy).
function climbsOnSameWall(route) {
  if (route.sectionId === undefined) {
    return [route];
  }
  return allRoutes.filter(function (oneRoute) {
    return oneRoute.sectionId === route.sectionId;
  });
}

// Is this route in a world that's one whole wall of climbs (step 58)? Then
// there are no joins between the lanes.
function isOnOneWall(route) {
  return worlds.some(function (world) {
    return world.isOneWall === true && isPartOfWorld(route, world);
  });
}

// Where a climb's part of a whole wall starts and ends (step 58): a little
// past its left-most and right-most holds. So the climbs stand close together,
// and each lane is only as wide as its climb needs.
// A wall of connected panels already has its own shape, so it's as wide as its
// bottom side: the points on the floor (y = 0).
const roomPastHolds = 0.25;

function laneEdgesFor(route) {
  if (route.edges !== undefined) {
    return route.edges; // a section of World 4's wall says it itself (step 66)
  }
  if (route.panelWall !== undefined) {
    const floorXs = [];
    for (const point of Object.values(route.panelWall.points)) {
      if (point.y === 0) {
        floorXs.push(point.x);
      }
    }
    return { left: Math.min(...floorXs), right: Math.max(...floorXs) };
  }
  let left = 0;
  let right = 0;
  for (const hold of route.holds) {
    left = Math.min(left, hold.x);
    right = Math.max(right, hold.x);
  }
  return { left: left - roomPastHolds, right: right + roomPastHolds };
}

// Take away the old wall.
function clearWall() {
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
  twistMeshes.length = 0;
  usePanelWall(null, frontDepth);
}

// Take away the old wall and build a new one for game.route: its whole
// world strip (or My climbs row), with game.route's lane in the middle.
// While you're on a wall of connected panels (see panels.js), the functions in
// this file that say where things are (wallPoint, sideGap, flatSpotFromRay...)
// ask panels.js instead.
function buildWall() {
  clearWall();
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

  lanes = layOutLanes(stripRoutes, width, panelWidth);
  ring = isOnRoundWall(game.route) ? layOutRing() : null;
  const yourLane = lanes.find(function (lane) {
    return lane.route === game.route;
  });
  laneLeft = yourLane.left; // the climber stays on your lane's own panels
  laneRight = yourLane.right;
  if (game.route.panelWall !== undefined) {
    panels = []; // none of the older, stacked kind of panel
    usePanelWall(game.route.panelWall, frontDepth);
  } else {
    panels = panelsOf(game.route); // the rules use your lane's panels
  }

  for (let i = 0; i < lanes.length; i = i + 1) {
    const lane = lanes[i];
    const partsBefore = panelMeshes.length; // this lane's own parts come after these
    if (lane.panelWall !== undefined) {
      drawPanelLane(lane);
    } else {
      drawStackedLane(lane);
      // Join this lane smoothly to the next one (not after the last lane, and
      // not to connected panels: their edges can be any shape). Lanes on one
      // whole wall touch each other already.
      if (i < lanes.length - 1 && lanes[i + 1].panelWall === undefined && isOnOneWall(lane.route) === false) {
        addJoin(lane, lanes[i + 1]);
      }
    }
    // Every lane gets a tag, also a climb you made that stands alone. (Not while
    // you're editing in the route maker: it would be in the way. And not on a
    // section without a climb: it has no name or grade to show.)
    // Two climbs on the same part of the wall get a tag each.
    if (game.isInMaker === false && lane.route.isBareSection !== true) {
      lane.tagSpots = []; // where this lane's tags are, so they don't overlap
      for (const climb of climbsOnSameWall(lane.route)) {
        addSign(lane, climb);
      }
    }
    if (ring !== null) {
      for (const part of panelMeshes.slice(partsBefore)) {
        turnAroundRing(part, lane);
      }
    }
  }
  if (ring !== null) {
    addRingTop();
  }

  // Step 59: the wall makes shadows (an overhang on the wall below it), and
  // shadows fall on it. A tag is flat on the wall, so it makes none itself.
  for (const part of panelMeshes) {
    part.castShadow = part.isMesh === true && part.userData.isSign !== true;
    part.receiveShadow = true;
  }

  placeFloor();
}

// --- A round wall (step 72) ---
// World 5's sections stand in a ring, like an island. A flat map of a ring would
// have two ends that don't meet, so there is no map of the whole ring. Every lane
// is drawn in the same place, right in front of you, and then it's turned to its own
// place around the "post": a line straight up through the middle of the island.
// Your lane isn't turned at all. So the rules work just like on any other wall.
let ring = null; // { postZ, middleToSide }, or null if this wall isn't round

function isOnRoundWall(route) {
  return worlds.some(function (world) {
    return world.isRound === true && isPartOfWorld(route, world);
  });
}

// Work out how far each lane is turned, and where the post is.
function layOutRing() {
  const oneTurn = 2 * Math.PI / lanes.length; // from one side to the next (12 sides: 30 degrees)
  const yourPlace = lanes.findIndex(function (lane) {
    return lane.route === game.route;
  });
  for (let i = 0; i < lanes.length; i = i + 1) {
    lanes[i].ringTurn = (i - yourPlace) * oneTurn;
  }
  // From the post to the middle of a side. Those two and the end of the side make a
  // triangle with a square corner: tan(half a turn) = half the side / this distance.
  const world = worlds.find(function (oneWorld) {
    return isPartOfWorld(game.route, oneWorld);
  });
  const middleToSide = world.sideWidth / 2 / Math.tan(oneTurn / 2);
  return { postZ: frontDepth - middleToSide, middleToSide: middleToSide };
}

// Turn a 3D part of a lane around the post, to the lane's own place in the ring.
// A turn always goes round the spot (0, 0, 0), so: slide the post there, turn, then
// slide it back. (Matrices are written backwards: the last one here happens first.)
function turnAroundRing(part, lane) {
  const move = new THREE.Matrix4().makeTranslation(0, 0, ring.postZ);
  move.multiply(new THREE.Matrix4().makeRotationY(lane.ringTurn));
  move.multiply(new THREE.Matrix4().makeTranslation(0, 0, -ring.postZ));
  part.applyMatrix4(move);
  part.updateMatrixWorld(); // so lasers (raycasters) find it in its new place right away
}

// How far round the ring (in radians) a climb's side is from yours: 0 is your own,
// and above 0 is to the right. On a wall that isn't round it's always 0.
function ringTurnOf(route) {
  const lane = lanes.find(function (oneLane) {
    return oneLane.route === route;
  });
  if (ring === null || lane === undefined) {
    return 0;
  }
  return lane.ringTurn;
}

// Is the wall that's built right now a round one?
function ringIsOn() {
  return ring !== null;
}

// The flat top of the island. Without it you could look down into the empty middle.
// It's cut like a pizza: a slice from the post to every top edge.
const topGap = 0.01; // a bit lower than the panels, or the two would flicker

function addRingTop() {
  for (const lane of lanes) {
    for (const [right, left] of topEdgesOf(lane)) {
      const post = new THREE.Vector3(0, right.y, ring.postZ);
      const corners = [left, right, post]; // counterclockwise, seen from above
      const shape = new THREE.BufferGeometry().setFromPoints(corners);
      const uvs = corners.flatMap(function (spot) {
        return [spot.x, spot.z]; // for the wall's picture: seen from above
      });
      shape.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      shape.computeVertexNormals();
      const slice = new THREE.Mesh(shape, wallMaterial);
      slice.position.y = -topGap;
      turnAroundRing(slice, lane);
      scene.add(slice);
      panelMeshes.push(slice);
    }
  }
}

// The sides of a lane's panels that are at the very top of the wall, each as two
// real 3D spots: [right end, left end]. Most lanes have one. The lane with the crack
// has four, so the island's top gets a notch where the crack is.
function topEdgesOf(lane) {
  const sides = [];
  lane.panelWall.panels.forEach(function (panel, i) {
    const spots = panel.points.map(function (name) {
      const point = lane.panelWall.points[name];
      return new THREE.Vector3(point.x, point.y, frontDepth).applyMatrix4(lane.panels[i].matrix);
    });
    for (let s = 0; s < spots.length; s = s + 1) {
      sides.push([spots[s], spots[(s + 1) % spots.length]]); // after the last point comes the first
    }
  });
  const top = Math.max(...sides.map(function ([start]) {
    return start.y;
  }));
  const isAtTop = function (spot) {
    return spot.y > top - 0.01; // (0.01: tiny rounding errors)
  };
  return sides.filter(function ([start, end]) {
    return isAtTop(start) && isAtTop(end);
  });
}

// How much space the whole wall takes up: from its left end to its right end, how
// high it is, and how far it sticks out toward you. The menu's camera uses this.
// middleZ is how far back the spot is that the camera turns around: the wall itself,
// or the post in the middle of a round wall. (out is measured from there.)
function wholeWallRoom() {
  let top = 0;
  let out = 0;
  for (const lane of lanes) {
    top = Math.max(top, lane.room.top);
    out = Math.max(out, lane.room.out);
  }
  if (ring !== null) {
    // Any side can be the one on the left or right, so use the widest one for both.
    const widest = ring.middleToSide + out;
    return { left: -widest, right: widest, top: top, out: widest, middleZ: ring.postZ };
  }
  const firstLane = lanes[0];
  const lastLane = lanes[lanes.length - 1];
  return {
    left: firstLane.centerX + firstLane.room.left,
    right: lastLane.centerX + lastLane.room.right,
    top: top,
    out: out,
    middleZ: 0
  };
}

// Put the mat under the middle of the whole wall. Your climb is always at x = 0,
// so picking another climb slides the whole wall sideways. The mat has to slide
// along with it, or it looks like the mat is the thing that moves (Amy).
// This only changes how the mat looks: falling uses the height 0, not the mat.
const floorPastWall = 3; // how far the mat goes past each end of the wall, at least

function placeFloor() {
  // A round wall has a round mat, with the island in its middle (step 72).
  floor.visible = ring === null;
  roundFloor.visible = ring !== null;
  if (ring !== null) {
    roundFloor.position.z = ring.postZ;
    return;
  }
  if (lanes.length === 1) {
    // One wall on its own (like in the route maker): the mat stays in the middle.
    floor.position.x = 0;
    floor.scale.x = 1;
    return;
  }
  const room = wholeWallRoom();
  const widthNeeded = room.right - room.left + 2 * floorPastWall;
  floor.position.x = (room.left + room.right) / 2;
  floor.scale.x = Math.max(1, widthNeeded / floorWidth); // 1 is its normal width
}

// Work out where each lane goes: your lane at 0, and the others side by side
// next to it. width is the room an older wall takes up, and panelWidth is how
// wide its own panels are. A wall of connected panels takes up as much as it
// needs, and so does a climb on one whole wall (step 58).
const panelLaneGap = 0.5; // empty space on each side of a wall of connected panels

function layOutLanes(stripRoutes, width, panelWidth) {
  const laidOut = [];
  let edge = 0; // where the last lane ended
  for (const route of stripRoutes) {
    const room = roomForLane(route, width);
    let edges = { left: -panelWidth / 2, right: panelWidth / 2 };
    if (isOnOneWall(route)) {
      edges = laneEdgesFor(route);
      room.left = edges.left; // no empty space or join next to it
      room.right = edges.right;
    }
    // centerX is where the lane's own x = 0 goes.
    laidOut.push({ route: route, room: room, centerX: edge - room.left, left: edges.left, right: edges.right });
    edge = edge + room.right - room.left;
  }

  const yourLane = laidOut.find(function (lane) {
    return lane.route === game.route;
  });
  const yourX = yourLane.centerX;
  for (const lane of laidOut) {
    lane.centerX = lane.centerX - yourX;
    if (isOnRoundWall(game.route)) {
      lane.centerX = 0; // a round wall's lanes all start in front of you (see layOutRing)
    }
    // Each lane gets its own copy of the wall's color, so one lane can
    // light up on its own (see lightUpLane).
    if (lane.route.panelWall !== undefined) {
      lane.panelWall = movePanelWall(lane.route.panelWall, lane.centerX);
      lane.panels = foldedPanelsOf(lane.panelWall, frontDepth);
      // On one whole wall, the panels look just like their neighbors (step 58).
      lane.material = isOnOneWall(lane.route) ? wallMaterial.clone() : panelMaterial.clone();
    } else {
      lane.panels = panelsOfLane(lane.route, lane.centerX);
      lane.material = wallMaterial.clone();
    }
    // Slide the lane's picture so the bolt holes line up with the other lanes
    // (step 59): the grid starts at the first lane. Stacked panels measure x
    // from the middle of their own lane, and connected panels from yours.
    const gridStart = laidOut[0].centerX;
    const pictureStart = lane.panelWall === undefined ? lane.centerX : 0;
    lane.material.map = wallPictureForLane(laidOut.indexOf(lane), pictureStart - gridStart);
  }
  return laidOut;
}

// How much room a route's wall takes up in the real world, measured from its
// own x = 0: how far it goes to the left and right, how high its top is, and
// how far it sticks out toward you.
function roomForLane(route, width) {
  if (route.panelWall === undefined) {
    const room = { left: -width / 2, right: width / 2, top: 0, out: 0 };
    for (const panel of panelsOf(route)) {
      const topOut = panel.frontZ + panel.height * Math.sin(panel.tilt); // the panel's top edge
      room.top = room.top + panel.height * Math.cos(panel.tilt);
      room.out = Math.max(room.out, panel.frontZ, topOut);
    }
    return room;
  }
  // Connected panels: a box around every corner of the folded wall.
  const box = new THREE.Box3();
  for (const mesh of makePanelMeshes(route.panelWall, frontDepth, wallThickness)) {
    mesh.geometry.computeBoundingBox();
    box.union(mesh.geometry.boundingBox);
    mesh.geometry.dispose(); // we only needed its size
  }
  return {
    left: box.min.x - panelLaneGap,
    right: box.max.x + panelLaneGap,
    top: box.max.y,
    out: Math.max(0, box.max.z)
  };
}

// Draw a lane that's a wall of connected panels.
function drawPanelLane(lane) {
  const meshes = makePanelMeshes(lane.panelWall, frontDepth, wallThickness, lane.material);
  for (const mesh of meshes) {
    if (mesh.isLineSegments && isOnOneWall(lane.route)) {
      mesh.geometry.dispose(); // we don't need it
      continue; // no dark outlines: it should look like one wall with its neighbors (step 58)
    }
    scene.add(mesh);
    panelMeshes.push(mesh); // so clearWall takes it away later
  }
  meshes[0].userData.hasOwnMaterial = true; // dispose the lane's color once, with its first panel
}

// Draw a lane with the older kind of wall: panels stacked on top of each other.
function drawStackedLane(lane) {
  // Step 49: each panel is a box on each side of each of its folds.
  // Amy: a panel's twist (at its bottom) is a curved sheet of its own.
  const leftEdge = lane.centerX + lane.left;
  const rightEdge = lane.centerX + lane.right;
  for (const panel of lane.panels) {
    let boxBottom = 0; // how far up the panel the boxes start
    if (panel.twistFrom !== undefined) {
      boxBottom = panel.twistHeight;
      addTwist(lane, panel, leftEdge, rightEdge);
    }
    // Each piece between folds is a solid sheet from the top of the
    // twist (or the panel's bottom) to the panel's top. It's drawn from
    // wallPoint, like the twist, so the pieces always meet (Amy).
    const pieces = piecesBetweenFolds(panel.corners, leftEdge, rightEdge);
    const ys = [panel.startY + boxBottom, panel.startY + panel.height];
    const mesh = addWallSheet(lane, pieces, ys);
    if (panel === lane.panels[0]) {
      mesh.userData.hasOwnMaterial = true; // dispose the lane's color once, with its first panel
    }
  }
}

// Cut a panel from leftEdge to rightEdge at each of its folds: gives back
// a list of pieces, each [left x, right x].
function piecesBetweenFolds(corners, leftEdge, rightEdge) {
  const cuts = [leftEdge]; // where pieces start and end, left to right
  for (const corner of corners) {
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
  return pieces;
}

// Amy: the twist at the bottom of a panel that folds differently from the
// one below. It's a curved sheet made of little triangles, with a corner
// of the sheet at every spot of a grid on the flat wall, put where
// wallPoint says. Each grid spot also remembers its flat x and y (as its
// "uv"), so a click on the twist can find the flat spot (flatSpotFromRay).
const twistColumns = 30; // how many pieces across
const twistRows = 6;     // how many pieces up

function addTwist(lane, panel, leftEdge, rightEdge) {
  // The sheet is cut into pieces at every fold of both panels. Each piece
  // is smooth, and the pieces meet at a sharp crease (Amy: like the panels).
  // Each piece gets columns evenly spread across it.
  const pieces = [];
  for (const [pieceLeft, pieceRight] of piecesBetweenFolds(panel.corners.concat(panel.twistFrom.corners), leftEdge, rightEdge)) {
    const columns = Math.max(1, Math.round(twistColumns * (pieceRight - pieceLeft) / (rightEdge - leftEdge)));
    const xs = [];
    for (let c = 0; c <= columns; c = c + 1) {
      xs.push(pieceLeft + (pieceRight - pieceLeft) * c / columns);
    }
    pieces.push(xs);
  }
  const ys = [];
  for (let r = 0; r <= twistRows; r = r + 1) {
    ys.push(panel.startY + panel.twistHeight * r / twistRows);
  }
  const twist = addWallSheet(lane, pieces, ys);
  if (lane.centerX === 0) {
    twistMeshes.push(twist); // your lane: clicks can land on it
  }
}

// A solid piece of wall (Amy): a front sheet (the climbing side), a back
// sheet a wall's thickness behind it, a strip closing each end, and a top
// and a bottom. pieces is a list of pieces between folds, each a list of
// flat x's (or [left x, right x]); ys is the flat heights of its rows.
// Every spot is put where wallPoint says, so it fits the bent wall. Each
// grid of spots makes 2 triangles for every 4 neighbors.
function addWallSheet(lane, pieces, ys) {
  const corners = []; // 3D spots, 3 numbers each
  const flatSpots = []; // flat x and y of each, 2 numbers each (for clicks)
  const triangles = [];
  const front = frontDepth;                // flat z of the front face
  const back = frontDepth - wallThickness; // flat z of the back face

  // Add a grid: rows and across are two lists, and spotAt(row, a) gives
  // the flat [x, y, z] of one spot. faceOut false flips the triangles
  // round, so a sheet facing the other way is lit right.
  function addGrid(rows, across, spotAt, faceOut) {
    const first = corners.length / 3; // number of the grid's first spot
    for (const row of rows) {
      for (const a of across) {
        const [x, y, z] = spotAt(row, a);
        const spot = wallPoint(x, y, z, lane.panels);
        corners.push(spot.x, spot.y, spot.z);
        flatSpots.push(x - lane.centerX, y);
      }
    }
    const perRow = across.length;
    for (let r = 0; r < rows.length - 1; r = r + 1) {
      for (let c = 0; c < perRow - 1; c = c + 1) {
        const here = first + r * perRow + c;
        const right = here + 1;
        const up = here + perRow;
        const upRight = up + 1;
        if (faceOut) {
          triangles.push(here, right, upRight, here, upRight, up);
        } else {
          triangles.push(here, upRight, right, here, up, upRight);
        }
      }
    }
  }
  const bottomY = ys[0];
  const topY = ys[ys.length - 1];
  for (const xs of pieces) {
    addGrid(ys, xs, function (y, x) { return [x, y, front]; }, true);  // the front
    addGrid(ys, xs, function (y, x) { return [x, y, back]; }, false);  // the back
    addGrid([front, back], xs, function (z, x) { return [x, topY, z]; }, true);     // the top
    addGrid([front, back], xs, function (z, x) { return [x, bottomY, z]; }, false); // the bottom
  }
  // The ends, at the lane's left and right edges.
  const leftX = pieces[0][0];
  const lastPiece = pieces[pieces.length - 1];
  const rightX = lastPiece[lastPiece.length - 1];
  addGrid(ys, [back, front], function (y, z) { return [leftX, y, z]; }, true);
  addGrid(ys, [back, front], function (y, z) { return [rightX, y, z]; }, false);

  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  shape.setAttribute("uv", new THREE.Float32BufferAttribute(flatSpots, 2));
  shape.setIndex(triangles);
  // Light is smoothed only inside each grid, because the grids don't share
  // spots. So the creases at the folds (and the edges) stay sharp.
  shape.computeVertexNormals();
  const mesh = new THREE.Mesh(shape, lane.material);
  scene.add(mesh);
  panelMeshes.push(mesh);
  return mesh;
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
function addJoin(leftLane, rightLane) {
  const leftX = leftLane.centerX + leftLane.right;   // the left lane's right edge
  const rightX = rightLane.centerX + rightLane.left; // the right lane's left edge
  const leftHeight = laneHeight(leftLane);
  const rightHeight = laneHeight(rightLane);

  // The steps, as parts of the way up (0 at the bottom, 1 at the top): evenly
  // spread, plus extra steps inside each lane's twists (Amy), so the strip
  // follows a twist closely instead of stretching across it.
  const parts = [];
  for (let step = 0; step <= joinSteps; step = step + 1) {
    parts.push(step / joinSteps);
  }
  for (const [lane, height] of [[leftLane, leftHeight], [rightLane, rightHeight]]) {
    for (const panel of lane.panels) {
      if (panel.twistFrom !== undefined) {
        for (let r = 0; r <= twistRows; r = r + 1) {
          parts.push((panel.startY + panel.twistHeight * r / twistRows) / height);
        }
      }
    }
  }
  parts.sort(function (a, b) {
    return a - b;
  });
  const steps = parts.length - 1;

  // Two points at each step: one on each lane's front face (flat z = 0.15).
  const corners = [];
  for (const part of parts) {
    const leftPoint = wallPoint(leftX, part * leftHeight, frontDepth, leftLane.panels);
    const rightPoint = wallPoint(rightX, part * rightHeight, frontDepth, rightLane.panels);
    corners.push(leftPoint.x, leftPoint.y, leftPoint.z);
    corners.push(rightPoint.x, rightPoint.y, rightPoint.z);
  }

  // Each piece between step and step + 1 is a four-sided patch: two triangles.
  // (Corner numbers: 2 * step is the left point, 2 * step + 1 the right one.)
  const triangles = [];
  for (let step = 0; step < steps; step = step + 1) {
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

// Climbs you made can have any shape, so their tag has to look for a good spot.
const tagEdgeGap = 0.05;           // how far the tag stays from a panel's sides
const tagHoldGap = 0.03;           // and from the holds
const tagSearchFar = 2;            // how far from its usual spot the tag may go
const tagSizes = [1, 0.8, 0.6, 0.4]; // 1 is full size. It only shrinks if it has to.

// The flat pieces of a lane's wall, for finding room for the tag. Each piece is
// a function that says how far outside of it a flat spot is (below 0: on it).
function flatPiecesOf(lane) {
  if (lane.panelWall !== undefined) {
    return lane.panels.map(function (panel) {
      return function (x, y) { return howFarOutside(panel, x, y); };
    });
  }
  // Older walls: each panel is cut into boxes at its folds (and its twist isn't flat).
  const pieces = [];
  for (const panel of lane.panels) {
    const bottom = panel.startY + (panel.twistFrom === undefined ? 0 : panel.twistHeight);
    const top = panel.startY + panel.height;
    for (const [left, right] of piecesBetweenFolds(panel.corners, lane.centerX + lane.left, lane.centerX + lane.right)) {
      pieces.push(function (x, y) { return Math.max(left - x, x - right, bottom - y, y - top); });
    }
  }
  return pieces;
}

// Does a tag this big fit here: all 4 corners on the same flat piece, and no hold or
// other tag in the way?
function tagFits(lane, pieces, spot, size) {
  const halfWidth = tagWidth * size / 2;
  const halfHeight = tagHeight * size / 2;
  const isOnOnePiece = pieces.some(function (howFarOut) {
    return [-halfWidth, halfWidth].every(function (right) {
      return [-halfHeight, halfHeight].every(function (up) {
        return howFarOut(spot.x + right, spot.y + up) <= 0.001 - tagEdgeGap; // (0.001: tiny rounding errors)
      });
    });
  });
  if (isOnOnePiece === false) {
    return false;
  }
  const isOnOtherTag = lane.tagSpots.some(function (other) {
    const sizes = (size + other.size) / 2;
    return Math.abs(spot.x - other.x) < tagWidth * sizes + tagHoldGap &&
           Math.abs(spot.y - other.y) < tagHeight * sizes + tagHoldGap;
  });
  if (isOnOtherTag) {
    return false;
  }
  const holdsHere = climbsOnSameWall(lane.route).flatMap(function (climb) {
    return climb.holds; // flatMap puts all the climbs' holds in one list
  });
  return holdsHere.every(function (hold) {
    // How far the hold is from the closest part of the tag (0: its middle is on the tag).
    const sideways = Math.max(0, Math.abs(lane.centerX + hold.x - spot.x) - halfWidth);
    const upDown = Math.max(0, Math.abs(hold.y - spot.y) - halfHeight);
    // About how far the hold's shape reaches from its middle (see holdshapes.js).
    const holdSize = (hold.kind === "finish" ? 0.22 : 0.15) * (hold.scale || 1);
    let reachInSizes = hold.type === "volume" ? 3 : 1.8;
    if (hasVolumeShape(hold)) {
      reachInSizes = volumeReach(hold.shape); // step 64
    }
    const holdReach = holdSize * reachInSizes;
    return Math.hypot(sideways, upDown) >= holdReach + tagHoldGap;
  });
}

// The clear spot closest to where the tag usually goes, as { x, y, size }. It tries
// a full size tag everywhere first, then smaller ones. null if nothing fits.
function findTagSpot(lane, usualSpot) {
  const pieces = flatPiecesOf(lane);
  for (const size of tagSizes) {
    let best = null;
    let bestDistance = tagSearchFar;
    for (let across = -tagSearchFar; across <= tagSearchFar; across = across + 0.1) {
      for (let up = -tagSearchFar; up <= tagSearchFar; up = up + 0.1) {
        const distance = Math.hypot(across, up);
        const spot = { x: usualSpot.x + across, y: usualSpot.y + up, size: size };
        if (distance < bestDistance && tagFits(lane, pieces, spot, size)) {
          best = spot;
          bestDistance = distance;
        }
      }
    }
    if (best !== null) {
      return best;
    }
  }
  return null;
}

// The tag of one climb on this lane.
function addSign(lane, climb) {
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
  while (pen.measureText(climb.name).width > canvas.width - 24 * tagScale && nameSize > 16 * tagScale) {
    nameSize = nameSize - 2 * tagScale;
    pen.font = "bold " + nameSize + "px sans-serif";
  }
  pen.fillText(climb.name, canvas.width / 2, 50 * tagScale);
  pen.font = "bold " + 56 * tagScale + "px sans-serif";
  pen.fillText(climb.grade || "?", canvas.width / 2, 115 * tagScale);
  if (climb.difficulty !== undefined) {
    pen.font = 30 * tagScale + "px sans-serif";
    pen.fillText("Score " + climb.difficulty, canvas.width / 2, 168 * tagScale);
  }

  const picture = new THREE.CanvasTexture(canvas);
  picture.colorSpace = THREE.SRGBColorSpace; // so "tan" comes out the same tan as the wall
  picture.anisotropy = 8;                    // stays sharp when seen at an angle
  // Lit like the wall (MeshStandardMaterial), so it matches the wall's shade.
  const material = new THREE.MeshStandardMaterial({ map: picture });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(tagWidth, tagHeight), material);

  // Just left of the left-most start hold, stuck flat on the wall.
  let leftMostX = 0;
  let rightMostX = 0;
  for (const limb of ["leftHand", "rightHand", "leftFoot", "rightFoot"]) {
    const hold = climb.holds.find(function (oneHold) {
      return oneHold.id === climb.startPositions[limb];
    });
    if (hold !== undefined) {
      leftMostX = Math.min(leftMostX, hold.x);
      rightMostX = Math.max(rightMostX, hold.x);
    }
  }
  let tagSpot = { x: lane.centerX + leftMostX - 0.25 - tagWidth / 2, y: tagHeightUp };
  if (lane.tagSpots.length > 0) {
    // The second climb on this part of the wall: its tag goes on the right instead.
    tagSpot.x = lane.centerX + rightMostX + 0.25 + tagWidth / 2;
  }
  // Your own climbs: the closest clear spot to that.
  // On one whole wall (step 58) the climbs are so close that they need one too.
  const needsClearSpot = lane.route.madeByYou || lane.route.isMakerTest || isOnOneWall(lane.route);
  const clearSpot = needsClearSpot ? findTagSpot(lane, tagSpot) : null;
  if (clearSpot !== null) {
    tagSpot = clearSpot;
    sign.scale.setScalar(clearSpot.size);
  } else if (lane.panelWall !== undefined) {
    const smallest = tagSizes[tagSizes.length - 1];
    // No clear spot on connected panels: make it small, and move it onto the closest panel, away from all its sides.
    tagSpot = pushOntoPanel(panelUnder(tagSpot.x, tagSpot.y, lane.panels), tagSpot, smallest * tagWidth / 2, smallest * tagWidth / 2);
    sign.scale.setScalar(smallest);
  } else {
    // Never hanging off the wall's edge.
    tagSpot.x = Math.max(tagSpot.x, lane.centerX + lane.left + tagWidth / 2 + 0.05);
  }
  lane.tagSpots.push({ x: tagSpot.x, y: tagSpot.y, size: sign.scale.x });
  sign.position.copy(wallPoint(tagSpot.x, tagSpot.y, 0.16, lane.panels));
  // Facing out from the wall right there (even past a fold, step 49).
  sign.quaternion.copy(wallFacing(tagSpot.x, tagSpot.y, 0.16, lane.panels));
  sign.userData.isSign = true;
  scene.add(sign);
  panelMeshes.push(sign);
}

// How far along the laser is the first panel it hits, from any side? Infinity if it
// misses them all.
function wallDistanceOnRay(raycaster) {
  const solidParts = panelMeshes.filter(function (part) { return part.isMesh; }); // (not the outlines)
  const hits = raycaster.intersectObjects(solidParts, false);
  return hits.length === 0 ? Infinity : hits[0].distance;
}

// Push a real 3D spot away from connected panels, or null if it's fine there.
// (See pushFromPanels in panels.js. The older walls don't use this.)
function pushFromWall(spot, clearance, deepest) {
  return pushFromPanels(spot, clearance, deepest, frontDepth);
}

// The same for a falling climber, but from every side of the panels: front,
// back and edges.
function pushOutOfWall(spot, room) {
  return pushOutOfBoards(spot, room, frontDepth, wallThickness);
}

export { isOnRoundWall, ringIsOn, ringTurnOf, turnAroundRing, wholeWallRoom, climbsOnSameWall, wallDistanceOnRay, cameraFacingAt, pushFromWall, pushOutOfWall, buildWall, wallPoint, tiltAt, flatSpotFromRay, lanes, laneLeft, laneRight, lightUpLane, panels, panelDirections, sheetAmounts, wallFacing, wallOutBehind, cornersAt, cornerWallLength, cornerAngleBetween, sideGap, reachBetween, wallAngleAt };
