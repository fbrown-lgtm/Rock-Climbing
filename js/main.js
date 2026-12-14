// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
// Load the OrbitControls helper, which lets the mouse move the camera.
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
// Load the route data for the 5.6 route.
import { warmUpWall } from "../routes/route-5-6.js";
// Load the route data for the 5.9 route.
import { pocketLine } from "../routes/route-5-9.js";
// Load the route data for the 5.12 route.
import { crimpTower } from "../routes/route-5-12.js";

// Every route in the game. The menu shows one card for each.
// New routes (step 20) get imported above and added to this list.
const allRoutes = [warmUpWall, pocketLine, crimpTower];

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

// The F key turns true fullscreen on or off (hides the browser's tabs too).
// document.fullscreenElement is null when we're NOT fullscreen.
document.addEventListener("keydown", function (event) {
  if (event.key !== "f" && event.key !== "F") {
    return;
  }
  if (isTyping()) {
    return; // typing an "f" in the search box shouldn't go fullscreen
  }
  if (event.repeat) {
    return;
  }
  if (document.fullscreenElement === null) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
});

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
//    "route" is the route being climbed. It changes when you pick one in the menu.
let route = allRoutes[0];

// We save every hold's ball in this list, so other code can find them later.
const holdMeshes = [];

// Make the 3D shape for one type of hold. "size" is about how big it is.
function makeHoldShape(type, size) {
  if (type === "jug") {
    // A bowl: the bottom half of a ball, open at the top so you can grab into it.
    // The numbers after "8" say which part of the ball to draw:
    // all the way around (0 to 2 PI), but only from the middle (PI / 2) down.
    return new THREE.SphereGeometry(size * 1.2, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  } else if (type === "crimp") {
    // A thin little ledge: wide, very short, and not deep.
    return new THREE.BoxGeometry(size * 2.4, size * 0.4, size * 1.2);
  } else if (type === "sloper") {
    // A big ball, squashed flat against the wall.
    const sloperShape = new THREE.SphereGeometry(size * 1.5);
    sloperShape.scale(1, 0.8, 0.5);
    return sloperShape;
  } else if (type === "pocket") {
    // A donut ("torus") facing out from the wall, so it has a hole in the middle.
    return new THREE.TorusGeometry(size, size * 0.45, 8, 16);
  } else {
    return new THREE.SphereGeometry(size); // no type: a plain ball
  }
}

// Take away the old route's balls and make new ones for "route".
function buildHolds() {
  // Remove the old balls. dispose() frees the memory their shape and color used.
  for (const oldMesh of holdMeshes) {
    scene.remove(oldMesh);
    oldMesh.geometry.dispose();
    oldMesh.material.dispose();
  }
  holdMeshes.length = 0; // empty the list

  for (const hold of route.holds) {
    let color = route.holdColor;
    let size = 0.15;

    if (hold.kind === "start") {
      color = "green";
    } else if (hold.kind === "finish") {
      color = "red";
      size = 0.22;
    }

    const holdShape = makeHoldShape(hold.type, size);
    // DoubleSide colors both sides of each surface, so we can see inside the jug's bowl.
    const holdMaterial = new THREE.MeshStandardMaterial({ color: color, side: THREE.DoubleSide });
    const holdMesh = new THREE.Mesh(holdShape, holdMaterial);
    holdMesh.position.set(hold.x, hold.y, 0.15);
    holdMesh.userData.holdId = hold.id; // remember which hold this ball is
    holdMesh.userData.normalColor = holdMaterial.color.clone(); // its color when not highlighted
    scene.add(holdMesh);
    holdMeshes.push(holdMesh);
  }
}

buildHolds(); // build the first route's holds right away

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

// How big the climber is. 1 = the old size, 0.8 = 80%. Everything about the
// climber is multiplied by this: the body, cubes, joints, limb lengths and reach.
const climberSize = 0.8;

// The torso: a capsule 0.15 wide (radius) with a 0.7 middle, so it's taller
// and thinner than before. Its whole height is 0.7 + 0.15 + 0.15 = 1.0 (x climberSize).
const torsoRadius = 0.15 * climberSize;
const torsoMiddle = 0.7 * climberSize;
const torsoHalfHeight = torsoMiddle / 2 + torsoRadius;
const bodyShape = new THREE.CapsuleGeometry(torsoRadius, torsoMiddle);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: "gray" });
const body = new THREE.Mesh(bodyShape, bodyMaterial);
scene.add(body);

// The head: a ball sitting on top of the torso. body.add() makes it part of
// the body, so it moves whenever the body moves (we never move it ourselves).
const headRadius = 0.13 * climberSize;
const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius), bodyMaterial);
head.position.y = torsoHalfHeight + headRadius; // just above the top of the torso
body.add(head);

// We save each cube and line by limb name, so other code can find them later.
// markerList is a plain list of the four cubes, used to check if the mouse grabbed one.
const limbMarkers = {};
const limbLines = {};
const limbJoints = {}; // the elbow and knee balls

// Which side of the limb each elbow and knee is on right now (1 or -1), so
// they don't jump around (see redrawLine). null = not decided yet.
let jointSide = { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null };

// A joint only changes sides when the limb is almost straight: when the joint
// sticks out less than this from the straight line.
const jointSwitchBend = 0.15;
const markerList = [];

// Where each limb joins the body: arms at the shoulders (0.3 above the
// body's middle), legs at the hips (0.3 below). The reach rule and the
// drawing both measure from these spots.
const limbJoinHeight = {
  leftHand: 0.3 * climberSize,
  rightHand: 0.3 * climberSize,
  leftFoot: -0.3 * climberSize,
  rightFoot: -0.3 * climberSize
};

// The longest each limb can stretch, from its shoulder or hip.
// Legs are longer than arms, like real people. At climberSize 0.8:
// arms 1.375 x 0.8 = 1.1, legs 1.5 x 0.8 = 1.2.
const maxLimbStretch = {
  leftHand: 1.375 * climberSize,
  rightHand: 1.375 * climberSize,
  leftFoot: 1.5 * climberSize,
  rightFoot: 1.5 * climberSize
};

// Each limb has two equal parts (upper and lower), so each part is half
// the limb's longest stretch: 0.55 for arms, 0.6 for legs.

for (const limb of limbNames) {
  const markerShape = new THREE.BoxGeometry(0.2 * climberSize, 0.2 * climberSize, 0.2 * climberSize);
  const markerMaterial = new THREE.MeshStandardMaterial({ color: limbColors[limb] });
  const marker = new THREE.Mesh(markerShape, markerMaterial);
  marker.userData.limb = limb; // remember which limb this cube is
  scene.add(marker);
  limbMarkers[limb] = marker;
  markerList.push(marker);

  const lineShape = new THREE.BufferGeometry();
  const lineMaterial = new THREE.LineBasicMaterial({ color: "black" });
  const line = new THREE.Line(lineShape, lineMaterial);
  scene.add(line);
  limbLines[limb] = line;

  // A small gray ball for the elbow (hands) or knee (feet).
  const jointShape = new THREE.SphereGeometry(0.06 * climberSize);
  const jointMaterial = new THREE.MeshStandardMaterial({ color: "gray" });
  const joint = new THREE.Mesh(jointShape, jointMaterial);
  scene.add(joint);
  limbJoints[limb] = joint;
}

// The body leans (flat on the wall) so its top points at the middle of the
// two hands and its bottom at the middle of the two feet. It never leans
// more than this. This is only how it looks: the reach rules still measure
// from the shoulders and hips as if the body stood straight up.
const maxBodyLean = 80 * Math.PI / 180; // 80 degrees, in radians

// Work out how much the body leans, given the four limb spots.
function bodyLeanFor(spots) {
  const handsX = (spots.leftHand.x + spots.rightHand.x) / 2;
  const handsY = (spots.leftHand.y + spots.rightHand.y) / 2;
  const feetX = (spots.leftFoot.x + spots.rightFoot.x) / 2;
  const feetY = (spots.leftFoot.y + spots.rightFoot.y) / 2;
  // The angle of the feet-to-hands line, measured from straight up.
  // Leaning left is a positive angle, leaning right is negative.
  const lean = Math.atan2(-(handsX - feetX), handsY - feetY);
  return Math.max(-maxBodyLean, Math.min(maxBodyLean, lean));
}

// Where a shoulder or hip is when the body leans. Straight up, it's
// limbJoinHeight above (or below) the middle. Leaning turns that spot
// around the middle of the body.
function joinSpot(middle, lean, limb) {
  const spot = middle.clone();
  spot.x = spot.x - Math.sin(lean) * limbJoinHeight[limb];
  spot.y = spot.y + Math.cos(lean) * limbJoinHeight[limb];
  return spot;
}

// Sagging: when the body leans, it hangs lower on the wall. "Full sag" is
// dropping until an arm is almost straight (sagArmStraightness of its full
// length). How much of the full sag happens depends on the lean, from this
// table (in between two rows it grows smoothly). It never sags so far that
// a leg would be overstretched.
// This is only how it looks; the rules still use the normal body spot.
const sagTable = [
  { lean: 0, amount: 0 },    // standing straight: no sag
  { lean: 10, amount: 0.1 }, // 10 degrees: 10% of full sag
  { lean: 20, amount: 0.5 }, // 20 degrees: 50%
  { lean: 30, amount: 1 }    // 30 degrees or more: full sag
];
const sagArmStraightness = 0.95; // 95% of the arm's full length
const sagStep = 0.01; // how far the body drops each try

