// bend.js (step 34): drawing the climber on the bent wall.
// The game moves the climber's parts (body, cubes, elbows, knees, lines)
// on the FLAT wall (see wall.js). Those flat parts are never shown. Instead
// each one has a "shown" copy, and every frame bendEverything() puts each
// copy where wallPoint says its flat part is on the real wall, tipped to
// the wall's angle. On a straight wall the copy lands exactly on the flat part.

import * as THREE from "three";
import { scene } from "./scene.js";
import { wallPoint, tiltAt, panels, panelDirections, sheetAmounts, wallFacing, wallOutBehind, cornerWallLength, sideGap, reachBetween, pushFromWall } from "./wall.js";
import { panelWallIsOn } from "./panels.js";
import { scaledHoldFrontAt, limbOnVolumeHold } from "./holds.js";

// Big holds (Amy): every part is drawn at least this far in front of a
// scaled hold it's in front of. The body is thick, so it needs more room.
const holdGapForBody = 0.2;
const holdGapForParts = 0.06; // cubes, elbows, knees and the limb lines

// How far out (flat z) this part should be drawn: where it already is, or
// in front of a big hold, whichever is further out.
function outInFrontOfHolds(x, y, z, gap, standsOnTop = false) {
  const holdFront = scaledHoldFrontAt(x, y, standsOnTop);
  if (holdFront === 0) {
    return z; // no big hold here
  }
  return Math.max(z, holdFront + gap);
}

// Which feet can stand on the middle of a volume's top? The ones with their
// knee above them. With the knee lower than the foot, the leg would go down
// through the volume, so that foot goes on the front edge, like a hand.
function findStandingFeet() {
  const standingFeet = [];
  for (const pair of bentPairs) {
    const limb = pair.flat.userData.lineLimb;
    const isLeg = limb === "leftFoot" || limb === "rightFoot";
    const points = isLeg ? pair.flat.geometry.attributes.position : undefined;
    // Point 1 is the knee and point 2 is the foot.
    if (points !== undefined && points.count === 3 && points.getY(1) > points.getY(2)) {
      standingFeet.push(limb);
    }
  }
  return standingFeet;
}

// The body is long, so we check spots along it (bottom of the torso to the
// top of the head, and a little to each side) and use the furthest out.
function bodyOutInFrontOfHolds(p) {
  let z = p.z;
  for (const along of [-0.4, -0.2, 0, 0.2, 0.4, 0.6]) {
    for (const side of [-0.15, 0, 0.15]) {
      z = outInFrontOfHolds(p.x + side, p.y + along, z, holdGapForBody);
    }
  }
  return z;
}

const hiddenLayer = 1; // the camera only draws layer 0, so layer 1 is hidden
const bentPairs = [];  // a list of { flat, shown }

// Hide a flat part (and anything stuck to it, like the head) from the camera.
function hideFromCamera(mesh) {
  mesh.layers.set(hiddenLayer);
  for (const child of mesh.children) {
    hideFromCamera(child);
  }
}

// Make a shown copy of a mesh. It uses the same shape and material, so a
// color change on the flat part shows on the copy too. Children (like the
// head on the body) get copied as well.
function copyMesh(flatMesh) {
  const shown = new THREE.Mesh(flatMesh.geometry, flatMesh.material);
  shown.userData = flatMesh.userData; // like which limb a cube is
  for (const child of flatMesh.children) {
    const shownChild = copyMesh(child);
    shownChild.position.copy(child.position);
    shown.add(shownChild);
  }
  return shown;
}

// Give this a flat part (a mesh or a line) and it gives back its shown copy.
// keepsOffWall (step 44, Amy): true for the body, so it never sinks into a
// panel where two panels meet in a steep corner (see keepOffWall).
function addBentCopy(flatPart, keepsOffWall = false) {
  let shown;
  if (flatPart.isLine) {
    shown = new THREE.Line(new THREE.BufferGeometry(), flatPart.material);
  } else {
    shown = copyMesh(flatPart);
  }
  hideFromCamera(flatPart);
  scene.add(shown);
  bentPairs.push({ flat: flatPart, shown: shown, keepsOffWall: keepsOffWall });
  return shown;
}

