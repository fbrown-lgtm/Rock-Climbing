// fall.js: falling off a wall of connected panels.
//
// Climbing happens on the flat map, where "down" means down along the wall. On
// a roof that would slide a falling climber along the ceiling. So here the
// parts you SEE fall in the real 3D world instead: straight down, and out of
// the way of any panel. While this is going on, bendEverything (bend.js)
// leaves the parts alone. (The older walls still fall the way they always did.)

import * as THREE from "three";
import { bending } from "./bend.js";
import { pushOutOfWall } from "./wall.js";
import {
  shownBody, markerList, limbLines, limbJoinHeight, maxLimbStretch, climberSize, torsoRadius, torsoMiddle, torsoHalfHeight, headRadius
} from "./climber.js";

const cubeHalf = 0.1 * climberSize;       // half a cube
const bodyRoom = torsoRadius + 0.04;      // keep the middle of the body this far from the panels
const cubeRoom = cubeHalf + 0.02;         // and the middle of a cube this far
const jointRoom = 0.06 * climberSize;     // and elbows and knees (that's how big the balls are)
const biggestStep = 0.05;                 // a fast fall is done in small steps, so nothing skips through a panel
const stuckTime = 0.5;                    // seconds without really moving = lying on something
const stuckDistance = 0.02;
const longestFall = 5;                    // seconds: after this, call it landed whatever happens

let falling = null; // null = nobody is falling. Otherwise, see startRealFall.

function isFallingForReal() {
  return falling !== null;
}

// Start falling from wherever the parts are drawn right now. speed is how
// fast the climber is going down already (after a missed jump).
function startRealFall(speed) {
  bending.isOn = false;
  falling = {
    // velocity is an arrow: which way a part is moving, and how fast.
    parts: [{ mesh: shownBody, velocity: new THREE.Vector3(0, -speed, 0) }],
    limbs: [],
    seconds: 0,
    lastMove: { seconds: 0, height: shownBody.position.y } // when it last really moved, see isStuck
  };
  for (const cube of markerList) {
    falling.parts.push({ mesh: cube, velocity: new THREE.Vector3(0, -speed, 0) });

    const limb = fallingLimbFor(cube);
    limb.velocity = falling.parts[falling.parts.length - 1].velocity;
    falling.limbs.push(limb);
  }
}

// Everything drawFallingLimb needs to know about the arm or leg that ends at
// this cube. (rope.js uses it too, for a climber hanging on the rope.)
function fallingLimbFor(cube) {
  const limb = cube.userData.limb;
  const { shownJoint, shownLine } = limbLines[limb].userData;
  // Which way does this elbow or knee stick out? It keeps pointing that way.
  const middle = shoulderSpot(limb).lerp(cube.position, 0.5);
  return {
    limb: limb, cube: cube, joint: shownJoint, line: shownLine,
    side: shownJoint.position.clone().sub(middle)
  };
}

// Put bendEverything back in charge (when the climber starts again).
function stopRealFall() {
  falling = null;
  bending.isOn = true;
}

// Fall a bit further. seconds is the time since the last frame. Gives back
// true once the climber has landed.
function moveRealFall(seconds, gravity) {
  if (seconds === 0) {
    return false;
  }
  falling.seconds = falling.seconds + seconds;
  for (const part of falling.parts) {
    part.velocity.y = part.velocity.y - gravity * seconds; // falls faster and faster
    const steps = Math.ceil(part.velocity.length() * seconds / biggestStep);
    for (let i = 0; i < steps; i = i + 1) {
      part.mesh.position.addScaledVector(part.velocity, seconds / steps);
      keepPartOut(part.mesh, part.velocity);
    }
  }
  for (const limb of falling.limbs) {
    pullCubeToBody(limb);
    drawFallingLimb(limb);
  }
  const isOnFloor = falling.parts.every(function (part) {
    return part.mesh.position.y <= floorHeightFor(part.mesh) + 0.001;
  });
  return isOnFloor || isStuck();
}

// Keep one part out of the panels and above the floor, and change its velocity
// if it hits something.
function keepPartOut(mesh, velocity) {
  if (mesh === shownBody) {
    keepBodyOut(velocity);
  } else {
    pushOut(mesh.position, mesh.position, cubeRoom, velocity);
  }
  const floorHeight = floorHeightFor(mesh);
  if (mesh.position.y <= floorHeight) {
    mesh.position.y = floorHeight;
    velocity.set(0, 0, 0); // the mat stops it
  }
}

