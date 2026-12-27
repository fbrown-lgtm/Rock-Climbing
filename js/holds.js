// holds.js: the holds on the wall. It builds the 3D shape for each hold of
// the route being climbed, finds a hold by its id, and says how much extra
// stamina each type of hold costs.

// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";
import { wallPoint, lanes, wallFacing, laneLeft, laneRight } from "./wall.js";
import { panelWallIsOn, isOnPanels } from "./panels.js";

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
// (side is only for side pulls and gastons: which way the flat side faces.)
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
  } else if (type === "gaston") {
    // Step 48: like a side pull, but taller and thinner, and you push it
    // away from you. Its flat side faces the way the hold says (right
    // unless side: "left"), and your body goes on that same side.
    const turn = side === "left" ? -Math.PI / 2 : Math.PI / 2;
    const gastonShape = halfCircleShape(size, turn);
    gastonShape.scale(0.7, 1.5, 1);
    return gastonShape;
  } else if (type === "rail") {
    // Step 48: a long, thin bar lying sideways, wide enough for two hands.
    return new THREE.BoxGeometry(size * 3.5, size * 0.5, size * 0.8);
  } else if (type === "horn") {
    // Step 48: a spike pointing out from the wall, so you can grab it from
    // any side. rotateX turns the cone's point to face out from the wall,
    // tipped a little upward (0.5 less than a quarter turn) so it looks
    // like a horn from the front too.
    // Amy: horns were too small, so these are 1.5 times the first numbers
    // (0.7 wide and 2 long). Only the look grew: your hand still goes to the
    // same spot. (The horn's numbers in isOnBigHold and scaledHoldFrontAt match this.)
    const hornShape = new THREE.ConeGeometry(size * 1.05, size * 3, 12);
    hornShape.rotateX(Math.PI / 2 - 0.5);
    return hornShape;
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

// Step 58 (Amy): once you click a climb, the holds of all the OTHER climbs fade,
// so yours stand out. (Only your holds have a holdId: see addHoldMesh.) The
// menu calls buildHolds, which makes every hold new, so there they're solid again.
const fadedOpacity = 0.2; // 0 is invisible, 1 is solid

function fadeOtherHolds() {
  for (const mesh of holdMeshes) {
    if (mesh.userData.holdId === undefined) {
      mesh.material.transparent = true; // opacity only works on a transparent material
      mesh.material.opacity = fadedOpacity;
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
  // It faces out from the wall right where it is: tipped with the panel,
  // and turned with the wall past a corner's fold (step 49). (panelList
  // undefined means your own lane, like wallPoint.)
  holdMesh.quaternion.copy(wallFacing(shiftX + hold.x, hold.y, 0.15, panelList));
  // Step 45 (Amy): a hold can be turned (hold.rotation, in degrees, like 45).
  // It turns around the line straight out of the wall. Only the look
  // changes: the rules never use it.
  if (hold.rotation) {
    holdMesh.rotateZ(hold.rotation * Math.PI / 180);
  }
  // Amy: a hold can be scaled (hold.scale, like 2 = twice as big).
  holdMesh.scale.setScalar(hold.scale || 1);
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

// Letting go (Amy): a limb that's off the wall is on a pretend hold too, with
// an id like "free 0.25 1.80": where it is on the flat map, next to the body.
// It isn't holding anything, so the rules skip it (see isFree).
function freeSpotId(x, y) {
  return "free " + x.toFixed(2) + " " + y.toFixed(2);
}

function isFree(id) {
  return id.startsWith("free ");
}

// Scaled holds (Amy): the hold grows around its middle, but you still grab
// the part you'd really use. For most holds that's the top, so on a big
// sloper your hand goes up to its top. This is how far the top is above
// the middle, in hold sizes. Holds not listed are grabbed on a line through
// the middle, which doesn't move when they grow: a jug's lip and an edge's
// flat top are there, an undercling's open bottom, a side pull's or
// gaston's flat side, and you grab a pocket's hole or squeeze a pinch.
// A volume isn't listed either (Amy): its tip, the point that sticks out
// toward you, is right in its middle.
// The hold as the rules see it: a scaled hold gets a copy with y moved up
// to the part you grab. (The real hold is never changed.)
function grabSpotOf(hold) {
  // (These numbers are inside the function because other files can ask for
  // a hold before this file has finished loading.)
  const grabTopHeight = { crimp: 0.2, sloper: 1.2, rail: 0.25, horn: 0.6, footchip: 0.5 };
  const scale = hold.scale || 1;
  const top = grabTopHeight[hold.type] || 0;
  if (scale === 1 || top === 0) {
    return hold;
  }
  const size = hold.kind === "finish" ? 0.22 : 0.15; // the same sizes as addHoldMesh
  const copy = Object.assign({}, hold); // a copy, so the real hold keeps its middle
  copy.y = hold.y + (scale - 1) * top * size;
  return copy;
}

// Big wide holds (Amy): you can grab the left side, the middle or the right
// side. The middle has the hold's own id, like "h5", and the sides have ids
// like "h5 left" and "h5 right".
const smallestThreeSpotScale = 2;

function hasThreeSpots(hold) {
  return sideSpotOf(hold.type) !== undefined && (hold.scale || 1) >= smallestThreeSpotScale;
}

// How far a side spot is from the middle one, in hold sizes: out to the side,
// and down (a sloper is round, so its sides are lower than its top).
function sideSpotOf(type) {
  const sideSpots = {
    jug: { out: 0.7, down: 0 }, crimp: { out: 0.7, down: 0 }, sloper: { out: 0.9, down: 0.24 },
    edge: { out: 0.8, down: 0 }, rail: { out: 1.1, down: 0 }, undercling: { out: 0.7, down: 0 }
  };
  return sideSpots[type];
}

// The hold as the rules see it when you grab its "left" or "right" side: a copy
// with x and y moved over there.
function sideGrabOf(hold, side) {
  const spot = Object.assign({}, grabSpotOf(hold)); // start from the middle
  const { out, down } = sideSpotOf(hold.type);
  const alongX = (side === "left" ? -out : out) * holdSize(hold);
  const alongY = -down * holdSize(hold);
  // If the hold is turned, its sides turn with it.
  const turn = (hold.rotation || 0) * Math.PI / 180;
  spot.id = hold.id + " " + side;
  spot.x = spot.x + alongX * Math.cos(turn) - alongY * Math.sin(turn);
  spot.y = spot.y + alongX * Math.sin(turn) + alongY * Math.cos(turn);
  return spot;
}

// Every spot where you can grab this hold: one, or three on a big wide hold.
// (A side that hangs past the wall's edge is left out.)
function grabSpotsOf(hold) {
  const spots = [grabSpotOf(hold)];
  if (hasThreeSpots(hold)) {
    for (const side of ["left", "right"]) {
      const spot = sideGrabOf(hold, side);
      const isOnWall = panelWallIsOn() ? isOnPanels(spot.x, spot.y) : (spot.x >= laneLeft && spot.x <= laneRight);
      if (isOnWall) {
        spots.push(spot);
      }
    }
  }
  return spots;
}

// Are two limbs on the same hold, maybe on different sides of it? The hold's
// own id is the part before the space. (Bare wall ids have spaces too, but two
// of those are only the same if everything is the same.)
function isSameHold(idA, idB) {
  if (idA.startsWith("wall ") || isFree(idA)) {
    return idA === idB;
  }
  return idA.split(" ")[0] === idB.split(" ")[0];
}

// How big a hold's shape is: the "size" from addHoldMesh, times its scale.
function holdSize(hold) {
  return (hold.kind === "finish" ? 0.22 : 0.15) * (hold.scale || 1);
}

// Where a flat spot is compared to a hold's middle, in hold sizes. If the hold
// is turned, we turn the spot back the other way, so the rest can pretend the
// hold is straight.
function spotOnHold(hold, x, y) {
  const turn = -(hold.rotation || 0) * Math.PI / 180;
  const fromX = (x - hold.x) / holdSize(hold);
  const fromY = (y - hold.y) / holdSize(hold);
  return {
    x: fromX * Math.cos(turn) - fromY * Math.sin(turn),
    y: fromX * Math.sin(turn) + fromY * Math.cos(turn)
  };
}

// Is this flat spot on a big hold's shape (Amy)? Then letting go there grabs
// it. Only for holds bigger than 1x: around the others, close is good enough.
const holdEdgeRoom = 0.1; // this far past the edge still counts (half a cube)

function isOnBigHold(hold, x, y) {
  if ((hold.scale || 1) <= 1) {
    return false;
  }
  // How far each shape goes from its middle, in hold sizes (see makeHoldShape):
  // left, right, up and down. A jug is the bottom half of a ball: nothing up.
  const shapes = {
    jug: [1.2, 1.2, 0, 1.2], undercling: [1.2, 1.2, 1.2, 0], edge: [1.3, 1.3, 0, 1.3],
    sloper: [1.5, 1.5, 1.2, 1.2], pocket: [1.45, 1.45, 1.45, 1.45], footchip: [0.5, 0.5, 0.5, 0.5],
    sidepull: [1.3, 0, 1.3, 1.3], gaston: [0.91, 0, 1.95, 1.95], horn: [1.05, 1.05, 0.75, 1.65],
    crimp: [1.2, 1.2, 0.2, 0.2], pinch: [0.3, 0.3, 1.1, 1.1], rail: [1.75, 1.75, 0.25, 0.25],
    volume: [3, 3, 3, 3]
  };
  let [left, right, up, down] = shapes[hold.type] || [1, 1, 1, 1];
  if (hold.side === "left") {
    [left, right] = [right, left]; // a side pull or gaston that faces the other way
  }
  const spot = spotOnHold(hold, x, y);
  const room = holdEdgeRoom / holdSize(hold);
  // How far to the edge is it, sideways and up or down? 0 = middle, 1 = edge.
  const across = Math.abs(spot.x) / ((spot.x < 0 ? left : right) + room);
  const high = Math.abs(spot.y) / ((spot.y < 0 ? down : up) + room);
  if (["crimp", "pinch", "rail"].includes(hold.type)) {
    return across <= 1 && high <= 1; // a box
  }
  if (hold.type === "volume") {
    return across + high <= 1; // a diamond
  }
  return across * across + high * high <= 1; // something round
}

// How good a hold's size is (Amy). Up to 3x, it's just the scale. Past 3x
// a hold gets worse again, like a giant jug with no lip: 4x is as good as
// 2x, and 5x is only as good as 1x.
function goodSizeOf(hold) {
  const bestScale = 3;
  const scale = hold.scale || 1;
  if (scale <= bestScale) {
    return scale;
  }
  return bestScale * 2 - scale;
}

// The extra rest score a hold's size gives: +1 for each 1x of good size,
// up to +2, and -2 for any hold smaller than 1x.
function sizeRestBonus(hold) {
  const goodSize = goodSizeOf(hold);
  if (goodSize < 1) {
    return -2;
  }
  return Math.min(goodSize - 1, 2);
}

// Big holds (Amy): the climber is drawn in front of scaled holds, not inside
// them. How far a hold reaches from its middle, in hold sizes: sideways
// (w), up and down (h), and out from the wall (d). These are a bit bigger
// than each shape, so nothing pokes through.
// Gives back how far out from the wall (flat z) the front of the biggest
// scaled hold at this flat spot is, or 0 if no scaled hold is there.
// Holds at normal size (or smaller) are left out: the climber already
// sits in front of those.
function scaledHoldFrontAt(x, y) {
  // (Inside the function for the same reason as grabSpotOf's numbers.)
  const reach = {
    jug: [1.2, 1.2, 1.2], crimp: [1.2, 0.2, 0.6], sloper: [1.5, 1.2, 0.75],
    pocket: [1.45, 1.45, 0.45], pinch: [0.3, 1.1, 0.5], undercling: [1.2, 1.2, 1.2],
    volume: [3, 3, 1.25], edge: [1.3, 1.3, 0.6], sidepull: [1.3, 1.3, 0.6],
    gaston: [0.9, 1.95, 0.6], footchip: [0.5, 0.5, 0.5], rail: [1.75, 0.25, 0.4],
    horn: [1.05, 1.8, 1.5]
  };
  let front = 0;
  if (game.route === null || game.route === undefined) {
    return front;
  }
  for (const hold of game.route.holds) {
    const scale = hold.scale || 1;
    if (scale <= 1) {
      continue;
    }
    const [w, h, d] = reach[hold.type] || [1, 1, 1];
    const spot = spotOnHold(hold, x, y);
    const isInFront = Math.abs(spot.x) <= w && Math.abs(spot.y) <= h;
    if (isInFront) {
      front = Math.max(front, 0.15 + d * holdSize(hold)); // 0.15 = the wall's front
    }
  }
  return front;
}

// Give this function a hold id (like "h3") and it gives back that hold.
// "h3 left" and "h3 right" are the sides of a big hold.
function findHold(id) {
  if (id.startsWith("wall ") || isFree(id)) {
    // A bare wall spot (or a hand that let go): read its x and y back out of the id.
    const parts = id.split(" "); // ["wall", "0.25", "1.80"]
    return { id: id, kind: parts[0], type: parts[0], x: parseFloat(parts[1]), y: parseFloat(parts[2]) };
  }
  const [holdId, side] = id.split(" "); // side is undefined for just "h3"
  for (const hold of game.route.holds) {
    if (hold.id === holdId) {
      if (side !== undefined) {
        return sideGrabOf(hold, side);
      }
      return grabSpotOf(hold);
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
  // New holds (step 48)
  gaston: 2,
  rail: 0,
  horn: 1,
  wall: 0 // bare wall: just the normal move cost
};

// Make one of your holds red, with a red ring around it, so you can't miss it
// (the Show problem button). buildHolds puts the normal holds back.
function markHold(id) {
  const holdMesh = holdMeshes.find(function (mesh) {
    return mesh.userData.holdId === id;
  });
  if (holdMesh === undefined) {
    return;
  }
  holdMesh.material.color.set("red");
  holdMesh.userData.normalColor.set("red");
  const hold = game.route.holds.find(function (routeHold) {
    return routeHold.id === id;
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.35 * (hold.scale || 1), 0.03, 8, 32),
    new THREE.MeshBasicMaterial({ color: "red" })
  );
  ring.position.copy(wallPoint(hold.x, hold.y, 0.2));
  ring.quaternion.copy(wallFacing(hold.x, hold.y, 0.2));
  scene.add(ring);
  holdMeshes.push(ring); // so buildHolds takes it away too
}

// Which of your holds is the laser pointing at? Gives back { id, distance } for
// the closest one, or null if it misses them all.
function holdUnderLaser(raycaster) {
  const yourMeshes = holdMeshes.filter(function (mesh) {
    return mesh.userData.holdId !== undefined;
  });
  const hits = raycaster.intersectObjects(yourMeshes, false); // the closest is first
  if (hits.length === 0) {
    return null;
  }
  return { id: hits[0].object.userData.holdId, distance: hits[0].distance };
}

// Share these with the other files.
export { buildHolds, fadeOtherHolds, markHold, holdUnderLaser, findHold, holdExtraCost, wallSpotFor, freeSpotId, isFree, goodSizeOf, sizeRestBonus, scaledHoldFrontAt, grabSpotsOf, isOnBigHold, isSameHold };
