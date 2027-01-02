// rope.js: the rope. On a toprope (step 69) it goes from the climber's waist up to
// the clip above the finish hold, and down again to the belayer. On lead (step 70)
// it goes from the belayer up through the clips you clipped, to your waist.
// This file draws the rope, and moves the climber you see when they fall and hang on it.
// The rules (what a fall costs, getting back on) are in main.js, part 17c.

import * as THREE from "three";
import { game } from "./state.js";
import { scene } from "./scene.js";
import { bending, fallBody } from "./bend.js";
import { wallPoint, wallDistanceOnRay, pushOutOfWall } from "./wall.js";
import { volumeSpotUnderLaser, scaledHoldFrontAt } from "./holds.js";
import { shownBody, markerList } from "./climber.js";
import { fallingLimbFor, drawFallingLimb } from "./fall.js";
import { addBrakeRope, placeBelayer, setBelayerVisible } from "./belayer.js";
import { makeKnot, knotLength } from "./gear.js";

// --- Drawing the rope ---

const ropeThickness = 0.02;
const waist = new THREE.Vector3(0, -0.15, -0.17); // the knot, compared to the middle of the body (- z is toward the wall)
const up = new THREE.Vector3(0, 1, 0);            // the way a cylinder points before we turn it

const ropeMaterial = new THREE.MeshStandardMaterial({ color: "#d6336c" });
const metalMaterial = new THREE.MeshStandardMaterial({ color: "#8a8f98", metalness: 0.6, roughness: 0.4 });

// The rope bends, so each half of it is a list of straight pieces. A piece is a
// thin cylinder, 1 meter long until we stretch it.
const pieceShape = new THREE.CylinderGeometry(ropeThickness, ropeThickness, 1, 6);
const climberRope = []; // from the climber to the clip
const belayRope = [];   // from the belayer to the clip

addBrakeRope(ropeMaterial, ropeThickness); // the belayer's end of the rope

// The figure eight knot that ties the rope to your harness (Amy, see gear.js). Looks only.
const figureEight = makeKnot(ropeMaterial);
scene.add(figureEight);

// The clip above the finish hold (Amy): a plate bolted to the wall, a bar coming
// away from it, a blue strap hanging from the bar, and a metal clip on the strap.
// (Climbers call the clip a carabiner.) The rope runs through the clip.
// On lead it's the last clip (Amy): clips.js makes its own ones with makeTopClip, so it
// can fade them, make them glow and break them.
const barLength = 0.45;   // how far the bar comes away from the wall
const strapLength = 0.14;
const clipHeight = 0.24;
const strapMaterial = new THREE.MeshStandardMaterial({ color: "#2f6fde" });
const topClipAbove = 0.45; // how far the plate is above the finish hold
const plateShape = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16);
const barShape = new THREE.CylinderGeometry(0.02, 0.02, 1, 8);
const strapShape = new THREE.BoxGeometry(0.045, strapLength, 0.015);

// The clip is a bent tube: a smooth closed curve through these spots, wider at the
// top than at the bottom. (Compared to its middle, for a clip 1 meter tall.)
const clipCurve = new THREE.CatmullRomCurve3([
  [-0.2, 0.42], [0.12, 0.5], [0.32, 0.3], [0.22, -0.3], [0, -0.5], [-0.2, -0.32]
].map(function ([x, y]) {
  return new THREE.Vector3(x * clipHeight, y * clipHeight, 0);
}), true);
const clipShape = new THREE.TubeGeometry(clipCurve, 48, 0.013, 8, true); // (clips.js uses it too)

// Make the 3D parts of one top clip. clipMetal is the metal of the clip itself.
function makeTopClip(metal, strapColor, clipMetal) {
  return {
    plate: new THREE.Mesh(plateShape, metal),
    bar: new THREE.Mesh(barShape, metal),
    strap: new THREE.Mesh(strapShape, strapColor),
    clip: new THREE.Mesh(clipShape, clipMetal)
  };
}
const topClip = makeTopClip(metalMaterial, strapMaterial, metalMaterial); // the one for toprope

// The bit of rope inside the clip, from its back to its front.
const ropeInClip = new THREE.Mesh(pieceShape, ropeMaterial);
const halfInClip = 0.035; // how far it sticks out on each side
const ropeInClipAt = 0.1;  // the rope is this part of the way up a clip on lead

const clipParts = [...Object.values(topClip), ropeInClip];
for (const part of clipParts) {
  scene.add(part);
}

// Put the parts of a top clip in their places, and give back the spot where the rope goes
// through it. The bar goes from onWall to barEnd.
function placeTopClip({ plate, bar, strap, clip }, onWall, barEnd) {
  placeCylinder(bar, onWall, barEnd);
  plate.position.copy(onWall);
  plate.quaternion.copy(bar.quaternion); // flat against the wall

  // The strap and the clip hang straight down from the end of the bar.
  strap.position.copy(barEnd);
  strap.position.y = barEnd.y - strapLength / 2;
  clip.position.copy(barEnd);
  clip.position.y = barEnd.y - strapLength - clipHeight / 2 + 0.02; // (0.02: the strap goes around its top)

  // The rope lies on the bottom of the clip.
  const ropeSpot = clip.position.clone();
  ropeSpot.y = ropeSpot.y - clipHeight / 2 + 0.013 + ropeThickness;
  return ropeSpot;
}

