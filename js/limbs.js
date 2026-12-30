// limbs.js: the solid arms and legs you see (step 60, part 1). Looks only.
//
// The game works out every arm and leg as a line with three points: the
// shoulder or hip, the elbow or knee, and the hand or foot. Those lines are
// still there, but you can't see them any more. Here each half of a line gets a
// solid piece, which we stretch and turn every frame so it lies on the line.
// So the arms and legs bend, fall and stand up just like the lines did.

import * as THREE from "three";
import { scene } from "./scene.js";

// How thick each piece is at its two ends, in meters from the middle to the
// outside: [closest to the body, farthest from it].
const armPieces = [[0.045, 0.04], [0.04, 0.032]];  // upper arm, forearm
const legPieces = [[0.06, 0.048], [0.048, 0.036]]; // thigh, lower leg

// Sleeves and the legs of the shorts (step 60, part 2): how much of the first
// piece they cover (0.5 = half), and how much thicker than the limb they are.
const sleeveLength = 0.5;
const shortsLength = 0.55;
const clothThickness = 0.012;

const solidLimbs = []; // every arm and leg: { line, handOrFoot, pieces }

// Give a line you see (a shown line, see bend.js) its solid pieces.
// limb is a limb name like "leftHand". clothMaterial is the color of its sleeve
// or shorts (leave it out for bare arms and legs). handOrFoot is the shown cube
// at the end: two hands on one hold are drawn side by side, and then each arm
// has to end at its own hand.
function addSolidLimb(line, handOrFoot, limb, material, clothMaterial) {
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
  solidLimbs.push({ line: line, handOrFoot: handOrFoot, pieces: pieces });
  return pieces;
}

const up = new THREE.Vector3(0, 1, 0); // the way a cylinder points before we turn it

// Called every frame, after the lines have moved: put each piece on its half of the line.
function updateSolidLimbs() {
  for (const { line, handOrFoot, pieces } of solidLimbs) {
    const points = line.geometry.attributes.position;
    for (let i = 0; i < pieces.length; i = i + 1) {
      const piece = pieces[i];
      // (The checkpoint climber's lines are straight: 2 points, so only one piece.)
      piece.visible = line.visible && points !== undefined && i + 1 < points.count;
      if (piece.visible === false) {
        continue;
      }
      const start = new THREE.Vector3().fromBufferAttribute(points, i);
      const end = new THREE.Vector3().fromBufferAttribute(points, i + 1);
      if (i + 2 === points.count) {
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
