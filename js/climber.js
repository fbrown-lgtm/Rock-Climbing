// climber.js: the climber. It keeps which hold each limb is on, builds the
// body, head, limbs, elbows, and knees, and draws them in the right place
// (leaning and sagging too). It also has the reach math: where the body
// goes, and whether a set of holds is too far apart to reach.

// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
import { scene } from "./scene.js";
import { game } from "./state.js";
import { findHold, freeSpotId, isFree } from "./holds.js";
import { addBentCopy, standing } from "./bend.js";
import { makesShadows } from "./shadows.js";
import { addSolidLimb } from "./limbs.js";
import { shirtColor, shortsColor, makeShirtShape, makeShortsShape, makeLimbEndShape } from "./outfit.js";
import { addHarness, addLegLoop, addChalkBag } from "./gear.js";
import { laneLeft, laneRight, reachBetween, wallPoint } from "./wall.js";
import { panelWallIsOn, keepOnPanels } from "./panels.js";

// 8. The climber's data: which hold each limb is on, by hold id.
//    It starts as a copy of the route's start positions.
const climber = {
  leftHand: game.route.startPositions.leftHand,
  rightHand: game.route.startPositions.rightHand,
  leftFoot: game.route.startPositions.leftFoot,
  rightFoot: game.route.startPositions.rightFoot
};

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
// Step 60: what you see is a shirt, with shorts as a part of it (see outfit.js).
const bodyMaterial = new THREE.MeshStandardMaterial({ color: "gray" }); // the head, arms and legs
const shirtMaterial = new THREE.MeshStandardMaterial({ color: shirtColor });
const shortsMaterial = new THREE.MeshStandardMaterial({ color: shortsColor });
const body = new THREE.Mesh(makeShirtShape(climberSize), shirtMaterial);
scene.add(body);
body.add(new THREE.Mesh(makeShortsShape(climberSize), shortsMaterial));

// Turning red when you're about to fall (Amy). Each material keeps its normal
// color here, so we can always go back to it.
const warningRed = new THREE.Color("red");
const normalColors = [
  { material: bodyMaterial, color: bodyMaterial.color.clone() },
  { material: shirtMaterial, color: shirtMaterial.color.clone() },
  { material: shortsMaterial, color: shortsMaterial.color.clone() }
];

// amount goes from 0 (the normal colors) to 1 (all red). 0.5 is halfway.
// The hands and shoes keep their own colors, so you can tell them apart.
function setClimberRedness(amount) {
  for (const { material, color } of normalColors) {
    material.color.lerpColors(color, warningRed, amount);
  }
}

// The head: a ball sitting on top of the torso. body.add() makes it part of
// the body, so it moves whenever the body moves (we never move it ourselves).
const headRadius = 0.13 * climberSize;
const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius), bodyMaterial);
head.position.y = torsoHalfHeight + headRadius; // just above the top of the torso
body.add(head);

// Step 34: every part below is moved on the FLAT wall and never shown.
// What you see is its "shown" copy on the bent wall (see bend.js).
body.userData.isClimberBody = true; // so bend.js can stand it up on a slab
const shownBody = addBentCopy(body, true); // true: keep it out of the wall (step 44)

// The harness and the chalk bag are parts of the body you see, so they move with it (gear.js).
addHarness(shownBody, climberSize);
addChalkBag(shownBody, climberSize);

// We save each cube and line by limb name, so other code can find them later.
// markerList is a plain list of the four SHOWN cubes (step 34), used to check
// if the mouse grabbed one.
const limbMarkers = {};
const limbLines = {};
const limbJoints = {}; // the elbow and knee balls

// Which side of the limb each elbow and knee is on right now (1 or -1), so
// they don't jump around (see redrawLine). null = not decided yet.
const jointSide = { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null };

// Forget every joint's side, so they can all pick fresh (used when restarting).
function resetJointSides() {
  for (const limb of limbNames) {
    jointSide[limb] = null;
  }
  snapLeanNextTime = true; // and let the body jump straight to its lean
}

// Smooth turning: the body turns toward the lean it wants, but never faster
// than this (in radians per second; 2 x pi = one full turn = 360 degrees).
// So a big change in lean is a quick spin, not an instant flip.
const leanTurnSpeed = 2 * Math.PI;
let lastLeanTime = null;      // when the body last turned (in milliseconds)
let snapLeanNextTime = true;  // true = skip the smooth turn once (when restarting)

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