// While a climber falls off a wall of connected panels, fall.js moves the
// shown copies itself, so it turns this off.
const bending = { isOn: true };

// Put every shown copy on the real wall. Called every frame (and before
// placing the camera).
// The climber's body: the flat one, and the one you see.
function findBodyPair() {
  return bentPairs.find(function (pair) {
    return pair.flat.userData.isClimberBody;
  });
}

// The body that the rules for falling use. You never see it. The body you see can lean
// out from the wall, and turns the right way in a crack, but that's only for looks. This
// one doesn't do that, so the looks never change how far you fall (Amy).
const fallBody = new THREE.Object3D(); // just a place and a turn, with no shape

function placeFallBody(flat, z) {
  const p = flat.position;
  fallBody.position.copy(wallPoint(p.x, p.y, z));
  const ownTurn = new THREE.Quaternion().setFromEuler(flat.rotation);
  fallBody.quaternion.copy(wallFacing(p.x, p.y, z, panels, false)).multiply(ownTurn);
  fallBody.scale.copy(flat.scale);
  keepOffWall(fallBody, p.y);
}

function bendEverything() {
  if (bending.isOn === false) {
    // Falling or hanging: the rules use the body you see.
    const shown = findBodyPair().shown;
    fallBody.position.copy(shown.position);
    fallBody.quaternion.copy(shown.quaternion);
    return;
  }
  const standingFeet = findStandingFeet();
  for (const pair of bentPairs) {
    const flat = pair.flat;
    const shown = pair.shown;
    shown.visible = flat.visible;

    if (flat.isLine) {
      // A line: bend each of its points.
      const flatPoints = flat.geometry.attributes.position;
      if (flatPoints === undefined) {
        continue; // not drawn yet
      }
      const points = [];
      for (let i = 0; i < flatPoints.count; i = i + 1) {
        const x = flatPoints.getX(i);
        const y = flatPoints.getY(i);
        const standsOnTop = i === flatPoints.count - 1 && standingFeet.includes(flat.userData.lineLimb); // a leg's last point
        const z = outInFrontOfHolds(x, y, flatPoints.getZ(i), holdGapForParts, standsOnTop);
        points.push(wallPoint(x, y, z));
      }
      shown.geometry.setFromPoints(points);
      shown.geometry.computeBoundingSphere();
    } else {
      // A mesh: move it, tip it back or forward with the wall, and keep its
      // own lean (rotation.z) and size.
      const p = flat.position;
      let z;
      if (pair.keepsOffWall) {
        z = bodyOutInFrontOfHolds(p); // the body
      } else {
        z = outInFrontOfHolds(p.x, p.y, p.z, holdGapForParts, standingFeet.includes(flat.userData.limb));
      }
      shown.position.copy(wallPoint(p.x, p.y, z));
      // It faces out from the wall where it is (tipped with the panel, and
      // near and past a corner turned to face out from the wall it's on,
      // step 49), then keeps its own turn on top (like the body's lean).
      const ownTurn = new THREE.Quaternion().setFromEuler(flat.rotation);
      shown.quaternion.copy(wallFacing(p.x, p.y, z)).multiply(ownTurn);
      shown.scale.copy(flat.scale);
      if (flat.userData.limb !== undefined) {
        // A hand or foot on a hold that's on a volume (step 65).
        const place = limbOnVolumeHold(p.x, p.y);
        if (place !== null) {
          shown.position.lerp(place.position, place.amount);
          shown.quaternion.slerp(place.quaternion, place.amount);
        }
      }
      if (pair.keepsOffWall) {
        keepOffWall(shown, p.y);
        placeFallBody(flat, z);
      }
    }
  }
  spreadMatchedCubes();
  leanBodyOut();
  for (const pair of bentPairs) {
    if (pair.flat.userData.shownJoint !== undefined) {
      bendOverHolds(pair.flat, pair.shown, standingFeet);
    }
  }
  // Arms and legs that go across a corner (after the loop, so their elbows
  // and knees have been placed already).
  for (const pair of bentPairs) {
    if (pair.flat.userData.shownJoint !== undefined) {
      drawLimbAcross(pair.flat, pair.shown);
    }
  }
  drawStandingUp();
}

