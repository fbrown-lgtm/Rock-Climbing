// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
// Load the OrbitControls helper, which lets the mouse move the camera.
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
// Load the route data for the 5.6 route.
import { warmUpWall } from "../routes/route-5-6.js";

// Find the box on the page where the game should appear.
const gameArea = document.getElementById("game-area");

// 1. The scene: the 3D world that will hold the wall, holds, and climber.
//    Soft grey background so it feels like inside a building.
const scene = new THREE.Scene();
scene.background = new THREE.Color("#d9d9d9");

// 2. The camera: the player's eye looking into the scene.
//    75 = how wide it sees (in degrees), then the box's shape,
//    then the closest and farthest distances it can see.
const camera = new THREE.PerspectiveCamera(
  75,
  gameArea.clientWidth / gameArea.clientHeight,
  0.1,
  1000
);
// Stand back 10 units from the wall, at half the wall's height,
// and look at the middle of the wall.
camera.position.set(0, 5, 10);
camera.lookAt(0, 5, 0);

// 3. The renderer: draws what the camera sees onto the page.
const renderer = new THREE.WebGLRenderer();
renderer.setSize(gameArea.clientWidth, gameArea.clientHeight);
gameArea.appendChild(renderer.domElement);

// 4. Lights. Without light, 3D objects look black.
//    Ambient light: soft light that hits everything evenly.
const ambientLight = new THREE.AmbientLight("white", 0.6);
scene.add(ambientLight);

//    Directional light: shines from one direction, like a big ceiling lamp.
const lamp = new THREE.DirectionalLight("white", 1.5);
lamp.position.set(5, 12, 8);
scene.add(lamp);

// 5. The climbing wall: a box 6 wide, 10 tall, 0.3 thick (1 unit = about 1 meter).
//    Its center is at height 5, so the bottom sits on the floor at height 0.
const wallShape = new THREE.BoxGeometry(6, 10, 0.3);
const wallMaterial = new THREE.MeshStandardMaterial({ color: "tan" });
const wall = new THREE.Mesh(wallShape, wallMaterial);
wall.position.set(0, 5, 0);
scene.add(wall);

// 6. The floor: a flat 12 by 12 square, like the padded mats in a gym.
//    A plane starts out standing up, so we tip it back 90 degrees to lie flat.
const floorShape = new THREE.PlaneGeometry(12, 12);
const floorMaterial = new THREE.MeshStandardMaterial({ color: "dimgray" });
const floor = new THREE.Mesh(floorShape, floorMaterial);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// 7. The holds: one small ball for each hold in the route's list.
//    Start holds are green, the finish hold is red and a bit bigger,
//    and normal holds use the route's color.
//    The front of the wall is at z = 0.15 (half of its 0.3 thickness),
//    so the holds sit there, sticking out of the wall.
const route = warmUpWall;

// We save every hold's ball in this list, so clicks can be checked against them.
const holdMeshes = [];

for (const hold of route.holds) {
  let color = route.holdColor;
  let size = 0.15;

  if (hold.kind === "start") {
    color = "green";
  } else if (hold.kind === "finish") {
    color = "red";
    size = 0.22;
  }

  const holdShape = new THREE.SphereGeometry(size);
  const holdMaterial = new THREE.MeshStandardMaterial({ color: color });
  const holdMesh = new THREE.Mesh(holdShape, holdMaterial);
  holdMesh.position.set(hold.x, hold.y, 0.15);
  holdMesh.userData.holdId = hold.id; // remember which hold this ball is
  scene.add(holdMesh);
  holdMeshes.push(holdMesh);
}

// 8. The climber's data: which hold each limb is on, by hold id.
//    It starts as a copy of the route's start positions.
const climber = {
  leftHand: route.startPositions.leftHand,
  rightHand: route.startPositions.rightHand,
  leftFoot: route.startPositions.leftFoot,
  rightFoot: route.startPositions.rightFoot
};

// Give this function a hold id (like "h3") and it gives back that hold.
function findHold(id) {
  for (const hold of route.holds) {
    if (hold.id === id) {
      return hold;
    }
  }
  return null; // no hold has that id
}

// 9. The climber's 3D parts: a body, a colored cube for each limb,
//    and a line from the body to each limb, like a stick figure.
//    They are created once here. updateClimber() moves them into place.
const limbNames = ["leftHand", "rightHand", "leftFoot", "rightFoot"];
const limbColors = {
  leftHand: "blue",
  rightHand: "yellow",
  leftFoot: "purple",
  rightFoot: "white"
};

const bodyShape = new THREE.CapsuleGeometry(0.2, 0.5);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: "gray" });
const body = new THREE.Mesh(bodyShape, bodyMaterial);
scene.add(body);

// We save each cube and line by limb name, so other code can find them later.
const limbMarkers = {};
const limbLines = {};