// Where you SEE each limb join the body: at its sides, compared to the body's middle.
// (x is to the right, y is up.) Looks only: the rules use limbJoinHeight.
const limbJoinSpot = {
  leftHand: new THREE.Vector3(-0.15, 0.34, 0).multiplyScalar(climberSize),
  rightHand: new THREE.Vector3(0.15, 0.34, 0).multiplyScalar(climberSize),
  leftFoot: new THREE.Vector3(-0.09, -0.33, 0).multiplyScalar(climberSize),
  rightFoot: new THREE.Vector3(0.09, -0.33, 0).multiplyScalar(climberSize)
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
  // Step 60: the cube itself is invisible now, but it's still what the mouse
  // grabs and what the rules move. The hand or shoe you see is a part of it.
  const marker = new THREE.Mesh(markerShape, new THREE.MeshBasicMaterial({ visible: false }));
  const markerMaterial = new THREE.MeshStandardMaterial({ color: limbColors[limb] });
  marker.add(new THREE.Mesh(makeLimbEndShape(limb, climberSize), markerMaterial));
  marker.userData.limb = limb; // remember which limb this cube is
  scene.add(marker);
  limbMarkers[limb] = marker;
  markerList.push(addBentCopy(marker)); // the mouse grabs the cube you can see

  const lineShape = new THREE.BufferGeometry();
  const lineMaterial = new THREE.LineBasicMaterial({ color: "black" });
  const line = new THREE.Line(lineShape, lineMaterial);
  scene.add(line);
  limbLines[limb] = line;
  line.userData.shownLine = addBentCopy(line); // fall.js moves it itself

  // A small gray ball for the elbow (hands) or knee (feet).
  const jointShape = new THREE.SphereGeometry(0.06 * climberSize);
  const joint = new THREE.Mesh(jointShape, bodyMaterial); // the same gray as the arms and legs
  scene.add(joint);
  limbJoints[limb] = joint;
  // For drawing the limb straight across a corner (see drawLimbAcross in bend.js).
  line.userData.shownJoint = addBentCopy(joint);
  line.userData.lineLimb = limb; // which limb this line draws
  line.userData.partLength = maxLimbStretch[limb] / 2;
  line.userData.joinSpot = limbJoinSpot[limb]; // where it joins the body, for leanBodyOut in bend.js

  // The solid arm or leg you see is drawn on the line (step 60, see limbs.js).
  // Arms get a sleeve of the shirt, and legs get a leg of the shorts.
  const clothMaterial = limb === "leftHand" || limb === "rightHand" ? shirtMaterial : shortsMaterial;
  const join = { body: shownBody, spot: limbJoinSpot[limb], joint: line.userData.shownJoint, partLength: maxLimbStretch[limb] / 2 };
  const pieces = addSolidLimb(line.userData.shownLine, markerList[markerList.length - 1], limb, bodyMaterial, clothMaterial, join);

  if (limb === "leftFoot" || limb === "rightFoot") {
    addLegLoop(pieces[0]); // the harness goes around each thigh
  }

  // The limb you see makes shadows (step 59).
  for (const piece of pieces) {
    makesShadows(piece);
  }
  makesShadows(markerList[markerList.length - 1]);
  makesShadows(line.userData.shownJoint);
}
makesShadows(shownBody); // and so does the body, with its head

// The body leans (flat on the wall) so its top points at the middle of the
// two hands and its bottom at the middle of the two feet. It never leans
// more than this. This is only how it looks: the reach rules still measure
// from the shoulders and hips as if the body stood straight up.
const maxBodyLean = 80 * Math.PI / 180; // 80 degrees, in radians

// Work out how much the body leans, given the four limb spots.
// previousLean (optional) is how the body leans right now. It makes the lean
// "sticky" (see the end of this function).
function bodyLeanFor(spots, previousLean) {
  const handsX = (spots.leftHand.x + spots.rightHand.x) / 2;
  const handsY = (spots.leftHand.y + spots.rightHand.y) / 2;
  const feetX = (spots.leftFoot.x + spots.rightFoot.x) / 2;
  const feetY = (spots.leftFoot.y + spots.rightFoot.y) / 2;
  // The angle of the feet-to-hands line, measured from straight up.
  // Leaning left is a positive angle, leaning right is negative.
  const lean = Math.atan2(-(handsX - feetX), handsY - feetY);

  // Sticky lean: past the limit (hands far below the feet), the body stays
  // leaning the way it already was. Without this, when the hands go straight
  // below the feet, a tiny move would flip it from 80 degrees left to 80
  // degrees right in one frame.
  if (Math.abs(lean) > maxBodyLean && previousLean !== undefined && previousLean !== 0) {
    if (previousLean > 0) {
      return maxBodyLean;
    }
    return -maxBodyLean;
  }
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
  const joinY = bodyY + limbJoinHeight[limb];
  return reachBetween(spots[limb].x, spots[limb].y, bodyMesh.position.x, joinY);
}

// Move a body down if it leans too far.
// "spots" has the four limb spots: { leftHand: {x, y}, rightHand: ... }
function sagBody(bodyMesh, spots) {
  if (spots.leftHand.kind === "free" || spots.rightHand.kind === "free") {
    return; // standing on the feet (Amy), not hanging from the arms
  }
  if (spots.leftFoot.kind === "free" && spots.rightFoot.kind === "free") {
    return; // campusing (Amy): already hanging as low as it goes
  }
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
  // Step 44 (Amy): but never so low that the body sinks into the floor
  // (the bottom of the body is torsoHalfHeight below its middle).
  const saggedY = startY - amount * (startY - fullSagY);
  bodyMesh.position.y = Math.max(saggedY, Math.min(startY, torsoHalfHeight));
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

// Turn the body toward wantedLean, but only as far as leanTurnSpeed allows
// in the time since it last turned. (redrawLine runs 4 times in a row, once
// per limb; the 2nd to 4th times almost no time has passed, so they barely turn.)
function turnBodyToward(wantedLean) {
  const now = performance.now();
  if (snapLeanNextTime || lastLeanTime === null) {
    body.rotation.z = wantedLean;
    snapLeanNextTime = false;
    lastLeanTime = now;
    return;
  }
  // Seconds since the last turn, but never more than 0.1 (if the tab was hidden).
  const seconds = Math.min((now - lastLeanTime) / 1000, 0.1);
  lastLeanTime = now;

  const maxTurn = leanTurnSpeed * seconds;
  const change = wantedLean - body.rotation.z;
  body.rotation.z = body.rotation.z + Math.max(-maxTurn, Math.min(maxTurn, change));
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
  }, body.rotation.z);
  turnBodyToward(lean);

  // Start at the (leaning) shoulder or hip, not the middle of the body.
  const start = joinSpot(body.position, body.rotation.z, limb);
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
    let hasMoved = false; // did the body move in this round?
    for (const spot of limbSpots) {
      const centerX = spot.x;
      const centerY = spot.y - limbJoinHeight[spot.limb];
      const radius = maxLimbStretch[spot.limb];
      const dx = bodySpot.x - centerX;
      const dy = bodySpot.y - centerY;
      // (Straight across folds, so this can be shorter than dx and dy say.)
      const distance = reachBetween(spot.x, spot.y, bodySpot.x, bodySpot.y + limbJoinHeight[spot.limb]);
      if (distance > radius) {
        bodySpot.x = centerX + dx / distance * radius;
        bodySpot.y = centerY + dy / distance * radius;
        hasMoved = true;
      }
    }
    if (hasMoved === false) {
      break; // every limb reaches, so more rounds wouldn't change anything
    }
  }

  // Check: is every limb in reach now? (0.001 of wiggle room for rounding.)
  for (const spot of limbSpots) {
    const joinY = bodySpot.y + limbJoinHeight[spot.limb];
    if (reachBetween(spot.x, spot.y, bodySpot.x, joinY) > maxLimbStretch[spot.limb] + 0.001) {
      return false;
    }
  }
  return true;
}

