// holds.js: the holds on the wall. It builds the 3D shape for each hold of
// the route being climbed, finds a hold by its id, and says how much extra
// stamina each type of hold costs.

// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";
import { wallPoint, lanes, wallFacing, laneLeft, laneRight, climbsOnSameWall, ringIsOn, turnAroundRing } from "./wall.js";
import { panelWallIsOn, isOnPanels } from "./panels.js";
import { makeHoldShape } from "./holdshapes.js";
import { volumeShapes, hasVolumeShape, isWedge, makeVolumeShape, isOnVolumeShape, volumeDepthAt, volumeSurfaceAt, facingOf, shapeNameOf } from "./volumes.js";

// 7. The holds: one small ball for each hold in the route's list.
//    Start holds are green, the finish hold is red and a bit bigger,
//    and normal holds use the route's color.
//    The front of the wall is at z = 0.15 (half of its 0.3 thickness),
//    so the holds sit there, sticking out of the wall.
//    The route being climbed is game.route (see state.js).

// We save every hold's ball in this list, so other code can find them later.
const holdMeshes = [];

// Every hold with the same type, size and side has the same shape, so we make
// each shape only once and use it again (step 60). The rounded shapes take
// longer to work out, and there can be hundreds of holds on a wall.
const savedShapes = {};

function holdShapeFor(type, size, side) {
  const name = type + " " + size + " " + side; // like "sidepull 0.15 left"
  if (savedShapes[name] === undefined) {
    savedShapes[name] = makeHoldShape(type, size, side);
  }
  return savedShapes[name];
}

// The same for the volume shapes from step 64 (see volumes.js).
function volumeShapeFor(shapeName, size) {
  const name = "volume " + size + " " + shapeName; // like "volume 0.15 wedge"
  if (savedShapes[name] === undefined) {
    savedShapes[name] = makeVolumeShape(shapeName, size);
  }
  return savedShapes[name];
}