// How much of the full sag to use (0 to 1) for a lean in degrees.
function sagAmountFor(leanDegrees) {
  for (let i = 1; i < sagTable.length; i = i + 1) {
    const low = sagTable[i - 1];
    const high = sagTable[i];
    if (leanDegrees <= high.lean) {
      // How far between the two rows we are (0 to 1).
      const between = (leanDegrees - low.lean) / (high.lean - low.lean);
      return low.amount + between * (high.amount - low.amount);
    }
  }
  return 1; // past the last row: full sag
}

// How far a limb's spot is from its shoulder or hip, if the body's middle
// were at height bodyY.
function limbStretchAt(bodyMesh, bodyY, spots, limb) {
  const dx = spots[limb].x - bodyMesh.position.x;
  const dy = spots[limb].y - (bodyY + limbJoinHeight[limb]);
  return Math.sqrt(dx * dx + dy * dy);
}

// Move a body (or the ghost's body) down if it leans too far.
// "spots" has the four limb spots: { leftHand: {x, y}, rightHand: ... }
function sagBody(bodyMesh, spots) {
  const leanDegrees = Math.abs(bodyLeanFor(spots)) * 180 / Math.PI;
  const amount = sagAmountFor(leanDegrees);
  if (amount === 0) {
    return; // standing straight: no sag
  }

  // First find the full sag: drop a little at a time (at most 200 tries =
  // 2 units) until an arm would be almost straight or any limb overstretched.
  const startY = bodyMesh.position.y;
  let fullSagY = startY;
  for (let i = 0; i < 200; i = i + 1) {
    const newY = fullSagY - sagStep;
    let canDrop = true;
    for (const arm of ["leftHand", "rightHand"]) {
      if (limbStretchAt(bodyMesh, newY, spots, arm) > sagArmStraightness * maxLimbStretch[arm]) {
        canDrop = false;
      }
    }
    for (const limb of limbNames) {
      if (limbStretchAt(bodyMesh, newY, spots, limb) > maxLimbStretch[limb]) {
        canDrop = false;
      }
    }
    if (canDrop === false) {
      break;
    }
    fullSagY = newY;
  }

  // Then only drop part of the way, depending on the lean.
  bodyMesh.position.y = startY - amount * (startY - fullSagY);
}

// The four holds of a set of limb holds, as spots for bodyLeanFor and sagBody.
function holdSpotsFor(limbHolds) {
  return {
    leftHand: findHold(limbHolds.leftHand),
    rightHand: findHold(limbHolds.rightHand),
    leftFoot: findHold(limbHolds.leftFoot),
    rightFoot: findHold(limbHolds.rightFoot)
  };
}

// Redraw one limb so it goes from the body, through its elbow or knee,
// to that limb's cube.
function redrawLine(limb) {
  // Lean the body toward the cubes (the head leans too, since it's
  // stuck to the body).
  const lean = bodyLeanFor({
    leftHand: limbMarkers.leftHand.position,
    rightHand: limbMarkers.rightHand.position,
    leftFoot: limbMarkers.leftFoot.position,
    rightFoot: limbMarkers.rightFoot.position
  });
  body.rotation.z = lean;

  // Start at the (leaning) shoulder or hip, not the middle of the body.
  const start = joinSpot(body.position, lean, limb);
  const end = limbMarkers[limb].position;
  start.z = end.z; // the limb lies flat at the cubes' depth, just in front of the body
  const joint = limbJoints[limb];
  const partLength = maxLimbStretch[limb] / 2; // upper arm / thigh length

  // Start the joint halfway between the body and the cube.
  joint.position.addVectors(start, end).multiplyScalar(0.5);

  // How far is it from the body to the cube (on the wall)?
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // If the limb isn't fully stretched, it bends. The two parts and the
  // straight line from body to cube make a triangle with two equal sides
  // (partLength each). Pythagoras gives how far the joint sits out from the middle:
  //   bend = square root of (partLength x partLength - half the distance x half the distance)
  const half = distance / 2;
  if (distance > 0.001 && half < partLength) {
    const bend = Math.sqrt(partLength * partLength - half * half);

    // A direction at a right angle to the limb: swap dx and dy, flip one sign.
    let sideX = -dy / distance;
    let sideY = dx / distance;

    // There are two sides the joint could go. Pick one.
    // Knees go on the upper side of the hip-to-foot line (sideY above 0),
    // elbows on the lower side of the shoulder-to-hand line (sideY below 0),
    // so neither bends backward.
    const outward = limb === "leftHand" || limb === "leftFoot" ? -1 : 1;
    const isArm = limb === "leftHand" || limb === "rightHand";
    const wantsUp = !isArm;
    if (Math.abs(sideY) < 0.001) {
      // The limb is exactly straight up or down, so "upper" and "lower" are
      // sideways: go outward, left joints to the left, right joints to the right.
      if (sideX * outward < 0) {
        sideX = -sideX;
        sideY = -sideY;
      }
    } else if ((sideY > 0) !== wantsUp) {
      sideX = -sideX;
      sideY = -sideY;
    }

    // But if that joint would land across the body's middle line (a left
    // joint on the right side, or a right one on the left), it flips to
    // the other side of the limb instead.
    const jointX = joint.position.x + sideX * bend;
    if ((jointX - body.position.x) * outward < 0) {
      sideX = -sideX;
      sideY = -sideY;
    }

    // Sticky joint: the rules above say which side the joint WANTS to be on.
    // wantedSide is 1 if that's the first right-angle direction (-dy, dx),
    // or -1 if it's the opposite one.
    const wantedSide = sideX * -dy + sideY * dx > 0 ? 1 : -1;
    // The joint only moves to that side if it hasn't got a side yet, or the
    // limb is almost straight. Otherwise it stays where it is, so it never jumps.
    if (jointSide[limb] === null || bend < jointSwitchBend) {
      jointSide[limb] = wantedSide;
    }
    sideX = jointSide[limb] * -dy / distance;
    sideY = jointSide[limb] * dx / distance;

    joint.position.x = joint.position.x + sideX * bend;
    joint.position.y = joint.position.y + sideY * bend;
  } else {
    jointSide[limb] = null; // the limb is fully straight, so the joint can pick again
  }

  // The line now has three points: body, joint, cube. That draws two parts.
  const line = limbLines[limb];
  line.geometry.setFromPoints([start, joint.position, end]);
  line.geometry.computeBoundingSphere(); // tells Three.js where the line is now
}

// Nudge a body spot until every limb can reach it.
// limbSpots is a list like [{ limb: "leftHand", x: 1, y: 2 }, ...].
// Each limb can reach the body if the body is inside a circle: centered on
// the limb's hold (moved by its join height, because limbs join at the
// shoulders and hips) with the limb's length as the radius.
// If the body is outside a circle, we pull it straight back to the edge.
// Fixing one circle can break another, so we go round them all 30 times.
// Changes bodySpot. Gives back true if every limb reaches, false if not.
function fitBodyInReach(bodySpot, limbSpots) {
  for (let round = 0; round < 30; round = round + 1) {
    for (const spot of limbSpots) {
      const centerX = spot.x;
      const centerY = spot.y - limbJoinHeight[spot.limb];
      const radius = maxLimbStretch[spot.limb];
      const dx = bodySpot.x - centerX;
      const dy = bodySpot.y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > radius) {
        bodySpot.x = centerX + dx / distance * radius;
        bodySpot.y = centerY + dy / distance * radius;
      }
    }
  }

  // Check: is every limb in reach now? (0.001 of wiggle room for rounding.)
  for (const spot of limbSpots) {
    const dx = spot.x - bodySpot.x;
    const dy = spot.y - (bodySpot.y + limbJoinHeight[spot.limb]);
    if (Math.sqrt(dx * dx + dy * dy) > maxLimbStretch[spot.limb] + 0.001) {
      return false;
    }
  }
  return true;
}

// Turn a set of limb holds (like climber) into a list of limb spots.
function limbSpotsFor(limbHolds) {
  const limbSpots = [];
  for (const limb of limbNames) {
    const hold = findHold(limbHolds[limb]);
    limbSpots.push({ limb: limb, x: hold.x, y: hold.y });
  }
  return limbSpots;
}

// Give this function a set of limb holds (like climber), and it gives back
// where the body would be. It starts at the middle point (the average) of the
// four limbs. If a limb can't reach from there, the body pushes off toward it
// (fitBodyInReach) until it can, or until another limb runs out of length.
function findBodySpot(limbHolds) {
  const limbSpots = limbSpotsFor(limbHolds);
  let totalX = 0;
  let totalY = 0;
  for (const spot of limbSpots) {
    totalX = totalX + spot.x;
    totalY = totalY + spot.y;
  }
  const bodySpot = { x: totalX / 4, y: totalY / 4 };
  fitBodyInReach(bodySpot, limbSpots);
  return bodySpot;
}