// Standing up on a slab (Amy): with a hand off the wall, the body doesn't
// crouch in the middle of the four limbs. It stands over the feet.
function isStanding(limbHolds) {
  return isFree(limbHolds.leftHand) || isFree(limbHolds.rightHand);
}

// Where the body's middle is when it stands: over the middle of the feet, as
// high as almost straight legs hold it. (limbSpots is a list, like in
// fitBodyInReach. Only its feet are used.)
const standingLegStraightness = 0.95;
function standingSpot(limbSpots) {
  const feet = limbSpots.filter(function (spot) {
    return spot.limb === "leftFoot" || spot.limb === "rightFoot";
  });
  const spot = { x: 0, y: 0 };
  for (const foot of feet) {
    const legLength = standingLegStraightness * maxLimbStretch[foot.limb];
    spot.x = spot.x + foot.x / feet.length;
    spot.y = spot.y + (foot.y - limbJoinHeight[foot.limb] + legLength) / feet.length;
  }
  return spot;
}

// With no hand holding on, the body has to stay over its feet, or it would
// tip over. So it can only lean this far past them, and it can crouch, but not
// sink down to its feet. (limbSpots are the limbs that are holding on.)
const balanceRoom = 0.2;
const lowestCrouch = 0.6; // the body's middle stays at least this far above the feet
function keepBalanced(bodySpot, limbSpots) {
  const holdsWithAHand = limbSpots.some(function (spot) {
    return spot.limb === "leftHand" || spot.limb === "rightHand";
  });
  if (holdsWithAHand || limbSpots.length === 0) {
    return;
  }
  const feetX = limbSpots.map(function (spot) {
    return spot.x;
  });
  const mostLeft = Math.min(...feetX) - balanceRoom;
  const mostRight = Math.max(...feetX) + balanceRoom;
  bodySpot.x = Math.max(mostLeft, Math.min(mostRight, bodySpot.x));
  const feetY = limbSpots.map(function (spot) {
    return spot.y;
  });
  bodySpot.y = Math.max(bodySpot.y, Math.max(...feetY) + lowestCrouch);
}

// Campusing on an overhang (Amy): both feet are off the wall, so the body
// hangs from the hands.
function isCampusing(limbHolds) {
  return isFree(limbHolds.leftFoot) && isFree(limbHolds.rightFoot);
}

// Where the body's middle is when it hangs: below the middle of the hands,
// with almost straight arms. (limbSpots is a list, like in fitBodyInReach.
// Only its hands are used.)
const hangingArmStraightness = 0.95;
function hangingSpot(limbSpots) {
  const hands = limbSpots.filter(function (spot) {
    return spot.limb === "leftHand" || spot.limb === "rightHand";
  });
  const spot = { x: 0, y: 0 };
  for (const hand of hands) {
    const armLength = hangingArmStraightness * maxLimbStretch[hand.limb];
    spot.x = spot.x + hand.x / hands.length;
    spot.y = spot.y + (hand.y - limbJoinHeight[hand.limb] - armLength) / hands.length;
  }
  return spot;
}

// Campusing, you can only pull yourself up until your shoulders are as high
// as the hand that's holding on. (limbSpots are the limbs that are holding on.)
function keepShouldersLow(bodySpot, limbSpots) {
  const handsY = limbSpots.map(function (spot) {
    return spot.y;
  });
  const highestShoulders = Math.max(...handsY);
  bodySpot.y = Math.min(bodySpot.y, highestShoulders - limbJoinHeight.leftHand);
}

// The middle point (the average) of these limb spots.
function middleOf(limbSpots) {
  let totalX = 0;
  let totalY = 0;
  for (const spot of limbSpots) {
    totalX = totalX + spot.x;
    totalY = totalY + spot.y;
  }
  return { x: totalX / limbSpots.length, y: totalY / limbSpots.length };
}

// Turn a set of limb holds (like climber) into a list of limb spots.
// A limb that let go isn't on the wall, so it's left out.
function limbSpotsFor(limbHolds) {
  const limbSpots = [];
  for (const limb of limbNames) {
    if (isFree(limbHolds[limb])) {
      continue;
    }
    const hold = findHold(limbHolds[limb]);
    limbSpots.push({ limb: limb, x: hold.x, y: hold.y });
  }
  return limbSpots;
}

// The grader's test climber asks for the same body spots many times. While it's
// climbing, the answers are kept in this Map. null = not keeping any.
let knownBodySpots = null;
function keepBodySpotsIn(map) {
  knownBodySpots = map;
}

// Give this function a set of limb holds (like climber), and it gives back
// where the body would be.
function findBodySpot(limbHolds) {
  if (knownBodySpots === null) {
    return workOutBodySpot(limbHolds);
  }
  const key = limbHolds.leftHand + "|" + limbHolds.rightHand + "|" + limbHolds.leftFoot + "|" + limbHolds.rightFoot;
  if (knownBodySpots.has(key) === false) {
    knownBodySpots.set(key, workOutBodySpot(limbHolds));
  }
  const spot = knownBodySpots.get(key);
  return { x: spot.x, y: spot.y }; // a copy, so nobody can change the kept one
}