// Put the toprope's clip above the finish hold, with the rope in it.
function placeClip(finish) {
  const y = finish.y + topClipAbove;
  const ropeSpot = placeTopClip(topClip, wallPoint(finish.x, y, 0.15), wallPoint(finish.x, y, 0.15 + barLength));
  placeCylinder(ropeInClip, clipSide(ropeSpot, -1), clipSide(ropeSpot, 1));
  return ropeSpot;
}

// The spot just behind the clip (side -1) or just in front of it (side 1).
function clipSide(ropeSpot, side) {
  return ropeSpot.clone().add(new THREE.Vector3(0, 0, side * halfInClip));
}

// Stretch a cylinder so it goes from one spot to another.
function placeCylinder(cylinder, from, to) {
  const along = to.clone().sub(from); // the arrow from one end to the other
  cylinder.position.copy(from).lerp(to, 0.5);
  cylinder.scale.y = along.length();
  cylinder.quaternion.setFromUnitVectors(up, along.normalize());
}

// --- Bending the rope around the wall ---
// Imagine looking at the wall from the side. The rope is pulled tight, so it's
// straight, except where the wall sticks out: there it bends over the edge.

const ropeGap = 0.2;     // the rope stays this far in front of the wall
const checkEvery = 0.15; // we check the wall every 0.15 meters going up
const gridWide = 0.05;   // and every 0.05 meters going sideways
const laserFrom = 40;    // the laser starts this far in front of the wall

// How far out is the wall at this x and height? A laser from far in front finds
// out. That's slow, so we remember the answers in a Map (rounded to a grid).
const ropeLaser = new THREE.Raycaster();
const toTheWall = new THREE.Vector3(0, 0, -1);
const wallOutAnswers = new Map();
function wallOutAt(x, y) {
  const gridX = Math.round(x / gridWide);
  const gridY = Math.round(y / checkEvery);
  const name = gridX + "," + gridY;
  if (wallOutAnswers.has(name) === false) {
    ropeLaser.set(new THREE.Vector3(gridX * gridWide, gridY * checkEvery, laserFrom), toTheWall);
    wallOutAnswers.set(name, laserFrom - wallDistanceOnRay(ropeLaser)); // (-Infinity if there's no wall)
  }
  return wallOutAnswers.get(name);
}

// The spots where the rope bends, from its low end to its high end.
function ropeSpots(low, high) {
  const spots = [low];
  const checks = Math.floor((high.y - low.y) / checkEvery);
  for (let i = 1; i <= checks; i = i + 1) {
    let next = high;
    if (i < checks) {
      next = low.clone().lerp(high, i / checks);
      next.z = wallOutAt(next.x, next.y) + ropeGap;
      if (next.z === -Infinity) {
        continue; // no wall here to bend around
      }
    }
    // Pull it tight: take away every earlier spot that the rope doesn't touch now.
    while (spots.length >= 2 && isBehindRope(spots[spots.length - 2], spots[spots.length - 1], next)) {
      spots.pop();
    }
    spots.push(next);
  }
  if (spots[spots.length - 1] !== high) {
    spots.push(high); // (the two ends were too close together to check anything)
  }
  return spots;
}

// Would a straight rope from "before" to "after" go in front of the middle spot?
// Then it doesn't have to bend there.
function isBehindRope(before, middle, after) {
  const part = (middle.y - before.y) / (after.y - before.y); // how far up the middle one is
  const ropeOut = before.z + (after.z - before.z) * part;
  return middle.z <= ropeOut + 0.01;
}

// Draw one half of the rope through these spots.
function drawRope(pieces, spots) {
  // Not enough pieces yet? Make more. Too many? Hide the ones we don't need.
  while (pieces.length < spots.length - 1) {
    const piece = new THREE.Mesh(pieceShape, ropeMaterial);
    scene.add(piece);
    pieces.push(piece);
  }
  for (let i = 0; i < pieces.length; i = i + 1) {
    pieces[i].visible = i < spots.length - 1;
    if (pieces[i].visible) {
      placeCylinder(pieces[i], spots[i], spots[i + 1]);
      pieces[i].scale.x = 1; // the normal thickness (see thinRope)
      pieces[i].scale.z = 1;
    }
  }
}

// Draw the climber's half of the rope, with the knot at its end. The last spot is your waist.
// The knot takes up the last bit of the rope, so the rope stops where the knot starts.
function drawClimberRope(spots) {
  const waistSpot = spots[spots.length - 1];
  const ropeLeft = spots.slice(0, -1);
  const knotRoom = looseEnd === null ? knotLength : 0; // a loose end has no knot
  // Take away the spots that are inside the knot (but always keep one).
  while (ropeLeft.length > 1 && ropeLeft[ropeLeft.length - 1].distanceTo(waistSpot) <= knotRoom) {
    ropeLeft.pop();
  }
  const along = ropeLeft[ropeLeft.length - 1].clone().sub(waistSpot).normalize(); // from you to the rope
  figureEight.position.copy(waistSpot);
  figureEight.quaternion.setFromUnitVectors(up, along);
  const knotTop = waistSpot.clone().addScaledVector(along, knotRoom);
  drawRope(climberRope, [...ropeLeft, knotTop]);
}