// Move the body, cubes, and lines so they match the climber's data.
function updateClimber() {
  const bodySpot = findBodySpot(climber);
  body.position.set(bodySpot.x, bodySpot.y, 0.5);
  sagBody(body, holdSpotsFor(climber)); // hang lower if leaning a lot

  for (const limb of limbNames) {
    const hold = findHold(climber[limb]);
    const marker = limbMarkers[limb];

    // The cube sits just in front of its hold (z = 0.35), so you can see it.
    marker.position.set(hold.x, hold.y, 0.35);

    // The line goes from the body to the cube.
    redrawLine(limb);
  }
}

// Put the climber on its start holds.
updateClimber();

// 10. Mouse controls: drag to orbit around the climber, scroll to zoom.
//     controls.target is the point the camera circles around. It follows
//     the climber's body (see followClimber in part 18).

// While our game cursor is on (part 14), the camera controls can't handle a
// click: the browser gives an error. This listener is added BEFORE the controls,
// so it hears each click first and switches the controls off for that click.
renderer.domElement.addEventListener("pointerdown", function () {
  if (cursorIsOn) {
    controls.enabled = false;
  }
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.maxPolarAngle = Math.PI / 2;  // stop at level with the floor, so the camera can't go under it
controls.minDistance = 3;              // closest zoom
controls.maxDistance = 20;             // farthest zoom
controls.enablePan = false;            // no sliding sideways, because the camera stays on the climber

const cameraDistance = 6;  // how far in front of the climber the camera starts
const followSpeed = 5;     // how quickly the camera glides after the climber (bigger = faster)

// Put the camera straight in front of the climber, looking at them.
function placeCameraInFront() {
  controls.target.copy(body.position);
  camera.position.set(body.position.x, body.position.y, body.position.z + cameraDistance);
  controls.update();
}

placeCameraInFront();

// 11. Reset camera button: put the camera back in front of the climber.
const resetButton = document.getElementById("reset-camera");
resetButton.addEventListener("click", placeCameraInFront);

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

// Number keys also pick a limb: 1 = left hand, 2 = right hand,
// 3 = left foot, 4 = right foot. Any other key is ignored.
const limbKeys = {
  "1": "leftHand",
  "2": "rightHand",
  "3": "leftFoot",
  "4": "rightFoot"
};

document.addEventListener("keydown", function (event) {
  const limb = limbKeys[event.key];
  if (limb === undefined) {
    return; // not one of our keys
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return; // holding the key down sends it again and again, so ignore the extras
  }
  if (isFalling || isFinished) {
    return; // no choosing limbs while falling or on the finish screen
  }
  selectLimb(limb);

  // With our game cursor on, the key also picks the limb up (see part 14).
  if (cursorIsOn && isResting === false) {
    pickUpWithKey(limb);
  }
});

// 13. Stamina. The climber starts with full stamina and loses some
//     every second and with every move.
const maxStamina = 200;
let stamina = maxStamina;
const normalMoveCost = 5;    // stamina used by a normal move
const longMoveCost = 8;      // stamina used by a long move
const longMoveDistance = 1.1; // a move is "long" if the limb travels farther than this
const drainTime = 1000;       // the drain timer ticks every 1000 milliseconds (once a second)
const drainSpeedUpTime = 75;  // every 75 seconds of climbing, the drain goes up by 1 per second

const staminaText = document.getElementById("stamina-text");
const staminaFill = document.getElementById("stamina-fill");

// Redraw the stamina bar so it matches the stamina number.
function updateStaminaBar() {
  const percent = (stamina / maxStamina) * 100;
  staminaFill.style.width = percent + "%";
  staminaText.textContent = "Stamina: " + stamina;

  // Change the bar's color when stamina gets low.
  // Red is checked first, because 15 is also "80 or less".
  if (stamina <= 40) {
    staminaFill.style.backgroundColor = "red";
  } else if (stamina <= 80) {
    staminaFill.style.backgroundColor = "orange";
  } else {
    staminaFill.style.backgroundColor = "green";
  }
}

updateStaminaBar();

// The timer that takes 1 stamina every drainTime milliseconds (null = not started yet).
let staminaTimer = null;

// true while the climber is falling (no moving or resting then).
let isFalling = false;

// true after reaching the finish hold, until Climb again is pressed.
let isFinished = false;

// For the climb-complete screen: how many moves, and when the climb started.
let moveCount = 0;
let climbStartTime = null;

// Practice mode totals: every move and the whole time since your first move,
// even across falls and trips back to a checkpoint. They only go back to zero
// when you really start over (see clearPracticeTotals below).
let practiceMoves = 0;
let practiceStartTime = null;

function clearPracticeTotals() {
  practiceMoves = 0;
  practiceStartTime = null;
}

// How much stamina the timer takes each second right now:
// 1 for the first 75 seconds, 2 for the next 75, then 3, and so on.
// Math.floor rounds down, so 80 seconds / 75 = 1.06... becomes 1.
const drainText = document.getElementById("drain-text");

function drainPerSecond() {
  if (climbStartTime === null) {
    return 1; // the climb hasn't started yet
  }
  const secondsClimbing = (Date.now() - climbStartTime) / 1000;
  return 1 + Math.floor(secondsClimbing / drainSpeedUpTime);
}

// Start the timer, but only the first time this is called.
function startStaminaTimer() {
  if (staminaTimer !== null) {
    return; // already running
  }
  climbStartTime = Date.now(); // the climb starts with the first move
  staminaTimer = setInterval(function () {
    addClimbSecond(); // one more second of climbing for the account (part 20)
    drainText.textContent = "Drain: " + drainPerSecond() + "/s";
    if (isResting) {
      return; // no stamina is lost while resting (but the clock keeps going)
    }
    loseStamina(drainPerSecond());
  }, drainTime);
}

// Take away some stamina. Stamina never goes below 0.
function loseStamina(amount) {
  stamina = stamina - amount;
  if (stamina <= 0) {
    stamina = 0;
    clearInterval(staminaTimer); // stop the timer
    updateStaminaBar();
    recordFall(); // count it in the account (part 20)
    // In practice mode with a checkpoint, go back to it. Otherwise, the start.
    if (practiceMode && checkpoint !== null) {
      fall("You fell!", "You fell! Back to your checkpoint.", checkpoint);
    } else {
      fall("You fell!", "You fell! Starting again from the ground.", route.startPositions);
    }
    return;
  }
  updateStaminaBar();
}

// Harder holds cost extra stamina to move onto (step 20).
const holdExtraCost = {
  jug: 0,
  pocket: 1,
  sloper: 2,
  crimp: 3
};

// Is this a long move? (The limb travels farther than longMoveDistance.)
function isLongMove(limb, hold) {
  const oldHold = findHold(climber[limb]);
  const dx = hold.x - oldHold.x;
  const dy = hold.y - oldHold.y;
  const travel = Math.sqrt(dx * dx + dy * dy);
  return travel > longMoveDistance;
}

// How much stamina would it cost to move this limb to this hold?
// Normal or long move, plus the extra for the hold's type.
function moveCost(limb, hold) {
  let cost = normalMoveCost;
  if (isLongMove(limb, hold)) {
    cost = longMoveCost;
  }
  return cost + holdExtraCost[hold.type];
}

// 14. Dragging a limb: press on a limb's cube, move the mouse, and let go on a hold.
//     A Raycaster shoots an invisible "laser" from the camera through the
//     mouse point, and tells us what it hits.
const raycaster = new THREE.Raycaster();
const mousePoint = new THREE.Vector2();

// An invisible flat sheet just in front of the wall, at z = 0.35 (where the cubes are).
// While dragging, the cube goes wherever the laser hits this sheet.
const dragSheet = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.35);
const dragPoint = new THREE.Vector3();

// Which limb is being dragged right now (null = none).
let draggingLimb = null;

// true if the limb was picked up with a number key. Then it follows the mouse
// without holding the button, and the next click drops it.
let pickedUpWithKey = false;

// Our own game cursor. Clicking the game turns on "Pointer Lock": the browser
// hides the real cursor and only tells us how far the mouse moved.
// We add that to cursorX and cursorY (in pixels from the game area's top left)
// and draw our dot there. Esc turns it off and gives the real cursor back.
const gameCursor = document.getElementById("game-cursor");
let cursorIsOn = false;
let cursorX = 0;
let cursorY = 0;

// Turning the camera with our dot: hold the button on empty space and move the mouse.
let isTurningCamera = false;
const turnSpeed = 0.008;              // how much the camera turns per pixel of mouse movement
const cameraSpot = new THREE.Spherical();  // the camera's place as "distance + two angles"
const cameraOffset = new THREE.Vector3();  // the arrow from the climber to the camera

// Turn the camera around the climber by however far the mouse moved.
function turnCamera(moveX, moveY) {
  // Where is the camera compared to the point it circles (the climber)?
  cameraOffset.subVectors(camera.position, controls.target);
  cameraSpot.setFromVector3(cameraOffset);

  // theta = the angle around (left/right), phi = the angle from straight up (up/down).
  cameraSpot.theta = cameraSpot.theta - moveX * turnSpeed;
  cameraSpot.phi = cameraSpot.phi - moveY * turnSpeed;
  // Don't go over the top, or under the floor (same limit as the controls).
  cameraSpot.phi = keepBetween(cameraSpot.phi, 0.1, controls.maxPolarAngle);

  // Put the camera back on its circle at the new angles, looking at the climber.
  cameraOffset.setFromSpherical(cameraSpot);
  camera.position.copy(controls.target).add(cameraOffset);
  camera.lookAt(controls.target);
}

// Put our dot at cursorX, cursorY.
function drawGameCursor() {
  gameCursor.style.left = cursorX + "px";
  gameCursor.style.top = cursorY + "px";

  // Turn the dot yellow when it's over something it can click.
  if (clickableUnderDot() !== null) {
    gameCursor.classList.add("over-button");
  } else {
    gameCursor.classList.remove("over-button");
  }
}

// Is there a button, checkbox or label under our dot? Gives it back, or null.
function clickableUnderDot() {
  const box = renderer.domElement.getBoundingClientRect();
  const thing = document.elementFromPoint(box.left + cursorX, box.top + cursorY);
  if (thing === null) {
    return null;
  }
  // closest() looks at the thing and then its parents for a match,
  // so the text inside a label still counts as the label.
  const clickable = thing.closest("button, input, label");
  if (clickable === null || clickable.disabled) {
    return null; // nothing to click, or a greyed-out button
  }
  return clickable;
}

// Keep a number between a smallest and a biggest value.
function keepBetween(number, smallest, biggest) {
  return Math.min(Math.max(number, smallest), biggest);
}

// The browser tells us when Pointer Lock turns on or off.
document.addEventListener("pointerlockchange", function () {
  if (document.pointerLockElement === renderer.domElement) {
    cursorIsOn = true;
    gameCursor.style.display = "block";
    drawGameCursor();
    statusText.textContent = "Game cursor on. Press Esc to get your mouse back.";
  } else {
    cursorIsOn = false;
    isTurningCamera = false;
    gameCursor.style.display = "none";
    controls.enabled = true;
    // If a limb was being dragged, put it back on its hold.
    if (draggingLimb !== null) {
      draggingLimb = null;
      pickedUpWithKey = false;
      updateClimber();
    }
    if (isFinished === false) {
      statusText.textContent = "Game cursor off. Click the game to turn it back on.";
    }
  }
});

// The browser can say no, for example if you click again right after pressing Esc.
document.addEventListener("pointerlockerror", function () {
  statusText.textContent = "Couldn't turn on the game cursor. Wait a second and click again.";
});

// Aim the laser from the camera through the mouse (or through our dot).
function aimLaser(event) {
  const box = renderer.domElement.getBoundingClientRect();

  // Where is the pointer, in pixels from the game area's top left?
  let x = event.clientX - box.left;
  let y = event.clientY - box.top;
  if (cursorIsOn) {
    x = cursorX; // the real cursor is hidden, so use our dot
    y = cursorY;
  }

  // The Raycaster needs the position as numbers from -1 to 1 across the game area.
  mousePoint.x = (x / box.width) * 2 - 1;
  mousePoint.y = -(y / box.height) * 2 + 1;
  raycaster.setFromCamera(mousePoint, camera);
}

// Give this function a spot on the wall, and it gives back the closest hold
// within 0.3 units of it, or null if no hold is that close.
function findClosestHold(x, y) {
  let closestHold = null;
  let closestDistance = 0.3;
  for (const hold of route.holds) {
    const dx = hold.x - x;
    const dy = hold.y - y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < closestDistance) {
      closestHold = hold;
      closestDistance = distance;
    }
  }
  return closestHold;
}