// Arms and legs go over big holds and volumes, not through them (Amy). Both
// ends of a limb are already in front of them, but the part in between could
// still cut through an edge. So we check spots along the limb, and if one is
// inside a hold, the elbow or knee moves out from the wall until the limb
// fits. Looks only: the flat line, which the rules use, doesn't change.
const spotsPerHalf = 10;  // how many spots we check on each half of a limb
const mostExtraOut = 0.35; // the joint never goes further than this in front of the hold
const jointSpeed = 0.3;   // how much of the way it moves each frame, so it doesn't jump

function bendOverHolds(flatLine, shownLine, standingFeet) {
  const flatPoints = flatLine.geometry.attributes.position;
  if (flatPoints === undefined || flatPoints.count !== 3) {
    return;
  }
  // The shoulder or hip (0), the elbow or knee (1) and the hand or foot (2).
  const spots = [0, 1, 2].map(function (i) {
    const x = flatPoints.getX(i);
    const y = flatPoints.getY(i);
    const standsOnTop = i === 2 && standingFeet.includes(flatLine.userData.lineLimb);
    return { x: x, y: y, z: outInFrontOfHolds(x, y, flatPoints.getZ(i), holdGapForParts, standsOnTop) };
  });
  // On a hold that's on a volume, the hand or foot isn't right in front of its
  // flat spot (step 65). On a big hold it isn't as far out either, so the arm
  // or leg has to bend more to get around the hold.
  const place = limbOnVolumeHold(spots[2].x, spots[2].y);
  if (place !== null) {
    for (const axis of place.isBig ? ["x", "y", "z"] : ["x", "y"]) {
      spots[2][axis] = spots[2][axis] + (place.flatSpot[axis] - spots[2][axis]) * place.amount;
    }
  }
  const joint = spots[1];
  let wantedZ = joint.z;
  for (const end of [spots[0], spots[2]]) {
    // Go from this end (0) to the joint (1).
    for (let i = 1; i <= spotsPerHalf; i = i + 1) {
      const part = i / spotsPerHalf;
      const front = scaledHoldFrontAt(end.x + (joint.x - end.x) * part, end.y + (joint.y - end.y) * part, true);
      if (front === 0) {
        continue; // no big hold here
      }
      // How far out must the joint be, so that the limb is in front of the hold
      // at this spot? Moving the joint out by 1 moves this spot out by "part".
      const needed = front + holdGapForParts;
      const jointZ = end.z + (needed - end.z) / part;
      wantedZ = Math.max(wantedZ, Math.min(jointZ, needed + mostExtraOut));
    }
  }

  // Move there a bit at a time. (extraOut is remembered from the last frame.)
  const memory = flatLine.userData;
  const before = memory.extraOut || 0;
  memory.extraOut = before + (wantedZ - joint.z - before) * jointSpeed;
  if (memory.extraOut < 0.001) {
    memory.extraOut = 0;
    return; // it's drawn right already
  }
  const shownSpot = wallPoint(joint.x, joint.y, joint.z + memory.extraOut);
  memory.shownJoint.position.copy(shownSpot);
  shownLine.geometry.attributes.position.setXYZ(1, shownSpot.x, shownSpot.y, shownSpot.z);
  shownLine.geometry.attributes.position.needsUpdate = true;
  shownLine.geometry.computeBoundingSphere();
}