// Make a rope thinner. thickness 1 is normal, and 0.8 is 80% as thick.
function thinRope(pieces, thickness) {
  const wide = Math.min(thickness, 1); // (a loose rope isn't thicker than normal)
  for (const piece of pieces) {
    piece.scale.x = wide;
    piece.scale.z = wide;
  }
}

// --- The parts that stay in one place during a climb ---

let anchor = null;        // where the rope goes through the clip (null = not worked out yet)
let routeWithRope = null; // the route it was worked out for
let ropeKind = null;      // and the kind of rope ("toprope" or "lead")
let belayerKnot = null;   // where the rope leaves the belayer
let clipsDrawn = null;    // on lead: the number of clips in the rope we drew last
let looseEnd = null;      // where your end of the rope is when you're not tied in (null = you're tied in)

function setLooseEnd(spot) {
  looseEnd = spot;
}

// Is the belayer to your left or right? (onthemat.js asks.)
function belayerX() {
  return belayerKnot.x;
}

// Work out where the belayer goes, and on a toprope the clip at the top too. Then
// draw the belayer's half of the rope, if it stays in one place.
function setUpRope() {
  routeWithRope = game.route;
  ropeKind = game.rope;
  wallOutAnswers.clear(); // it can be a different wall now
  clipsDrawn = null;

  const finish = game.route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  anchor = placeClip(finish);

  // The belayer stands right of the start holds, a bit back from the wall.
  const start = game.route.holds.find(function (hold) {
    return hold.id === game.route.startPositions.rightFoot;
  });
  const spot = wallPoint(start.x, start.y, 0.15);
  if (ropeKind === "lead") {
    setUpLeadBelayer(spot);
    return;
  }
  spot.x = spot.x + belayerSide;
  spot.z = spot.z + belayerBack;
  // Where the wall sticks out more, they stand further back.
  for (const height of bodyHeights) {
    spot.z = Math.max(spot.z, wallOutAt(spot.x, height) + belayerRoom);
  }
  // They turn toward the start holds a little.
  const turn = new THREE.Quaternion().setFromAxisAngle(up, belayerTurn);
  belayerKnot = placeBelayer(spot, turn);
  if (ropeKind === "toprope") {
    drawRope(belayRope, ropeSpots(belayerKnot, clipSide(anchor, 1))); // out of the front of the clip
  }
}
const bodyHeights = [0.3, 0.9, 1.5, 1.8]; // the belayer's feet, waist, chest and head
const belayerSide = 1.2; // meters to the right of the right foot's start hold
const belayerBack = 1.2; // meters out from the wall
const belayerRoom = 0.6; // never closer to the wall than this
const belayerTurn = 0.5; // radians, about 30 degrees

// --- The belayer on lead (Amy) ---
// They stand closer to the wall than on a toprope. When the rope from them to your first clip
// is in your way, they walk sideways to a spot where it isn't.

const leadRoom = 0.6;       // meters from the wall
const walkSpeed = 1.2;      // meters per second
const spotsApart = 0.2;     // the spots where they can stand are this far apart
const farthestSide = 2.4;   // and this far to the left or right of the start, at most
const ropeTooClose = 0.25;  // closer to you than this, the rope is in your way
const ropeFarEnough = 0.4;  // they look for a spot where it's at least this far away
const worthWalking = 0.1;   // a new spot has to be this much better
const roomForClimber = 0.9; // while you're low, they stay this far to the side of you
const lowHeight = 2.8;      // low = the middle of your body is below this

// The belayer on lead: start is the spot of your right foot's start hold, x is where they are,
// goalX is where they're walking to, out is how far out they stand, walked is how many meters
// they've walked, and turn is which way they face.
let leadBelayer = null;

function setUpLeadBelayer(start) {
  const x = start.x + belayerSide;
  leadBelayer = { start: start, x: x, goalX: x, out: 0, walked: 0, turn: belayerTurn };
  leadBelayer.out = leadBelayerOut(x);
  placeLeadBelayer();
}

// How far out can a person stand at this x, with this much room to the wall and to big holds
// and volumes? -Infinity = there's no wall here.
function roomInFrontAt(x, room) {
  let out = -Infinity;
  for (const height of bodyHeights) {
    const holdFront = Math.max(scaledHoldFrontAt(x, height) - 0.15, 0); // 0.15 = the front of the wall
    out = Math.max(out, wallOutAt(x, height) + holdFront + room);
  }
  return out;
}

// How far out do they stand at this x? In front of the wall, and of big holds and volumes.
function leadBelayerOut(x) {
  let out = roomInFrontAt(x, leadRoom);
  if (out === -Infinity) {
    out = leadBelayer.start.z + leadRoom; // no wall here, they're standing past its end
  }
  // Walking past while you're low? Then they go around you.
  if (isTooCloseToClimber(x)) {
    out = Math.max(out, shownBody.position.z + roomForClimber);
  }
  return out;
}

function placeLeadBelayer() {
  const spot = new THREE.Vector3(leadBelayer.x, 0, leadBelayer.out);
  const turn = new THREE.Quaternion().setFromAxisAngle(up, leadBelayer.turn);
  const isWalking = leadBelayer.x !== leadBelayer.goalX;
  belayerKnot = placeBelayer(spot, turn, isWalking ? leadBelayer.walked : 0);
  clipsDrawn = null; // their part of the rope has to be drawn again
}

