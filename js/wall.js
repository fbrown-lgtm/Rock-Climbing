// wall.js: the climbing wall (step 33). A wall is a stack of flat panels,
// one on top of the other. Each panel can be tipped at an angle:
//   angle 0        - straight up and down
//   angle below 0  - a slab: leans back, away from the climber
//   angle above 0  - an overhang: leans out, over the climber
// A route can list its panels from the bottom up, like:
//   wallPanels: [{ height: 3, angle: 0 }, { height: 4, angle: 30 }]
// A route without wallPanels gets one straight panel 10 tall.

import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";

const wallWidth = 6;        // left to right (x from -3 to 3)
const wallThickness = 0.3;  // the front of a straight wall is at z = 0.15
const plainWall = [{ height: 10, angle: 0 }];

const wallMaterial = new THREE.MeshStandardMaterial({ color: "tan" });
const panelMeshes = []; // every panel in the scene, so we can remove them later

// Take away the old route's panels and build new ones for game.route.
function buildWall() {
  for (const oldPanel of panelMeshes) {
    scene.remove(oldPanel);
    oldPanel.geometry.dispose();
  }
  panelMeshes.length = 0; // empty the list

  let panels = plainWall;
  if (game.route.wallPanels !== undefined) {
    panels = game.route.wallPanels;
  }

  // Where the next panel starts: its bottom edge. The first one starts on the floor.
  let bottomY = 0;
  let bottomZ = 0;

  for (const panel of panels) {
    const tilt = panel.angle * Math.PI / 180; // degrees to radians

    // The panel's top edge. Tipping it by "tilt" moves the top up by
    // height * cos(tilt) and out toward the climber by height * sin(tilt).
    const topY = bottomY + panel.height * Math.cos(tilt);
    const topZ = bottomZ + panel.height * Math.sin(tilt);

    const shape = new THREE.BoxGeometry(wallWidth, panel.height, wallThickness);
    const mesh = new THREE.Mesh(shape, wallMaterial);
    // The middle of the panel is halfway between its bottom and top edges.
    mesh.position.set(0, (bottomY + topY) / 2, (bottomZ + topZ) / 2);
    // Turning around the x axis (the left-right line) tips the top toward +z.
    mesh.rotation.x = tilt;
    scene.add(mesh);
    panelMeshes.push(mesh);

    // The next panel starts where this one ends.
    bottomY = topY;
    bottomZ = topZ;
  }
}

export { buildWall };