// Pretend a limb has moved: copy the climber, then change that one limb.
// The real climber doesn't change.
function makePretendClimber(limb, hold) {
  const pretendClimber = {
    leftHand: climber.leftHand,
    rightHand: climber.rightHand,
    leftFoot: climber.leftFoot,
    rightFoot: climber.rightFoot
  };
  pretendClimber[limb] = hold.id;
  return pretendClimber;
}

// The reach rule: a set of limb holds is OK if there's a spot for the body
// where every limb is within its maxLimbStretch (arms 1.1, legs 1.2) of its
// shoulder or hip. findBodySpot looks for that spot.
// While dragging, stretchToward (part 14) already keeps the cube in reach,
// so this check only matters for a hold just past the edge.
// (maxLimbStretch is with the other climber sizes in part 9.)
function limbsNotOverstretched(limbHolds) {
  const bodySpot = findBodySpot(limbHolds);
  for (const limb of limbNames) {
    const hold = findHold(limbHolds[limb]);
    const dx = hold.x - bodySpot.x;
    const dy = hold.y - (bodySpot.y + limbJoinHeight[limb]); // from the shoulder or hip
    if (Math.sqrt(dx * dx + dy * dy) > maxLimbStretch[limb] + 0.001) {
      return false; // no spot for the body works: some limb is stretched too far
    }
  }
  return true;
}

// The feet rule: no foot can be higher than the higher hand.
// A foot at exactly the same height as the higher hand is OK.
// Are both feet low enough for these limb holds? Returns true or false.
function feetAreLowEnough(limbHolds) {
  const leftHandHold = findHold(limbHolds.leftHand);
  const rightHandHold = findHold(limbHolds.rightHand);
  const feet = [findHold(limbHolds.leftFoot), findHold(limbHolds.rightFoot)];

  // Math.max gives back the bigger of the two numbers: the higher hand's height.
  const higherHandY = Math.max(leftHandHold.y, rightHandHold.y);

  for (const foot of feet) {
    // 0.001 of wiggle room, because computers can make tiny rounding errors
    // (2.2 might come out as 2.2000000001), and "the same height" should be OK.
    if (foot.y > higherHandY + 0.001) {
      return false;
    }
  }
  return true;
}

// A number key was pressed: jump our dot onto that limb's cube and pick it up.
function pickUpWithKey(limb) {
  // Same key again: put the limb back on its hold.
  if (draggingLimb === limb && pickedUpWithKey) {
    draggingLimb = null;
    pickedUpWithKey = false;
    updateClimber();
    statusText.textContent = limbLabels[limb] + " put back.";
    return;
  }

  // Holding a different limb? updateClimber puts every cube back on its hold.
  if (draggingLimb !== null) {
    updateClimber();
  }

  draggingLimb = limb;
  pickedUpWithKey = true;

  // Where is the cube on the screen? project() turns a 3D spot into
  // numbers from -1 to 1 across the camera's view (the opposite of aimLaser).
  const spot = limbMarkers[limb].position.clone().project(camera);
  const box = renderer.domElement.getBoundingClientRect();
  cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
  cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
  drawGameCursor();

  statusText.textContent = "Holding " + limbLabels[limb] + ". Click to let go.";
}

// Mouse pressed: did it press on a limb's cube?
renderer.domElement.addEventListener("pointerdown", function (event) {
  // First click: start our dot where the real cursor is, and ask for Pointer Lock.
  if (cursorIsOn === false) {
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = event.clientX - box.left;
    cursorY = event.clientY - box.top;
    renderer.domElement.requestPointerLock();
  }

  // Our dot is over a button or the practice switch: click that instead.
  if (cursorIsOn) {
    const thing = clickableUnderDot();
    if (thing !== null) {
      // Holding a limb from a number key? Put it back on its hold first.
      if (draggingLimb !== null) {
        draggingLimb = null;
        pickedUpWithKey = false;
        updateClimber();
      }
      thing.click(); // the same as clicking it with the real mouse
      return;
    }
  }

  if (isResting || isFalling || isFinished) {
    // No moving limbs now, but our dot can still turn the camera.
    if (cursorIsOn) {
      isTurningCamera = true;
    }
    return;
  }

  // Holding a limb from a number key? This click lets go of it.
  if (draggingLimb !== null && pickedUpWithKey) {
    dropLimb();
    return;
  }

  aimLaser(event);
  const hits = raycaster.intersectObjects(markerList);
  if (hits.length === 0) {
    // Not on a cube. With our dot, this starts turning the camera.
    // (Without it, the camera controls handle the drag.)
    if (cursorIsOn) {
      isTurningCamera = true;
    }
    return;
  }

  // Two cubes can sit on the same hold. If the limb you picked is one of
  // the cubes under the mouse, grab that one. Otherwise grab the closest.
  draggingLimb = hits[0].object.userData.limb;
  for (const hit of hits) {
    if (hit.object.userData.limb === selectedLimb) {
      draggingLimb = selectedLimb;
    }
  }
  pickedUpWithKey = false; // this limb was grabbed with the mouse button
  selectLimb(draggingLimb);
  controls.enabled = false; // stop the camera from turning while we drag
});

// Mouse moving: if we're dragging a limb, move its cube and line with the mouse.
renderer.domElement.addEventListener("pointermove", function (event) {
  // Turning the camera? Then the dot stays still and the camera turns instead.
  if (isTurningCamera) {
    turnCamera(event.movementX, event.movementY);
    return;
  }

  // Move our dot by however far the mouse moved, but keep it inside the game area.
  if (cursorIsOn) {
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = keepBetween(cursorX + event.movementX, 0, box.width);
    cursorY = keepBetween(cursorY + event.movementY, 0, box.height);
    drawGameCursor();
  }

  if (draggingLimb === null) {
    return;
  }

  aimLaser(event);
  if (raycaster.ray.intersectPlane(dragSheet, dragPoint) === null) {
    return; // the laser missed the sheet (camera looking away from the wall)
  }

  // Keep the cube in reach, and stretch the body toward it.
  const pulledBack = stretchToward(draggingLimb, dragPoint);
  const marker = limbMarkers[draggingLimb];
  marker.position.copy(dragPoint);
  for (const limb of limbNames) {
    redrawLine(limb); // the body moved, so every line needs redrawing
  }

  // If the cube was stopped at the edge of its reach, stop our dot there too,
  // so it stays on the cube. (Same screen math as pickUpWithKey in part 14.)
  if (pulledBack && cursorIsOn) {
    const spot = marker.position.clone().project(camera);
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
    cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
    drawGameCursor();
  }
});

