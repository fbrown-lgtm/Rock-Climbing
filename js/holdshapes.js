// holdshapes.js: the 3D shape of every type of hold (moved here from holds.js
// in step 60, when the holds got rounder). Looks only: where you grab a hold
// and what it costs is in holds.js.
//
// Each shape is as big as it was before the rounding, so the numbers in
// holds.js (isOnBigHold and scaledHoldFrontAt) still fit.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

// A box with round edges, for crimps, pinches and rails. roundness is how
// big the curve on each edge is.
function roundedBox(width, height, depth, roundness) {
  return new RoundedBoxGeometry(width, height, depth, 2, roundness);
}

// A bowl with a thick, round lip, for jugs and underclings. It's made like a pot
// on a potter's wheel: we draw the outline of one side, and LatheGeometry
// spins it all the way round. The outline goes up the outside of the bowl,
// over the lip, and back down the inside.
const bowlOutside = 1.2; // from the middle to the outside, in hold sizes
const lipSize = 0.1;     // half of how thick the bowl is

function bowlShape(size) {
  const outline = [];
  function addPoint(across, up) {
    outline.push(new THREE.Vector2(across * size, up * size));
  }
  const top = -lipSize; // the lip's middle, so the top of the lip is at 0
  const steps = 7;
  for (let i = 0; i <= steps; i = i + 1) {
    const turn = (i / steps) * Math.PI / 2; // from straight down to level
    addPoint(bowlOutside * Math.sin(turn), top - (bowlOutside + top) * Math.cos(turn));
  }
  for (const turn of [0.25, 0.5, 0.75]) { // over the lip: half a circle
    const angle = turn * Math.PI;
    addPoint(bowlOutside - lipSize + lipSize * Math.cos(angle), top + lipSize * Math.sin(angle));
  }
  const inside = bowlOutside - 2 * lipSize;
  for (let i = steps; i >= 0; i = i - 1) {
    const turn = (i / steps) * Math.PI / 2;
    addPoint(inside * Math.sin(turn), top - (inside + top) * Math.cos(turn));
  }
  return new THREE.LatheGeometry(outline, 24);
}

// A half circle, as thick as a hold, for edges, side pulls and gastons (Amy).
// We draw half a circle and give it a thickness, with a "bevel": a rounded
// edge all the way round. turn spins it (0 = flat side down, Math.PI = flat side up).
// sticksOut is how far its front is from the wall, in hold sizes.
function halfCircleShape(size, turn, sticksOut) {
  const radius = size * 1.3;
  const insideWall = size * 0.6; // the back part, hidden inside the wall
  const thickness = insideWall + size * sticksOut;
  const bevel = size * 0.18; // how big the curve on the edges is

  // The bevel makes the shape bigger on every side, so start that much smaller.
  const small = radius - bevel;
  const startAngle = Math.asin(bevel / small); // where the circle meets the flat side
  const halfCircle = new THREE.Shape();
  halfCircle.absarc(0, 0, small, startAngle, Math.PI - startAngle);
  halfCircle.closePath();
  const block = new THREE.ExtrudeGeometry(halfCircle, {
    depth: thickness - 2 * bevel, curveSegments: 14,
    bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3
  });
  block.translate(0, 0, bevel - insideWall); // the wall's front is at 0
  block.rotateZ(turn);
  // Shade the curves smoothly: only edges sharper than 0.7 (40 degrees) show.
  return toCreasedNormals(block, 0.7);
}

// A spike with a round tip, for horns: also spun on a potter's wheel.
// Each pair is [how far from the middle, how high], in hold sizes.
const hornOutline = [
  [0, -1.5], [0.98, -1.5], [1.05, -1.42], [0.8, -0.7], [0.55, 0.1], [0.36, 0.8],
  [0.25, 1.22], [0.18, 1.4], [0.09, 1.48], [0, 1.5]
];

function hornSpike(size) {
  const points = hornOutline.map(function ([across, up]) {
    return new THREE.Vector2(across * size, up * size);
  });
  return new THREE.LatheGeometry(points, 20);
}