// Called every frame on lead. ropeEnd is where the rope from the belayer goes: your first clip,
// or undefined if nothing is clipped. Then they stand at the start, also after you hit the ground.
function moveLeadBelayer(seconds, ropeEnd) {
  if (ropeEnd === undefined) {
    leadBelayer.goalX = leadBelayer.start.x + belayerSide;
  } else if (ropeDistanceFrom(leadBelayer.goalX, ropeEnd) < ropeTooClose) {
    const best = bestBelaySpot(ropeEnd);
    // Only go if it really helps, or they'd keep walking back and forth.
    if (ropeDistanceFrom(best, ropeEnd) > ropeDistanceFrom(leadBelayer.goalX, ropeEnd) + worthWalking) {
      leadBelayer.goalX = best;
    }
  }

  // Walk toward the goal, but not past it.
  const left = leadBelayer.goalX - leadBelayer.x;
  const step = Math.min(walkSpeed * seconds, Math.abs(left));
  const isThere = step === Math.abs(left);
  leadBelayer.x = isThere ? leadBelayer.goalX : leadBelayer.x + Math.sign(left) * step;
  leadBelayer.walked = leadBelayer.walked + step;

  // Turn toward you, and step back or closer if the wall's shape asks for it. Both go a part
  // of the way each frame, so they're smooth.
  const part = 1 - Math.exp(-5 * seconds);
  const side = THREE.MathUtils.clamp(leadBelayer.x - shownBody.position.x, -1, 1); // 1 = right of you
  const turnChange = (side * belayerTurn - leadBelayer.turn) * part;
  const outChange = (leadBelayerOut(leadBelayer.x) - leadBelayer.out) * part;
  leadBelayer.turn = leadBelayer.turn + turnChange;
  leadBelayer.out = leadBelayer.out + outChange;
  if (step > 0 || Math.abs(turnChange) > 0.0001 || Math.abs(outChange) > 0.0001) {
    placeLeadBelayer();
  }
}

// The closest spot where the rope is out of your way. If there's no spot like that, it's the
// one where the rope is the farthest from you.
function bestBelaySpot(ropeEnd) {
  let best = leadBelayer.goalX;
  let bestScore = -Infinity;
  for (let side = -farthestSide; side <= farthestSide + 0.01; side = side + spotsApart) {
    const x = leadBelayer.start.x + side;
    const distance = Math.min(ropeDistanceFrom(x, ropeEnd), ropeFarEnough); // farther isn't better
    const score = distance - 0.01 * Math.abs(x - leadBelayer.x);            // but a short walk is
    if (wallOutAt(x, 0.9) !== -Infinity && score > bestScore) {
      best = x;
      bestScore = score;
    }
  }
  return best;
}

// If the belayer stands at this x, how close does the rope get to you? Seen from the front, so
// only x and y count: a rope in front of you is in the way too. (Below 0 = they'd be standing
// where you are.)
function ropeDistanceFrom(x, ropeEnd) {
  if (isTooCloseToClimber(x)) {
    return Math.abs(x - shownBody.position.x) - roomForClimber;
  }
  const low = new THREE.Vector2(x, knotHeight);
  const high = new THREE.Vector2(ropeEnd.x, ropeEnd.y);
  let closest = Infinity;
  for (const spot of climberSpots()) {
    closest = Math.min(closest, distanceToLine(spot, low, high));
  }
  return closest;
}

// Are you still low, and would the belayer be standing right where you are?
function isTooCloseToClimber(x) {
  return shownBody.position.y < lowHeight && Math.abs(x - shownBody.position.x) < roomForClimber;
}

const knotHeight = 1.05; // how high the rope is at the belayer's waist

// The spots on your body that the rope shouldn't cross: the hands and feet, the middle and the head.
function climberSpots() {
  const spots = markerList.map(function (cube) {
    return cube.position;
  });
  const head = new THREE.Vector3(0, 0.5, 0).applyQuaternion(shownBody.quaternion).add(shownBody.position);
  return [...spots, shownBody.position, head];
}

// How far is a spot from the straight line between two others? (Seen from the front.)
function distanceToLine(spot, from, to) {
  const line = to.clone().sub(from);
  const arrow = new THREE.Vector2(spot.x, spot.y).sub(from);
  // How far along the line is the closest place? 0 = at from, 1 = at to.
  const along = THREE.MathUtils.clamp(arrow.dot(line) / line.lengthSq(), 0, 1);
  return arrow.sub(line.multiplyScalar(along)).length();
}

// Where the knot at your waist is right now. body is the body you see (to draw the rope),
// or fallBody (for the rules, see bend.js).
function knotSpot(body) {
  return waist.clone().applyQuaternion(body.quaternion).add(body.position);
}

// Called every frame, after the climber has been drawn. clipSpots is only for lead:
// the spots where the rope goes through the clips you clipped, from low to high, and
// the hand that is bringing the rope to a clip (null = no hand is). seconds is the time since
// the last frame.
function updateRope(isVisible, clipSpots, clippingHand, seconds) {
  setBelayerVisible(isVisible);
  figureEight.visible = isVisible && looseEnd === null;
  for (const part of clipParts) {
    part.visible = isVisible && game.rope === "toprope"; // the clip at the top
  }
  if (isVisible === false) {
    routeWithRope = null; // work it out again next time, because the wall can change
    for (const piece of [...climberRope, ...belayRope]) {
      piece.visible = false;
    }
    return;
  }
  if (routeWithRope !== game.route || ropeKind !== game.rope) {
    setUpRope();
  }
  const knot = looseEnd === null ? knotSpot(shownBody) : looseEnd;
  if (ropeKind === "lead") {
    moveLeadBelayer(seconds, clipSpots[0]);
    drawLeadRope(knot, clipSpots, clippingHand);
    return;
  }
  drawClimberRope(ropeSpots(knot, clipSide(anchor, -1)).reverse()); // out of the back of the clip
}