// While a limb is dragged, the body moves to where it would be if that limb
// were on the cube. If the cube is far away, the body pushes off toward it,
// so the other limbs straighten (a leg can go fully straight at 1.2).
// When the other limbs can't give any more, the cube stops: it can't go
// past its own length from the body.
// (spot is changed here, so the caller's cube spot gets pulled back too.)
// Gives back true if the cube had to be pulled back, false if not.
function stretchToward(limb, spot) {
  // The other three limbs, on their holds.
  const otherSpots = [];
  for (const name of limbNames) {
    if (name !== limb) {
      const hold = findHold(climber[name]);
      otherSpots.push({ limb: name, x: hold.x, y: hold.y });
    }
  }
  const cubeSpot = { limb: limb, x: spot.x, y: spot.y };

  // Start the body at the average of all four, then push it toward
  // the cube while keeping the other three in reach. The other three come
  // last in the list, so they always win: the body never leaves them.
  const bodySpot = {
    x: (otherSpots[0].x + otherSpots[1].x + otherSpots[2].x + spot.x) / 4,
    y: (otherSpots[0].y + otherSpots[1].y + otherSpots[2].y + spot.y) / 4
  };
  fitBodyInReach(bodySpot, [cubeSpot].concat(otherSpots));
  // If the cube is really far, that can't fit everything. One more fit with
  // just the other three makes sure the body still reaches all of them.
  fitBodyInReach(bodySpot, otherSpots);

  // Is the cube still too far from its shoulder or hip? Pull it back to full length.
  const reach = maxLimbStretch[limb];
  const joinX = bodySpot.x;
  const joinY = bodySpot.y + limbJoinHeight[limb];
  const dx = spot.x - joinX;
  const dy = spot.y - joinY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  let pulledBack = false;
  if (distance > reach) {
    spot.x = joinX + dx / distance * reach;
    spot.y = joinY + dy / distance * reach;
    pulledBack = true;
  }

  body.position.set(bodySpot.x, bodySpot.y, 0.5);

  // Hang lower if leaning a lot. Use the cube's spot for this limb.
  const spots = holdSpotsFor(climber);
  spots[limb] = { x: spot.x, y: spot.y };
  sagBody(body, spots);
  return pulledBack;
}

// Mouse let go: drop the limb, unless it was picked up with a number key
// (that kind is dropped by the next click instead, in pointerdown).
renderer.domElement.addEventListener("pointerup", function () {
  isTurningCamera = false; // letting go always stops turning
  if (draggingLimb === null) {
    controls.enabled = true; // turn the camera controls back on (for scroll zoom)
    return;
  }
  if (pickedUpWithKey) {
    return;
  }
  dropLimb();
});

// Drop the limb: snap it onto a nearby hold it can reach, or send it back.
function dropLimb() {

  const marker = limbMarkers[draggingLimb];
  const hold = findClosestHold(marker.position.x, marker.position.y);

  if (hold === null) {
    statusText.textContent = "No hold there.";
  } else if (hold.id === climber[draggingLimb]) {
    // Dropped back on the same hold, so it isn't a move and costs nothing.
    statusText.textContent = "Selected: " + limbLabels[draggingLimb];
  } else if (limbsNotOverstretched(makePretendClimber(draggingLimb, hold)) === false) {
    statusText.textContent = "That hold is just out of reach.";
  } else if (feetAreLowEnough(makePretendClimber(draggingLimb, hold)) === false) {
    statusText.textContent = "Feet can't go above your hands.";
  } else if (stamina < moveCost(draggingLimb, hold)) {
    statusText.textContent = "Not enough stamina.";
  } else {
    // A good move! Work out the cost before the limb moves.
    const cost = moveCost(draggingLimb, hold);
    let message = limbLabels[draggingLimb] + " moved to " + hold.id + " (" + hold.type + ", -" + cost + " stamina";
    if (isLongMove(draggingLimb, hold)) {
      message = message + ", long move";
    }
    statusText.textContent = message + ")";

    climber[draggingLimb] = hold.id;
    resetPressedSinceMove = false; // a move happened, so Reset counts from 1 again
    moveCount = moveCount + 1;
    practiceMoves = practiceMoves + 1;
    if (practiceStartTime === null) {
      practiceStartTime = Date.now(); // the first move of the whole practice
    }
    startStaminaTimer();
    recordHighPoint(); // a new high point? (part 20)

    if (handOnFinish()) {
      // Reaching the top counts, even if it uses your last bit of stamina.
      stamina = stamina - cost;
      updateStaminaBar();
      finishClimb();
    } else {
      loseStamina(cost);
    }
  }

  // Redraw the climber from its data. If the limb didn't move to a new hold,
  // this puts the cube back on its old hold.
  updateClimber();


  draggingLimb = null;
  pickedUpWithKey = false;
  controls.enabled = true; // the camera can turn again
}

// 15. Resting. Press Rest anywhere. The game scores your position
//     (see restScore below) and, over 3 seconds, gives back that much
//     stamina, or takes it away if the score is below 0.
//     Each position (the same 4 holds) can be rested on only twice per climb.
//     Stamina doesn't drain while resting.
const restTime = 3000;      // a rest always takes 3000 milliseconds (3 seconds)
const maxRestScore = 10;    // the best a rest can give
const maxRestsPerPosition = 2;
let isResting = false;
let restTimer = null;
let restCounts = {};        // how many times each position has been rested on

const restButton = document.getElementById("rest-button");

// How good is each hold type for a hand, and for a foot?
const handRestScore = { jug: 4, pocket: 2, sloper: 0, crimp: -2 };
const footRestScore = { jug: 1, pocket: 0, sloper: 1, crimp: 0 };

// Score the climber's position for resting. Can be below 0. Never above 10.
function restScore() {
  const leftHandHold = findHold(climber.leftHand);
  const rightHandHold = findHold(climber.rightHand);
  const lowerHandY = Math.min(leftHandHold.y, rightHandHold.y);

  // The hands: what kind of hold each one is on.
  let score = handRestScore[leftHandHold.type] + handRestScore[rightHandHold.type];

  const feet = [findHold(climber.leftFoot), findHold(climber.rightFoot)];
  for (const foot of feet) {
    // The foot's hold.
    score = score + footRestScore[foot.type];

    // The foot's position: stretched out (1 m or more below the lower hand) is good,
    // scrunched up (at or above the lower hand) is bad, in between is a little bad.
    if (foot.y <= lowerHandY - 1) {
      score = score + 1;
    } else if (foot.y >= lowerHandY) {
      score = score - 2;
    } else {
      score = score - 1;
    }
  }

  return Math.min(score, maxRestScore);
}

// A name for the current position, like "h5 h6 h3 h4", so we can count rests there.
function positionName() {
  return climber.leftHand + " " + climber.rightHand + " " + climber.leftFoot + " " + climber.rightFoot;
}

function rest() {
  if (isResting || isFalling || isFinished) {
    return; // already resting, falling, or finished
  }
  if (stamina === 0) {
    statusText.textContent = "Out of stamina!";
    return;
  }

  const score = restScore();
  if (score === 0) {
    statusText.textContent = "This isn't a good rest spot (score 0).";
    return;
  }

  const here = positionName();
  if (restCounts[here] === undefined) {
    restCounts[here] = 0;
  }
  if (restCounts[here] >= maxRestsPerPosition) {
    statusText.textContent = "You've already rested here twice.";
    return;
  }
  restCounts[here] = restCounts[here] + 1;

  isResting = true;
  restButton.disabled = true;
  if (score > 0) {
    statusText.textContent = "Resting... (score +" + score + ")";
  } else {
    statusText.textContent = "Bad rest spot! (score " + score + ")";
  }

  // Math.abs makes a number positive (-4 becomes 4): how many 1-point steps to take.
  const steps = Math.abs(score);
  let stepsDone = 0;

  // Spread the steps over 3 seconds: 4 steps means one every 750 milliseconds.
  restTimer = setInterval(function () {
    if (score > 0) {
      if (stamina < maxStamina) {
        stamina = stamina + 1;
        updateStaminaBar();
      }
    } else {
      loseStamina(1); // this can make you fall if stamina reaches 0
      if (isFalling) {
        return; // the fall already stopped the rest
      }
    }
    stepsDone = stepsDone + 1;

    if (stepsDone === steps) {
      // The rest is finished.
      clearInterval(restTimer);
      isResting = false;
      restButton.disabled = false;
      statusText.textContent = "Rest done. Stamina is now " + stamina + ".";
    }
  }, restTime / steps);
}

restButton.addEventListener("click", rest);

