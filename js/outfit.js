// outfit.js: the shapes and colors of the climber's body, clothes, hands and
// shoes (step 60, part 2). Looks only: the rules still use the same body spot
// and the same four limb cubes as before.
//
// Every function gets "size" (climberSize in climber.js), so everything grows
// or shrinks together.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const shirtColor = "teal";
const shortsColor = "#3a3a3a"; // dark gray

// Clothes for the body are made like a pot on a potter's wheel: we give the
// outline of one side, as [distance from the middle, height], and Three.js
// spins it all the way round (a "lathe"). Then we flatten it from front to
// back, because people are wider than they are deep.
const shirtOutline = [
  [0.150, -0.16], [0.145, -0.08], [0.160, 0.08], [0.195, 0.24], // waist up to the chest
  [0.200, 0.33], [0.165, 0.41], [0.080, 0.46], [0, 0.48]        // shoulders and collar
];
const shortsOutline = [[0, -0.5], [0.08, -0.49], [0.14, -0.44], [0.165, -0.34], [0.160, -0.22], [0.148, -0.13]];
const flatness = 0.72; // how deep the body is compared to how wide

function spinOutline(outline, size) {
  const points = outline.map(function ([across, height]) {
    return new THREE.Vector2(across * size, height * size);
  });
  const shape = new THREE.LatheGeometry(points, 24);
  shape.scale(1, 1, flatness);
  return shape;
}

function makeShirtShape(size) {
  return spinOutline(shirtOutline, size);
}

function makeShortsShape(size) {
  return spinOutline(shortsOutline, size);
}

// A hand with its palm to the wall: a squashed ball, four fingers curling
// over the hold, and a thumb. thumbSide is 1 (thumb to the right, a left hand)
// or -1 (a right hand).
function makeHandShape(size, thumbSide) {
  const palm = new THREE.SphereGeometry(0.075 * size, 14, 10);
  palm.scale(1, 1, 0.65);
  const parts = [palm];
  for (const across of [-0.051, -0.017, 0.017, 0.051]) {
    const finger = new THREE.CapsuleGeometry(0.018 * size, 0.05 * size, 4, 8);
    finger.rotateX(-0.9);         // tipped over toward the wall
    finger.rotateZ(-across * 5);  // and spread out a little
    finger.translate(across * size, 0.075 * size, -0.03 * size);
    parts.push(finger);
  }
  const thumb = new THREE.CapsuleGeometry(0.02 * size, 0.05 * size, 4, 8);
  thumb.rotateZ(-0.8 * thumbSide);
  thumb.translate(0.075 * thumbSide * size, 0.02 * size, -0.02 * size);
  parts.push(thumb);
  return mergeGeometries(parts); // one shape, so it's only one thing to draw
}

// A climbing shoe with its toe to the wall, turned a bit to the outside.
// outSide is -1 (a left foot) or 1 (a right foot).
function makeShoeShape(size, outSide) {
  const foot = new THREE.CapsuleGeometry(0.055 * size, 0.13 * size, 6, 14);
  foot.rotateX(Math.PI / 2); // lay it down, pointing at the wall
  foot.scale(1, 0.85, 1);
  foot.translate(0, -0.02 * size, -0.025 * size);
  const ankle = new THREE.SphereGeometry(0.058 * size, 14, 10);
  ankle.translate(0, 0.02 * size, 0.03 * size);
  const shoe = mergeGeometries([foot, ankle]);
  shoe.rotateY(-0.5 * outSide);
  return shoe;
}

// The hand or shoe for a limb name like "leftHand".
function makeLimbEndShape(limb, size) {
  if (limb === "leftHand") {
    return makeHandShape(size, 1);
  } else if (limb === "rightHand") {
    return makeHandShape(size, -1);
  } else if (limb === "leftFoot") {
    return makeShoeShape(size, -1);
  }
  return makeShoeShape(size, 1);
}

export { spinOutline, shirtColor, shortsColor, makeShirtShape, makeShortsShape, makeLimbEndShape };
