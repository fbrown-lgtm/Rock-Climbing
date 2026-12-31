// limbs.js: the solid arms and legs you see (step 60, part 1). Looks only.
//
// The game works out every arm and leg as a line with three points: the
// shoulder or hip, the elbow or knee, and the hand or foot. Those lines are
// still there, but you can't see them any more. Here each half of a line gets a
// solid piece, which we stretch and turn every frame so it lies on the line.
// So the arms and legs bend, fall and stand up just like the lines did.
//
// The lines don't always start on the body you see: near a roof, a corner or a big
// hold, the body gets pushed away from the wall and the lines don't. So every arm
// and leg starts at a fixed spot on the body instead (see joinToBody).

import * as THREE from "three";
import { scene } from "./scene.js";
import { pushOutOfWall } from "./wall.js";

// How thick each piece is at its two ends, in meters from the middle to the
// outside: [closest to the body, farthest from it].
const armPieces = [[0.045, 0.04], [0.04, 0.032]];  // upper arm, forearm
const legPieces = [[0.06, 0.048], [0.048, 0.036]]; // thigh, lower leg

// Sleeves and the legs of the shorts (step 60, part 2): how much of the first
// piece they cover (0.5 = half), and how much thicker than the limb they are.
const sleeveLength = 0.5;
const shortsLength = 0.55;
const clothThickness = 0.012;

const solidLimbs = []; // every arm and leg: { line, handOrFoot, pieces, join }

// Give a line you see (a shown line, see bend.js) its solid pieces.
// limb is a limb name like "leftHand". clothMaterial is the color of its sleeve
// or shorts (leave it out for bare arms and legs). handOrFoot is the shown cube
// at the end: two hands on one hold are drawn side by side, and then each arm
// has to end at its own hand. join says how the limb is joined to the body:
// { body, spot, joint, partLength } = the body you see, the shoulder or hip on it,
// the elbow or knee ball, and how long each half of the limb is. (The belayer has
// no join, because their lines already start in the right place.)
function addSolidLimb(line, handOrFoot, limb, material, clothMaterial, join) {
  line.material.visible = false; // hide the line itself. (It still moves.)
  const isArm = limb === "leftHand" || limb === "rightHand";
  const pieces = [];
  for (const [bodyEnd, farEnd] of isArm ? armPieces : legPieces) {
    // A cylinder 1 long, so its length can be set by scaling it. Its top
    // (the first number) goes at the far end.
    const piece = new THREE.Mesh(new THREE.CylinderGeometry(farEnd, bodyEnd, 1, 12), material);
    scene.add(piece);
    pieces.push(piece);
  }
  if (clothMaterial !== undefined) {
    // The cloth is part of the first piece, so it moves and stretches with it.
    // The piece is 1 long, with its body end at -0.5.
    const [bodyEnd, farEnd] = isArm ? armPieces[0] : legPieces[0];
    const length = isArm ? sleeveLength : shortsLength;
    const cloth = new THREE.Mesh(
      new THREE.CylinderGeometry(farEnd + clothThickness * 2, bodyEnd + clothThickness, length, 14), clothMaterial
    );
    cloth.position.y = -0.5 + length / 2;
    pieces[0].add(cloth);
  }
  solidLimbs.push({ line: line, handOrFoot: handOrFoot, pieces: pieces, join: join });
  return pieces;
}

const up = new THREE.Vector3(0, 1, 0); // the way a cylinder points before we turn it