// Works out the body spot for findBodySpot. It starts at the middle point (the average) of the
// limbs that are on the wall. If a limb can't reach from there, the body pushes off toward it
// (fitBodyInReach) until it can, or until another limb runs out of length.
function workOutBodySpot(limbHolds) {
  const limbSpots = limbSpotsFor(limbHolds);
  let bodySpot = middleOf(limbSpots);
  if (isStanding(limbHolds)) {
    bodySpot = standingSpot(limbSpots); // standing on the feet (Amy)
  } else if (isCampusing(limbHolds)) {
    bodySpot = hangingSpot(limbSpots); // hanging from the hands (Amy)
  }

  fitBodyInReach(bodySpot, limbSpots);
  if (isCampusing(limbHolds)) {
    return bodySpot; // the moves below all push with the feet
  }

  // Step 46 (Amy): stand up into underclings. With a hand on an undercling,
  // the body's middle rises toward underclingRise above it (the hold ends up
  // at about your waist), but only as high as all four limbs can still reach.
  // So a small move only changes the rise a little (no sudden jumps).
  const standUpY = underclingStandUpY(limbHolds);
  if (standUpY !== null && bodySpot.y < standUpY) {
    // Find the highest spot that works, by halving the gap 12 times:
    // "low" always works, "high" is the spot we'd like.
    let low = bodySpot.y;
    let high = standUpY;
    if (allLimbsReach({ x: bodySpot.x, y: high }, limbSpots)) {
      low = high; // all the way up works
    }
    for (let i = 0; i < 12 && low < high; i = i + 1) {
      const middle = (low + high) / 2;
      if (allLimbsReach({ x: bodySpot.x, y: middle }, limbSpots)) {
        low = middle;
      } else {
        high = middle;
      }
    }
    if (allLimbsReach(bodySpot, limbSpots)) {
      bodySpot.y = low;
    }
  }

  // Step 47 (Amy): laybacks. With a hand on a side pull and the body on the
  // right side of it (the side away from its flat face), the body leans
  // further away, up to laybackLean sideways, as far as the limbs can reach.
  const leanDirection = laybackDirection(limbHolds, bodySpot);
  if (leanDirection !== 0) {
    let low = 0;
    let high = laybackLean;
    for (let i = 0; i < 12; i = i + 1) {
      const middle = (low + high) / 2;
      if (allLimbsReach({ x: bodySpot.x + leanDirection * middle, y: bodySpot.y }, limbSpots)) {
        low = middle;
      } else {
        high = middle;
      }
    }
    bodySpot.x = bodySpot.x + leanDirection * low;
  }

  // Amy: every hold moves the body a little (see holdMoveFor). All the moves
  // add up, then the body goes as far that way as the limbs can reach.
  const move = { x: 0, y: 0 };
  for (const limb of limbNames) {
    const limbMove = holdMoveFor(limb, findHold(limbHolds[limb]), bodySpot);
    move.x = move.x + limbMove.x;
    move.y = move.y + limbMove.y;
  }
  if (move.x !== 0 || move.y !== 0) {
    let low = 0;  // how much of the move works (0 = none, 1 = all)
    let high = 1;
    for (let i = 0; i < 12; i = i + 1) {
      const middle = (low + high) / 2;
      const tried = { x: bodySpot.x + move.x * middle, y: bodySpot.y + move.y * middle };
      if (allLimbsReach(tried, limbSpots)) {
        low = middle;
      } else {
        high = middle;
      }
    }
    if (allLimbsReach(bodySpot, limbSpots)) {
      bodySpot.x = bodySpot.x + move.x * low;
      bodySpot.y = bodySpot.y + move.y * low;
    }
  }
  return bodySpot;
}

// How each hold moves the body (Amy's plan). Hands: a sloper sinks you lower,
// a pinch leans you away from it (either side), a crimp pulls you up closer,
// a pocket moves you toward being under it. Feet: a jug, edge or volume lets
// you stand taller; a sloper or the bare wall (smearing) sinks you lower.
// (Underclings and side pulls have their own moves, above.)
const handHoldMoves = { sloper: -0.15, crimp: 0.1 }; // up (+) or down (-)
const footHoldMoves = { jug: 0.05, edge: 0.05, volume: 0.05, sloper: -0.1, wall: -0.1 };
const pinchLean = 0.1;
const pocketShift = 0.1;

function holdMoveFor(limb, hold, bodySpot) {
  const move = { x: 0, y: 0 };
  if (limb === "leftHand" || limb === "rightHand") {
    move.y = handHoldMoves[hold.type] || 0;
    if (hold.type === "pinch" && bodySpot.x !== hold.x) {
      move.x = bodySpot.x > hold.x ? pinchLean : -pinchLean; // away from the pinch
    } else if (hold.type === "pocket") {
      // Toward being right under it, but never past it.
      move.x = Math.max(-pocketShift, Math.min(pocketShift, hold.x - bodySpot.x));
    }
  } else {
    move.y = footHoldMoves[hold.type] || 0;
  }
  return move;
}

// Laybacks (step 47): a side pull's flat side faces "right" (unless it says
// "left"), and your fingers pull on it, so your body belongs on the OTHER
// side. Is this body on the good side of a hand's side pull? Gives back the
// way to lean: -1 (left), 1 (right), or 0 (no side pull, or wrong side).
const laybackLean = 0.15;

// Gastons (step 48) are the other way round: you push the hold away from
// you, so your body belongs on the SAME side its flat side faces, and the
// body leans in toward the hold.
function sidePullLeanFor(hold, bodySpot) {
  const awayX = hold.side === "left" ? 1 : -1; // the good side for the body
  if (hold.type === "gaston") {
    // The good side is the other one, and the lean points at the hold.
    if ((bodySpot.x - hold.x) * awayX <= 0) {
      return awayX;
    }
    return 0;
  }
  if ((bodySpot.x - hold.x) * awayX >= 0) {
    return awayX;
  }
  return 0;
}