// Standing up on a slab (Amy). On the flat map the climber is always flat
// against the wall, so on a slab they'd lean back with it. When a hand lets
// go, the body turns around the feet until it's upright.
// Campusing on an overhang is the same thing upside down: with the feet off,
// the body turns around the hands until it hangs straight down.
// amount: 0 = flat against the wall, 1 = straight up and down. freeLimbs: the
// limbs that let go. hangsFrom: the flat spot between the hands when hanging,
// or null when standing. (updateStanding in climber.js changes these every frame.)
const standing = { amount: 0, freeLimbs: [], hangsFrom: null };

function drawStandingUp() {
  if (standing.amount === 0) {
    return;
  }
  const bodyPair = findBodyPair();
  const cubes = {}; // the shown cubes, by limb name
  for (const pair of bentPairs) {
    if (pair.flat.userData.limb !== undefined) {
      cubes[pair.flat.userData.limb] = pair.shown;
    }
  }

  // The turn that takes "up along the wall" to straight up, or part of it.
  const p = bodyPair.flat.position;
  const wallUp = wallPoint(p.x, p.y + 0.01, 0.15).sub(wallPoint(p.x, p.y - 0.01, 0.15)).normalize();
  const wholeTurn = new THREE.Quaternion().setFromUnitVectors(wallUp, new THREE.Vector3(0, 1, 0));
  const turn = new THREE.Quaternion().slerp(wholeTurn, standing.amount);

  // Everything turns around the spot between the feet, or between the hands.
  let middle = cubes.leftFoot.position.clone().lerp(cubes.rightFoot.position, 0.5);
  if (standing.hangsFrom !== null) {
    middle = wallPoint(standing.hangsFrom.x, standing.hangsFrom.y, 0.35);
  }
  function turned(spot) {
    return spot.clone().sub(middle).applyQuaternion(turn).add(middle);
  }

  bodyPair.shown.position.copy(turned(bodyPair.shown.position));
  bodyPair.shown.quaternion.premultiply(turn);
  fallBody.position.copy(turned(fallBody.position));
  fallBody.quaternion.premultiply(turn);
  for (const limb of standing.freeLimbs) {
    cubes[limb].position.copy(turned(cubes[limb].position));
    cubes[limb].quaternion.premultiply(turn);
  }

  // The arms and legs: the shoulder or hip (point 0) turns with the body. The
  // cube's end (point 2) only turns if that limb let go, and the elbow or
  // knee (point 1) goes halfway if the other end stays on the wall.
  for (const pair of bentPairs) {
    const limb = pair.flat.userData.lineLimb;
    const points = pair.shown.geometry.attributes.position;
    if (limb === undefined || points === undefined || points.count !== 3) {
      continue;
    }
    const start = turned(new THREE.Vector3().fromBufferAttribute(points, 0));
    let joint = new THREE.Vector3().fromBufferAttribute(points, 1);
    let end = new THREE.Vector3().fromBufferAttribute(points, 2);
    if (standing.freeLimbs.includes(limb)) {
      joint = turned(joint);
      end = turned(end);
    } else {
      joint.lerp(turned(joint), 0.5);
    }
    pair.flat.userData.shownJoint.position.copy(joint);
    pair.shown.geometry.setFromPoints([start, joint, end]);
    pair.shown.geometry.computeBoundingSphere();
  }
}

// Matching (Amy): two limbs on the same hold have their cubes in the same
// place, so one hid the other. So cubes that overlap are drawn side by side,
// in this order from left to right. Only the shown cubes move: the flat ones,
// which the rules use, stay on the hold.
const matchedOrder = ["leftHand", "leftFoot", "rightFoot", "rightHand"];