function keepBodyOut(velocity) {
  // The body is long, so check spots all along it, from its bottom to its
  // head. (A few rounds, in case it's pushed out of one panel into another.)
  for (let round = 0; round < 3; round = round + 1) {
    for (const along of [-torsoMiddle / 2, 0, torsoMiddle / 2, torsoHalfHeight + headRadius]) {
      const spot = new THREE.Vector3(0, along, 0).applyQuaternion(shownBody.quaternion).add(shownBody.position);
      pushOut(shownBody.position, spot, bodyRoom, velocity);
    }
  }
}

// If "spot" is too close to a panel, move "position" by as much as it takes.
// The part stops going INTO the panel, but keeps going along it. That's why
// you slide down a slab.
function pushOut(position, spot, room, velocity) {
  const push = pushOutOfWall(spot, room);
  if (push === null) {
    return;
  }
  position.add(push);
  const away = push.normalize();
  const speedInto = -velocity.dot(away);
  if (speedInto > 0) {
    velocity.addScaledVector(away, speedInto);
  }
}

// How high a part's middle is when it's on the floor. For the body, that
// depends on how it's tipped: standing up it's half its height, and lying
// down it's just its thickness.
function floorHeightFor(mesh) {
  if (mesh !== shownBody) {
    return cubeHalf;
  }
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(mesh.quaternion).y; // 1 standing, 0 lying down, -1 upside down
  const forTorso = Math.abs(up) * torsoMiddle / 2 + torsoRadius;
  const forHead = -up * (torsoHalfHeight + headRadius) + headRadius;
  return Math.max(forTorso, forHead);
}

// Has the body hardly gone down for a while? Then it's lying on something,
// like a panel that's almost flat.
function isStuck() {
  const height = shownBody.position.y;
  if (falling.lastMove.height - height > stuckDistance) {
    falling.lastMove = { seconds: falling.seconds, height: height };
  }
  return falling.seconds - falling.lastMove.seconds > stuckTime || falling.seconds > longestFall;
}

// Where this limb's shoulder or hip is, in the real world.
function shoulderSpot(limb) {
  return new THREE.Vector3(0, limbJoinHeight[limb], 0).applyQuaternion(shownBody.quaternion).add(shownBody.position);
}

// A cube can't get farther from the body than its arm or leg is long.
function pullCubeToBody(limb) {
  const shoulder = shoulderSpot(limb.limb);
  const arm = limb.cube.position.clone().sub(shoulder);
  if (arm.length() > maxLimbStretch[limb.limb]) {
    limb.cube.position.copy(shoulder).add(arm.setLength(maxLimbStretch[limb.limb]));
    keepPartOut(limb.cube, limb.velocity);
  }
}

// Draw the arm or leg: shoulder, elbow, cube. (The same Pythagoras as
// redrawLine in climber.js, but in 3D.)
function drawFallingLimb(limb) {
  const start = shoulderSpot(limb.limb);
  const end = limb.cube.position;
  const joint = start.clone().lerp(end, 0.5);
  const half = start.distanceTo(end) / 2;
  const partLength = maxLimbStretch[limb.limb] / 2;
  if (half < partLength) {
    // The elbow goes out at a right angle to the arm, so take away the bit of
    // "side" that goes along the arm.
    const along = end.clone().sub(start).normalize();
    const side = limb.side.clone().addScaledVector(along, -limb.side.dot(along));
    if (side.length() < 0.01) {
      side.set(0, 0, 1).applyQuaternion(shownBody.quaternion); // no side left: out from the climber's back
    }
    joint.addScaledVector(side.normalize(), Math.sqrt(partLength * partLength - half * half));
  }
  pushOut(joint, joint, jointRoom, new THREE.Vector3()); // (the elbow has no velocity of its own)
  joint.y = Math.max(joint.y, jointRoom); // not under the floor
  limb.joint.position.copy(joint);
  limb.line.geometry.setFromPoints([start, joint, end]);
  limb.line.geometry.computeBoundingSphere();
}

export { fallingLimbFor, drawFallingLimb, isFallingForReal, startRealFall, moveRealFall, stopRealFall };