function laybackDirection(limbHolds, bodySpot) {
  for (const hand of ["leftHand", "rightHand"]) {
    const hold = findHold(limbHolds[hand]);
    if (hold.type === "sidepull" || hold.type === "gaston") {
      const direction = sidePullLeanFor(hold, bodySpot);
      if (direction !== 0) {
        return direction;
      }
    }
  }
  return 0;
}

// Can every limb reach its spot from a body at bodySpot?
function allLimbsReach(bodySpot, limbSpots) {
  for (const spot of limbSpots) {
    const joinY = bodySpot.y + limbJoinHeight[spot.limb];
    if (reachBetween(spot.x, spot.y, bodySpot.x, joinY) > maxLimbStretch[spot.limb] + 0.001) {
      return false;
    }
  }
  return true;
}

// How high the body wants to stand for the hands on underclings: the highest
// undercling hand plus underclingRise. null if no hand is on an undercling.
const underclingRise = 0.15; // Amy: 0.3 moved the body too much

function underclingStandUpY(limbHolds) {
  let standUpY = null;
  for (const hand of ["leftHand", "rightHand"]) {
    const hold = findHold(limbHolds[hand]);
    if (hold.type === "undercling") {
      const wanted = hold.y + underclingRise;
      if (standUpY === null || wanted > standUpY) {
        standUpY = wanted;
      }
    }
  }
  return standUpY;
}

// Where the body's real middle is right now (the spot the reach rules use,
// not the sagging drawing). While a limb is dragged, it follows the stretching
// body. main.js uses it for the position value while limbs are lifted.
const liveBodySpot = { x: 0, y: 0 };

// Where a limb that let go is, compared to the body's middle: hands out to the
// side, like balancing, and feet hanging straight down.
const freeLimbOffset = {
  leftHand: { x: -0.9, y: 0.1 },
  rightHand: { x: 0.9, y: 0.1 },
  leftFoot: { x: -0.12, y: -1.35 },
  rightFoot: { x: 0.12, y: -1.35 }
};

// How high above the floor is this flat spot, if it hangs straight down from
// the hands? (On an overhang that's lower than the same spot on the wall.)
function hangingHeight(limbHolds, spot) {
  const left = findHold(limbHolds.leftHand);
  const right = findHold(limbHolds.rightHand);
  const handsX = (left.x + right.x) / 2;
  const handsY = (left.y + right.y) / 2;
  return wallPoint(handsX, handsY, 0.35).y - (handsY - spot.y);
}

// The spot of a limb that let go, next to a body at bodySpot. Hanging feet
// bend their knees instead of going into the floor.
const lowestHangingFoot = 0.1;
function freeLimbSpot(limb, bodySpot) {
  const offset = freeLimbOffset[limb];
  const spot = { x: bodySpot.x + offset.x, y: bodySpot.y + offset.y };
  if (limb === "leftFoot" || limb === "rightFoot") {
    const tooLow = lowestHangingFoot - hangingHeight(climber, spot);
    spot.y = spot.y + Math.max(0, tooLow);
  }
  return spot;
}

// Called every frame. Limbs that let go move along with the body, and the
// climber you see stands (or hangs) straight up and down (bend.js draws it,
// using "standing").
// liftedLimbs are the limbs being dragged: those follow the mouse instead.
const standUpSpeed = 5;       // bigger = stands up faster
const oneHandOnStanding = 0.4; // with a hand on the wall, only part of the way up
function updateStanding(seconds, liftedLimbs) {
  standing.freeLimbs = limbNames.filter(function (limb) {
    return isFree(climber[limb]) && liftedLimbs.includes(limb) === false;
  });
  for (const limb of standing.freeLimbs) {
    const spot = freeLimbSpot(limb, body.position);
    limbMarkers[limb].position.set(spot.x, spot.y, 0.35);
  }
  let wanted = 0;
  if (isStanding(climber)) {
    wanted = standing.freeLimbs.length === 2 ? 1 : oneHandOnStanding;
    standing.hangsFrom = null; // standing: it turns around the feet
  } else if (isCampusing(climber)) {
    wanted = 1;
  }
  // Go a part of the way there each frame, so it's smooth.
  const part = 1 - Math.exp(-standUpSpeed * seconds);
  if (isCampusing(climber)) {
    // Hanging: it turns around the middle of the hands that hold on.
    const hands = limbSpotsFor(climber).filter(function (spot) {
      return liftedLimbs.includes(spot.limb) === false;
    });
    const middle = middleOf(hands);
    if (standing.amount === 0 || standing.hangsFrom === null) {
      standing.hangsFrom = middle;
    } else {
      standing.hangsFrom.x = standing.hangsFrom.x + (middle.x - standing.hangsFrom.x) * part;
      standing.hangsFrom.y = standing.hangsFrom.y + (middle.y - standing.hangsFrom.y) * part;
    }
  }
  standing.amount = standing.amount + (wanted - standing.amount) * part;
  if (Math.abs(wanted - standing.amount) < 0.001) {
    standing.amount = wanted;
  }
}