function spreadMatchedCubes() {
  // The climber's cubes (they remember their limb), sorted into that order.
  const cubes = bentPairs.filter(function (pair) {
    return pair.flat.userData.limb !== undefined;
  });
  cubes.sort(function (a, b) {
    return matchedOrder.indexOf(a.flat.userData.limb) - matchedOrder.indexOf(b.flat.userData.limb);
  });
  // Every two cubes that overlap push each other apart until they just touch.
  for (let i = 0; i < cubes.length; i = i + 1) {
    for (let j = i + 1; j < cubes.length; j = j + 1) {
      const cubeWidth = cubes[i].flat.geometry.parameters.width;
      const gap = cubes[i].flat.position.distanceTo(cubes[j].flat.position);
      if (gap < cubeWidth) {
        const push = (cubeWidth - gap) / 2;
        cubes[i].shown.translateX(-push); // left along the wall
        cubes[j].shown.translateX(push);  // right along the wall
      }
    }
  }
}

// The arrow straight out from the wall at one of a flat line's points.
function wallOutAt(flatPoints, i) {
  const facing = wallFacing(flatPoints.getX(i), flatPoints.getY(i), flatPoints.getZ(i));
  return new THREE.Vector3(0, 0, 1).applyQuaternion(facing);
}

// An arm or leg to the wall across a corner (Amy): bending its flat line
// would draw it along the walls, round the fold. So its elbow or knee is
// moved to where it belongs on a straight line across. The line's three
// points are the shoulder or hip (0), the elbow or knee (1), and the cube (2).
const fullyAcross = 0.6; // this much shorter than round the fold = drawn all the way across

function drawLimbAcross(flatLine, shownLine) {
  const flatPoints = flatLine.geometry.attributes.position;
  const points = shownLine.geometry.attributes.position;
  if (flatPoints === undefined || flatPoints.count !== 3) {
    return;
  }
  // How much shorter is it straight across than along the walls?
  const startX = flatPoints.getX(0);
  const startY = flatPoints.getY(0);
  const endX = flatPoints.getX(2);
  const endY = flatPoints.getY(2);
  let shorter = Math.abs(endX - startX) - Math.abs(sideGap(endX, startX, endY));
  if (panelWallIsOn()) {
    // Connected panels can fold any way, so up and down counts too.
    shorter = Math.hypot(endX - startX, endY - startY) - reachBetween(endX, endY, startX, startY);
  }
  if (shorter < 0.001) {
    return; // not across a fold: it's drawn right already
  }

  const start = new THREE.Vector3().fromBufferAttribute(points, 0);
  const joint = new THREE.Vector3().fromBufferAttribute(points, 1);
  const end = new THREE.Vector3().fromBufferAttribute(points, 2);
  const across = start.clone().lerp(end, 0.5); // halfway along the straight line

  // Not fully stretched? Then it bends (the same Pythagoras as redrawLine),
  // at a right angle to the limb. The elbow or knee goes out of the corner,
  // halfway between "out" from the two walls, so it never goes into a wall.
  const { partLength, shownJoint } = flatLine.userData;
  const half = start.distanceTo(end) / 2;
  if (half < partLength) {
    const along = end.clone().sub(start).normalize();
    const side = wallOutAt(flatPoints, 0).add(wallOutAt(flatPoints, 2));
    side.addScaledVector(along, -side.dot(along)).normalize();
    across.addScaledVector(side, Math.sqrt(partLength * partLength - half * half));
  }

  // Near the fold, go over to this a bit at a time, so the joint never jumps.
  joint.lerp(across, Math.min(1, shorter / fullyAcross));
  shownJoint.position.copy(joint);
  shownLine.geometry.setFromPoints([start, joint, end]);
  shownLine.geometry.computeBoundingSphere();
}