// On lead: from the belayer through every clip in the rope, and on to the climber.
function drawLeadRope(knot, clipSpots, clippingHand) {
  const spots = [belayerKnot, ...clipSpots];
  // The part up to the last clip only changes when you clip (or start again).
  if (clipsDrawn !== clipSpots.length) {
    clipsDrawn = clipSpots.length;
    const allSpots = [belayerKnot];
    for (let i = 1; i < spots.length; i = i + 1) {
      allSpots.push(...spotsBetween(spots[i - 1], spots[i]).slice(1)); // (its first spot is there already)
    }
    drawRope(belayRope, allSpots);
  }
  const last = spots[spots.length - 1];
  if (clippingHand === null) {
    // In a fall the rope keeps its length, so it hangs loose until you're low enough to
    // pull it tight. While you climb, it's always leadSlack longer than it has to be.
    let length = lengthOf(spotsBetween(last, knot));
    if (looseEnd === null) {
      length = length + leadSlack;
    }
    if (hanging !== null && hanging.backOn !== null) {
      // Getting back on (backon.js): the belayer keeps it tight, and gives you the loose rope
      // back when you get to the holds.
      length = length - leadSlack * (1 - hanging.backOn);
    } else if (hanging !== null) {
      length = hanging.ropeOut;
      if (hanging.swing !== null) {
        length = Math.min(length, lengthOf(spotsBetween(last, knot))); // swinging keeps it tight
      }
    }
    drawClimberRope(saggingSpots(last, knot, length));
    if (hanging !== null) {
      thinRope(climberRope, length / last.distanceTo(knot)); // a stretched rope gets thinner
    }
    return;
  }
  // The hand holds the rope (Amy): from the last clip up to the hand, and back down to the waist.
  const inHand = handWithRope(clippingHand);
  drawClimberRope([...spotsBetween(last, inHand), ...spotsBetween(inHand, knot).slice(1)]);
}

// --- The sag in a loose rope (Amy) ---

const leadSlack = 0.2;    // meters of loose rope between your last clip and you
const saggingPieces = 16; // the curve is made of this many straight pieces

function lengthOf(spots) {
  let length = 0;
  for (let i = 1; i < spots.length; i = i + 1) {
    length = length + spots[i].distanceTo(spots[i - 1]);
  }
  return length;
}

// The spots of a rope this long between two ends. If it's longer than the straight line,
// it hangs down in the middle. How far down? We find that by halving, like in dragPair:
// try the middle, see if the curve is too long or too short, and try again.
function saggingSpots(from, to, length) {
  if (length <= from.distanceTo(to)) {
    return spotsBetween(from, to); // pulled tight
  }
  let tooLittle = 0;
  let tooMuch = length;
  for (let step = 0; step < 12; step = step + 1) {
    const middle = (tooLittle + tooMuch) / 2;
    if (lengthOf(curveBetween(from, to, middle)) < length) {
      tooLittle = middle;
    } else {
      tooMuch = middle;
    }
  }
  const spots = curveBetween(from, to, tooLittle);
  for (const spot of spots.slice(1, -1)) { // (not the two ends)
    spot.z = Math.max(spot.z, wallOutAt(spot.x, spot.y) + ropeGap); // not in the wall
    spot.y = Math.max(spot.y, ropeThickness);                       // and not in the floor
  }
  return spots;
}

// A curve between two spots, with its middle this far below the straight line.
// part goes from 0 to 1 along the rope. 4 x part x (1 - part) is 0 at both ends and 1
// in the middle.
function curveBetween(from, to, sag) {
  const spots = [];
  for (let i = 0; i <= saggingPieces; i = i + 1) {
    const part = i / saggingPieces;
    const spot = from.clone().lerp(to, part);
    spot.y = spot.y - sag * 4 * part * (1 - part);
    spots.push(spot);
  }
  return spots;
}

// Where the rope goes through a hand: on the side of the hand you can see, so the hand doesn't hide it.
const ropeOnHand = 0.07; // meters from the middle of the hand
function handWithRope(limb) {
  const cube = markerList.find(function (marker) {
    return marker.userData.limb === limb;
  });
  return cube.position.clone().add(new THREE.Vector3(0, 0, ropeOnHand));
}

// ropeSpots goes from low to high, so if the second spot is lower, turn it around.
function spotsBetween(from, to) {
  if (from.y <= to.y) {
    return ropeSpots(from, to);
  }
  return ropeSpots(to, from).reverse();
}

// --- Falling on the rope and hanging ---

const fallLength = 0.5;      // meters you drop on a toprope before it catches you