// Move the body, cubes, and lines so they match the climber's data.
function updateClimber() {
  const bodySpot = findBodySpot(climber);
  // Limbs that let go stay with the body, wherever it is now.
  for (const limb of limbNames) {
    if (isFree(climber[limb])) {
      const spot = freeLimbSpot(limb, bodySpot);
      climber[limb] = freeSpotId(spot.x, spot.y);
    }
  }
  liveBodySpot.x = bodySpot.x;
  liveBodySpot.y = bodySpot.y;
  body.position.set(bodySpot.x, bodySpot.y, bodyDepthFor(aLimbIsInBody(climber)));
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

// The reach rule: a set of limb holds is OK if there's a spot for the body
// where every limb is within its maxLimbStretch (arms 1.1, legs 1.2) of its
// shoulder or hip. findBodySpot looks for that spot.
// While dragging, stretchToward (part 14) already keeps the cube in reach,
// so this check only matters for a hold just past the edge.
// (maxLimbStretch is with the other climber sizes in part 9.)
function limbsNotOverstretched(limbHolds) {
  const bodySpot = findBodySpot(limbHolds);
  for (const limb of limbNames) {
    if (isFree(limbHolds[limb])) {
      continue; // not on the wall
    }
    const hold = findHold(limbHolds[limb]);
    const joinY = bodySpot.y + limbJoinHeight[limb]; // the shoulder's or hip's height
    if (reachBetween(hold.x, hold.y, bodySpot.x, joinY) > maxLimbStretch[limb] + 0.001) {
      return false; // no spot for the body works: some limb is stretched too far
    }
  }
  return true;
}

// Crossing (step 26): the left hand is normally left of the right hand.
// It may cross over to the right a little: maxHandCross when both hands are
// at the same height. The limit is a curve: the farther above or below its
// partner a limb is, the more it may cross (crossing over the top or
// underneath is easier), up to 25% more at crossCurveHeight apart.
// Feet are the same, starting from maxFootCross.
const maxHandCross = 0.5;
const maxFootCross = 0.4;
const crossCurveHeight = 1;    // how far above or below the curve stops growing
const crossCurveGrowth = 0.25; // how much more it may cross there: 25% (hands 0.625, feet 0.5)

// Each limb's partner: the limb it could cross with.
const crossPartner = {
  leftHand: "rightHand",
  rightHand: "leftHand",
  leftFoot: "rightFoot",
  rightFoot: "leftFoot"
};

// How far a limb may cross its partner, when it's "heightGap" above or
// below it. At the same height it's the normal limit; it curves outward,
// to 25% more at crossCurveHeight apart, and stays there after.
//   between = 0 at the same height, 1 at crossCurveHeight or more apart.
//   between * between makes it a curve instead of a straight slant.
function crossLimit(limb, heightGap) {
  let limit = maxFootCross;
  if (limb === "leftHand" || limb === "rightHand") {
    limit = maxHandCross;
  }
  const between = Math.min(Math.abs(heightGap) / crossCurveHeight, 1);
  return limit * (1 + crossCurveGrowth * between * between);
}

// While dragging: keep the cube from crossing its partner too far.
// Only x (sideways) changes, so the cube can still move up and down.
// Gives back true if the cube had to be moved back, false if not.
function keepFromCrossing(limb, spot) {
  if (isFree(climber[crossPartner[limb]])) {
    return false; // its partner isn't on the wall, so there's nothing to cross
  }
  const partnerHold = findHold(climber[crossPartner[limb]]);
  const limit = crossLimit(limb, spot.y - partnerHold.y);
  if (limb === "leftHand" || limb === "leftFoot") {
    // A left limb can't go more than "limit" to the right of its partner.
    if (spot.x > partnerHold.x + limit) {
      spot.x = partnerHold.x + limit;
      return true;
    }
  } else {
    // A right limb can't go more than "limit" to the left of its partner.
    if (spot.x < partnerHold.x - limit) {
      spot.x = partnerHold.x - limit;
      return true;
    }
  }
  return false;
}

// The crossing rule, checked on drop: is the dragged cube (at spot) inside
// the crossing line? The drag already stops the cube at the line, so this is
// just to be safe. We check the CUBE, not the hold, so a hold just past the
// line can still be grabbed if the stopped cube is touching it.
function cubeNotCrossedTooFar(limb, spot) {
  const testSpot = spot.clone(); // a copy, so the real cube doesn't move
  keepFromCrossing(limb, testSpot);
  // 0.001 of wiggle room for rounding, like the other rules.
  return Math.abs(testSpot.x - spot.x) < 0.001;
}

// The body is solid (step 27): hands and feet can't go inside the torso.
// For the rules the torso is a box around the body's real spot (not the
// leaning, sagging drawing): from the hips up to the shoulders, and as wide
// as the torso plus half a cube on each side.
const torsoBoxHalfWidth = torsoRadius + 0.1 * climberSize; // 0.12 + 0.08 = 0.2

// Is this spot inside the torso box of a body at bodySpot?
function insideTorsoBox(bodySpot, spot) {
  const insideSideways = Math.abs(spot.x - bodySpot.x) < torsoBoxHalfWidth;
  const insideUpDown = spot.y > bodySpot.y - limbJoinHeight.leftHand &&
                       spot.y < bodySpot.y + limbJoinHeight.leftHand; // hips to shoulders
  return insideSideways && insideUpDown;
}

// Leaning out (Amy): a hand or foot inside the torso box doesn't block the
// move. Instead the body moves out from the wall, so the limb fits between
// the body and the wall. z is the distance out from the wall.
const normalBodyDepth = 0.5;    // the body's usual distance from the wall
const leanedOutBodyDepth = 0.65; // leaned out, making room for a limb

// Is any of these spots (a list like [{ x: 1, y: 2 }, ...]) inside the
// torso box of a body at bodySpot?
function anySpotInBody(bodySpot, spots) {
  for (const spot of spots) {
    if (insideTorsoBox(bodySpot, spot)) {
      return true;
    }
  }
  return false;
}

// For a set of limb holds: is any hand or foot inside the torso box?
// (Used for the body's depth and for the "leaned out" drain.)
function aLimbIsInBody(limbHolds) {
  const spots = [];
  for (const limb of limbNames) {
    spots.push(findHold(limbHolds[limb]));
  }
  return anySpotInBody(findBodySpot(limbHolds), spots);
}

// How far out from the wall the body should be.
function bodyDepthFor(isLeanedOut) {
  if (isLeanedOut) {
    return leanedOutBodyDepth;
  }
  return normalBodyDepth;
}

// Feet stay below the head (Amy): while a foot is dragged, its cube can't go
// higher than the top of the head. We use the body's real spot (like the reach
// rules), not the leaning drawing, so the limit doesn't jump around.
// The top of the head is half the torso plus the whole head above the middle.
const headTopHeight = torsoHalfHeight + 2 * headRadius; // 0.40 + 0.21 = 0.61

// Gives back true if the cube had to be moved down.
function keepBelowHead(limb, bodySpot, spot) {
  if (limb !== "leftFoot" && limb !== "rightFoot") {
    return false; // only feet
  }
  const headTop = bodySpot.y + headTopHeight;
  if (spot.y > headTop) {
    spot.y = headTop;
    return true;
  }
  return false;
}

// Step 38: on a world strip you can't go over to the climbs next to yours.
// A cube stops a little before the edge of your lane (x = 0 is its middle).
// Gives back true if the cube had to be moved back.
const laneEdgeGap = 0.1;

function keepInLane(spot) {
  // A wall of connected panels can be any shape, so stop at its real edges.
  if (panelWallIsOn()) {
    return keepOnPanels(spot, laneEdgeGap);
  }
  const mostRight = laneRight - laneEdgeGap;
  const mostLeft = laneLeft + laneEdgeGap;
  if (spot.x > mostRight) {
    spot.x = mostRight;
    return true;
  }
  if (spot.x < mostLeft) {
    spot.x = mostLeft;
    return true;
  }
  return false;
}

// On a wall of connected panels, a cube can go out over the gaps (Amy), but not
// into the floor. If it's too low, move it up the map until it's high enough.
// Gives back true if the cube had to be moved.
const lowestCube = 0.1;
function keepAboveFloor(spot) {
  let hasMoved = false;
  for (let i = 0; i < 20; i = i + 1) {
    const tooLow = lowestCube - wallPoint(spot.x, spot.y, 0.35).y;
    if (tooLow < 0.001) {
      break; // high enough
    }
    spot.y = spot.y + tooLow;
    hasMoved = true;
  }
  return hasMoved;
}

// While you drag, does the cube have to go back to stay in your lane? (The
// grader's test climber always stays on the wall, also on connected panels.)
function keepDraggedCubeIn(spot, isOnlyATest) {
  if (panelWallIsOn() && isOnlyATest === false) {
    return keepAboveFloor(spot);
  }
  return keepInLane(spot);
}

// If a cube is farther than the limb's full length from its shoulder or hip,
// pull it back to full length. On a flat wall one pull is exactly right.
// Across a fold a pull can be a bit too small, so we pull a few more times.
// Gives back true if the cube had to be moved back.
const mostPulls = 40;
function pullIntoReach(limb, spot, bodySpot) {
  const reach = maxLimbStretch[limb];
  const joinY = bodySpot.y + limbJoinHeight[limb];
  let pulledBack = false;
  for (let i = 0; i < mostPulls; i = i + 1) {
    const distance = reachBetween(spot.x, spot.y, bodySpot.x, joinY);
    if (distance <= reach || (pulledBack && distance < reach + 0.0001)) {
      break; // in reach (with a little room for rounding)
    }
    spot.x = bodySpot.x + (spot.x - bodySpot.x) / distance * reach;
    spot.y = joinY + (spot.y - joinY) / distance * reach;
    pulledBack = true;
  }
  return pulledBack;
}

// While a limb is dragged, the body moves to where it would be if that limb
// were on the cube. If the cube is far away, the body pushes off toward it,
// so the other limbs straighten (a leg can go fully straight at 1.2).
// When the other limbs can't give any more, the cube stops: it can't go
// past its own length from the body.
// (spot is changed here, so the caller's cube spot gets pulled back too.)
// It also can't cross its partner limb too far (keepFromCrossing).
// If the cube or another limb is inside the torso box, the body leans out.
// Gives back true if the cube had to be pulled back, false if not.
// (isOnlyATest: the grader's test climber doesn't need the sagging drawing, and
// it always stays on the wall. The same for two limbs in stretchPairToward.)
function stretchToward(limb, spot, isOnlyATest = false) {
  // First, don't let the cube cross its partner too far (step 26).
  let pulledBack = keepFromCrossing(limb, spot);
  // And not out of your lane (step 38).
  if (keepDraggedCubeIn(spot, isOnlyATest)) {
    pulledBack = true;
  }

  // The other three limbs, on their holds.
  const otherSpots = [];
  for (const name of limbNames) {
    if (name !== limb && isFree(climber[name]) === false) {
      const hold = findHold(climber[name]);
      otherSpots.push({ limb: name, x: hold.x, y: hold.y });
    }
  }
  const cubeSpot = { limb: limb, x: spot.x, y: spot.y };

  // Start the body at the average of all four, then push it toward
  // the cube while keeping the other three in reach. The other three come
  // last in the list, so they always win: the body never leaves them.
  // (Standing on a slab, it starts over the feet instead, and campusing, it
  // starts hanging below the hands that hold on.)
  let bodySpot;
  if (isStanding(climber)) {
    bodySpot = standingSpot([cubeSpot].concat(otherSpots));
  } else if (isCampusing(climber)) {
    bodySpot = hangingSpot(otherSpots);
  } else {
    bodySpot = middleOf(otherSpots.concat([cubeSpot]));
  }
  fitBodyInReach(bodySpot, [cubeSpot].concat(otherSpots));
  if (isCampusing(climber)) {
    keepShouldersLow(bodySpot, otherSpots); // arms can only pull you up so far
  } else {
    keepBalanced(bodySpot, otherSpots); // no hand on? Don't tip over
  }
  // If the cube is really far, that can't fit everything. One more fit with
  // just the other three makes sure the body still reaches all of them.
  fitBodyInReach(bodySpot, otherSpots);

  // Is the cube still too far from its shoulder or hip? Pull it back to full length.
  if (pullIntoReach(limb, spot, bodySpot)) {
    pulledBack = true;
  }
  // Pulling it back toward the shoulder or hip could make it cross again,
  // so check crossing one more time.
  if (keepFromCrossing(limb, spot)) {
    pulledBack = true;
  }
  // A foot can't go higher than the top of the head.
  if (keepBelowHead(limb, bodySpot, spot)) {
    pulledBack = true;
  }

  // Is the cube or any other limb inside the torso? Then lean out from the wall.
  const leanedOut = anySpotInBody(bodySpot, otherSpots.concat([spot]));
  body.position.set(bodySpot.x, bodySpot.y, bodyDepthFor(leanedOut));
  liveBodySpot.x = bodySpot.x;
  liveBodySpot.y = bodySpot.y;
  if (isOnlyATest) {
    return pulledBack;
  }

  // Hang lower if leaning a lot. Use the cube's spot for this limb.
  const spots = holdSpotsFor(climber);
  spots[limb] = { x: spot.x, y: spot.y };
  sagBody(body, spots);
  return pulledBack;
}

// Share these with the other files.
// Are these two limbs partners for the crossing rule (both hands, or both feet)?
function areCrossPartners(limbA, limbB) {
  return crossPartner[limbA] === limbB;
}

// Step 30: two limbs dragged together (picked with Shift). Can the two cubes
// go to spotA and spotB? If yes, the body stretches toward them and this gives
// back true. If no (a cube would be out of reach, crossed too far, or a foot
// above the head), nothing moves and it gives back false, so the pair stops.
function stretchPairToward(limbA, spotA, limbB, spotB, isOnlyATest = false) {
  // The other two limbs, on their holds.
  const otherSpots = [];
  for (const name of limbNames) {
    if (name !== limbA && name !== limbB && isFree(climber[name]) === false) {
      const hold = findHold(climber[name]);
      otherSpots.push({ limb: name, x: hold.x, y: hold.y });
    }
  }
  const cubeSpots = [
    { limb: limbA, x: spotA.x, y: spotA.y },
    { limb: limbB, x: spotB.x, y: spotB.y }
  ];

  // Find the body spot, like stretchToward does: start at the average,
  // push toward the cubes, and the other two limbs always win.
  // (Standing on a slab, it starts over the feet instead, and campusing, it
  // starts hanging below the hands that hold on.)
  let bodySpot;
  if (isStanding(climber)) {
    bodySpot = standingSpot(cubeSpots.concat(otherSpots));
  } else if (isCampusing(climber)) {
    bodySpot = hangingSpot(otherSpots);
  } else {
    bodySpot = middleOf(otherSpots.concat(cubeSpots));
  }
  fitBodyInReach(bodySpot, cubeSpots.concat(otherSpots));
  if (isCampusing(climber)) {
    keepShouldersLow(bodySpot, otherSpots); // arms can only pull you up so far
  }
  fitBodyInReach(bodySpot, otherSpots);

  for (const cube of cubeSpots) {
    const spot = new THREE.Vector3(cube.x, cube.y, 0.35);

    // Out of your lane (step 38)?
    if (keepDraggedCubeIn(spot.clone(), isOnlyATest)) {
      return false;
    }

    // Can this cube reach from its shoulder or hip?
    const joinY = bodySpot.y + limbJoinHeight[cube.limb];
    if (reachBetween(cube.x, cube.y, bodySpot.x, joinY) > maxLimbStretch[cube.limb] + 0.001) {
      return false;
    }
    // Crossed too far? (Not checked between the two moving limbs: they keep
    // the same gap, so they can't cross each other any more than before.)
    const otherLimb = cube.limb === limbA ? limbB : limbA;
    if (areCrossPartners(cube.limb, otherLimb) === false &&
        cubeNotCrossedTooFar(cube.limb, spot) === false) {
      return false;
    }
    // A foot above the head?
    if (keepBelowHead(cube.limb, bodySpot, spot.clone())) {
      return false;
    }
  }

  // It all fits: move the body (leaning out if a limb is in the torso),
  // and let it hang lower if it leans a lot.
  const leanedOut = anySpotInBody(bodySpot, otherSpots.concat(cubeSpots));
  body.position.set(bodySpot.x, bodySpot.y, bodyDepthFor(leanedOut));
  liveBodySpot.x = bodySpot.x;
  liveBodySpot.y = bodySpot.y;
  const spots = holdSpotsFor(climber);
  spots[limbA] = { x: spotA.x, y: spotA.y };
  spots[limbB] = { x: spotB.x, y: spotB.y };
  sagBody(body, spots);
  return true;
}

// Show or hide the whole climber (the route maker hides it, step 36).
// The shown copies on the wall follow these (see bend.js).
function setClimberVisible(isVisible) {
  body.visible = isVisible;
  for (const limb of limbNames) {
    limbMarkers[limb].visible = isVisible;
    limbLines[limb].visible = isVisible;
    limbJoints[limb].visible = isVisible;
  }
}

export {
  climber,
  setClimberRedness,
  limbNames,
  limbColors,
  climberSize,
  torsoRadius,
  torsoMiddle,
  torsoHalfHeight,
  body,
  shownBody,
  headRadius,
  limbMarkers,
  limbLines,
  resetJointSides,
  markerList,
  bodyLeanFor,
  joinSpot,
  sagBody,
  holdSpotsFor,
  redrawLine,
  findBodySpot,
  updateClimber,
  updateStanding,
  freeLimbSpot,
  keepFromCrossing,
  keepBodySpotsIn,
  isStanding,
  isCampusing,
  hangingHeight,
  limbsNotOverstretched,
  cubeNotCrossedTooFar,
  aLimbIsInBody,
  bodyDepthFor,
  limbJoinHeight,
  limbJoinSpot,
  maxLimbStretch,
  stretchToward,
  pullIntoReach,
  stretchPairToward,
  liveBodySpot,
  sidePullLeanFor,
  areCrossPartners,
  headTopHeight,
  setClimberVisible,
  keepInLane,
  keepAboveFloor
};