// Step 44 (Amy): where a roof sticks out above a straight panel, the body
// (and its head) could poke into the roof. So we check spots along the body,
// from its bottom to the top of its head, and if any spot is closer than
// wallClearance to the front of a panel, we push the body straight out from
// that panel until it fits. (A few rounds, in case two panels push.)
// It's pushed halfway between "out from the body's own panel" and "out
// from the panel it pokes into", so it doesn't just slide down the wall.
const wallClearance = 0.2;            // the body's thickness, plus a little
const bodySpotsAlong = [-0.4, -0.2, 0, 0.2, 0.4, 0.6]; // bottom of torso to top of head

function keepOffWall(shown, flatY) {
  if (panelWallIsOn()) {
    keepOffPanels(shown);
    return;
  }
  const ownTilt = tiltAt(flatY);
  const ownOut = new THREE.Vector3(0, -Math.sin(ownTilt), Math.cos(ownTilt));
  shown.updateMatrixWorld();
  for (let round = 0; round < 3; round = round + 1) {
    let pushedThisRound = false;
    for (const along of bodySpotsAlong) {
      const spot = shown.localToWorld(new THREE.Vector3(0, along, 0));
      for (const panel of panels) {
        // This spot measured in the panel's own directions: "up" the
        // panel's slope, and "out" from its front face.
        const up = new THREE.Vector3(0, Math.cos(panel.tilt), Math.sin(panel.tilt));
        const outward = new THREE.Vector3(0, -Math.sin(panel.tilt), Math.cos(panel.tilt));
        const fromCorner = spot.clone().sub(new THREE.Vector3(spot.x, panel.frontY, panel.frontZ));
        const upAmount = fromCorner.dot(up);
        const outAmount = fromCorner.dot(outward);
        const isInFrontOfPanel = upAmount >= 0 && upAmount <= panel.height;
        if (isInFrontOfPanel && outAmount < wallClearance && outAmount > -1) {
          // Halfway direction, and far enough along it to clear this panel.
          const pushDirection = ownOut.clone().add(outward).normalize();
          const distance = (wallClearance - outAmount) / pushDirection.dot(outward);
          shown.position.addScaledVector(pushDirection, distance);
          shown.updateMatrixWorld();
          pushedThisRound = true;
        }
      }
    }
    // Step 49: the wall past a corner's fold is a wall too. Push the body
    // straight out from it if it's in front of it and too close.
    if (keepOffCornerWalls(shown)) {
      pushedThisRound = true;
    }
    if (pushedThisRound === false) {
      return; // the body fits
    }
  }
}

// The same for a wall of connected panels.
function keepOffPanels(shown) {
  for (let round = 0; round < 3; round = round + 1) {
    for (const along of bodySpotsAlong) {
      shown.updateMatrixWorld();
      const spot = shown.localToWorld(new THREE.Vector3(0, along, 0));
      const push = pushFromWall(spot, wallClearance, 1); // 1: farther behind a panel isn't poking into it
      if (push !== null) {
        shown.position.add(push);
      }
    }
  }
}

// Leaning out (Amy): in a crack, a corner or where a wall meets a roof, your hands
// and feet are on walls with different angles. The holds can be close to the body
// there, so the arms and legs folded up a lot and stuck out in front of it. Climbers
// lean back then. So the body moves straight out from the wall until the arms and
// legs are stretched enough. On one flat wall it stays where it is.
// Looks only: the rules use the flat body, which doesn't move.
const twoAngles = 20 * Math.PI / 180; // walls this far apart count as different (20 degrees)
const stretchedEnough = 0.55; // 0 = folded up, 1 = straight (the average of all four)
const farthestLeanOut = 0.7;  // in meters
const leanOutStep = 0.005;    // try it a little at a time
const leanOutSpeed = 0.2;     // how much of the way it moves each frame, so it doesn't jump
let leanOut = 0;              // how far the body leans out right now