// The stretch (Amy): once it's tight, the rope works like a spring. The farther you've
// stretched it, the harder it pulls you back.
const ropePull = 25;         // a bigger number is a stiffer rope, that stretches less
const ropeSlowdown = 2.5;    // how fast the bouncing dies down
const poseSpeed = 6;         // how fast the arms and legs go to the hanging pose
const bodyRoom = 0.4;        // keep the middle of the body this far out from the wall
const limbRoom = 0.12;       // and the hands and feet this far
const lowestBody = 1.05;     // the middle of the body can't hang lower: then you stand on the mat
const lowestFoot = 0.08;     // half a shoe, so the feet don't go into the mat

// Where the hands and feet go while hanging, compared to the middle of the
// body: both hands on the rope, and the feet down, a bit toward the wall.
const hangingPose = {
  leftHand: new THREE.Vector3(-0.04, 0.45, -0.24),
  rightHand: new THREE.Vector3(0.04, 0.32, -0.24),
  leftFoot: new THREE.Vector3(-0.16, -1.25, -0.15),
  rightFoot: new THREE.Vector3(0.16, -1.25, -0.15)
};
// Which way the elbows and knees stick out.
const hangingSides = {
  leftHand: new THREE.Vector3(-1, -0.5, 0),
  rightHand: new THREE.Vector3(1, -0.5, 0),
  leftFoot: new THREE.Vector3(-1, 0, -0.6),
  rightFoot: new THREE.Vector3(1, 0, -0.6)
};

// The climber that's on the rope right now (null = nobody is).
let hanging = null;

// How much rope is there between your last clip and your waist when it's pulled tight?
const leadExtra = fallLength + leadSlack;
function ropeOutFrom(knot, clipSpot) {
  return knot.distanceTo(clipSpot) + leadExtra;
}

// How far do you fall on lead before the rope catches you? (clipSpot is where the rope
// goes through your last clip.) The rope between the clip and your waist is as long as
// the distance between them. So if you're 1 meter above the clip, you fall 1 meter down
// to it and 1 meter past it, and then the loose rope and a bit more (leadExtra).
// Gives back null if you'd hit the ground first.
function leadFallLength(clipSpot) {
  const knot = knotSpot(fallBody);
  const ropeOut = ropeOutFrom(knot, clipSpot);
  // You fall straight down, also when you're beside the clip. Then the rope goes down at
  // an angle, so with Pythagoras: down = the square root of (ropeOut squared - side squared).
  const side = Math.hypot(knot.x - clipSpot.x, knot.z - clipSpot.z);
  const down = Math.sqrt(ropeOut * ropeOut - side * side);
  const drop = knot.y - (clipSpot.y - down);

  // Below the clip, the rope is above you and always catches you, like a toprope.
  const isAboveClip = knot.y > clipSpot.y;
  if (isAboveClip && fallBody.position.y - drop < lowestBody) {
    return null;
  }
  return drop;
}

// Start falling from wherever the climber is drawn right now. speed is how fast
// they're going down already (after a missed jump), and length is how far they fall
// before the rope catches them. clipSpot is only for lead: the last clip.
function startHanging(speed, length, clipSpot) {
  bending.isOn = false; // from now on this file moves the climber you see

  // Turn upright, still facing the wall. "out" is the arrow away from the wall.
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(fallBody.quaternion);
  out.setY(0).normalize();
  // In a narrow crack you can face one of its walls, with the other one right behind you.
  // Then there's no room to hang that way, so face the whole wall instead (step 73).
  // (keepOutFromWall also needs that room, because its laser starts in front of you.)
  if (wallDistanceOnRay(new THREE.Raycaster(fallBody.position, out)) < laserStart) {
    out.set(0, 0, 1);
  }
  const turn = new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(out.x, out.z));

  hanging = {
    spot: fallBody.position.clone(), // where the body started
    lean: shownBody.position.clone().sub(fallBody.position), // how far from there you see it. This goes to 0 while you fall
    speed: speed,
    length: length,
    ropeOut: clipSpot === undefined ? 0 : ropeOutFrom(knotSpot(fallBody), clipSpot), // how long the rope is
    dropped: 0,        // how far down it has gone
    loweringSpeed: null, // how fast they're going down to the ground (null = they aren't)
    backOn: null,      // getting back on the wall: 0 = still on the rope, 1 = at the holds (null = not doing that, see backon.js)
    stretch: 0,        // how far below its hanging spot the rope has let it sink (below 0 = bounced above it)
    turn: turn,
    clipSpot: clipSpot === undefined ? clipSide(anchor, -1) : clipSpot, // what you hang from
    swing: null,       // the swing on the rope (null = not swinging, see startSwing)
    limbs: markerList.map(fallingLimbFor)
  };
  for (const limb of hanging.limbs) {
    limb.side = hangingSides[limb.limb].clone().applyQuaternion(turn);
  }
}

// --- Letting go after a win (Amy) ---

// How far do you drop before the rope holds you? On a toprope, and on lead with the last clip
// clipped, the rope comes from above and the belayer has it tight, so you don't drop. But if your
// last clip broke, you're above the one you hang from. (null = you'd hit the ground.)
function dropAfterWin(clipSpot) {
  if (clipSpot === undefined || knotSpot(fallBody).y <= clipSpot.y) {
    return 0;
  }
  return leadFallLength(clipSpot);
}

// The belayer takes in all the loose rope. Call it right after startHanging.
function pullRopeTight() {
  hanging.ropeOut = knotSpot(shownBody).distanceTo(hanging.clipSpot);
}