// The R key rests too (lowercase r, or R with Caps Lock on).
document.addEventListener("keydown", function (event) {
  if (event.key !== "r" && event.key !== "R") {
    return; // not the rest key
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return; // ignore the extra presses from holding the key down
  }
  if (draggingLimb !== null) {
    // A limb in the air isn't holding on, so no resting yet.
    statusText.textContent = "Let go of the limb first.";
    return;
  }
  rest();
});

// 16. Restarting: put the climber on a set of holds (the start holds,
//     or a checkpoint) with full stamina.
function restartFrom(holds) {
  // Starting again: the elbows and knees can pick their sides fresh.
  jointSide = { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null };

  // Limbs onto those holds.
  climber.leftHand = holds.leftHand;
  climber.rightHand = holds.rightHand;
  climber.leftFoot = holds.leftFoot;
  climber.rightFoot = holds.rightFoot;
  updateClimber();

  // Full stamina, and stop the timer. It starts again on the next move.
  stamina = maxStamina;
  clearInterval(staminaTimer);
  staminaTimer = null;
  updateStaminaBar();

  // Stop any fall that was happening.
  clearTimeout(fallTimer);
  isFalling = false;
  isDropping = false;

  // Stop any rest that was happening, and forget where you've rested.
  clearInterval(restTimer);
  isResting = false;
  restButton.disabled = false;
  restCounts = {};
  drainText.textContent = "Drain: 1/s"; // the drain starts slow again

  // No limb selected.
  selectedLimb = null;
  for (const name of limbNames) {
    document.getElementById("button-" + name).classList.remove("selected");
    limbMarkers[name].scale.set(1, 1, 1);
  }

  // The mode can be switched again.
  practiceCheckbox.disabled = false;

  // A fresh count of moves and time.
  moveCount = 0;
  climbStartTime = null;

  // In normal mode every restart is a fresh start, so the practice totals go too.
  // In practice mode they keep counting after a fall.
  if (!practiceMode) {
    clearPracticeTotals();
  }
}

// The Reset player button makes the climber let go and fall first (part 17).
// Normal mode: back to the start.
// Practice mode: the first press goes back to the checkpoint. Pressing it
// again before making a move starts over and deletes the checkpoint.
const resetPlayerButton = document.getElementById("reset-player");
resetPlayerButton.addEventListener("click", function () {
  if (isFalling || isFinished) {
    return; // presses during a fall, or after finishing, don't count
  }

  if (practiceMode && checkpoint !== null && resetPressedSinceMove === false) {
    resetPressedSinceMove = true;
    fall("Letting go...", "Back to your checkpoint. Press Reset player (X) again to start over.", checkpoint);
  } else {
    checkpoint = null;
    updateGhost();
    resetPressedSinceMove = false;
    clearPracticeTotals(); // back to the very start, so start counting again
    fall("Letting go...", "Player reset.", route.startPositions);
  }
});

// The X key presses the Reset player button for you, so it runs the exact
// same code (including the practice-mode double press).
document.addEventListener("keydown", function (event) {
  if (event.key !== "x" && event.key !== "X") {
    return;
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return; // ignore the extra presses from holding the key down
  }
  resetPlayerButton.click();
});

// 17. Falling. When stamina reaches 0 (or Reset player is pressed), the
//     climber falls to the mat with gravity, lies there for a moment, then
//     restarts from the start holds or a checkpoint.
const gravity = 9.8;           // how fast falling speeds up (Earth's gravity, in meters per second per second)
const landedWaitTime = 1000;   // how long to lie on the mat after landing, in milliseconds
let isDropping = false;        // true while the climber is moving down
let fallSpeed = 0;             // how fast the climber is falling right now
let fallTimer = null;
let fallEndMessage = "";       // what the status line says after the restart
let fallRestartHolds = null;   // where the climber restarts after landing

// Make the climber fall, then restart from restartHolds.
// startMessage is shown while falling, endMessage after the restart.
function fall(startMessage, endMessage, restartHolds) {
  if (isFalling) {
    return; // already falling, so ignore
  }
  isFalling = true;
  fallEndMessage = endMessage;
  fallRestartHolds = restartHolds;
  practiceCheckbox.disabled = true; // no switching modes mid-fall

  // Cancel anything the player was doing.
  draggingLimb = null;
  pickedUpWithKey = false;
  controls.enabled = true;
  clearInterval(restTimer);
  isResting = false;

  statusText.textContent = startMessage;

  // Start dropping. The animation loop moves the climber down a bit every frame.
  fallSpeed = 0;
  isDropping = true;
}

// Move one 3D shape down by "drop", but not below "floorHeight".
// Returns true if the shape is on the floor.
function moveDown(shape, drop, floorHeight) {
  shape.position.y = shape.position.y - drop;
  if (shape.position.y <= floorHeight) {
    shape.position.y = floorHeight;
    return true;
  }
  return false;
}

// Called by the animation loop every frame while dropping.
// "seconds" is how much time passed since the last frame.
// (Only the 3D shapes move. restartFrom() fixes the climber's data later.)
function updateFall(seconds) {
  // Gravity makes the climber fall faster and faster.
  fallSpeed = fallSpeed + gravity * seconds;
  const drop = fallSpeed * seconds;

  // Move the body and the four cubes down, and check if they've all landed.
  let everythingLanded = moveDown(body, drop, torsoHalfHeight); // half the torso's height
  for (const limb of limbNames) {
    const landed = moveDown(limbMarkers[limb], drop, 0.1 * climberSize); // half a cube
    if (landed === false) {
      everythingLanded = false;
    }
    redrawLine(limb);
  }

  if (everythingLanded) {
    isDropping = false;

    // Lie on the mat for a moment, then start again from the ground.
    fallTimer = setTimeout(function () {
      restartFrom(fallRestartHolds);
      statusText.textContent = fallEndMessage;
    }, landedWaitTime);
  }
}

// 18. Practice mode and checkpoints.
let practiceMode = false;
let checkpoint = null;               // the saved limb holds (null = no checkpoint yet)
let resetPressedSinceMove = false;   // was Reset player pressed since the last move?

const practiceCheckbox = document.getElementById("practice-mode");
const saveCheckpointButton = document.getElementById("save-checkpoint");

// The ghost: a see-through copy of the climber that shows where the
// checkpoint is. It has its own body, cubes, and lines, and starts hidden.
// It isn't in markerList, so the mouse can't grab it.
const ghostOpacity = 0.35; // 0 = invisible, 1 = solid

const ghostMaterial = new THREE.MeshStandardMaterial({ color: "gray", transparent: true, opacity: ghostOpacity });
const ghostBody = new THREE.Mesh(new THREE.CapsuleGeometry(torsoRadius, torsoMiddle), ghostMaterial);
ghostBody.visible = false;
scene.add(ghostBody);

// The ghost's head, part of the ghost body (hiding the body hides it too).
const ghostHead = new THREE.Mesh(new THREE.SphereGeometry(headRadius), ghostMaterial);
ghostHead.position.y = torsoHalfHeight + headRadius;
ghostBody.add(ghostHead);

const ghostMarkers = {};
const ghostLines = {};

for (const limb of limbNames) {
  const marker = new THREE.Mesh(
    new THREE.BoxGeometry(0.2 * climberSize, 0.2 * climberSize, 0.2 * climberSize),
    new THREE.MeshStandardMaterial({ color: limbColors[limb], transparent: true, opacity: ghostOpacity })
  );
  marker.visible = false;
  scene.add(marker);
  ghostMarkers[limb] = marker;

  const line = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "black", transparent: true, opacity: ghostOpacity })
  );
  line.visible = false;
  scene.add(line);
  ghostLines[limb] = line;
}

// Show or hide every part of the ghost.
function setGhostVisible(isVisible) {
  ghostBody.visible = isVisible;
  for (const limb of limbNames) {
    ghostMarkers[limb].visible = isVisible;
    ghostLines[limb].visible = isVisible;
  }
}

// Put the ghost on the checkpoint's holds, or hide it if there's no checkpoint.
function updateGhost() {
  if (checkpoint === null) {
    setGhostVisible(false);
    return;
  }

  const bodySpot = findBodySpot(checkpoint);
  ghostBody.position.set(bodySpot.x, bodySpot.y, 0.5);
  const ghostLean = bodyLeanFor(holdSpotsFor(checkpoint));
  sagBody(ghostBody, holdSpotsFor(checkpoint)); // the ghost sags too
  ghostBody.rotation.z = ghostLean; // the ghost leans like the climber did

  for (const limb of limbNames) {
    const hold = findHold(checkpoint[limb]);
    ghostMarkers[limb].position.set(hold.x, hold.y, 0.35);

    const line = ghostLines[limb];
    const start = joinSpot(ghostBody.position, ghostLean, limb); // from the shoulder or hip
    line.geometry.setFromPoints([start, ghostMarkers[limb].position]);
    line.geometry.computeBoundingSphere();
  }

  setGhostVisible(true);
}

// Switching to practice mode keeps you where you are.
// Switching back to normal mode starts the climb over, so practice
// mode can't be used to skip the hard part of a normal climb.
practiceCheckbox.addEventListener("change", function () {
  practiceMode = practiceCheckbox.checked;
  saveCheckpointButton.disabled = !practiceMode; // only clickable in practice mode
  checkpoint = null;
  updateGhost();
  resetPressedSinceMove = false;

  if (practiceMode) {
    statusText.textContent = "Practice mode: save checkpoints as you climb.";
  } else {
    fall("Switching to normal mode...", "Normal mode.", route.startPositions);
  }
});

