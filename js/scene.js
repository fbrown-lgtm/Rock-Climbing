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

// 4. Lights (step 59, part 2). Without light, 3D objects look black.
//    How bright a spot gets depends on which way it faces: a slab tips up
//    toward the lights, and an overhang tips away from them. So slabs look
//    brighter and overhangs look darker, and you can see each wall's angle.

//    The soft light: light that has bounced around the whole gym, so it comes
//    from everywhere. Things facing up get the first color (the bright
//    ceiling), things facing down get the second one (light bouncing off the
//    floor), and a straight wall gets a mix. The number is how strong it is.
const softLight = new THREE.HemisphereLight("white", "#b0a090", 1.4);
scene.add(softLight);

//    The main lamp: a slightly warm (yellowish) light that shines from one
//    direction: from the right (4), from above (8) and from in front (10).
const lamp = new THREE.DirectionalLight("#fff1dc", 2.2);
lamp.position.set(4, 8, 10);
scene.add(lamp);

// 5. The climbing wall is built for each route in wall.js (step 33).
//    (1 unit = about 1 meter.)

// 6. The floor: a flat 40 by 12 mat, like the padded mats in a gym.
//    A plane starts out standing up, so we tip it back 90 degrees to lie flat.
// wall.js moves it to the middle of the wall, and makes it wider for a very
// wide wall (see placeFloor there).
const floorWidth = 40;
const floorShape = new THREE.PlaneGeometry(floorWidth, 12);
const floorMaterial = new THREE.MeshStandardMaterial({ color: "dimgray" });
const floor = new THREE.Mesh(floorShape, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true; // shadows can fall on it (see shadows.js)
scene.add(floor);

// A round mat, for the round wall (step 72). wall.js shows one mat or the other.
const roundFloorRadius = 18; // the steepest side sticks out to about 13 m from the middle
const roundFloor = new THREE.Mesh(new THREE.CircleGeometry(roundFloorRadius, 64), floorMaterial);
roundFloor.rotation.x = -Math.PI / 2;
roundFloor.receiveShadow = true;
roundFloor.visible = false;
scene.add(roundFloor);

// Share these with the other files. (The soft light is already in the scene,
// so no other file needs it. shadows.js needs the lamp, and wall.js the floor.)
export { gameArea, scene, camera, renderer, lamp, floor, floorWidth, roundFloor };