// The rope is tight. You're still going as fast as you were falling, so you sink and
// the rope stretches, until it has pulled you to a stop. Then it pulls you back up.
// (Tiny steps of 0.005 s, like in updateJump, so it's the same on a slow computer.)
function stretchRope(seconds) {
  const steps = Math.ceil(seconds / 0.005);
  const step = seconds / steps;
  for (let i = 0; i < steps; i = i + 1) {
    const pull = ropePull * hanging.stretch + ropeSlowdown * hanging.speed;
    hanging.speed = hanging.speed - pull * step;
    hanging.stretch = hanging.stretch + hanging.speed * step;
  }
}

// --- Swinging (Amy) ---
// When the rope catches you beside the clip, it doesn't just hold you up. It also pulls
// you toward the spot under the clip. You go past it and come back, like a pendulum.
// Looks only: hanging.spot, which the rules use, stays where it was. So how far you fall
// and where you get back on don't change.

const swingSlowdown = 0.6;  // how fast the swinging dies down
const shortestSwing = 1;    // meters: with less rope than this above you, you'd spin around
const backFromSwing = 1.5;  // how fast you go back to your own spot when you're lowered
const farthestBump = 0.08;  // meters in one frame
const bounceBack = 0.3;     // after bumping into the wall you keep this much of your speed
const rubSlowdown = 5;      // rubbing along the mat or the wall stops you quickly
const lowestKnot = lowestBody + waist.y;

// Call this when the rope is tight. The top of the swing is the spot where the rope
// touches something above you: the clip, or an edge of the wall that it bends over.
function startSwing() {
  const knot = knotSpot(shownBody);
  let top = hanging.clipSpot;
  for (const spot of spotsBetween(knot, hanging.clipSpot).slice(1)) {
    if (spot.distanceTo(knot) >= shortestSwing) {
      top = spot;
      break;
    }
  }
  hanging.swing = {
    top: top,
    knot: knot,                       // where the knot at your waist is
    length: knot.distanceTo(top),     // how much rope there is from there to the top
    speed: new THREE.Vector3(0, -hanging.speed, 0) // an arrow: which way you go, and how fast
  };
}

// Swing a bit further, and give back where the body is now.
function moveSwing(seconds, gravity) {
  const { top, knot, length, speed } = hanging.swing;
  const steps = Math.ceil(seconds / 0.005); // tiny steps, like in stretchRope
  const step = seconds / steps;
  for (let i = 0; i < steps; i = i + 1) {
    speed.y = speed.y - gravity * step;

    // The rope is a spring that can only pull. At exactly "length" it pulls as hard as
    // gravity does, so that's where you end up when you hang still.
    const toTop = top.clone().sub(knot);
    const stretch = toTop.length() - length;
    toTop.normalize();
    const pull = gravity + ropePull * stretch - ropeSlowdown * speed.dot(toTop);
    if (pull > 0 && stretch > -gravity / ropePull) {
      speed.addScaledVector(toTop, pull * step);
    }

    speed.multiplyScalar(1 - swingSlowdown * step);
    knot.addScaledVector(speed, step);
    if (knot.y < lowestKnot) { // your feet are on the mat
      knot.y = lowestKnot;
      speed.y = Math.max(speed.y, 0);
      speed.multiplyScalar(1 - rubSlowdown * step);
    }
  }

  // The body leans along the rope: turn "straight up" toward the top of the swing.
  const alongRope = top.clone().sub(knot).normalize();
  const turn = new THREE.Quaternion().setFromUnitVectors(up, alongRope).multiply(hanging.turn);
  shownBody.quaternion.slerp(turn, 1 - Math.exp(-poseSpeed * seconds));
  const toKnot = waist.clone().applyQuaternion(shownBody.quaternion); // from the body to the knot
  const body = knot.clone().sub(toKnot);

  // Too close to the wall? Move out, and bounce off it a little.
  const free = body.clone();
  keepOutFromWall(free, bodyRoom);
  const push = pushOutOfWall(free, bodyRoom);
  if (push !== null) {
    free.add(push);
  }
  // The arrow away from the wall. Against the side of a volume it can be long, so the body
  // slides out a bit each frame instead of jumping there.
  const bump = free.sub(body).clampLength(0, farthestBump);
  body.add(bump);
  if (bump.length() > 0.0001) {
    knot.add(bump);
    bump.normalize();
    const intoWall = -speed.dot(bump);
    if (intoWall > 0) {
      speed.addScaledVector(bump, intoWall * (1 + bounceBack));
    }
    speed.multiplyScalar(Math.exp(-rubSlowdown * seconds));
  }
  return body;
}

