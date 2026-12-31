// backon.js: getting back on the wall after hanging on the rope (Amy). Looks only.
//
// 1. Pull up: if your holds are higher than you, you climb up the rope, one hand after the other.
// 2. Swing: you kick off the wall, swing out, and swing back in. If the wall is too far
//    away to kick, you swing back and forth first.
// 3. Grab: the hands grab their holds, and then the feet step on.
// When to get back on, and where, is in main.js, part 17c.

import * as THREE from "three";
import { bending, bendEverything } from "./bend.js";
import { pushOutOfWall, wallDistanceOnRay } from "./wall.js";
import { shownBody, markerList, maxLimbStretch, limbJoinSpot } from "./climber.js";
import { drawFallingLimb } from "./fall.js";
import { hangingNow, hangingPose } from "./rope.js";
import { playGrab } from "./sounds.js";

const pullUpSpeed = 1.5;      // meters per second up the rope
const shortestPullUp = 0.3;   // a smaller climb than this doesn't need pulling
const longestPullUp = 1.2;    // seconds
const oneHandPull = 0.5;      // meters you go up with each hand
const kickReach = 1.2;        // closer to the wall than this, your feet can kick it
const kickSeconds = 1;        // one swing: out and back in
const kickSize = 0.7;         // meters
const farSwingSeconds = 1.8;  // out, in, out, and in to your holds
const farSwingSize = 1;
const leanBack = 0.45;        // radians per meter you swing out: your feet go out in front
const grabSeconds = 0.3;      // how long one hand or foot takes to reach its hold
const bodyRoom = 0.25;        // on the way, the body stays this far from the wall
const limbRoom = 0.1;

// The last swing in, over to the holds. If they're far away it takes longer.
const swingInSpeed = 3.5;     // meters per second
const shortestSwingIn = 0.5;  // seconds
const longestSwingIn = 1.2;
// The first hand starts to reach when the last swing in is 60% done. The others wait a bit
// longer. These are the extra seconds.
const firstReach = 0.6;
const grabWaits = { leftHand: 0, rightHand: 0.15, leftFoot: 0.35, rightFoot: 0.5 };

let backOn = null; // the animation that's going on (null = none)

// Start it. The climber must be on their new holds already (on the flat map).
function startGettingBackOn() {
  const hanging = hangingNow();
  const start = shownBody.position.clone();
  const cubes = markerList.map(function (cube) {
    return cube.position.clone();
  });
  const target = findTarget();
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(hanging.turn); // away from the wall

  const canKick = distanceToWall(start, out) < kickReach;

  // Pull up most of the way. The last swing does the rest.
  const higher = target.body.y - start.y;
  const pullUp = higher > shortestPullUp ? higher * 0.8 : 0;

  // How much room is there to swing, behind you and in front of you? (So you don't hit a wall.)
  const swingSpot = start.clone();
  swingSpot.y = swingSpot.y + pullUp;
  const roomOut = Math.max(distanceToWall(swingSpot, out.clone().negate()) - bodyRoom, 0);
  const roomIn = Math.max(distanceToWall(swingSpot, out) - bodyRoom, 0);

  // How long do the swings take? (clamp keeps a number between a smallest and a biggest one.)
  const inSeconds = THREE.MathUtils.clamp(start.distanceTo(target.body) / swingInSpeed, shortestSwingIn, longestSwingIn);
  const extraSeconds = inSeconds - shortestSwingIn;

  backOn = {
    seconds: 0,
    start: start,
    cubeStarts: cubes,
    out: out,
    canKick: canKick,
    roomOut: roomOut,
    roomIn: roomIn,
    pullUp: pullUp,
    pullSeconds: Math.min(pullUp / pullUpSpeed, longestPullUp),
    swingSeconds: (canKick ? kickSeconds : farSwingSeconds) + extraSeconds,
    inSeconds: inSeconds,
    grabbed: [] // the limbs that are on their holds
  };
}

// How far away is the wall from this spot? A laser finds out. (out = the arrow away from the wall)
function distanceToWall(spot, out) {
  return wallDistanceOnRay(new THREE.Raycaster(spot, out.clone().negate()));
}

// Where will the climber you see be, once they're on their holds? bendEverything works it out.
// It moves the climber there, so moveGettingBackOn has to move them back before they're drawn.
function findTarget() {
  bending.isOn = true;
  bendEverything();
  bending.isOn = false;
  return {
    body: shownBody.position.clone(),
    turn: shownBody.quaternion.clone(),
    cubes: markerList.map(function (cube) {
      return { spot: cube.position.clone(), turn: cube.quaternion.clone() };
    })
  };
}

// Slow at the start and the end, fast in the middle. It goes from 0 to 1.
function smooth(part) {
  const p = Math.min(Math.max(part, 0), 1);
  return p * p * (3 - 2 * p);
}