function leanBodyOut() {
  const shown = findBodyPair().shown;
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(shown.quaternion);
  const limbs = findStretchedLimbs(shown);
  const leansOut = isOnTwoAngles();
  let lean = 0;
  while (leansOut && lean < farthestLeanOut) {
    const next = stretchesAt(limbs, out, lean + leanOutStep);
    const average = (next[0] + next[1] + next[2] + next[3]) / 4;
    if (average > stretchedEnough || Math.max(...next) > 1) {
      break; // stretched enough, or an arm or leg would be too short
    }
    lean = lean + leanOutStep;
  }
  // Standing up on a slab or hanging from your hands, the body has its own spot
  // (see drawStandingUp), so it doesn't lean out there.
  const wanted = lean * (1 - standing.amount);
  leanOut = leanOut + (wanted - leanOut) * leanOutSpeed;
  shown.position.addScaledVector(out, leanOut);
}

// Are any two of the hands and feet on walls that face different ways?
function isOnTwoAngles() {
  const outs = []; // for each hand and foot, the arrow straight out from the wall behind it
  for (const pair of bentPairs) {
    if (pair.flat.userData.limb !== undefined) {
      outs.push(wallOutBehind(pair.flat.position.x, pair.flat.position.y));
    }
  }
  return outs.some(function (one) {
    return outs.some(function (other) {
      return one.angleTo(other) >= twoAngles;
    });
  });
}

// For each arm and leg: the arrow from the shoulder or hip to the hand or foot
// you see, and how long the limb is.
function findStretchedLimbs(shown) {
  const limbs = [];
  for (const pair of bentPairs) {
    const { lineLimb, joinSpot, partLength } = pair.flat.userData;
    if (joinSpot === undefined) {
      continue; // not an arm or leg
    }
    const cube = bentPairs.find(function (other) {
      return other.flat.userData.limb === lineLimb;
    });
    const shoulder = joinSpot.clone().applyQuaternion(shown.quaternion).add(shown.position);
    limbs.push({ arrow: cube.shown.position.clone().sub(shoulder), length: 2 * partLength });
  }
  return limbs;
}

// How stretched is each arm and leg if the body leans out this far?
function stretchesAt(limbs, out, lean) {
  return limbs.map(function (limb) {
    return limb.arrow.clone().addScaledVector(out, -lean).length() / limb.length;
  });
}

// Step 49: is any spot along the body too close to (or inside) the turned
// wall past a corner's fold? Then push it out from that wall. Gives back
// true if it pushed.
function keepOffCornerWalls(shown) {
  let pushed = false;
  for (const along of bodySpotsAlong) {
    const spot = shown.localToWorld(new THREE.Vector3(0, along, 0));
    for (const panel of panels) {
      for (const corner of panel.corners) { // each panel has its own (Amy)
        if (pushOutOfCornerWall(spot, shown, corner, panel)) {
          spot.copy(shown.localToWorld(new THREE.Vector3(0, along, 0)));
          pushed = true;
        }
      }
    }
  }
  return pushed;
}

// One spot of the body against one panel of one corner's turned wall.
// Gives back true if it pushed the body.
function pushOutOfCornerWall(spot, shown, corner, panel) {
  const turned = panelDirections(panel, corner.turn);
  // The fold's bottom on this panel (on the wall's front face).
  const foldBottom = new THREE.Vector3(corner.x, panel.frontY, panel.frontZ);
  const amounts = sheetAmounts(spot.clone().sub(foldBottom), turned);
  const upAmount = amounts.up;
  // How far past the fold (away from the middle wall), and out from it.
  const pastFold = amounts.side * corner.direction;
  const outAmount = amounts.out;
  // (The turned wall only goes as far as the lane's edge.)
  const isInFront = upAmount >= 0 && upAmount <= panel.height && pastFold >= 0 && pastFold <= cornerWallLength(corner);
  if (isInFront && outAmount < wallClearance && outAmount > -1) {
    shown.position.addScaledVector(turned.out, wallClearance - outAmount);
    shown.updateMatrixWorld();
    return true;
  }
  return false;
}

export { addBentCopy, bendEverything, bending, standing, fallBody, isOnTwoAngles };
