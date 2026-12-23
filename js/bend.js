// bend.js (step 34): drawing the climber on the bent wall.
// The game moves the climber's parts (body, cubes, elbows, knees, lines)
// on the FLAT wall (see wall.js). Those flat parts are never shown. Instead
// each one has a "shown" copy, and every frame bendEverything() puts each
// copy where wallPoint says its flat part is on the real wall, tipped to
// the wall's angle. On a straight wall the copy lands exactly on the flat part.

import * as THREE from "three";
import { scene } from "./scene.js";
import { wallPoint, tiltAt, panels, panelDirections, sheetAmounts, wallFacing, cornerWallLength } from "./wall.js";
import { scaledHoldFrontAt } from "./holds.js";

// Big holds (Amy): every part is drawn at least this far in front of a
// scaled hold it's in front of. The body is thick, so it needs more room.
const holdGapForBody = 0.2;
const holdGapForParts = 0.06; // cubes, elbows, knees and the limb lines

// How far out (flat z) this part should be drawn: where it already is, or
// in front of a big hold, whichever is further out.
function outInFrontOfHolds(x, y, z, gap) {
  const holdFront = scaledHoldFrontAt(x, y);
  if (holdFront === 0) {
    return z; // no big hold here
  }
  return Math.max(z, holdFront + gap);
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

// Put every shown copy on the real wall. Called every frame (and before
// placing the camera).
function bendEverything() {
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
        const z = outInFrontOfHolds(x, y, flatPoints.getZ(i), holdGapForParts);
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
        z = outInFrontOfHolds(p.x, p.y, p.z, holdGapForParts);
      }
      shown.position.copy(wallPoint(p.x, p.y, z));
      // It faces out from the wall where it is (tipped with the panel, and
      // near and past a corner turned to face out from the wall it's on,
      // step 49), then keeps its own turn on top (like the body's lean).
      const ownTurn = new THREE.Quaternion().setFromEuler(flat.rotation);
      shown.quaternion.copy(wallFacing(p.x, p.y, z)).multiply(ownTurn);
      shown.scale.copy(flat.scale);
      if (pair.keepsOffWall) {
        keepOffWall(shown, p.y);
      }
    }
  }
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

export { addBentCopy, bendEverything };