for (const limb of limbNames) {
  const markerShape = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const markerMaterial = new THREE.MeshStandardMaterial({ color: limbColors[limb] });
  const marker = new THREE.Mesh(markerShape, markerMaterial);
  scene.add(marker);
  limbMarkers[limb] = marker;

  const lineShape = new THREE.BufferGeometry();
  const lineMaterial = new THREE.LineBasicMaterial({ color: "black" });
  const line = new THREE.Line(lineShape, lineMaterial);
  scene.add(line);
  limbLines[limb] = line;
}

// Move the body, cubes, and lines so they match the climber's data.
function updateClimber() {
  // The body sits at the middle point (the average) of the four limbs.
  let totalX = 0;
  let totalY = 0;
  for (const limb of limbNames) {
    const hold = findHold(climber[limb]);
    totalX = totalX + hold.x;
    totalY = totalY + hold.y;
  }
  body.position.set(totalX / 4, totalY / 4, 0.5);

  for (const limb of limbNames) {
    const hold = findHold(climber[limb]);
    const marker = limbMarkers[limb];

    // The cube sits just in front of its hold (z = 0.35), so you can see it.
    marker.position.set(hold.x, hold.y, 0.35);

    // The line goes from the body to the cube.
    const line = limbLines[limb];
    line.geometry.setFromPoints([body.position, marker.position]);
    line.geometry.computeBoundingSphere(); // tells Three.js where the line is now
  }
}

// Put the climber on its start holds.
updateClimber();

// 10. Mouse controls: drag to orbit around the wall, scroll to zoom.
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 5, 0);          // the point the camera circles around (middle of the wall)
controls.maxPolarAngle = Math.PI / 2;  // stop at level with the floor, so the camera can't go under it
controls.minDistance = 3;              // closest zoom
controls.maxDistance = 20;             // farthest zoom
controls.update();

// 11. Reset camera button: put the camera back where it started.
const resetButton = document.getElementById("reset-camera");
resetButton.addEventListener("click", function () {
  camera.position.set(0, 5, 10);
  controls.target.set(0, 5, 0);
  controls.update();
});

// 12. Choosing a limb with the four buttons.
//     selectedLimb remembers which limb the player picked (null = none yet).
let selectedLimb = null;
const statusText = document.getElementById("status");
const limbLabels = {
  leftHand: "Left hand",
  rightHand: "Right hand",
  leftFoot: "Left foot",
  rightFoot: "Right foot"
};

function selectLimb(limb) {
  selectedLimb = limb;

  // Highlight the chosen button and cube, and un-highlight the others.
  for (const name of limbNames) {
    const button = document.getElementById("button-" + name);
    if (name === limb) {
      button.classList.add("selected");
      limbMarkers[name].scale.set(1.6, 1.6, 1.6); // make the cube bigger
    } else {
      button.classList.remove("selected");
      limbMarkers[name].scale.set(1, 1, 1);       // normal size
    }
  }

  statusText.textContent = "Selected: " + limbLabels[limb];
}

// Tell each button to call selectLimb with its own limb when clicked.
for (const limb of limbNames) {
  const button = document.getElementById("button-" + limb);
  button.addEventListener("click", function () {
    selectLimb(limb);
  });
}

// 13. Clicking a hold moves the selected limb there.
//     A Raycaster shoots an invisible "laser" from the camera through the
//     mouse point, and tells us which holds it hits.
const raycaster = new THREE.Raycaster();
const mousePoint = new THREE.Vector2();

// Dragging to turn the camera also ends with a click, so we remember where the
// mouse was pressed. If it moved more than 5 pixels, it was a drag, not a click.
let pressX = 0;
let pressY = 0;

renderer.domElement.addEventListener("pointerdown", function (event) {
  pressX = event.clientX;
  pressY = event.clientY;
});

renderer.domElement.addEventListener("pointerup", function (event) {
  const movedX = Math.abs(event.clientX - pressX);
  const movedY = Math.abs(event.clientY - pressY);
  if (movedX > 5 || movedY > 5) {
    return; // it was a drag, so do nothing
  }
  clickOnWall(event);
});

function clickOnWall(event) {
  // Turn the mouse position into numbers from -1 to 1 across the game area,
  // which is what the Raycaster needs.
  const box = renderer.domElement.getBoundingClientRect();
  mousePoint.x = ((event.clientX - box.left) / box.width) * 2 - 1;
  mousePoint.y = -((event.clientY - box.top) / box.height) * 2 + 1;

  // Shoot the laser and see which holds it hits (closest first).
  raycaster.setFromCamera(mousePoint, camera);
  const hits = raycaster.intersectObjects(holdMeshes);
  if (hits.length === 0) {
    return; // the click missed every hold
  }
  const holdId = hits[0].object.userData.holdId;

  if (selectedLimb === null) {
    statusText.textContent = "Choose a limb first.";
    return;
  }

  // Move the limb: change the climber's data, then redraw the climber.
  climber[selectedLimb] = holdId;
  updateClimber();
  statusText.textContent = limbLabels[selectedLimb] + " moved to " + holdId;
}

// 14. The animation loop: redraw the scene again and again (about 60 times a second),
//     so the picture updates whenever the camera moves.
function animate() {
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

console.log("Three.js scene is running");