// Save a copy of where the four limbs are right now.
saveCheckpointButton.addEventListener("click", function () {
  if (isFalling || isFinished) {
    return;
  }
  checkpoint = {
    leftHand: climber.leftHand,
    rightHand: climber.rightHand,
    leftFoot: climber.leftFoot,
    rightFoot: climber.rightFoot
  };
  resetPressedSinceMove = false;
  updateGhost();
  statusText.textContent = "Checkpoint saved.";
});

// The T key presses the Save checkpoint button for you. A greyed-out
// (disabled) button ignores click(), so T does nothing in normal mode.
document.addEventListener("keydown", function (event) {
  if (event.key !== "t" && event.key !== "T") {
    return;
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return; // ignore the extra presses from holding the key down
  }
  saveCheckpointButton.click();
});

// 19. Finishing the climb: either hand on the finish hold.
const finishScreen = document.getElementById("finish-screen");
const finishRoute = document.getElementById("finish-route");
const finishStats = document.getElementById("finish-stats");
const finishNote = document.getElementById("finish-note");
const climbAgainButton = document.getElementById("climb-again");

// Is either hand on the finish hold? Returns true or false.
function handOnFinish() {
  const leftHandHold = findHold(climber.leftHand);
  const rightHandHold = findHold(climber.rightHand);
  return leftHandHold.kind === "finish" || rightHandHold.kind === "finish";
}

function finishClimb() {
  isFinished = true;
  clearInterval(staminaTimer); // stop losing stamina
  practiceCheckbox.disabled = true;

  // How long the climb took, in whole seconds.
  const seconds = Math.round((Date.now() - climbStartTime) / 1000);

  finishRoute.textContent = route.name + " (" + route.grade + ")";
  finishStats.textContent = "Time: " + seconds + " seconds | Moves: " + moveCount + " | Stamina left: " + stamina;

  // Only normal-mode climbs count as real ascents.
  if (practiceMode) {
    // Show the whole practice instead of just the last try.
    const practiceSeconds = Math.round((Date.now() - practiceStartTime) / 1000);
    finishStats.textContent = "Total practice time: " + practiceSeconds + " seconds | Total moves: " + practiceMoves + " | Stamina left: " + stamina;
    finishNote.textContent = "Practice climb (doesn't count as an ascent)";
  } else {
    recordAscent(seconds); // save it in the account (part 20)
    finishNote.textContent = "Ascent recorded! Ascents on this route: " + account.completedRoutes[route.id].ascents;
  }

  finishScreen.style.display = "block"; // show the screen (our dot can click "Climb again")
  statusText.textContent = "You reached the top!";
}

// Climb again: hide the screen and start over from the ground.
climbAgainButton.addEventListener("click", function () {
  resetClimb(); // hides the screen and starts over (see part 20)
  statusText.textContent = "Choose a limb to move.";
});

// Glide the camera a little closer to the climber's body every frame.
// The camera and its target move by the same amount, so the angle and zoom stay the same.
function followClimber(seconds) {
  if (draggingLimb !== null) {
    return; // hold the camera still while a limb is dragged (the body is stretching)
  }
  // What fraction of the way to go this frame (never more than all of it).
  let amount = followSpeed * seconds;
  if (amount > 1) {
    amount = 1;
  }

  // step = (body position - target position) x amount
  const step = new THREE.Vector3();
  step.subVectors(body.position, controls.target);
  step.multiplyScalar(amount);

  controls.target.add(step);
  camera.position.add(step);
  controls.update();
}

// 20. The menu: the first screen you see. It lists the routes,
//     and Start Climb loads one. Menu (M) and Back to menu bring it back.
const menuScreen = document.getElementById("menu-screen");
const routeList = document.getElementById("route-list");
const menuButton = document.getElementById("menu-button");
const backToMenuButton = document.getElementById("back-to-menu");
const searchBox = document.getElementById("route-search");
const gradeButtons = document.querySelectorAll(".grade-button");
const noRoutesText = document.getElementById("no-routes");
let isInMenu = true; // the page starts on the menu

// The filters: what's typed in the search box, which grade is picked,
// and whether only liked or only completed routes should show.
let searchText = "";
let chosenGrade = "all";
let onlyLiked = false;
let onlyCompleted = false;

// Is the player typing in the search box right now?
// document.activeElement is whatever the keyboard is typing into.
function isTyping() {
  return document.activeElement === searchBox;
}

// Should the game's keys (1-4, R, X, T, M) do nothing right now?
function gameKeysAreOff() {
  return isInMenu || isTyping();
}

// --- Saving (step 19b) ---
// The player's account is saved in localStorage: a small storage box the
// browser keeps for this website, even after you close the tab.
// localStorage can only hold text, so JSON.stringify turns our object into
// text to save, and JSON.parse turns the text back into an object.
const saveKey = "summitSequenceAccount";
const menuMessage = document.getElementById("menu-message");

// A brand-new, empty account.
function makeNewAccount() {
  return {
    likedRouteIds: [],
    completedRoutes: {},  // per route: ascents and fastest time (part 2)
    highPoints: {},       // per route: highest height reached, in meters (part 2)
    totalAscents: 0,
    ascentsByDifficulty: { "5.6": 0, "5.9": 0, "5.12": 0 },
    totalFalls: 0,
    timeClimbed: 0        // in seconds
  };
}

// Read the saved account. If there isn't one, or it's broken, start fresh.
function loadAccount() {
  const savedText = localStorage.getItem(saveKey);
  if (savedText === null) {
    return makeNewAccount(); // nothing saved yet: first time playing
  }

  // try/catch: if anything inside "try" fails (like JSON.parse on broken text),
  // the code jumps to "catch" instead of crashing the game.
  try {
    const saved = JSON.parse(savedText);
    if (saved === null || Array.isArray(saved.likedRouteIds) === false) {
      throw new Error("The saved account is missing its parts.");
    }
    return saved;
  } catch (error) {
    menuMessage.textContent = "Your saved data couldn't be read, so a fresh account was started.";
    return makeNewAccount();
  }
}

// Write the account into localStorage.
function saveAccount() {
  localStorage.setItem(saveKey, JSON.stringify(account));
}

// "let", not "const", because Reset account replaces it with a new empty one.
let account = loadAccount();

// --- Recording climbs. Practice mode counts for nothing, so each of
//     these stops right away in practice mode. ---

// A climb reached the top: count the ascent and maybe a new fastest time.
function recordAscent(seconds) {
  if (practiceMode) {
    return;
  }

  // The first ascent of a route needs a new record for it.
  if (account.completedRoutes[route.id] === undefined) {
    account.completedRoutes[route.id] = { ascents: 0, fastestTime: null };
  }
  const record = account.completedRoutes[route.id];
  record.ascents = record.ascents + 1;
  if (record.fastestTime === null || seconds < record.fastestTime) {
    record.fastestTime = seconds;
  }

  account.totalAscents = account.totalAscents + 1;
  // A grade nobody has climbed yet starts at 0.
  if (account.ascentsByDifficulty[route.grade] === undefined) {
    account.ascentsByDifficulty[route.grade] = 0;
  }
  account.ascentsByDifficulty[route.grade] = account.ascentsByDifficulty[route.grade] + 1;

  saveAccount();
}

// After a move: if either hand is higher than ever before on this route, save it.
// A hold's y is its height in meters (the floor is at 0).
function recordHighPoint() {
  if (practiceMode) {
    return;
  }
  const height = Math.max(findHold(climber.leftHand).y, findHold(climber.rightHand).y);
  const oldBest = account.highPoints[route.id];
  if (oldBest === undefined || height > oldBest) {
    account.highPoints[route.id] = height;
    saveAccount();
  }
}

// Ran out of stamina (Reset player doesn't count as a fall).
function recordFall() {
  if (practiceMode) {
    return;
  }
  account.totalFalls = account.totalFalls + 1;
  saveAccount();
}

// Called once a second by the stamina timer while you climb.
function addClimbSecond() {
  if (practiceMode) {
    return;
  }
  account.timeClimbed = account.timeClimbed + 1;
  saveAccount();
}

// Has this route been climbed at least once (in normal mode)?
function isCompleted(routeId) {
  return account.completedRoutes[routeId] !== undefined;
}

// Is this route liked? includes() checks if the id is in the list.
function isLiked(routeId) {
  return account.likedRouteIds.includes(routeId);
}

// Like a route, or un-like it if it's already liked. Then save and redraw.
function toggleLike(routeId) {
  if (isLiked(routeId)) {
    // filter() keeps every id that is NOT this one, so this one is removed.
    account.likedRouteIds = account.likedRouteIds.filter(function (id) {
      return id !== routeId;
    });
  } else {
    account.likedRouteIds.push(routeId);
  }
  saveAccount();
  showRouteCards();
}

// Does this route pass both filters? Gives back true or false.
function routeMatches(oneRoute) {
  // toLowerCase() so "warm" finds "Warm-Up Wall". includes() checks if one
  // piece of text is inside another ("" is inside everything).
  const nameMatches = oneRoute.name.toLowerCase().includes(searchText.toLowerCase());
  const gradeMatches = chosenGrade === "all" || oneRoute.grade === chosenGrade;
  // If the box isn't ticked, every route passes. If it is, the route must be liked/completed.
  const likedMatches = onlyLiked === false || isLiked(oneRoute.id);
  const completedMatches = onlyCompleted === false || isCompleted(oneRoute.id);
  return nameMatches && gradeMatches && likedMatches && completedMatches;
}

