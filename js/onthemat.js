// onthemat.js: what the climber does on the mat (Amy). Looks only.
//
// - After a win on a rope: stand up, untie the knot, and let the rope go (startUntying).
//
// When this happens, and when it stops, is in main.js.

import * as THREE from "three";
import { bending } from "./bend.js";
import { shownBody, markerList } from "./climber.js";
import { fallingLimbFor, drawFallingLimb } from "./fall.js";
import { roomInFrontAt, belayerX, knotSpot, setLooseEnd } from "./rope.js";

const standingHeight = 1.43; // how high the middle of the body is
const roomToWall = 0.55;    // how far from the wall you stand, in meters

// Where the hands and feet are, compared to the middle of the body: x is to the right,
// y is up, and - z is in front of you.
const standingPose = {
  leftHand: new THREE.Vector3(-0.27, -0.58, -0.08),
  rightHand: new THREE.Vector3(0.27, -0.58, -0.08),
  leftFoot: new THREE.Vector3(-0.11, -1.35, 0),
  rightFoot: new THREE.Vector3(0.11, -1.35, 0)
};
// Both hands on the knot at your waist.
const handsOnKnot = {
  leftHand: new THREE.Vector3(-0.05, -0.12, -0.27),
  rightHand: new THREE.Vector3(0.05, -0.2, -0.27)
};
// Which way the elbows and knees stick out.
const jointSides = {
  leftHand: new THREE.Vector3(-1, -0.3, 0.5),
  rightHand: new THREE.Vector3(1, -0.3, 0.5),
  leftFoot: new THREE.Vector3(0, 0, -1),
  rightFoot: new THREE.Vector3(0, 0, -1)
};

const up = new THREE.Vector3(0, 1, 0);
const turnToBelayer = 1.9; // radians: to the side, and a bit away from the wall, so you can see the knot

// The climber on the mat right now (null = nobody is).
let onTheMat = null;

// Slow at the start and the end, fast in the middle. It goes from 0 to 1.
function smooth(part) {
  const p = Math.min(Math.max(part, 0), 1);
  return p * p * (3 - 2 * p);
}

function makeLimbs() {
  return markerList.map(fallingLimbFor);
}

// Put the climber you see at a spot on the mat. turn is which way they face, and pose has
// a spot for each hand and foot, compared to the body.
function placeClimber(x, z, turn, pose) {
  shownBody.position.set(x, standingHeight, z);
  shownBody.quaternion.setFromAxisAngle(up, turn);
  for (const { limb, cube } of onTheMat.limbs) {
    cube.position.copy(pose[limb]).applyQuaternion(shownBody.quaternion).add(shownBody.position);
    cube.quaternion.copy(shownBody.quaternion);
  }
}

// Draw the arms and legs to where the hands and feet are now.
function drawLimbs() {
  for (const limb of onTheMat.limbs) {
    limb.side.copy(jointSides[limb.limb]).applyQuaternion(shownBody.quaternion);
    drawFallingLimb(limb);
  }
}

// Standing, with the hands part of the way to the knot (0 = down by your sides, 1 = on it).
// While they're on the knot, they go up and down a bit, one against the other.
function poseWithHandsAtKnot(part, seconds) {
  const pose = { ...standingPose };
  const wave = 0.03 * Math.sin(seconds * 12) * part;
  for (const hand of ["leftHand", "rightHand"]) {
    pose[hand] = standingPose[hand].clone().lerp(handsOnKnot[hand], part);
    pose[hand].y = pose[hand].y + (hand === "leftHand" ? wave : -wave);
  }
  return pose;
}

// --- After a win: untying ---

const standUpTime = 0.5; // all in seconds
const untieTime = 1.4;
const ropeDropTime = 0.5;

// Call it when the rope has lowered you to the mat.
function startUntying() {
  bending.isOn = false; // this file moves the climber you see
  onTheMat = {
    seconds: 0,
    limbs: makeLimbs(),
    // Where everything is now, so nothing jumps.
    from: {
      body: shownBody.position.clone(),
      turn: shownBody.quaternion.clone(),
      cubes: markerList.map(function (cube) {
        return cube.position.clone();
      })
    },
    turn: belayerX() < shownBody.position.x ? turnToBelayer : -turnToBelayer, // + is to the left
    z: roomInFrontAt(shownBody.position.x, roomToWall)
  };
  if (onTheMat.z === -Infinity) {
    onTheMat.z = shownBody.position.z; // no wall here
  }
}

// Called every frame.
function moveUntying(seconds) {
  onTheMat.seconds = onTheMat.seconds + seconds;
  const from = onTheMat.from;
  const sinceUntied = onTheMat.seconds - standUpTime - untieTime; // below 0 = still tied in

  // The hands go to the knot while you stand up, and down again once it's untied.
  const hands = smooth(onTheMat.seconds / standUpTime) - smooth(sinceUntied / ropeDropTime);
  placeClimber(from.body.x, onTheMat.z, onTheMat.turn, poseWithHandsAtKnot(hands, onTheMat.seconds));

  // Standing up: part of the way from where you were to where you'll stand.
  const part = smooth(onTheMat.seconds / standUpTime);
  shownBody.position.lerpVectors(from.body, shownBody.position, part);
  shownBody.quaternion.slerpQuaternions(from.turn, shownBody.quaternion.clone(), part);
  onTheMat.limbs.forEach(function (limb, i) {
    limb.cube.position.lerpVectors(from.cubes[i], limb.cube.position, part);
  });
  drawLimbs();

  if (sinceUntied >= 0) {
    setLooseEnd(looseEndAt(smooth(sinceUntied / ropeDropTime)));
  }
}

// Your end of the rope when you're not tied in: 0 = at your waist, 1 = on the mat in front of you.
function looseEndAt(part) {
  const end = knotSpot(shownBody);
  const onMat = new THREE.Vector3(0, 0, -0.4).applyQuaternion(shownBody.quaternion).add(shownBody.position);
  onMat.y = 0.03;
  return end.lerp(onMat, part);
}

// Stop, and put bendEverything back in charge.
function stopOnTheMat() {
  if (onTheMat !== null) {
    onTheMat = null;
    bending.isOn = true;
    setLooseEnd(null);
  }
}

export { startUntying, moveUntying, stopOnTheMat };