// Where should this limb's three points be, so that it starts at its shoulder or hip
// on the body? Gives back [shoulder or hip, elbow or knee, hand or foot].
// linePoints are the three points of its line. We only use them to see which way the
// elbow or knee sticks out.
// seconds is the time since the last frame.
const outALittle = 0.05;
const jointRoom = 0.05; // the middle of an elbow or knee stays this far from the wall
function joinToBody(join, linePoints, handSpot, seconds) {
  // From "compared to the body" to a real spot: turn it, then add the body's spot.
  const start = join.spot.clone().applyQuaternion(join.body.quaternion).add(join.body.position);
  const end = handSpot.clone();
  const joint = start.clone().lerp(end, 0.5); // halfway: right for a straight limb

  const half = start.distanceTo(end) / 2;
  if (half > 0.001 && half < join.partLength) {
    // Not fully stretched, so it bends. "side" is the way the line's elbow sticks out,
    // plus a little bit away from the wall (so there's always a way to go).
    const [lineStart, lineJoint, lineEnd] = linePoints;
    const side = lineJoint.clone().sub(lineStart.clone().lerp(lineEnd, 0.5));
    const out = new THREE.Vector3(0, 0, 1).applyQuaternion(join.body.quaternion); // away from the wall
    side.addScaledVector(out, outALittle);
    // It has to be at a right angle to the limb.
    const along = end.clone().sub(start).normalize();
    makeRightAngle(side, along);
    makeRightAngle(out, along);
    if (join.side !== undefined) {
      makeRightAngle(join.side, along); // the limb moved since the last frame
      swingToward(join.side, side, out, along, jointSwingSpeed * seconds);
      side.copy(join.side);
    }
    join.side = side.clone(); // remember it for the next frame
    // Pythagoras again (see redrawLine in climber.js): how far out the elbow goes.
    joint.addScaledVector(side, Math.sqrt(join.partLength * join.partLength - half * half));

    // Is the elbow or knee in the wall now? Then push it out.
    const push = pushOutOfWall(joint, jointRoom);
    if (push !== null) {
      joint.add(push);
    }
  }
  return [start, joint, end];
}

// Take away the bit of an arrow that goes along the limb, and make it 1 long.
// Then it's at a right angle to the limb.
function makeRightAngle(arrow, along) {
  arrow.addScaledVector(along, -arrow.dot(along)).normalize();
}

// Elbows and knees swing to their other side instead of jumping there (Amy).
// This turns the arrow "side" around the limb toward "wanted", by at most maxTurn.
const jointSwingSpeed = 2 * Math.PI; // radians per second: halfway round takes half a second
const farAround = 100 * Math.PI / 180;
function swingToward(side, wanted, out, along, maxTurn) {
  let target = wanted;
  if (side.angleTo(wanted) > farAround && side.angleTo(out) > 0.01) {
    target = out; // a long way round: go past the outside, not through the wall
  }
  // Which way round is shorter? The cross product points along the limb for one way,
  // and against it for the other.
  const isForward = side.clone().cross(target).dot(along) >= 0;
  const turn = Math.min(side.angleTo(target), maxTurn);
  side.applyAxisAngle(along, isForward ? turn : -turn);
}

// Called every frame, after the lines have moved: put each piece on its half of the limb.
let lastTime = performance.now(); // when the last frame was, in milliseconds
function updateSolidLimbs() {
  // Seconds since the last frame, but never more than 0.1 (if the tab was hidden).
  const now = performance.now();
  const seconds = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  for (const { line, handOrFoot, pieces, join } of solidLimbs) {
    const linePoints = [];
    const onLine = line.geometry.attributes.position; // undefined = not drawn yet
    for (let i = 0; onLine !== undefined && i < onLine.count; i = i + 1) {
      linePoints.push(new THREE.Vector3().fromBufferAttribute(onLine, i));
    }
    let points = linePoints;
    if (join !== undefined && linePoints.length === 3) {
      points = joinToBody(join, linePoints, handOrFoot.position, seconds);
      join.joint.position.copy(points[1]); // the elbow or knee ball goes along
    }
    for (let i = 0; i < pieces.length; i = i + 1) {
      const piece = pieces[i];
      piece.visible = line.visible && i + 1 < points.length;
      if (piece.visible === false) {
        continue;
      }
      const start = points[i].clone();
      const end = points[i + 1].clone();
      if (i + 2 === points.length) {
        end.copy(handOrFoot.position); // the last piece ends at the hand or foot
      }
      const along = end.clone().sub(start); // the arrow from one end to the other
      const length = along.length();
      if (length < 0.001) {
        piece.visible = false; // too short to see, and it wouldn't point anywhere
        continue;
      }
      piece.position.copy(start).lerp(end, 0.5); // halfway between the ends
      piece.scale.set(1, length, 1);             // as long as this half of the limb
      piece.quaternion.setFromUnitVectors(up, along.divideScalar(length)); // turned to point along it
    }
  }
}

export { addSolidLimb, updateSolidLimbs };