// Make the 3D shape for one type of hold. "size" is about how big it is.
// (side is only for side pulls and gastons: which way the flat side faces.)
function makeHoldShape(type, size, side) {
  if (type === "jug") {
    // A bowl, open at the top so you can grab into it.
    return bowlShape(size);
  } else if (type === "crimp") {
    // A thin little ledge: wide, very short, and not deep.
    return roundedBox(size * 2.4, size * 0.4, size * 1.2, size * 0.14);
  } else if (type === "sloper") {
    // A big ball, squashed flat against the wall.
    const sloperShape = new THREE.SphereGeometry(size * 1.5);
    sloperShape.scale(1, 0.8, 0.5);
    return sloperShape;
  } else if (type === "pocket") {
    // A donut ("torus") facing out from the wall, so it has a hole in the middle.
    return new THREE.TorusGeometry(size, size * 0.45, 12, 28);
  } else if (type === "pinch") {
    // A tall, thin block standing up: you squeeze it from both sides (step 32).
    return roundedBox(size * 0.6, size * 2.2, size * 1.0, size * 0.22);
  } else if (type === "undercling") {
    // A jug turned upside down: a bowl that's open underneath, so you grab
    // it from below (step 32).
    const underclingShape = bowlShape(size);
    underclingShape.rotateX(Math.PI);
    return underclingShape;
  } else if (type === "edge") {
    // Step 45 (Amy): a half circle sticking out of the wall, flat side UP,
    // so you can stand or pull on the flat top. Amy: it sticks out 1.6 times as
    // far as a side pull (0.6 * 1.6 = 0.96). Only the look grew: your hand still
    // goes to the same spot. (The edge's last number in holdReach, in holds.js,
    // matches this.)
    return halfCircleShape(size, Math.PI, 0.96);
  } else if (type === "sidepull") {
    // The same half circle turned on its side: the flat side faces sideways,
    // so you pull on it from the side. Step 47: it faces right unless the
    // hold says side: "left".
    if (side === "left") {
      return halfCircleShape(size, -Math.PI / 2, 0.6);
    }
    return halfCircleShape(size, Math.PI / 2, 0.6);
  } else if (type === "gaston") {
    // Step 48: like a side pull, but taller and thinner, and you push it
    // away from you. Its flat side faces the way the hold says (right
    // unless side: "left"), and your body goes on that same side.
    const turn = side === "left" ? -Math.PI / 2 : Math.PI / 2;
    const gastonShape = halfCircleShape(size, turn, 0.6);
    gastonShape.scale(0.7, 1.5, 1);
    return gastonShape;
  } else if (type === "rail") {
    // Step 48: a long, thin bar lying sideways, wide enough for two hands.
    return roundedBox(size * 3.5, size * 0.5, size * 0.8, size * 0.2);
  } else if (type === "horn") {
    // Step 48: a spike pointing out from the wall, so you can grab it from
    // any side. rotateX turns the spike's point to face out from the wall,
    // tipped a little upward (0.5 less than a quarter turn) so it looks
    // like a horn from the front too.
    // Amy: horns were too small, so these are 1.5 times the first numbers
    // (0.7 wide and 2 long). Only the look grew: your hand still goes to the
    // same spot. (The horn's numbers in isOnBigHold and scaledHoldFrontAt match this.)
    const hornShape = hornSpike(size);
    hornShape.rotateX(Math.PI / 2 - 0.5);
    return hornShape;
  } else if (type === "footchip") {
    // Step 45: a tiny bump, only big enough for a toe.
    return new THREE.SphereGeometry(size * 0.5, 16, 10);
  } else if (type === "volume") {
    // A big pyramid sticking out of the wall (step 32). A cone with only 4
    // sides is a pyramid; rotateX turns its point to face out from the wall.
    // (It keeps its sharp edges in step 60: real volumes are flat boards.)
    // The other volume shapes (step 64) are in volumes.js.
    const volumeShape = new THREE.ConeGeometry(size * 3, size * 2.5, 4);
    volumeShape.rotateX(Math.PI / 2);
    return volumeShape;
  } else {
    return new THREE.SphereGeometry(size); // no type: a plain ball
  }
}

export { makeHoldShape };