// Move the hanging climber. seconds is the time since the last frame. isLowered is true
// while the belayer lets you down: then you don't swing. Gives back true once the rope has
// caught them.
function moveHanging(seconds, gravity, isLowered) {
  if (hanging.dropped < hanging.length) {
    hanging.speed = hanging.speed + gravity * seconds;
    hanging.dropped = Math.min(hanging.dropped + hanging.speed * seconds, hanging.length);
  } else {
    stretchRope(seconds);
  }

  const spot = hanging.spot.clone();
  spot.y = Math.max(spot.y - hanging.dropped - hanging.stretch, Math.min(spot.y, lowestBody));
  keepOutFromWall(spot, bodyRoom);
  hanging.spot.x = spot.x; // remember if the wall pushed the climber out
  hanging.spot.z = spot.z;

  // Everything goes a part of the way to the hanging pose each frame.
  const part = 1 - Math.exp(-poseSpeed * seconds);
  const isTight = hanging.dropped === hanging.length;
  const before = shownBody.position.clone();
  if (isTight && isLowered === false && seconds > 0) {
    if (hanging.swing === null) {
      startSwing();
    }
    shownBody.position.copy(moveSwing(seconds, gravity));
    hanging.lean.copy(shownBody.position).sub(spot);
  } else {
    hanging.swing = null;
    // Being lowered, you go back from the swing to your own spot slowly.
    hanging.lean.multiplyScalar(isTight ? Math.exp(-backFromSwing * seconds) : 1 - part);
    shownBody.position.copy(spot).add(hanging.lean);
    shownBody.quaternion.slerp(hanging.turn, part);
  }
  const moved = shownBody.position.clone().sub(before); // how far the body goes this frame
  for (const limb of hanging.limbs) {
    const wanted = hangingPose[limb.limb].clone().applyQuaternion(shownBody.quaternion).add(shownBody.position);
    wanted.y = Math.max(wanted.y, lowestFoot);
    keepOutFromWall(wanted, limbRoom);
    if (isTight) {
      limb.cube.position.add(moved); // on the rope, the hands and feet go along with the body
    }
    limb.cube.position.lerp(wanted, part);
    limb.cube.quaternion.slerp(shownBody.quaternion, part);
    drawFallingLimb(limb);
  }
  return hanging.dropped === hanging.length;
}

// Lower the hanging climber to the ground, and a bit sideways at the same time, so
// they end up at the start. startSpot is where the body is on the start holds (a
// flat spot). Gives back true once they're there. Call it after moveHanging.
const slowestLowering = 3;     // meters per second
const longestLowering = 4;     // seconds: a tall climb goes faster, so it never takes longer
function lowerToGround(seconds, startSpot) {
  const ground = wallPoint(startSpot.x, startSpot.y, 0.5); // the start, in the real world
  const heightLeft = hanging.spot.y - hanging.dropped - lowestBody;
  if (hanging.loweringSpeed === null) {
    hanging.loweringSpeed = Math.max(slowestLowering, heightLeft / longestLowering);
  }
  // On lead the belayer gives you more rope on the way down (or it would look very stretched).
  hanging.ropeOut = Math.max(hanging.ropeOut, knotSpot(shownBody).distanceTo(hanging.clipSpot));
  const step = hanging.loweringSpeed * seconds;
  if (step >= heightLeft) {
    return true;
  }
  const part = step / heightLeft; // go this part of the way sideways too
  hanging.spot.x = hanging.spot.x + (ground.x - hanging.spot.x) * part;
  hanging.spot.z = hanging.spot.z + (ground.z - hanging.spot.z) * part;
  hanging.spot.y = hanging.spot.y - step;
  return false;
}

// --- Getting lowered part of the way (holding T) ---

// Where would you hang if you let go with your body at this flat spot? (A real spot.)
function hangingSpotFor(bodySpot) {
  const spot = wallPoint(bodySpot.x, bodySpot.y, 0.5);
  spot.y = Math.max(spot.y - fallLength, lowestBody);
  return spot;
}

// Where are you hanging right now? (Without the bounce.)
function hangingSpotNow() {
  const spot = hanging.spot.clone();
  spot.y = spot.y - hanging.dropped;
  return spot;
}

// Move the hanging climber this far (in meters) in a straight line to a real spot.
function lowerToward(target, distance) {
  const step = target.clone().sub(hangingSpotNow()); // the arrow to the spot
  if (step.length() > distance) {
    step.setLength(distance);
  }
  hanging.spot.add(step);
}

// If a spot is in the wall or a volume, or too close to it, move it out. A laser from in
// front of the spot finds how far out the wall is at that height.
const wallLaser = new THREE.Raycaster();
const laserStart = 1.5; // how far in front of the spot the laser starts
function keepOutFromWall(spot, room) {
  const out = new THREE.Vector3(0, 0, 1).applyQuaternion(hanging.turn);
  const from = spot.clone().addScaledVector(out, laserStart);
  wallLaser.set(from, out.clone().negate());
  // A volume can stick out far enough to have the climber inside it, so keep out of those too (step 73).
  const volumeSpot = volumeSpotUnderLaser(wallLaser);
  const volumeDistance = volumeSpot === null ? Infinity : volumeSpot.distance;
  const tooClose = laserStart + room - Math.min(wallDistanceOnRay(wallLaser), volumeDistance);
  if (tooClose > 0) {
    spot.addScaledVector(out, tooClose);
  }
}

// The climber on the rope, for backon.js (null = nobody is).
function hangingNow() {
  return hanging;
}

// Put bendEverything back in charge (when you get back on the wall, or start again).
function stopHanging() {
  if (hanging !== null) {
    hanging = null;
    bending.isOn = true;
  }
}

export { roomInFrontAt, belayerX, knotSpot, setLooseEnd, dropAfterWin, pullRopeTight, fallLength, lowestBody, leadFallLength, updateRope, startHanging, moveHanging, lowerToGround, hangingSpotFor, hangingSpotNow, lowerToward, stopHanging, hangingNow, hangingPose, makeTopClip, placeTopClip, topClipAbove, barLength, clipShape, clipHeight, ropeInClipAt, metalMaterial, strapMaterial, placeCylinder };
