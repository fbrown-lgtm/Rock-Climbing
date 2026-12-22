// holds.js: the holds on the wall. It builds the 3D shape for each hold of
// the route being climbed, finds a hold by its id, and says how much extra
// stamina each type of hold costs.

// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";
import { wallPoint, tiltAt, lanes } from "./wall.js";

// 7. The holds: one small ball for each hold in the route's list.
//    Start holds are green, the finish hold is red and a bit bigger,
//    and normal holds use the route's color.
//    The front of the wall is at z = 0.15 (half of its 0.3 thickness),
//    so the holds sit there, sticking out of the wall.
//    The route being climbed is game.route (see state.js).

// We save every hold's ball in this list, so other code can find them later.
const holdMeshes = [];

// A half circle, as thick as a hold, for edges and side pulls (Amy).
// It's half a short cylinder (a "can"): thetaStart and thetaLength draw
// only half of it. rotateX turns the can so its round face looks out from
// the wall; turn then spins it (0 = flat side down, Math.PI = flat side up).
function halfCircleShape(size, turn) {
  const shape = new THREE.CylinderGeometry(size * 1.3, size * 1.3, size * 1.2, 16, 1, false, Math.PI / 2, Math.PI);
  shape.rotateX(Math.PI / 2);
  shape.rotateZ(turn);
  return shape;
}

// Make the 3D shape for one type of hold. "size" is about how big it is.
// (side is only for side pulls: which way the flat side faces, step 47.)
function makeHoldShape(type, size, side) {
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
  } else if (type === "pinch") {
    // A tall, thin block standing up: you squeeze it from both sides (step 32).
    return new THREE.BoxGeometry(size * 0.6, size * 2.2, size * 1.0);
  } else if (type === "undercling") {
    // A jug turned upside down: the TOP half of a ball, open underneath,
    // so you grab it from below (step 32).
    return new THREE.SphereGeometry(size * 1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  } else if (type === "edge") {
    // Step 45 (Amy): a half circle sticking out of the wall, flat side UP,
    // so you can stand or pull on the flat top.
    return halfCircleShape(size, Math.PI);
  } else if (type === "sidepull") {
    // The same half circle turned on its side: the flat side faces sideways,
    // so you pull on it from the side. Step 47: it faces right unless the
    // hold says side: "left".
    if (side === "left") {
      return halfCircleShape(size, -Math.PI / 2);
    }
    return halfCircleShape(size, Math.PI / 2);
  } else if (type === "footchip") {
    // Step 45: a tiny bump, only big enough for a toe.
    return new THREE.SphereGeometry(size * 0.5, 10, 6);
  } else if (type === "volume") {
    // A big pyramid sticking out of the wall (step 32). A cone with only 4
    // sides is a pyramid; rotateX turns its point to face out from the wall.
    const volumeShape = new THREE.ConeGeometry(size * 3, size * 2.5, 4);
    volumeShape.rotateX(Math.PI / 2);
    return volumeShape;
  } else {
    return new THREE.SphereGeometry(size); // no type: a plain ball
  }
}

// Take away the old route's balls and make new ones for game.route.
function buildHolds() {
  // Remove the old balls. dispose() frees the memory their shape and color used.
  for (const oldMesh of holdMeshes) {
    scene.remove(oldMesh);
    oldMesh.geometry.dispose();
    oldMesh.material.dispose();
  }
  holdMeshes.length = 0; // empty the list

  // Your own route's holds, in the middle.
  for (const hold of game.route.holds) {
    addHoldMesh(hold, game.route.holdColor, 0, undefined, true);
  }

  // The other climbs on the world strip (step 38). These are only for looks:
  // the game rules only know your route's holds, so you can't grab these.
  // (If none of the lanes is yours, they're left over from an old wall.)
  const lanesAreYours = lanes.some(function (lane) {
    return lane.route === game.route;
  });
  if (lanesAreYours === false) {
    return;
  }
  for (const lane of lanes) {
    if (lane.route === game.route) {
      continue; // that's yours, already drawn
    }
    for (const hold of lane.route.holds) {
      addHoldMesh(hold, lane.route.holdColor, lane.centerX, lane.panels, false);
    }
  }
}

// Make one hold's shape and put it on the wall.
// shiftX moves it over to its lane, and panelList is that lane's panels
// (undefined = your own lane's). isYours: only your holds get an id.
function addHoldMesh(hold, routeColor, shiftX, panelList, isYours) {
  let color = routeColor;
  let size = 0.15;

  if (hold.kind === "start") {
    color = "green";
  } else if (hold.kind === "finish") {
    color = "red";
    size = 0.22;
  } else if (hold.type === "volume") {
    color = "gray"; // volumes are big gray shapes (step 32)
  }

  const holdShape = makeHoldShape(hold.type, size, hold.side);
  // DoubleSide colors both sides of each surface, so we can see inside the jug's bowl.
  const holdMaterial = new THREE.MeshStandardMaterial({ color: color, side: THREE.DoubleSide });
  const holdMesh = new THREE.Mesh(holdShape, holdMaterial);
  // Put the hold on the (maybe angled) wall, tipped to match it (step 34).
  holdMesh.position.copy(wallPoint(shiftX + hold.x, hold.y, 0.15, panelList));
  holdMesh.rotation.x = tiltAt(hold.y, panelList);
  // Step 45 (Amy): a hold can be turned (hold.rotation, in degrees, like 45).
  // It turns around the line straight out of the wall. Only the look
  // changes: the rules never use it. ("YXZ" turns it on the wall first,
  // and the tip with the panel happens after.)
  if (hold.rotation) {
    holdMesh.rotation.z = hold.rotation * Math.PI / 180;
  }
  if (isYours) {
    holdMesh.userData.holdId = hold.id; // remember which hold this ball is
  }
  holdMesh.userData.normalColor = holdMaterial.color.clone(); // its color when not highlighted
  scene.add(holdMesh);
  holdMeshes.push(holdMesh);
}

// Bare wall (Amy): a limb can be put down anywhere, not just on a hold.
// A spot of bare wall is a pretend hold with an id like "wall 0.25 1.80"
// (its x and y). It's never drawn; it just tells the game where the limb is.
function wallSpotFor(x, y) {
  return findHold("wall " + x.toFixed(2) + " " + y.toFixed(2));
}

// Give this function a hold id (like "h3") and it gives back that hold.
function findHold(id) {
  if (id.startsWith("wall ")) {
    // A bare wall spot: read its x and y back out of the id.
    const parts = id.split(" "); // ["wall", "0.25", "1.80"]
    return { id: id, kind: "wall", type: "wall", x: parseFloat(parts[1]), y: parseFloat(parts[2]) };
  }
  for (const hold of game.route.holds) {
    if (hold.id === id) {
      return hold;
    }
  }
  return null; // no hold has that id
}

// Harder holds cost extra stamina to move onto (step 20).
const holdExtraCost = {
  jug: 0,
  pocket: 1,
  sloper: 2,
  crimp: 3,
  // New holds (step 32)
  pinch: 2,
  undercling: 1,
  volume: 1,
  // New holds (step 45)
  edge: 0,
  sidepull: 2,
  footchip: 0,
  wall: 0 // bare wall: just the normal move cost
};

// Share these with the other files.
export { buildHolds, findHold, holdExtraCost, wallSpotFor };