// Make one card for each route that passes the filters:
// its name, its grade, and a Start Climb button.
function showRouteCards() {
  routeList.innerHTML = ""; // clear out any old cards
  let cardsShown = 0;

  for (const oneRoute of allRoutes) {
    if (routeMatches(oneRoute) === false) {
      continue; // skip this route and go on to the next one
    }
    cardsShown = cardsShown + 1;

    const card = document.createElement("div");
    card.className = "route-card";

    const name = document.createElement("h3");
    name.textContent = oneRoute.name;

    const grade = document.createElement("p");
    grade.textContent = "Grade: " + oneRoute.grade;

    // Your results on this route, if you have any.
    const results = document.createElement("p");
    results.className = "route-results";
    const record = account.completedRoutes[oneRoute.id];
    const highPoint = account.highPoints[oneRoute.id];
    if (record !== undefined) {
      // toFixed(1) shows one number after the dot, like 9.5
      results.textContent = "\u2713 Completed | Ascents: " + record.ascents + " | Fastest: " + record.fastestTime + " s";
    } else if (highPoint !== undefined) {
      results.textContent = "High point: " + highPoint.toFixed(1) + " m";
    } else {
      results.textContent = "Not tried yet";
    }

    const startButton = document.createElement("button");
    startButton.textContent = "Start Climb";
    startButton.addEventListener("click", function () {
      startClimb(oneRoute);
    });

    // The Like button shows a full heart when liked, an empty one when not.
    const likeButton = document.createElement("button");
    likeButton.className = "like-button";
    if (isLiked(oneRoute.id)) {
      likeButton.textContent = "\u2665 Liked"; // \u2665 is a full heart
      likeButton.classList.add("liked");
    } else {
      likeButton.textContent = "\u2661 Like";  // \u2661 is an empty heart
    }
    likeButton.addEventListener("click", function () {
      toggleLike(oneRoute.id);
    });

    card.appendChild(name);
    card.appendChild(grade);
    card.appendChild(results);
    card.appendChild(startButton);
    card.appendChild(likeButton);
    routeList.appendChild(card);
  }

  // No cards? Say so.
  if (cardsShown === 0) {
    noRoutesText.style.display = "block";
  } else {
    noRoutesText.style.display = "none";
  }
}

// Typing in the search box: remember the text and redraw the cards.
// The "input" event happens every time the text changes.
searchBox.addEventListener("input", function () {
  searchText = searchBox.value;
  showRouteCards();
});

// Liked and Completed checkboxes: remember if they're ticked, then redraw.
const likedCheckbox = document.getElementById("filter-liked");
const completedCheckbox = document.getElementById("filter-completed");

likedCheckbox.addEventListener("change", function () {
  onlyLiked = likedCheckbox.checked;
  showRouteCards();
});

completedCheckbox.addEventListener("change", function () {
  onlyCompleted = completedCheckbox.checked;
  showRouteCards();
});

// --- The Account screen ---
const accountScreen = document.getElementById("account-screen");
const accountStats = document.getElementById("account-stats");

// Turn seconds into text like "3 min 20 s".
// Math.floor rounds down, and % gives what's left over after dividing.
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const leftOver = seconds % 60;
  return minutes + " min " + leftOver + " s";
}

// Add one line of text to the Account screen.
function addStatLine(text) {
  const line = document.createElement("p");
  line.textContent = text;
  accountStats.appendChild(line);
}

// Add one row to a table. "cellType" is "th" for the heading row, "td" for the rest.
function addTableRow(table, cellType, texts) {
  const row = document.createElement("tr");
  for (const text of texts) {
    const cell = document.createElement(cellType);
    cell.textContent = text;
    row.appendChild(cell);
  }
  table.appendChild(row);
}

// Fill in the Account screen from the saved account, then show it.
function showAccount() {
  accountStats.innerHTML = ""; // clear the old numbers

  addStatLine("Total ascents: " + account.totalAscents);
  addStatLine("5.6: " + account.ascentsByDifficulty["5.6"] +
    " | 5.9: " + account.ascentsByDifficulty["5.9"] +
    " | 5.12: " + account.ascentsByDifficulty["5.12"]);
  addStatLine("Total falls: " + account.totalFalls);
  addStatLine("Time climbed: " + formatTime(account.timeClimbed));

  // The names of the liked routes, joined with commas.
  const likedNames = [];
  for (const oneRoute of allRoutes) {
    if (isLiked(oneRoute.id)) {
      likedNames.push(oneRoute.name);
    }
  }
  if (likedNames.length === 0) {
    addStatLine("Liked routes: none yet");
  } else {
    addStatLine("Liked routes: " + likedNames.join(", "));
  }

  // A table with one row per route: high point, ascents, fastest time.
  const table = document.createElement("table");
  addTableRow(table, "th", ["Route", "High point", "Ascents", "Fastest"]);
  for (const oneRoute of allRoutes) {
    let highPoint = "-";
    if (account.highPoints[oneRoute.id] !== undefined) {
      highPoint = account.highPoints[oneRoute.id].toFixed(1) + " m";
    }
    let ascents = 0;
    let fastest = "-";
    if (isCompleted(oneRoute.id)) {
      ascents = account.completedRoutes[oneRoute.id].ascents;
      fastest = account.completedRoutes[oneRoute.id].fastestTime + " s";
    }
    addTableRow(table, "td", [oneRoute.name + " (" + oneRoute.grade + ")", highPoint, ascents, fastest]);
  }
  accountStats.appendChild(table);

  accountScreen.style.display = "block";
}

document.getElementById("account-button").addEventListener("click", showAccount);
document.getElementById("account-back").addEventListener("click", function () {
  accountScreen.style.display = "none";
});

// The red Reset account button opens the "Are you sure?" pop-up.
// Only "Yes, erase everything" in the pop-up actually erases the account.
const resetAccountButton = document.getElementById("reset-account");
const confirmPopup = document.getElementById("confirm-popup");

resetAccountButton.addEventListener("click", function () {
  confirmPopup.style.display = "block"; // show the pop-up
});

document.getElementById("confirm-cancel").addEventListener("click", function () {
  confirmPopup.style.display = "none"; // hide it, and nothing is erased
});

document.getElementById("confirm-yes").addEventListener("click", function () {
  // Start a brand-new account, save it, and redraw.
  account = makeNewAccount();
  saveAccount();
  confirmPopup.style.display = "none";
  showAccount();    // the stats are all zero now
  showRouteCards(); // no more Liked or Completed on the cards
  menuMessage.textContent = "Your account was reset.";
});

// Grade buttons: remember the grade, highlight that button, redraw the cards.
for (const button of gradeButtons) {
  button.addEventListener("click", function () {
    chosenGrade = button.dataset.grade; // reads the button's data-grade
    for (const other of gradeButtons) {
      other.classList.remove("selected");
    }
    button.classList.add("selected");
    showRouteCards();
  });
}

// Stop whatever the climb was doing and put the climber back at the start,
// with no checkpoint and no finish screen.
function resetClimb() {
  finishScreen.style.display = "none";
  isFinished = false;
  checkpoint = null;
  updateGhost();
  resetPressedSinceMove = false;
  clearPracticeTotals(); // Climb again or Menu: a brand new climb
  restartFrom(route.startPositions);
}

// Start Climb: hide the menu and load the chosen route.
function startClimb(chosenRoute) {
  route = chosenRoute;
  buildHolds();
  resetClimb();
  placeCameraInFront();
  menuScreen.style.display = "none";
  isInMenu = false;
  statusText.textContent = route.name + " (" + route.grade + "). Choose a limb to move.";
}

// Back to the menu: end the climb and show the route list.
function showMenu() {
  document.exitPointerLock(); // the menu uses the real mouse
  resetClimb();
  showRouteCards(); // redraw the cards, so they show your newest results
  menuScreen.style.display = "block";
  isInMenu = true;
}

menuButton.addEventListener("click", showMenu);
backToMenuButton.addEventListener("click", showMenu);

// The M key opens the menu, like the Menu button.
document.addEventListener("keydown", function (event) {
  if (event.key !== "m" && event.key !== "M") {
    return;
  }
  if (gameKeysAreOff()) {
    return; // already in the menu
  }
  if (event.repeat) {
    return;
  }
  showMenu();
});

showRouteCards();

// 21. The animation loop: redraw the scene again and again (about 60 times a second),
//     so the picture updates whenever something moves.
//     Three.js gives "time": how many milliseconds since the page opened.
let lastTime = null;

function animate(time) {
  // How many seconds since the last frame?
  let seconds = 0;
  if (lastTime !== null) {
    seconds = (time - lastTime) / 1000;
  }
  lastTime = time;

  // If the browser tab was hidden for a while, don't jump all at once.
  if (seconds > 0.1) {
    seconds = 0.1;
  }

  if (isDropping) {
    updateFall(seconds);
  }

  followClimber(seconds);

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

console.log("Three.js scene is running");
