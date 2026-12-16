// scene.js: the 3D world the game happens in. It makes the scene, camera,
// renderer, lights, wall, and floor, and keeps the picture the right size.
// main.js (and the other files) import what they need from here.

// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";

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
// The camera is placed in front of the climber later, in part 10.

// 3. The renderer: draws what the camera sees onto the page.
const renderer = new THREE.WebGLRenderer();
renderer.setSize(gameArea.clientWidth, gameArea.clientHeight);
gameArea.appendChild(renderer.domElement);

// Make the picture match the game area's size. Tell the camera its new shape
// and the renderer its new size, or the picture would look stretched or small.
function resizeGame() {
  camera.aspect = gameArea.clientWidth / gameArea.clientHeight;
  camera.updateProjectionMatrix(); // the camera must recalculate after a change
  renderer.setSize(gameArea.clientWidth, gameArea.clientHeight);
}

// A ResizeObserver watches the game area and calls resizeGame whenever its
// size changes for ANY reason: resizing the window, going fullscreen, or the
// CSS changing (Live Server swaps in new CSS without reloading the page).
const sizeWatcher = new ResizeObserver(resizeGame);
sizeWatcher.observe(gameArea);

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

// Share these with the other files. (The lights, wall, and floor are already
// in the scene, so no other file needs them.)
export { gameArea, scene, camera, renderer };