// Called every frame. seconds is the time since the last frame. Gives back true at the end.
function moveGettingBackOn(seconds) {
  const hanging = hangingNow();
  const target = findTarget();
  backOn.seconds = backOn.seconds + seconds;

  const swingTime = backOn.seconds - backOn.pullSeconds;           // below 0 = still pulling up
  const inTime = swingTime - (backOn.swingSeconds - backOn.inSeconds);  // below 0 = not on the last swing in yet
  const pulled = backOn.pullSeconds === 0 ? 1 : smooth(backOn.seconds / backOn.pullSeconds);
  const arrived = smooth(inTime / backOn.inSeconds); // 0 = on the rope, 1 = the body is at the holds
  const swing = swingAt(swingTime / backOn.swingSeconds);
  hanging.backOn = arrived; // the rope gets looser at the end (see drawLeadRope in rope.js)

  // The body: up the rope, out and in with the swing, and over to its place.
  const onRope = backOn.start.clone();
  onRope.y = onRope.y + backOn.pullUp * pulled;
  onRope.addScaledVector(backOn.out, swing);
  shownBody.position.copy(onRope).lerp(target.body, arrived);
  keepOut(shownBody.position, bodyRoom * (1 - arrived));

  // Leaning back while you're swinging out.
  const lean = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -leanBack * swing);
  const ropeTurn = hanging.turn.clone().multiply(lean);
  shownBody.quaternion.copy(ropeTurn).slerp(target.turn, arrived);

  for (let i = 0; i < hanging.limbs.length; i = i + 1) {
    moveLimb(hanging.limbs[i], i, target.cubes[i], swingTime, inTime);
  }
  return backOn.grabbed.length === hanging.limbs.length;
}

// How far out is the swing? part goes from 0 to 1. A sine wave goes smoothly out and back:
// half a wave is one swing. When you can't kick, it's 3 halves, and they get bigger.
function swingAt(part) {
  if (part <= 0 || part >= 1) {
    return 0;
  }
  if (backOn.canKick) {
    return Math.min(kickSize, backOn.roomOut) * Math.sin(Math.PI * part);
  }
  const wave = Math.sin(3 * Math.PI * part) * (0.4 + 0.6 * part);
  return wave * Math.min(farSwingSize, wave > 0 ? backOn.roomOut : backOn.roomIn);
}

// One hand or foot: on the rope (or hanging down) first, and then to its hold.
function moveLimb(limb, i, target, swingTime, inTime) {
  const isHand = limb.limb === "leftHand" || limb.limb === "rightHand";
  const pose = hangingPose[limb.limb].clone();
  if (isHand && swingTime < 0) {
    // Pulling up: one hand goes up while the other goes down.
    const climbed = backOn.pullUp * smooth(backOn.seconds / backOn.pullSeconds);
    const wave = Math.sin(Math.PI * climbed / oneHandPull);
    pose.y = pose.y + 0.15 * (limb.limb === "leftHand" ? wave : -wave);
  }
  // The kick: bend the knees, feet on the wall, and push. bend is 1 at the kick, and 0 before and after.
  let bend = 0;
  if (isHand === false && backOn.canKick) {
    bend = smooth(1 - Math.abs(swingTime) / 0.3);
    pose.y = pose.y + 0.5 * bend;
  }
  const onRopeSpot = pose.applyQuaternion(shownBody.quaternion).add(shownBody.position); // it goes along with the body
  if (bend > 0) {
    // Toward the wall, but not into it.
    const toWall = Math.max(distanceToWall(onRopeSpot, backOn.out) - limbRoom, 0);
    onRopeSpot.addScaledVector(backOn.out, -bend * Math.min(toWall, 0.5));
  }
  onRopeSpot.lerpVectors(backOn.cubeStarts[i], onRopeSpot, smooth(backOn.seconds / 0.2)); // no jump at the start

  const reached = smooth((inTime - firstReach * backOn.inSeconds - grabWaits[limb.limb]) / grabSeconds);
  limb.cube.position.copy(onRopeSpot).lerp(target.spot, reached);
  limb.cube.quaternion.copy(shownBody.quaternion).slerp(target.turn, reached);
  if (reached < 1) {
    keepInReach(limb);
    keepInFront(limb.cube.position, limbRoom * (1 - reached));
  } else if (backOn.grabbed.includes(limb.limb) === false) {
    backOn.grabbed.push(limb.limb);
    playGrab();
  }
  drawFallingLimb(limb);
}

// Is the body too close to a panel? Move it out.
function keepOut(spot, room) {
  const push = pushOutOfWall(spot, room);
  if (push !== null) {
    spot.add(push);
  }
}

// Is there a wall between the body and this hand or foot? Then the hand or foot stops in front
// of the wall. A laser from the body to the spot finds out.
function keepInFront(spot, room) {
  const arrow = spot.clone().sub(shownBody.position);
  const farthest = wallDistanceOnRay(new THREE.Raycaster(shownBody.position, arrow.clone().normalize())) - room;
  if (arrow.length() > farthest) {
    spot.copy(shownBody.position).add(arrow.setLength(Math.max(farthest, 0)));
  }
}

// A hand or foot can't get farther from the body than its arm or leg is long.
function keepInReach(limb) {
  const shoulder = limbJoinSpot[limb.limb].clone().applyQuaternion(shownBody.quaternion).add(shownBody.position);
  const arm = limb.cube.position.clone().sub(shoulder);
  limb.cube.position.copy(shoulder).add(arm.clampLength(0, maxLimbStretch[limb.limb]));
}

export { startGettingBackOn, moveGettingBackOn };