// Take away the old route's balls and make new ones for game.route.
function buildHolds() {
  // Remove the old balls. dispose() frees the memory their color used. (The
  // holds' shapes are kept, to use again. Only the red ring has its own shape.)
  for (const oldMesh of holdMeshes) {
    scene.remove(oldMesh);
    if (oldMesh.userData.hasOwnShape) {
      oldMesh.geometry.dispose();
    }
    oldMesh.material.dispose();
  }
  holdMeshes.length = 0; // empty the list

  // Your own route's holds, in the middle.
  for (const hold of game.route.holds) {
    addHoldMesh(hold, game.route.holdColor, 0, undefined, true, game.route.holds);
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
    for (const climb of climbsOnSameWall(lane.route)) {
      if (climb === game.route) {
        continue; // that's yours, already drawn
      }
      for (const hold of climb.holds) {
        // Two climbs on the same part of the wall share their first holds (the ones
        // in the same spot), and the lane's own climb already drew those.
        const isShared = climb !== lane.route && lane.route.holds.some(function (other) {
          return other.x === hold.x && other.y === hold.y;
        });
        if (isShared) {
          continue;
        }
        addHoldMesh(hold, climb.holdColor, lane.centerX, lane.panels, false, climb.holds);
        if (ringIsOn()) {
          // On a round wall the hold turns to its own side, together with the wall (step 73).
          turnAroundRing(holdMeshes[holdMeshes.length - 1], lane);
        }
      }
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
// (undefined = your own lane's). isYours: only your holds get an id. routeHolds
// is every hold of the same climb, to find the volume this one is on.
function addHoldMesh(hold, routeColor, shiftX, panelList, isYours, routeHolds) {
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

  const holdShape = hasVolumeShape(hold) ? volumeShapeFor(hold.shape, size) : holdShapeFor(hold.type, size, hold.side);
  // DoubleSide colors both sides of each surface, so we can see inside the jug's bowl.
  const holdMaterial = new THREE.MeshStandardMaterial({ color: color, side: THREE.DoubleSide });
  const holdMesh = new THREE.Mesh(holdShape, holdMaterial);
  // Put the hold on the (maybe angled) wall, tipped to match it (step 34).
  holdMesh.position.copy(wallPoint(shiftX + hold.x, hold.y, 0.15, panelList));
  // It faces out from the wall right where it is: tipped with the panel,
  // and turned with the wall past a corner's fold (step 49). (panelList
  // undefined means your own lane, like wallPoint.)
  holdMesh.quaternion.copy(wallFacing(shiftX + hold.x, hold.y, 0.15, panelList));
  const volume = volumeUnder(hold, routeHolds);
  if (volume !== undefined) {
    putOnVolume(holdMesh, hold, volume, shiftX, panelList); // step 65
  }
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
  holdMesh.castShadow = isYours; // only your climb's holds make shadows (step 59): the others fade
  holdMesh.receiveShadow = true;
  holdMesh.userData.normalColor = holdMaterial.color.clone(); // its color when not highlighted
  scene.add(holdMesh);
  holdMeshes.push(holdMesh);
}

// Holds on volumes (step 65). A hold on a volume has onVolume: the volume's id.
// Its x and y are still its spot on the flat map, like every hold, so the rules
// don't change. How far out it is and which way it faces come from the volume.

// What's at this flat spot on a volume? See volumeSurfaceAt (null = not on it).
function volumeSurfaceUnder(volume, x, y) {
  const spot = spotOnHold(volume, x, y);
  return volumeSurfaceAt(shapeNameOf(volume), spot.x, spot.y);
}

// The volume this hold is on, or undefined if it's on the wall. (Changing the
// wall can move a hold off its volume. Then it's on the wall too.)
function volumeUnder(hold, routeHolds) {
  if (hold.onVolume === undefined) {
    return undefined;
  }
  return routeHolds.find(function (other) {
    return other.id === hold.onVolume && other.type === "volume" && volumeSurfaceUnder(other, hold.x, hold.y) !== null;
  });
}

// The arrow straight out from the side of the volume at this surface spot.
function outFromVolume(volume, surface) {
  const out = facingOf(surface.triangle);
  const turn = (volume.rotation || 0) * Math.PI / 180; // the volume can be turned
  return out.applyAxisAngle(new THREE.Vector3(0, 0, 1), turn);
}

// Move a hold's shape out onto its volume, and tip it to face the same way as
// that side of the volume.
function putOnVolume(holdMesh, hold, volume, shiftX = 0, panelList = undefined) {
  const surface = volumeSurfaceUnder(volume, hold.x, hold.y);
  const volumeFacing = wallFacing(shiftX + volume.x, volume.y, 0.15, panelList);
  // From the volume's middle to the hold: sideways, up, and out.
  const fromMiddle = new THREE.Vector3(hold.x - volume.x, hold.y - volume.y, surface.depth * holdSize(volume));
  holdMesh.position.copy(wallPoint(shiftX + volume.x, volume.y, 0.15, panelList));
  holdMesh.position.add(fromMiddle.applyQuaternion(volumeFacing));

  // Three arrows for the hold: out (away from this side of the volume), side
  // (level, so the hold isn't crooked), and up.
  const out = outFromVolume(volume, surface);
  const side = new THREE.Vector3(0, 1, 0).cross(out).normalize();
  const up = new THREE.Vector3().crossVectors(out, side);
  const tip = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, out));
  holdMesh.quaternion.copy(volumeFacing).multiply(tip);
}

// Where to draw a hand or foot that's at this flat spot, if a hold on a volume
// is there: { position, quaternion, flatSpot, isBig, amount }, or null if there's none.
// It's right in front of the hold and tilted like it. flatSpot is the same place
// as position, but on the flat map (z is how far out). amount goes from 0 (just close to the
// hold) to 1 (right on it), so a hand slides into place and doesn't jump.
const closeToGrab = 0.15; // meters

function limbOnVolumeHold(x, y) {
  let closest = null;
  let closestDistance = closeToGrab;
  for (const hold of game.route.holds) {
    if (hold.onVolume === undefined) {
      continue; // it's on the wall
    }
    for (const spot of grabSpotsOf(hold)) {
      const distance = Math.hypot(spot.x - x, spot.y - y);
      if (distance < closestDistance) {
        closest = { hold: hold, spot: spot };
        closestDistance = distance;
      }
    }
  }
  if (closest === null) {
    return null;
  }
  const { hold, spot } = closest;
  const volume = volumeUnder(hold, game.route.holds);
  if (volume === undefined) {
    return null; // it isn't really on its volume any more
  }
  // An invisible thing in the same place as the hold, which we move from the
  // hold's middle to the spot you grab, and out in front of it.
  const place = new THREE.Object3D();
  putOnVolume(place, hold, volume);
  place.translateX(spot.x - hold.x);
  place.translateY(spot.y - hold.y);
  place.translateZ(holdThickness(hold) * 0.8 + 0.05); // most of the way out, so it touches the hold
  // The same place on the flat map: how far it is from the volume's middle,
  // sideways, up and out.
  const fromMiddle = place.position.clone().sub(wallPoint(volume.x, volume.y, 0.15));
  fromMiddle.applyQuaternion(wallFacing(volume.x, volume.y, 0.15).invert());
  const flatSpot = { x: volume.x + fromMiddle.x, y: volume.y + fromMiddle.y, z: 0.15 + fromMiddle.z };
  return {
    position: place.position, quaternion: place.quaternion, flatSpot: flatSpot,
    isBig: (hold.scale || 1) > 1,
    amount: 1 - closestDistance / closeToGrab
  };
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
// A pyramid volume isn't listed either (Amy): its tip, the point that sticks
// out toward you, is right in its middle. The other volume shapes (step 64)
// are grabbed on top, at any size: see topOfVolume.
// The hold as the rules see it: a scaled hold gets a copy with y moved up
// to the part you grab. (The real hold is never changed.)
function grabSpotOf(hold) {
  if (hasVolumeShape(hold)) {
    return topOfVolume(hold);
  }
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

// The volume shapes from step 64: hands and feet go on top (Amy). The spot
// grows and turns with the volume. Gives back a copy with x and y moved there.
function topOfVolume(hold) {
  const shoeRoom = 0.05; // stand on the wedge's flat top, not halfway inside it
  const [topX, topY] = volumeShapes[hold.shape].top;
  const alongX = topX * holdSize(hold);
  const alongY = topY * holdSize(hold) + (isWedge(hold) ? shoeRoom : 0);
  const turn = (hold.rotation || 0) * Math.PI / 180;
  const copy = Object.assign({}, hold);
  copy.x = hold.x + alongX * Math.cos(turn) - alongY * Math.sin(turn);
  copy.y = hold.y + alongX * Math.sin(turn) + alongY * Math.cos(turn);
  if (panelWallIsOn() && isOnPanels(copy.x, copy.y) === false) {
    return hold; // its top hangs past the wall's edge, so use its middle
  }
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
// (The volume shapes from step 64 are wide, so for them it's any size.)
const holdEdgeRoom = 0.1; // this far past the edge still counts (half a cube)

function isOnBigHold(hold, x, y) {
  if (hasVolumeShape(hold)) {
    const volumeSpot = spotOnHold(hold, x, y);
    return isOnVolumeShape(hold.shape, volumeSpot.x, volumeSpot.y, holdEdgeRoom / holdSize(hold));
  }
  if ((hold.scale || 1) <= 1) {
    return false;
  }
  // How far each shape goes from its middle, in hold sizes (see holdshapes.js):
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

// How far a hold reaches from its middle, in hold sizes: sideways, up and down,
// and out from the wall. These are a bit bigger than each shape, so nothing
// pokes through.
function holdReach(hold) {
  // (Inside the function for the same reason as grabSpotOf's numbers.)
  const reach = {
    jug: [1.2, 1.2, 1.2], crimp: [1.2, 0.2, 0.6], sloper: [1.5, 1.2, 0.75],
    pocket: [1.45, 1.45, 0.45], pinch: [0.3, 1.1, 0.5], undercling: [1.2, 1.2, 1.2],
    volume: [3, 3, 1.25], edge: [1.3, 1.3, 0.96], sidepull: [1.3, 1.3, 0.6],
    gaston: [0.9, 1.95, 0.6], footchip: [0.5, 0.5, 0.5], rail: [1.75, 0.25, 0.4],
    horn: [1.05, 1.8, 1.5]
  };
  return reach[hold.type] || [1, 1, 1];
}

// How far a hold sticks out, in meters.
function holdThickness(hold) {
  return holdReach(hold)[2] * holdSize(hold);
}

// Big holds (Amy): the climber is drawn in front of scaled holds, not inside
// them. The same goes for every hold on a volume (step 65).
// Gives back how far out from the wall (flat z) the front of the biggest
// scaled hold at this flat spot is, or 0 if no scaled hold is there.
// Holds at normal size (or smaller) on the wall are left out: the climber
// already sits in front of those. (But not the volume shapes from step 64: the wedge
// sticks out far even at normal size.)
// standsOnTop: true for a foot, so it stands on the middle of a volume's top.
// Everything else just above a volume goes in front of it: a hand holds the
// front edge of the top, and its arm hangs down in front.
function scaledHoldFrontAt(x, y, standsOnTop = false) {
  let front = 0;
  if (game.route === null || game.route === undefined) {
    return front;
  }
  for (const hold of game.route.holds) {
    if (hasVolumeShape(hold)) {
      // How far out the volume is right here. We also look a little to the
      // left, to the right and up, so a hand beside or under it doesn't poke
      // into it. A foot doesn't look down, so it can stand on top.
      const spot = spotOnHold(hold, x, y);
      const room = holdEdgeRoom / holdSize(hold);
      const looks = [[0, 0], [-room, 0], [room, 0], [0, room]];
      if (standsOnTop === false) {
        looks.push([0, -room]);
      }
      for (const [besideX, aboveY] of looks) {
        const depth = volumeDepthAt(hold.shape, spot.x + besideX, spot.y + aboveY);
        if (depth > 0) {
          front = Math.max(front, 0.15 + depth * holdSize(hold)); // 0.15 = the wall's front
        }
      }
      continue;
    }
    if ((hold.scale || 1) <= 1 && hold.onVolume === undefined) {
      continue;
    }
    const [w, h] = holdReach(hold);
    const thickness = holdThickness(hold);
    if (Math.hypot(hold.x - x, hold.y - y) > Math.hypot(w, h) * holdSize(hold) + thickness) {
      continue; // much too far away
    }
    // A hold on a volume starts further out (step 65). It's tilted too, so the
    // middle of it isn't right in front of its spot.
    const volume = volumeUnder(hold, game.route.holds);
    let volumeDepth = 0;
    let leanX = 0;
    let leanY = 0;
    if (volume !== undefined) {
      const surface = volumeSurfaceUnder(volume, hold.x, hold.y);
      const out = outFromVolume(volume, surface);
      volumeDepth = surface.depth * holdSize(volume);
      leanX = out.x * thickness / 2;
      leanY = out.y * thickness / 2;
    }
    const spot = spotOnHold(hold, x - leanX, y - leanY);
    const isInFront = Math.abs(spot.x) <= w && Math.abs(spot.y) <= h;
    if (isInFront) {
      front = Math.max(front, 0.15 + volumeDepth + thickness); // 0.15 = the wall's front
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
  // Just in front of the hold, facing the same way.
  const outward = new THREE.Vector3(0, 0, 1).applyQuaternion(holdMesh.quaternion);
  ring.position.copy(holdMesh.position).addScaledVector(outward, 0.05);
  ring.quaternion.copy(holdMesh.quaternion);
  ring.userData.hasOwnShape = true;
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

// Which spot on a volume is the laser pointing at (step 65)? Gives back
// { x, y, volumeId, distance }, where x and y are on the flat map. null if it
// doesn't hit a volume. (It looks through the other holds.)
function volumeSpotUnderLaser(raycaster) {
  for (const hit of raycaster.intersectObjects(holdMeshes, false)) { // the closest is first
    const volume = game.route.holds.find(function (hold) {
      return hold.id === hit.object.userData.holdId && hold.type === "volume";
    });
    if (volume === undefined) {
      continue;
    }
    // Where is it on the volume, before the volume was scaled and turned?
    const spot = hit.object.worldToLocal(hit.point.clone()).multiplyScalar(volume.scale || 1);
    const turn = (volume.rotation || 0) * Math.PI / 180;
    return {
      x: volume.x + spot.x * Math.cos(turn) - spot.y * Math.sin(turn),
      y: volume.y + spot.x * Math.sin(turn) + spot.y * Math.cos(turn),
      volumeId: volume.id, distance: hit.distance
    };
  }
  return null;
}

// Share these with the other files.
export { limbOnVolumeHold, volumeSpotUnderLaser, volumeSurfaceUnder, buildHolds, fadeOtherHolds, markHold, holdUnderLaser, findHold, holdExtraCost, wallSpotFor, freeSpotId, isFree, goodSizeOf, sizeRestBonus, scaledHoldFrontAt, grabSpotsOf, isOnBigHold, isSameHold };
