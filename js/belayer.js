// belayer.js: the person who holds the other end of the toprope (step 69, part 5).
// They stand on the mat next to the start holds and look at the wall. Looks only.

import * as THREE from "three";
import { scene } from "./scene.js";
import { climberSize, torsoHalfHeight, headRadius } from "./climber.js";
import { makeShirtShape, makeShortsShape, makeLimbEndShape } from "./outfit.js";
import { addSolidLimb } from "./limbs.js";

const skinMaterial = new THREE.MeshStandardMaterial({ color: "gray" });
const shirtMaterial = new THREE.MeshStandardMaterial({ color: "#e8872b" }); // orange, so you can tell them from the climber
const shortsMaterial = new THREE.MeshStandardMaterial({ color: "#2b3a67" });

const standingHeight = 1.2; // how high the middle of the body is

// Where everything goes, compared to the middle of the body. x is to their right,
// y is up, and - z is toward the wall. Each arm and leg is a list of three spots:
// the shoulder or hip, the elbow or knee, and the hand or foot. One hand is on
// the rope above them, and the other holds the rope down by their hip.
const belayPose = {
  leftHand: [[-0.12, 0.27, 0], [-0.26, 0.12, -0.2], [-0.02, 0.25, -0.3]],
  rightHand: [[0.12, 0.27, 0], [0.32, -0.02, -0.03], [0.2, -0.25, -0.22]],
  leftFoot: [[-0.07, -0.26, 0], [-0.13, -0.7, -0.07], [-0.15, -1.15, 0.05]],
  rightFoot: [[0.07, -0.26, 0], [0.14, -0.7, -0.05], [0.17, -1.15, 0]]
};
const belayKnot = new THREE.Vector3(0, -0.15, -0.17); // where the rope ends, at their waist

const belayerBody = new THREE.Mesh(makeShirtShape(climberSize), shirtMaterial);
belayerBody.add(new THREE.Mesh(makeShortsShape(climberSize), shortsMaterial));
const belayerHead = new THREE.Mesh(new THREE.SphereGeometry(headRadius), skinMaterial);
belayerHead.position.y = torsoHalfHeight + headRadius;
belayerBody.add(belayerHead);
scene.add(belayerBody);

// Every arm and leg is a line with a hand or shoe at its end. limbs.js puts solid
// pieces on the lines, just like the climber's.
const belayerLimbs = Object.keys(belayPose).map(function (limb) {
  const line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial());
  const handOrFoot = new THREE.Mesh(makeLimbEndShape(limb, climberSize), skinMaterial);
  scene.add(line);
  scene.add(handOrFoot);
  const isArm = limb === "leftHand" || limb === "rightHand";
  addSolidLimb(line, handOrFoot, limb, skinMaterial, isArm ? shirtMaterial : shortsMaterial);
  return { limb: limb, line: line, handOrFoot: handOrFoot };
});

// Stand the belayer on a spot on the mat. turn is which way they face.
// Gives back the spot where the rope reaches them.
function placeBelayer(spot, turn) {
  belayerBody.position.set(spot.x, standingHeight, spot.z);
  belayerBody.quaternion.copy(turn);

  // From "compared to the body" to a real spot: turn it, then add the body's spot.
  function realSpot(offset) {
    return offset.clone().applyQuaternion(turn).add(belayerBody.position);
  }
  for (const { limb, line, handOrFoot } of belayerLimbs) {
    const points = belayPose[limb].map(function ([x, y, z]) {
      return realSpot(new THREE.Vector3(x, y, z));
    });
    line.geometry.setFromPoints(points);
    handOrFoot.position.copy(points[2]);
    handOrFoot.quaternion.copy(turn);
  }
  return realSpot(belayKnot);
}

function setBelayerVisible(isVisible) {
  belayerBody.visible = isVisible;
  for (const { line, handOrFoot } of belayerLimbs) {
    line.visible = isVisible;
    handOrFoot.visible = isVisible;
  }
}

export { placeBelayer, setBelayerVisible };
