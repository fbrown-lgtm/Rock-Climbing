// wall.js: the climbing wall (steps 33 and 34). A wall is a stack of flat
// panels, one on top of the other. Each panel can be tipped at an angle:
//   angle 0        - straight up and down
//   angle below 0  - a slab: leans back, away from the climber
//   angle above 0  - an overhang: leans out, over the climber
// A route can list its panels from the bottom up, like:
//   wallPanels: [{ height: 3, angle: 0 }, { height: 4, angle: 30 }]
// A route without wallPanels gets one straight panel 10 tall.
//
// "Flat wall, bent picture" (step 34): the game rules all work on a FLAT,
// unfolded wall. There, y means how far up the wall's SURFACE a spot is,
// and z means how far out from the wall it is (holds 0.15, cubes 0.35,
// body 0.5). wallPoint() turns a flat spot into the real 3D spot on the
// bent wall, so things can be drawn there.

import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";

const wallWidth = 6;        // left to right (x from -3 to 3)
const wallThickness = 0.3;
const frontDepth = wallThickness / 2; // on the flat wall, the front face is at z = 0.15
const plainWall = [{ height: 10, angle: 0 }];

const wallMaterial = new THREE.MeshStandardMaterial({ color: "tan" });
const panelMeshes = []; // every panel in the scene, so we can remove them later

// Where each panel is, worked out by layOutPanels. Each one is like
//   { startY, height, tilt, frontY, frontZ }
// startY        - how far up the wall's surface the panel starts (flat y)
// tilt          - its angle in radians
// frontY/frontZ - the real 3D spot of the bottom edge of its FRONT face.
//                 The panels join at their front faces, so there are no gaps.
let panels = [];

// Work out where each panel goes. Each panel starts where the one below ends.
function layOutPanels(panelList) {
  panels = [];
  let startY = 0;      // flat: distance up the surface
  let frontY = 0;      // real height of this panel's bottom front edge
  let frontZ = frontDepth;
  for (const panel of panelList) {
    const tilt = panel.angle * Math.PI / 180; // degrees to radians
    panels.push({ startY: startY, height: panel.height, tilt: tilt, frontY: frontY, frontZ: frontZ });
    // Tipping the panel by "tilt" moves its top up by height * cos(tilt)
    // and out toward the climber by height * sin(tilt).
    startY = startY + panel.height;
    frontY = frontY + panel.height * Math.cos(tilt);
    frontZ = frontZ + panel.height * Math.sin(tilt);
  }
}
layOutPanels(plainWall); // so wallPoint works before the first buildWall

// Which panel is this flat height on? Below the floor counts as the first
// panel, and above the top counts as the last one.
function panelAt(y) {
  for (const panel of panels) {
    if (y < panel.startY + panel.height) {
      return panel;
    }
  }
  return panels[panels.length - 1];
}

// How much the wall is tipped (in radians) at this flat height.
function tiltAt(y) {
  return panelAt(y).tilt;
}

// Turn a flat spot (x, y up the surface, z out from the wall) into the real
// 3D spot on the bent wall. x never changes. Going up the panel moves along
// its slope (cos, sin), and going out moves along the panel's "out" direction,
// which is the slope turned a quarter turn (-sin, cos).
function wallPoint(x, y, z) {
  const panel = panelAt(y);
  const along = y - panel.startY;  // how far up this panel
  const out = z - frontDepth;      // how far out from its front face
  const cos = Math.cos(panel.tilt);
  const sin = Math.sin(panel.tilt);
  return new THREE.Vector3(
    x,
    panel.frontY + along * cos - out * sin,
    panel.frontZ + along * sin + out * cos
  );
}

// The other way round, for dragging: where does this laser (ray) hit the
// bent sheet that's z out from the wall? Puts the FLAT spot in "target"
// and gives it back, or gives back null if the laser misses every panel.
function flatSpotFromRay(ray, z, target) {
  let bestDistance = Infinity;
  const hit = new THREE.Vector3();
  for (let i = 0; i < panels.length; i = i + 1) {
    const panel = panels[i];
    const cos = Math.cos(panel.tilt);
    const sin = Math.sin(panel.tilt);
    // This panel's sheet: a flat plane z out from its front face.
    const corner = wallPoint(0, panel.startY, z);
    const outDirection = new THREE.Vector3(0, -sin, cos);
    const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(outDirection, corner);
    if (ray.intersectPlane(sheet, hit) === null) {
      continue; // the laser never reaches this sheet
    }
    // How far up the panel the laser hit. It must be on this panel (the
    // first panel also goes on below the floor, and the last above the top).
    const along = (hit.y - corner.y) * cos + (hit.z - corner.z) * sin;
    const isFirst = i === 0;
    const isLast = i === panels.length - 1;
    if ((along < 0 && isFirst === false) || (along > panel.height && isLast === false)) {
      continue;
    }
    // The closest panel the laser hits is the one you see.
    const distance = hit.distanceTo(ray.origin);
    if (distance < bestDistance) {
      bestDistance = distance;
      target.set(hit.x, panel.startY + along, z);
    }
  }
  if (bestDistance === Infinity) {
    return null;
  }
  return target;
}

// Take away the old route's panels and build new ones for game.route.
function buildWall() {
  for (const oldPanel of panelMeshes) {
    scene.remove(oldPanel);
    oldPanel.geometry.dispose();
  }
  panelMeshes.length = 0; // empty the list

  if (game.route.wallPanels !== undefined) {
    layOutPanels(game.route.wallPanels);
  } else {
    layOutPanels(plainWall);
  }

  for (const panel of panels) {
    const shape = new THREE.BoxGeometry(wallWidth, panel.height, wallThickness);
    const mesh = new THREE.Mesh(shape, wallMaterial);
    // The middle of the box: halfway up the panel, and half the thickness
    // back from the front face (on the flat wall, that's z = 0).
    mesh.position.copy(wallPoint(0, panel.startY + panel.height / 2, 0));
    // Turning around the x axis (the left-right line) tips the top toward +z.
    mesh.rotation.x = panel.tilt;
    scene.add(mesh);
    panelMeshes.push(mesh);
  }
}

export { buildWall, wallPoint, tiltAt, flatSpotFromRay };
