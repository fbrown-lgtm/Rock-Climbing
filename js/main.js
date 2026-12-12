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
  scene.add(holdMesh);
}

// 8. Mouse controls: drag to orbit around the wall, scroll to zoom.
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 5, 0);          // the point the camera circles around (middle of the wall)
controls.maxPolarAngle = Math.PI / 2;  // stop at level with the floor, so the camera can't go under it
controls.minDistance = 3;              // closest zoom
controls.maxDistance = 20;             // farthest zoom
controls.update();

// 9. Reset camera button: put the camera back where it started.
const resetButton = document.getElementById("reset-camera");
resetButton.addEventListener("click", function () {
  camera.position.set(0, 5, 10);
  controls.target.set(0, 5, 0);
  controls.update();
});

// 10. The animation loop: redraw the scene again and again (about 60 times a second),
//     so the picture updates whenever the camera moves.
function animate() {
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

console.log("Three.js scene is running");
