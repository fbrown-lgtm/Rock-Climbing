// bend.js (step 34): drawing the climber on the bent wall.
// The game moves the climber's parts (body, cubes, elbows, knees, lines)
// on the FLAT wall (see wall.js). Those flat parts are never shown. Instead
// each one has a "shown" copy, and every frame bendEverything() puts each
// copy where wallPoint says its flat part is on the real wall, tipped to
// the wall's angle. On a straight wall the copy lands exactly on the flat part.

import * as THREE from "three";
import { scene } from "./scene.js";
import { wallPoint, tiltAt } from "./wall.js";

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
function addBentCopy(flatPart) {
  let shown;
  if (flatPart.isLine) {
    shown = new THREE.Line(new THREE.BufferGeometry(), flatPart.material);
  } else {
    shown = copyMesh(flatPart);
  }
  hideFromCamera(flatPart);
  scene.add(shown);
  bentPairs.push({ flat: flatPart, shown: shown });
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
        points.push(wallPoint(flatPoints.getX(i), flatPoints.getY(i), flatPoints.getZ(i)));
      }
      shown.geometry.setFromPoints(points);
      shown.geometry.computeBoundingSphere();
    } else {
      // A mesh: move it, tip it back or forward with the wall, and keep its
      // own lean (rotation.z) and size.
      const p = flat.position;
      shown.position.copy(wallPoint(p.x, p.y, p.z));
      shown.rotation.set(tiltAt(p.y) + flat.rotation.x, flat.rotation.y, flat.rotation.z);
      shown.scale.copy(flat.scale);
    }
  }
}

export { addBentCopy, bendEverything };
