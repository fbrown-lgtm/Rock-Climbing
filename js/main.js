// Load the Three.js library (the import map in index.html says where it comes from).
import * as THREE from "three";
// Load the OrbitControls helper, which lets the mouse move the camera.
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Load the 3D world: scene, camera, renderer, lights, wall, and floor (scene.js).
import { gameArea, scene, camera, renderer } from "./scene.js";

// Load the shared values (game.route) and the list of every route (state.js).
import { game, allRoutes } from "./state.js";
// Load the holds: building them, finding one by id, and their extra costs (holds.js).
import { isWedge } from "./volumes.js";
import { buildHolds, fadeOtherHolds, findHold, holdExtraCost, wallSpotFor, freeSpotId, isFree, goodSizeOf, sizeRestBonus, grabSpotsOf, isOnBigHold, isSameHold } from "./holds.js";
import { buildWall, isOnRoundWall, ringTurnOf, wholeWallRoom, wallPoint, flatSpotFromRay, wallAngleAt, lightUpLane, panels, panelDirections, sheetAmounts, cornersAt, cornerWallLength, cornerAngleBetween, sideGap, reachBetween, cameraFacingAt, pushFromWall } from "./wall.js";
import { panelWallIsOn, isOnPanels } from "./panels.js";
import { bendEverything, fallBody, isOnTwoAngles } from "./bend.js";
import { updateShadows, turnLamp } from "./shadows.js";
import { updateSolidLimbs } from "./limbs.js";
import { setUpMaker } from "./maker.js";
import { setUpGrader } from "./grader.js";
// Load the account: saving, recording climbs, and the Account screen (account.js).
import { account, countsForNothing, recordAscent, recordTopropeAscent, recordBoulder, isCompleted, recordHighPoint, recordFall, addClimbSecond } from "./account.js";
// Load the Completions screen (tracker.js). It sets up its own buttons.
import "./tracker.js";
// Load the account code (accountcode.js): the Copy my code and Link account buttons.
import "./accountcode.js";
// Load the menu's helpers (menu.js).
import { isTyping, gameKeysAreOff, showMenuScreen, whenStartClimbPressed, whenWorldShown, whenClimbHovered } from "./menu.js";
// Load the keys (settings.js): pressedKeyIs checks if a keydown was the key
// for an action, since the player can change keys on the Settings screen.
import { pressedKeyIs, isChoosingKey, mouseSensitivity, cameraTurnsByItself } from "./settings.js";
// Sound effects (step 40).
import { playGrab, playFall, playLanding, playFinish, playRest, playRestTick, playStartClimb, playBackToMenu } from "./sounds.js";
// Load the climber: its data, 3D parts, drawing, and reach math (climber.js).
import {
  climber,
  limbNames,
  climberSize,
  torsoHalfHeight,
  body,
  shownBody,
  limbMarkers,
  resetJointSides,
  markerList,
  bodyLeanFor,
  holdSpotsFor,
  redrawLine,
  findBodySpot,
  updateClimber,
  limbsNotOverstretched,
  cubeNotCrossedTooFar,
  aLimbIsInBody,
  limbJoinHeight,
  maxLimbStretch,
  keepInLane,
  keepAboveFloor,
  setClimberVisible,
  setClimberRedness,
  stretchToward,
  stretchPairToward,
  liveBodySpot,
  sidePullLeanFor,
  areCrossPartners,
  headTopHeight,
  pullIntoReach,
  updateStanding,
  isStanding,
  isCampusing,
  hangingHeight
} from "./climber.js";
import { moveReplay, replaySpeed } from "./replay.js"; // the Watch button
import { isFallingForReal, startRealFall, moveRealFall, stopRealFall } from "./fall.js";
import { startGettingBackOn, moveGettingBackOn } from "./backon.js";
import { fallLength, lowestBody, leadFallLength, updateRope, startHanging, moveHanging, lowerToGround, hangingSpotFor, hangingSpotNow, lowerToward, stopHanging, dropAfterWin, pullRopeTight } from "./rope.js"; // the toprope (step 69)
import { startUntying, moveUntying, stopOnTheMat } from "./onthemat.js"; // what you do on the mat (Amy)
import { boulders } from "../routes/boulders.js"; // short climbs that give stamina back (Amy)
import { makeBoulderButtons, showBoulderPicker } from "./boulderpicker.js";
import { mostStamina, winStaminaBack, hitTheGround, startingStamina, canStartClimbing } from "./stamina.js"; // losing stamina when you hit the ground (step 71)
import { updateClips, clippedClips, closestClip, clipReach, clipHandDrop, whyCantClip, lastClipIsDone, clipRope, unclipAll, breakClips, setClipsGlow } from "./clips.js"; // the clips for lead climbing (step 70)

// The F key turns true fullscreen on or off (hides the browser's tabs too).
// document.fullscreenElement is null when we're NOT fullscreen.
document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "fullscreen") === false) {
    return;
  }
  if (isTyping() || isChoosingKey()) {
    return; // typing in the search box or choosing a key in Settings shouldn't go fullscreen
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

buildWall();  // build the first route's wall right away (wall.js)
updateClimber(); // and put the climber on its start holds (it needs the wall, to measure across corners)
buildHolds(); // and its holds (holds.js)

// 10. Mouse controls: drag to orbit around the climber, scroll to zoom.
//     controls.target is the point the camera circles around. It follows
//     the climber's body (see followClimber in part 18).

// While our game cursor is on (part 14), the camera controls can't handle a
// click: the browser gives an error. This listener is added BEFORE the controls,
// so it hears each click first and switches the controls off for that click.
renderer.domElement.addEventListener("pointerdown", function () {
  if (game.isInMaker || game.isInMenu) {
    return; // the route maker handles its own clicks (maker.js), and the menu has no game cursor
  }
  if (cursorIsOn) {
    controls.enabled = false;
  }
});

const controls = new OrbitControls(camera, renderer.domElement);
// The camera may go a bit below the climber (step 35: to look up under an
// overhang), but never under the floor (see keepCameraAboveFloor).
controls.maxPolarAngle = Math.PI * 0.85;
const cameraFloorHeight = 0.3; // the lowest the camera can go
const cameraWallGap = 0.4;     // the closest the camera can get to the front of a panel
controls.minDistance = 3;              // closest zoom
const farthestZoom = 20;
controls.maxDistance = farthestZoom;   // (the menu goes farther back for tall walls)
controls.enablePan = false;            // no sliding sideways, because the camera stays on the climber

const cameraDistance = 6;  // how far in front of the climber the camera starts
const followSpeed = 5;     // how quickly the camera glides after the climber (bigger = faster)
const farthestBehindFall = 1.5; // in a fall, the camera is never more than this many meters behind the climber

// Put the camera straight in front of the climber, looking at them.
// (It uses the body you SEE on the bent wall, step 34.) Step 35: "in front"
// means straight out from the panel the body is on, so on an overhang the
// camera looks up at you, and on a slab it looks down a little.
// Which way the camera last turned to face: tilt is how much that wall leans,
// and turn is how far round it's turned (at a corner, step 49).
let cameraFacing = { tilt: 0, turn: 0 };

// The direction straight out from a panel tipped by "tilt" (like wallPoint's).
// Step 44 (Amy): on a very steep roof, straight out points almost at the
// floor, and the camera got stuck down there. So the camera never tips
// more than maxCameraTilt, even if the panel does.
const maxCameraTilt = 45 * Math.PI / 180;

function outFromPanel(tilt, turn = 0) {
  const cameraTilt = keepBetween(tilt, -maxCameraTilt, maxCameraTilt);
  // Step 49: at a corner, "out" is turned round toward the left by turn.
  const level = Math.cos(cameraTilt); // how much of the arrow is level (the rest is up or down)
  return new THREE.Vector3(-Math.sin(turn) * level, -Math.sin(cameraTilt), Math.cos(turn) * level);
}

// Step 49: which way the camera faces at corners. Only a few choices, so
// it doesn't keep swinging while you move: straight at the wall you're on,
// or (near a fold) right into that corner, halfway between its two walls.
const cornerCameraGap = 0.4; // "near a fold" = closer than this
function cameraTurnFor(x, y) {
  for (const corner of cornersAt(y)) { // the corners of the panel you're on (Amy)
    if (Math.abs(x - corner.x) < cornerCameraGap) {
      return corner.turn / 2;
    }
    if ((x - corner.x) * corner.direction > 0) {
      return corner.turn; // past the fold: face that wall
    }
  }
  return 0;
}

// What the climber is doing after a win on a rope (part 19b): "nothing", "at the top", "going down"
// or "on the mat". (It's up here because the camera needs it as soon as the page opens.)
let afterWin = "nothing";

// Which way the camera should face to look straight at the wall the body is on.
function facingAtBody() {
  // After a win you get lowered to the start, so then it's the wall down there.
  const spot = isDownAfterWin() ? findBodySpot(game.route.startPositions) : body.position;
  const facing = cameraFacingAt(spot.x, spot.y);
  if (facing.turn === null) { // an older wall: its turn comes from its corners
    facing.turn = cameraTurnFor(spot.x, spot.y);
  }
  return facing;
}

// Is this spot inside or behind a wall (or too close to one)? It asks
// keepCameraInFrontOfWall to push a copy of the spot: if the copy moved, a
// wall is in the way.
function wallIsInTheWay(spot) {
  const pushed = spot.clone();
  keepCameraInFrontOfWall(pushed);
  return pushed.distanceTo(spot) > 0.001;
}

// Where should the camera go to face the wall the climber is on? Straight out
// from it. But in a narrow corner the other wall can be in the way there, and
// then it turns a bit less, 5% at a time, toward the open side (turn 0 looks
// straight at the middle wall), until no wall is in the way.
const cameraTurnTries = 20; // 20 tries of 5% each
function openCameraSpot(distance) {
  const spot = new THREE.Vector3();
  for (let i = cameraTurnTries; i >= 0; i = i - 1) {
    const turn = cameraFacing.turn * i / cameraTurnTries;
    spot.copy(controls.target).addScaledVector(outFromPanel(cameraFacing.tilt, turn), distance);
    spot.y = Math.max(spot.y, cameraFloorHeight); // not under the floor
    if (wallIsInTheWay(spot) === false) {
      return spot;
    }
  }
  // Every try was blocked (like under a low roof): push the last one out.
  keepCameraAboveFloor(spot);
  return spot;
}

function placeCameraInFront() {
  bendEverything(); // so the shown body is in the right place first
  if (game.route.cameraStaysStill) {
    cameraFacing = { tilt: 0, turn: 0 }; // look straight at the whole climb, not at one side of it
  } else {
    cameraFacing = facingAtBody();
  }
  cameraSwing = null;
  newWallSeconds = 0;
  keptDistance = cameraDistance;
  playerZoomed = false;
  controls.target.copy(shownBody.position);
  camera.position.copy(openCameraSpot(cameraDistance));
  controls.update();
}

// The gentle camera (Amy): it always follows the climber, but it only turns
// when the wall really changes direction, and then it turns slowly.
const smallestSwing = 20 * Math.PI / 180; // a wall that faces less than 20 degrees away doesn't count
const swingWait = 0.5;                    // seconds on the new wall before the camera starts to turn
const swingSpeed = 45 * Math.PI / 180;    // how far it turns in a second (so 90 degrees takes 2 seconds)
const shortestSwing = 0.8;                // but even a small turn takes this many seconds

let cameraSwing = null;     // the turn that's going on now (null = none), see startSwing
let newWallSeconds = 0;     // how long the body has been on a really different wall
let keptDistance = cameraDistance; // how far away the camera should be: only you change it, by zooming
let playerZoomed = false;   // did you zoom since the last turn?

renderer.domElement.addEventListener("wheel", function () {
  playerZoomed = true;
});

// Should the camera never turn by itself (Amy)? Some climbs ask for that
// (cameraStaysStill in the route's file), and Settings can turn it off for every climb.
function cameraStaysStill() {
  return game.route.cameraStaysStill === true || cameraTurnsByItself === false;
}

// Called every frame (by followClimber).
function swingCameraGently(seconds) {
  if (cameraStaysStill()) {
    cameraSwing = null;
    newWallSeconds = 0;
    return;
  }
  // Hands and feet on walls that face different ways (Amy): the camera waits until
  // they're all on the new wall. A turn that already began waits too, then goes on.
  if (isOnTwoAngles() && isDownAfterWin() === false) {
    newWallSeconds = 0;
    return;
  }
  // Has the body been on a really different wall for long enough? (Crossing a
  // fold and coming straight back sets the clock back to 0.)
  const facing = facingAtBody();
  const change = outFromPanel(facing.tilt, facing.turn).angleTo(outFromPanel(cameraFacing.tilt, cameraFacing.turn));
  if (isDropping || isFlying || change < smallestSwing) {
    newWallSeconds = 0; // (falling or jumping past a wall doesn't count)
  } else {
    newWallSeconds = newWallSeconds + seconds;
  }
  if (newWallSeconds >= swingWait) {
    newWallSeconds = 0;
    cameraFacing = facing;
    startSwing();
  }
  if (cameraSwing !== null) {
    moveSwing(seconds);
  }
}

// Work out a turn: where the camera is now, and where it's going, both as
// arrows from the climber. (openCameraSpot only picks spots it can reach.)
function startSwing() {
  const from = camera.position.clone().sub(controls.target);
  if (playerZoomed) {
    keptDistance = from.length();
    playerZoomed = false;
  }
  const to = openCameraSpot(keptDistance).sub(controls.target);
  const angle = from.angleTo(to);
  cameraSwing = {
    from: from,
    to: to,
    secondsDone: 0,
    secondsLong: Math.max(shortestSwing, angle / swingSpeed)
  };
}

// Do the next bit of the turn.
function moveSwing(seconds) {
  cameraSwing.secondsDone = cameraSwing.secondsDone + seconds;
  const part = Math.min(1, cameraSwing.secondsDone / cameraSwing.secondsLong);
  const smooth = part * part * (3 - 2 * part); // starts slowly and stops slowly

  // Turn the arrow round, like the hand of a clock. (Going in a straight line
  // instead would cut the corner and bring the camera closer to the climber.)
  const fromDirection = cameraSwing.from.clone().normalize();
  const toDirection = cameraSwing.to.clone().normalize();
  const wholeTurn = new THREE.Quaternion().setFromUnitVectors(fromDirection, toDirection);
  const partOfTurn = new THREE.Quaternion().slerp(wholeTurn, smooth); // starts as "no turn"
  const direction = fromDirection.applyQuaternion(partOfTurn);
  const distance = cameraSwing.from.length() + (cameraSwing.to.length() - cameraSwing.from.length()) * smooth;
  camera.position.copy(controls.target).addScaledVector(direction, distance);

  if (part === 1) {
    cameraSwing = null; // done
  }
}

// You're turning the camera yourself, so the automatic turn stops. Your view
// stays until the body gets to a wall that's really different from this one.
function playerTurnsCamera() {
  cameraSwing = null;
  newWallSeconds = 0;
  cameraFacing = facingAtBody();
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

  statusText.textContent = limbLabels[limb];
}

// Tell each button to call selectLimb with its own limb when clicked.
for (const limb of limbNames) {
  const button = document.getElementById("button-" + limb);
  button.addEventListener("click", function () {
    if (isHanging) {
      getBackOn(); // hanging on the rope (part 17c)
      return;
    }
    selectLimb(limb);
  });
}

// Number keys also pick a limb: at the start 1 = left hand, 2 = right hand,
// 3 = left foot, 4 = right foot (they can be changed in Settings).
// Any other key is ignored.

// Which limb's key is this? Gives back the limb's name, or undefined if none.
// (The limb names are also their ids in settings.js.)
function limbForKey(event) {
  for (const limb of limbNames) {
    if (pressedKeyIs(event, limb)) {
      return limb;
    }
  }
  return undefined;
}

document.addEventListener("keydown", function (event) {
  const limb = limbForKey(event);
  if (limb === undefined) {
    return; // not one of our keys
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return; // holding the key down sends it again and again, so ignore the extras
  }
  if (isHanging) {
    getBackOn(); // hanging on the rope: any limb's key puts you back on the wall (part 17c)
    return;
  }
  if (isFalling || isFinished) {
    return; // no choosing limbs while falling or on the finish screen
  }
  // Shift + a limb's key while holding another limb: pick it too (step 30).
  if (event.shiftKey && draggingLimb !== null && limb !== draggingLimb) {
    addSecondLimb(limb);
    return;
  }
  selectLimb(limb);

  // With our game cursor on, the key also picks the limb up (see part 14).
  if (cursorIsOn && isResting === false) {
    pickUpWithKey(limb);
  }
});

// 13. Stamina. The climber starts with full stamina and loses some
//     every second and with every move.
//     (mostStamina, the most you can have on this climb, is in stamina.js.)
let stamina = mostStamina();
const normalMoveCost = 4;    // stamina used by a normal move
const longMoveCost = 6;      // stamina used by a long move
const longMoveDistance = 1.1; // a move is "long" if the limb travels farther than this
const drainTime = 1000;       // the drain timer ticks every 1000 milliseconds (once a second)
const drainSpeedUpTime = 75;  // every 75 seconds of climbing, the drain goes up by 1 per second

const staminaText = document.getElementById("stamina-text");
const staminaFill = document.getElementById("stamina-fill");

// Redraw the stamina bar so it matches the stamina number.
function updateStaminaBar() {
  const percent = (stamina / mostStamina()) * 100; // how full the bar is
  staminaFill.style.width = percent + "%";
  // Stamina can have a half (from the 0.5 "leaned out" drain), so round it
  // up for the screen: 0.5 shows as 1, so it only shows 0 when you are out.
  staminaText.textContent = "Stamina: " + Math.ceil(stamina);

  // Change the bar's color when stamina gets low.
  // Red is checked first, because 15% is also "40 or less".
  if (percent <= 20) {
    staminaFill.style.backgroundColor = "red";
  } else if (percent <= 40) {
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
let drainStartTime = null; // when the drain last started slow (after a toprope fall it starts slow again)

// How much stamina the timer takes each second right now (the base drain):
// 1 for the first 75 seconds, 2 for the next 75, then 3, and so on.
// Math.floor rounds down, so 80 seconds / 75 = 1.06... becomes 1.
const drainText = document.getElementById("drain-text");

function baseDrain() {
  if (drainStartTime === null) {
    return 1; // the climb hasn't started yet
  }
  const secondsClimbing = (Date.now() - drainStartTime) / 1000;
  return 1 + Math.floor(secondsClimbing / drainSpeedUpTime);
}

// A hard position drains more (step 24). It's checked from the holds the
// limbs are on, so it changes after each move.
//   Stretched: if 2 or more limbs are past 80% of their full length, +1.
//   Leaning: past 30 degrees +1, past 60 degrees +2.
const stretchedPart = 0.8;     // 80% of a limb's full length
const stretchedLimbsNeeded = 2; // how many limbs must be that stretched
const leanForPlusOne = 30;     // degrees
const leanForPlusTwo = 60;     // degrees

// Gives back the extra drain and the reasons for it, like
// { extra: 2, reasons: ["stretched", "leaning"] }.
const campusDrain = 3;      // extra drain with both feet off the wall
const leanedOutDrain = 0.5; // extra drain while the body leans out from the wall

function positionDrain() {
  let extra = 0;
  const reasons = [];

  // The wall's angle where the body is (step 35, Amy's numbers).
  const band = wallBandAt(findBodySpot(climber));
  if (band.drain !== 0) {
    extra = extra + band.drain;
    reasons.push(band.name);
  }

  // Stretch: how far each limb is from its shoulder or hip, using the body's
  // real spot (the same one the reach rule uses, not the sagged drawing).
  const bodySpot = findBodySpot(climber);
  let stretchedLimbs = 0;
  for (const limb of limbNames) {
    // Standing on a slab (Amy): a free hand isn't stretched, and straight legs
    // are how you stand, so they don't make it harder.
    // Campusing (Amy), a free foot isn't stretched either, and straight arms are
    // how you hang (that already has its own drain, below).
    if (isFree(climber[limb]) || isStanding(climber) && isHandLimb(limb) === false || isCampusing(climber)) {
      continue;
    }
    const hold = findHold(climber[limb]);
    const distance = reachBetween(hold.x, hold.y, bodySpot.x, bodySpot.y + limbJoinHeight[limb]);
    if (distance > stretchedPart * maxLimbStretch[limb]) {
      stretchedLimbs = stretchedLimbs + 1;
    }
  }
  if (stretchedLimbs >= stretchedLimbsNeeded) {
    extra = extra + 1;
    reasons.push("stretched");
  }

  // Lean: the same lean you see on the screen, in degrees (180 degrees = PI).
  const leanDegrees = Math.abs(bodyLeanFor(holdSpotsFor(climber))) * 180 / Math.PI;
  if (leanDegrees > leanForPlusTwo) {
    extra = extra + 2;
    reasons.push("leaning a lot");
  } else if (leanDegrees > leanForPlusOne) {
    extra = extra + 1;
    reasons.push("leaning");
  }

  // Leaned out (Amy): a hand or foot inside the torso box pushes the body
  // out from the wall, which is tiring: +0.5.
  if (aLimbIsInBody(climber)) {
    extra = extra + leanedOutDrain;
    reasons.push("leaned out");
  }

  // Campusing (Amy): with both feet off, your arms do all the work.
  if (isCampusing(climber)) {
    extra = extra + campusDrain;
    reasons.push("campusing");
  }

  return { extra: extra, reasons: reasons };
}

// The whole drain: the base drain plus the extra for a hard position.
// (A slab takes 1 off, but the drain never goes below 0.)
function drainPerSecond() {
  return Math.max(0, baseDrain() + positionDrain().extra);
}

// Step 35 (Amy): how steep the wall is changes the drain and the position
// value. Angles in degrees: below 0 is a slab, above 0 is an overhang.
// A band counts from its "from" angle up to (not including) its "to" angle.
// (Slabs steeper than 45 degrees count like the 25 to 45 degree band.)
const wallAngleBands = [
  { from: -90, to: -25, drain: -2, position: 4, name: "steep slab" },
  { from: -25, to: -10, drain: -1, position: 3, name: "slab" },
  { from: -10, to: 15, drain: 0, position: 0, name: "" }, // about straight: no change
  { from: 15, to: 35, drain: 1, position: -2, name: "overhang" },
  { from: 35, to: 50, drain: 3, position: -4, name: "steep overhang" },
  { from: 50, to: 91, drain: 5, position: -6, name: "very steep overhang" }
];

// The wall's angle at this flat spot, in whole degrees. Rounded, because the
// computer can work out 15 degrees as 14.9999, which would miss the 15 band.
function wallDegreesAt(spot) {
  return Math.round(wallAngleAt(spot.x, spot.y) * 180 / Math.PI);
}

// Which band is the wall in at this flat spot (where the body is)?
function wallBandAt(spot) {
  const degrees = wallDegreesAt(spot);
  for (const band of wallAngleBands) {
    if (degrees >= band.from && degrees < band.to) {
      return band;
    }
  }
  return wallAngleBands[2]; // shouldn't happen: treat it as straight
}

// Show the drain on the HUD, with the reasons for any extra,
// like "Drain: 3/s (stretched, leaning)".
function updateDrainText() {
  const position = positionDrain();
  let text = "Drain: " + drainPerSecond() + "/s";
  if (position.reasons.length > 0) {
    text = text + " (" + position.reasons.join(", ") + ")";
  }
  drainText.textContent = text;
}

// Start the timer, but only the first time this is called.
function startStaminaTimer() {
  if (staminaTimer !== null) {
    return; // already running
  }
  drainStartTime = Date.now();
  if (climbStartTime === null) {
    climbStartTime = Date.now(); // the climb starts with the first move
  }
  staminaTimer = setInterval(function () {
    addClimbSecond(); // one more second of climbing for the account (part 20)
    updateDrainText();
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
    fallAndCount("You fell!");
    return;
  }
  updateStaminaBar();
}

let brokenText = ""; // what to say if clips broke in this fall

// A real fall (out of stamina, or a position too bad to hold): count it in
// the account, then fall and start again from the ground. On a toprope, or on lead
// above a clip, the rope catches you instead (part 17c).
function fallAndCount(startMessage) {
  clearInterval(staminaTimer); // no more draining while falling
  recordFall(); // count it in the account (part 20)

  // On lead, the clip that should catch you can break (clips.js). Then the next one
  // down has to catch you, so you fall farther, or even to the ground.
  brokenText = "";
  if (game.rope === "lead" && isFalling === false && ropeWillCatch()) {
    const broken = breakClips();
    if (broken === 1) {
      brokenText = "Top clip broke! ";
    } else if (broken === 2) {
      brokenText = "Top 2 clips broke! ";
    }
  }

  if (ropeWillCatch()) {
    fallOnRope(brokenText + startMessage);
  } else if (brokenText !== "") {
    fall(brokenText + startMessage, "You hit the ground!");
    fallEndMessage = brokenText + fallEndMessage;
  } else if (clippedClips.length > 0) {
    fall(startMessage, "You hit the ground! Last clip too low");
  } else {
    fall(startMessage, "You fell!");
  }
}

// The position value: you can hold a position that scores fallScore, but not a
// lower one (Amy: was -3, so you fell at -4).
const fallScore = -2;

// Is this position (four limb holds) too bad to hold on?
function positionTooLow(limbHolds) {
  return restScore(limbHolds) < fallScore;
}

// The limbs in the air right now (picked up, being dragged), as a list.
function liftedLimbs() {
  const limbs = [];
  for (const limb of limbNames) {
    // Picked up, or still in the air from a jump (step 31).
    if (limb === draggingLimb || limb === secondLimb || limbInAir[limb]) {
      limbs.push(limb);
    }
  }
  return limbs;
}

// Holding on with a limb in the air: if the position (without that limb) is
// below fallScore for liftedFallTime, you can't hold on and fall.
const liftedFallTime = 1500; // milliseconds (1.5 seconds: enough to put the limb back, Amy)
const instantFallScore = -7; // below this (-8 or worse), you fall right away
let tooLowSince = null;      // when the position got too low (null = it's fine)

// Called every frame by the animation loop.
function checkLiftedPosition() {
  if (isFalling || isFinished) {
    tooLowSince = null;
    return;
  }
  if (isInJump) {
    // Jumping (step 31): no position check while flying, or for
    // jumpCatchGraceTime after the first limb catches a hold.
    if (isFlying || Date.now() - firstCatchTime < jumpCatchGraceTime) {
      tooLowSince = null;
      return;
    }
  } else if (draggingLimb === null) {
    tooLowSince = null; // nothing in the air, so nothing to slip from
    return;
  }
  const score = restScore(climber, liftedLimbs());

  // Way too low: no waiting, you fall right away.
  if (score < instantFallScore) {
    tooLowSince = null;
    stopDragging();
    refreshClimber(); // the cubes go back where they belong before the fall
    fallAndCount("You fell!");
    return;
  }

  if (score >= fallScore) {
    if (tooLowSince !== null) {
      statusText.textContent = "Holding on";
    }
    tooLowSince = null;
    return;
  }
  // Too low. Start counting, or fall once it's been too long.
  if (tooLowSince === null) {
    tooLowSince = Date.now();
    statusText.textContent = "Slipping! Put it down fast";
  } else if (Date.now() - tooLowSince >= liftedFallTime) {
    tooLowSince = null;
    stopDragging();
    refreshClimber(); // the cubes go back where they belong before the fall
    fallAndCount("You fell!");
  }
}

// Turn the climber red while the position is too low (Amy): not red at all when
// the slipping starts, and completely red when liftedFallTime is over.
// Called every frame, right after checkLiftedPosition.
function updateSlipWarning() {
  if (tooLowSince === null) {
    setClimberRedness(0); // holding on fine: the normal colors
    return;
  }
  const timeSlipping = Date.now() - tooLowSince;
  setClimberRedness(Math.min(timeSlipping / liftedFallTime, 1));
}

// Is this a long move? (The limb travels farther than longMoveDistance.)
function isLongMove(limb, hold) {
  const oldHold = findHold(climber[limb]);
  const travel = reachBetween(hold.x, hold.y, oldHold.x, oldHold.y); // straight across folds (Amy)
  return travel > longMoveDistance;
}

// How much stamina would it cost to move this limb to this hold?
// Normal or long move, plus the extra for the hold's type (or half, for bare wall).
function moveCost(limb, hold) {
  let cost = normalMoveCost;
  if (isLongMove(limb, hold)) {
    cost = longMoveCost;
  }
  let campusExtra = 0;
  if (isCampusing(climber) && isHandLimb(limb)) {
    campusExtra = campusMoveCost; // pulling up with no feet (Amy)
  }
  if (hold.kind === "wall") {
    return cost / 2 + campusExtra; // moving onto the bare wall costs half (Amy): 2, or 3 for a long move
  }
  return cost + holdExtraCost[hold.type] + campusExtra;
}
const campusMoveCost = 2; // how much more a hand move costs with both feet off

// 14. Dragging a limb: press on a limb's cube, move the mouse, and let go on a hold.
//     A Raycaster shoots an invisible "laser" from the camera through the
//     mouse point, and tells us what it hits.
const raycaster = new THREE.Raycaster();
const mousePoint = new THREE.Vector2();

// An invisible sheet just in front of the wall, 0.35 out (where the cubes are).
// It bends with the wall (step 34). While dragging, the cube goes wherever
// the laser hits this sheet. dragPoint is that spot on the FLAT wall.
const dragSheetDepth = 0.35;
const dragPoint = new THREE.Vector3();

// Where a flat spot (like a cube's) shows up on the screen. wallPoint puts it
// on the real bent wall, then project() turns that 3D spot into numbers from
// -1 to 1 across the camera's view.
function screenSpotOf(flatSpot) {
  return wallPoint(flatSpot.x, flatSpot.y, flatSpot.z).project(camera);
}

// Which limb is being dragged right now (null = none).
let draggingLimb = null;

// true if the limb was picked up with a number key. Then it follows the mouse
// without holding the button, and the next click drops it.
let pickedUpWithKey = false;

// Step 30: a second limb, picked with Shift while holding the first (null = none).
// Its cube moves with the first one, keeping the gap the cubes had when it was picked (secondOffset).
let secondLimb = null;
const secondOffset = new THREE.Vector3();

// Stop dragging: no limb (or limbs) in the air any more.
// Every cube goes back to normal size except the selected one.
function stopDragging() {
  draggingLimb = null;
  secondLimb = null;
  pickedUpWithKey = false;
  for (const limb of limbNames) {
    if (limb !== selectedLimb) {
      limbMarkers[limb].scale.set(1, 1, 1);
    }
  }
}

// Shift + a limb's key (or Shift + click on its cube) while holding a limb:
// that limb joins in, and both move together.
function addSecondLimb(limb) {
  if (isInJump) {
    return; // no picking two limbs in the middle of a jump
  }
  // Shift + the second limb's key again: put just that one back.
  if (secondLimb === limb) {
    putSecondLimbBack();
    statusText.textContent = limbLabels[limb] + " put back";
    return;
  }
  // A different second limb was picked before? It goes back first.
  if (secondLimb !== null) {
    putSecondLimbBack();
  }
  // Something has to keep holding on, if hands or feet let go already.
  const stillHolding = limbNames.filter(function (name) {
    return name !== limb && name !== draggingLimb && isFree(climber[name]) === false;
  });
  if (stillHolding.length === 0) {
    statusText.textContent = "Nothing else is holding on";
    return;
  }
  secondLimb = limb;
  // Lock the gap between the two cubes, right where they are now. The second
  // cube stays this far from the first one while dragging, always.
  // (With Shift + click the first cube is sitting on the second one, so the
  // gap is about zero and they move stacked together.)
  secondOffset.subVectors(limbMarkers[limb].position, limbMarkers[draggingLimb].position);
  limbMarkers[limb].scale.set(1.6, 1.6, 1.6); // bigger, so you can see both are picked
  showPickedUp(limbLabels[draggingLimb] + " + " + limbLabels[limb].toLowerCase());
}

// Say which limb you picked up, with a small "(Click to drop)" after it (Amy).
function showPickedUp(limbText) {
  const hint = document.createElement("span");
  hint.className = "small-hint"; // the small size is in style.css
  hint.textContent = " (Click to drop)";
  statusText.textContent = limbText; // this takes the old hint away too
  statusText.appendChild(hint);
}

// Put the second limb's cube back on its hold.
function putSecondLimbBack() {
  const hold = findHold(climber[secondLimb]);
  limbMarkers[secondLimb].position.set(hold.x, hold.y, 0.35);
  limbMarkers[secondLimb].scale.set(1, 1, 1);
  secondLimb = null;
}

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
  playerTurnsCamera(); // the automatic turn stops
  const spotBefore = camera.position.clone();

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
  // Turned into a wall? Stay where it was. (Being pushed out of the wall could
  // throw the camera round the other way.)
  if (wallIsInTheWay(camera.position)) {
    camera.position.copy(spotBefore);
  }
  keepCameraAboveFloor();
  camera.lookAt(controls.target);
}

// The camera can't go under the floor. (spot is the camera, unless we're
// checking a spot the camera wants to move to.)
function keepCameraAboveFloor(spot = camera.position) {
  if (spot.y < cameraFloorHeight) {
    spot.y = cameraFloorHeight;
  }
  keepCameraInFrontOfWall(spot);
}

// Amy: under a steep roof, turning the camera up took it through the roof
// to the back of the wall, where you only see the wall and seem stuck. So
// the camera can't go behind any panel: if it's in line with a panel and
// less than cameraWallGap in front of it (or anywhere behind it), it's pushed out.

function keepCameraInFrontOfWall(spot) {
  if (panelWallIsOn()) {
    const push = pushFromWall(spot, cameraWallGap, Infinity);
    if (push !== null) {
      spot.add(push);
    }
    return;
  }
  for (const panel of panels) {
    const up = new THREE.Vector3(0, Math.cos(panel.tilt), Math.sin(panel.tilt));
    const outward = new THREE.Vector3(0, -Math.sin(panel.tilt), Math.cos(panel.tilt));
    const fromCorner = new THREE.Vector3(0, spot.y - panel.frontY, spot.z - panel.frontZ);
    const upAmount = fromCorner.dot(up);
    const outAmount = fromCorner.dot(outward);
    const isInLine = upAmount >= 0 && upAmount <= panel.height;
    if (isInLine && outAmount < cameraWallGap) {
      spot.addScaledVector(outward, cameraWallGap - outAmount);
    }
  }
  // Step 49: the wall past each corner's fold is a wall too.
  for (const panel of panels) {
    for (const corner of panel.corners) { // each panel has its own (Amy)
      const turned = panelDirections(panel, corner.turn);
      const foldBottom = new THREE.Vector3(corner.x, panel.frontY, panel.frontZ);
      const amounts = sheetAmounts(spot.clone().sub(foldBottom), turned);
      const upAmount = amounts.up;
      const pastFold = amounts.side * corner.direction; // away from the middle wall
      const outAmount = amounts.out;
      // (The turned wall only goes as far as the lane's edge.)
      const isInLine = upAmount >= 0 && upAmount <= panel.height && pastFold >= 0 && pastFold <= cornerWallLength(corner);
      if (isInLine && outAmount < cameraWallGap) {
        spot.addScaledVector(turned.out, cameraWallGap - outAmount);
      }
    }
  }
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
    statusText.textContent = "Esc: mouse back";
  } else {
    cursorIsOn = false;
    isTurningCamera = false;
    gameCursor.style.display = "none";
    controls.enabled = true;
    // If a limb was being dragged, put it back on its hold.
    if (draggingLimb !== null) {
      stopDragging();
      refreshClimber();
    }
    if (isFinished === false) {
      statusText.textContent = "Click the game to play";
    }
  }
});

// The browser can say no, for example if you click again right after pressing Esc.
document.addEventListener("pointerlockerror", function () {
  statusText.textContent = "Wait a second, then click again";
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

// Give this function a spot on the wall, and it gives back the hold you'd grab
// there, or null if there's none. You grab a hold if the spot is within 0.3
// units of where you hold it, or anywhere on a big hold's shape (Amy). A big
// wide hold has three spots to grab, and you get the closest one.
function findClosestHold(x, y) {
  let closestHold = null;
  let closestDistance = Infinity;
  for (const hold of game.route.holds) {
    const isOnIt = isOnBigHold(hold, x, y);
    for (const grabSpot of grabSpotsOf(hold)) {
      const dx = grabSpot.x - x;
      const dy = grabSpot.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if ((distance < 0.3 || isOnIt) && distance < closestDistance) {
        closestHold = grabSpot;
        closestDistance = distance;
      }
    }
  }
  return closestHold;
}

// Where would this limb go if it were dropped here? The closest hold, or if
// there's none, the bare wall (Amy). A limb already on the bare wall close by
// stays on its own spot, so a tiny wiggle isn't a new move.
function findSpotFor(limb, x, y) {
  const hold = findClosestHold(x, y);
  if (hold !== null) {
    return hold;
  }
  const ownSpot = findHold(climber[limb]);
  const dx = ownSpot.x - x;
  const dy = ownSpot.y - y;
  if (ownSpot.kind === "wall" && Math.sqrt(dx * dx + dy * dy) < 0.3) {
    return ownSpot;
  }
  return wallSpotFor(x, y);
}

// A name for a hold in messages: its type, like "jug", or "bare wall".
function holdName(hold) {
  if (hold.kind === "wall") {
    return "bare wall";
  }
  return hold.type;
}

// The feet rule: no foot can be higher than the higher hand.
// A foot at exactly the same height as the higher hand is OK.
// Are both feet low enough for these limb holds? Returns true or false.
function feetAreLowEnough(limbHolds) {
  if (isStanding(limbHolds)) {
    return true; // a hand is off the wall: whyFeetTooHigh checks the feet instead
  }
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

// Feet and the lower hand (step 44, Amy): a foot can't go higher than your
// LOWER hand, also when it shares a hold with your other hand (Amy, 2026-12-31).
// It CAN share the lower hand's hold, but only while the body is close to
// straight up (the feet-to-hands line leans matchLeanLimit or less).
// Gives back "" if the feet are OK, or the message that says why not.
const matchLeanLimit = 15; // degrees

function whyFeetTooHigh(limbHolds) {
  const leftHandHold = findHold(limbHolds.leftHand);
  const rightHandHold = findHold(limbHolds.rightHand);
  // Step 46 (Amy): a hand on an undercling doesn't count as the lower hand,
  // so the feet can step up under it (see lowerHandForFeet).
  const lowerHandY = lowerHandForFeet([leftHandHold, rightHandHold], findBodySpot(limbHolds));
  const handHeights = [leftHandHold, rightHandHold].filter(function (hand) {
    return hand.type !== "free"; // a hand that let go doesn't count
  }).map(function (hand) {
    return hand.y;
  });
  const lowestHandY = Math.min(...handHeights);
  const leanDegrees = Math.abs(bodyLeanFor(holdSpotsFor(limbHolds))) * 180 / Math.PI;

  for (const foot of [limbHolds.leftFoot, limbHolds.rightFoot]) {
    if (isFree(foot)) {
      continue; // not on the wall
    }
    const footHold = findHold(foot);
    if (footHold.y > lowerHandY + 0.001) {
      return "Foot too high";
    }
    const onHandHold = isSameHold(foot, limbHolds.leftHand) || isSameHold(foot, limbHolds.rightHand);
    // For sharing a hold, a hand on an undercling counts too.
    if (onHandHold && footHold.y > lowestHandY + 0.001) {
      return "Feet can't share your higher hand's hold";
    }
    // A rail (step 48) is wide enough to share at any lean.
    if (onHandHold && footHold.type !== "rail") {
      if (leanDegrees > matchLeanLimit) {
        return "Leaning too much to share that hold";
      }
    }
  }
  return "";
}

// The height the feet are measured against (step 46): the lower hand, but
// a hand on an undercling doesn't count, since you stand up into it, and
// neither does a hand that let go. With no
// other hand, it's the hips.
function lowerHandForFeet(hands, bodySpot) {
  let lowerHandY = null;
  for (const hand of hands) {
    if (hand.type !== "undercling" && hand.type !== "free" && (lowerHandY === null || hand.y < lowerHandY)) {
      lowerHandY = hand.y;
    }
  }
  if (lowerHandY === null) {
    lowerHandY = bodySpot.y + limbJoinHeight.leftFoot; // the hips
  }
  return lowerHandY;
}

// Nothing under the floor (step 44, Amy): no hand or foot below the floor,
// and the bottom of the body (half the torso below its middle) not in it.
function whyUnderFloor(limbHolds) {
  for (const limb of limbNames) {
    if (isFree(limbHolds[limb]) === false && findHold(limbHolds[limb]).y < 0) {
      return "That's under the floor";
    }
  }
  const bodySpot = findBodySpot(limbHolds);
  let bodyHeight = bodySpot.y;
  if (isCampusing(limbHolds)) {
    bodyHeight = hangingHeight(limbHolds, bodySpot); // it hangs straight down
  }
  if (bodyHeight - torsoHalfHeight < 0) {
    return "Too close to the floor";
  }
  return "";
}

// No splits (step 44, Amy): the feet can be at most this far apart sideways
// (straight across, in a corner).
const maxFeetApart = 1.8;

function feetTooFarApart(limbHolds) {
  if (isFree(limbHolds.leftFoot) || isFree(limbHolds.rightFoot)) {
    return false; // a foot that let go just hangs
  }
  const leftFootHold = findHold(limbHolds.leftFoot);
  const rightFootHold = findHold(limbHolds.rightFoot);
  return Math.abs(sideGap(leftFootHold.x, rightFootHold.x, leftFootHold.y)) > maxFeetApart;
}

// How many limbs are on real holds (the bare wall doesn't count)?
// Amy (step 44): with only one, you can't hang on and you fall.
// Stemming feet (step 50) count even on the bare wall: the push holds them.
function limbsOnRealHolds(limbHolds) {
  const isStemming = stemFootScore(limbHolds, findBodySpot(limbHolds)) > 0;
  let count = 0;
  for (const limb of limbNames) {
    const isStemmingFoot = isStemming && isHandLimb(limb) === false;
    const kind = findHold(limbHolds[limb]).kind;
    if ((kind !== "wall" && kind !== "free") || isStemmingFoot) {
      count = count + 1;
    }
  }
  return count;
}

// A number key was pressed: jump our dot onto that limb's cube and pick it up.
function pickUpWithKey(limb) {
  // Same key again: put the limb back on its hold.
  // (Holding two? Either of their keys puts both back.)
  if ((draggingLimb === limb || secondLimb === limb) && pickedUpWithKey) {
    const wasTwo = secondLimb !== null;
    stopDragging();
    refreshClimber();
    if (wasTwo) {
      statusText.textContent = "Both put back";
    } else {
      statusText.textContent = limbLabels[limb] + " put back";
    }
    return;
  }

  // Holding a different limb? updateClimber puts every cube back on its hold.
  if (draggingLimb !== null) {
    stopDragging();
    refreshClimber();
  }

  // Jumping: only a limb that's still in the air can be picked (step 31).
  if (isInJump && limbInAir[limb] === false) {
    statusText.textContent = limbLabels[limb] + " already holds on";
    return;
  }

  draggingLimb = limb;
  pickedUpWithKey = true;

  // Where is the cube on the screen? project() turns a 3D spot into
  // numbers from -1 to 1 across the camera's view (the opposite of aimLaser).
  const spot = screenSpotOf(limbMarkers[limb].position);
  const box = renderer.domElement.getBoundingClientRect();
  cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
  cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
  drawGameCursor();

  showPickedUp(limbLabels[limb]);
}

// Mouse pressed: did it press on a limb's cube?
renderer.domElement.addEventListener("pointerdown", function (event) {
  if (game.isInMaker || game.isInMenu) {
    return; // the route maker handles its own clicks (maker.js); in the menu a drag just turns the view
  }
  // First click: start our dot where the real cursor is, and ask for Pointer Lock.
  if (cursorIsOn === false) {
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = event.clientX - box.left;
    cursorY = event.clientY - box.top;
    renderer.domElement.requestPointerLock();
  }

  // Our dot is over a button or a checkbox: click that instead.
  if (cursorIsOn) {
    const thing = clickableUnderDot();
    if (thing !== null) {
      // Holding a limb from a number key? Put it back on its hold first.
      if (draggingLimb !== null) {
        stopDragging();
        refreshClimber();
      }
      thing.click(); // the same as clicking it with the real mouse
      return;
    }
  }

  // Hanging on the rope: a click on any hand or foot puts you back on the wall.
  if (isHanging) {
    aimLaser(event);
    if (raycaster.intersectObjects(markerList, false).length > 0) {
      getBackOn(); // (part 17c)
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

  // Shift + click on another limb's cube while holding one: pick it too (step 30).
  if (event.shiftKey && draggingLimb !== null && pickedUpWithKey) {
    aimLaser(event);
    for (const hit of raycaster.intersectObjects(markerList, false)) {
      const limb = hit.object.userData.limb;
      if (limb !== draggingLimb) {
        addSecondLimb(limb);
        return;
      }
    }
  }

  // Holding a limb from a number key? This click lets go of it.
  if (draggingLimb !== null && pickedUpWithKey) {
    dropLimb();
    return;
  }

  aimLaser(event);
  const hits = raycaster.intersectObjects(markerList, false);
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
  // Jumping: only a limb that's still in the air can be picked (step 31).
  if (isInJump && limbInAir[draggingLimb] === false) {
    statusText.textContent = limbLabels[draggingLimb] + " already holds on";
    draggingLimb = null;
    return;
  }
  pickedUpWithKey = false; // this limb was grabbed with the mouse button
  selectLimb(draggingLimb);
  controls.enabled = false; // stop the camera from turning while we drag
});

// Mouse moving: if we're dragging a limb, move its cube and line with the mouse.
renderer.domElement.addEventListener("pointermove", function (event) {
  if (game.isInMaker || game.isInMenu) {
    return;
  }
  // Turning the camera? Then the dot stays still and the camera turns instead.
  // (mouseSensitivity, from the Settings screen, makes every move bigger or smaller.)
  const moveX = event.movementX * mouseSensitivity;
  const moveY = event.movementY * mouseSensitivity;
  if (isTurningCamera) {
    turnCamera(moveX, moveY);
    return;
  }

  // Move our dot by however far the mouse moved, but keep it inside the game area.
  if (cursorIsOn) {
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = keepBetween(cursorX + moveX, 0, box.width);
    cursorY = keepBetween(cursorY + moveY, 0, box.height);
    drawGameCursor();
  }

  if (draggingLimb === null) {
    // Without our dot, the camera controls do the turning. That stops the
    // automatic swing too, like in turnCamera.
    if (cursorIsOn === false && event.buttons !== 0) {
      playerTurnsCamera();
    }
    return;
  }

  aimLaser(event);
  if (flatSpotFromRay(raycaster.ray, dragSheetDepth, dragPoint) === null) {
    return; // the laser missed the sheet (camera looking away from the wall)
  }
  if (isOffTheWall(dragPoint)) {
    aimOverGap(limbMarkers[draggingLimb].position, dragPoint);
  } else if (looksUnderMouse(dragPoint) === false) {
    aimNearFold(limbMarkers[draggingLimb].position, dragPoint);
  }

  // In the middle of a jump? The cube stays in reach of the flying body (step 31).
  if (isInJump) {
    const pulledBackInAir = keepInReachInAir(draggingLimb, dragPoint);
    limbMarkers[draggingLimb].position.copy(dragPoint);
    if (pulledBackInAir && cursorIsOn) {
      const spot = screenSpotOf(dragPoint);
      const box = renderer.domElement.getBoundingClientRect();
      cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
      cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
      drawGameCursor();
    }
    return;
  }

  // Two limbs picked? They move together (step 30).
  if (secondLimb !== null) {
    dragPair();
    return;
  }

  // Keep the cube in reach, and stretch the body toward it.
  const isCrossingTooFar = cubeNotCrossedTooFar(draggingLimb, dragPoint) === false;
  const pulledBack = stretchToward(draggingLimb, dragPoint);
  showCrossingMessage(draggingLimb, isCrossingTooFar);
  const marker = limbMarkers[draggingLimb];
  marker.position.copy(dragPoint);
  for (const limb of limbNames) {
    redrawLine(limb); // the body moved, so every line needs redrawing
  }

  // If the cube was stopped at the edge of its reach, stop our dot there too,
  // so it stays on the cube. (Same screen math as pickUpWithKey in part 14.)
  if (pulledBack && cursorIsOn) {
    const spot = screenSpotOf(marker.position);
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
    cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
    drawGameCursor();
  }
});

// Near a fold, the laser can hit the sheets of both panels, or go right between them.
// Then the spot it finds isn't really under the mouse, and the cube hopped from one
// panel to the other (Amy). This checks how far off a map spot looks on the screen.
const looksRight = 0.004; // on the screen, which is 2 wide
function looksUnderMouse(spot) {
  const seen = screenSpotOf(spot);
  return Math.hypot(mousePoint.x - seen.x, mousePoint.y - seen.y) < looksRight;
}

// So near a fold we look for the right spot the same way as over a gap. If that
// doesn't find one, we keep the laser's spot.
function aimNearFold(cubeSpot, target) {
  const better = target.clone();
  aimOverGap(cubeSpot, better);
  if (looksUnderMouse(better)) {
    target.copy(better);
  }
}

// Over a gap between panels there's no wall for the laser to hit (Amy). So we
// look for the map spot that LOOKS like it's right under the mouse: start where
// the cube is now, see how far that is from the mouse on the screen, step closer,
// and look again. Starting at the cube is what makes it glide instead of hop.
// Puts the answer in target. If it can't find one, target is the cube's own spot.
const mostGapSteps = 25;
const longestGapStep = 0.3;  // a big step could go right past the spot
const closeEnough = 0.0005;  // on the screen, which is 2 wide
const testMove = 0.001;      // a tiny move, to see which way the screen spot goes

function aimOverGap(cubeSpot, target) {
  const spot = cubeSpot.clone();
  for (let i = 0; i < mostGapSteps; i = i + 1) {
    const seen = screenSpotOf(spot);
    const missX = mousePoint.x - seen.x;
    const missY = mousePoint.y - seen.y;
    if (Math.hypot(missX, missY) < closeEnough) {
      target.copy(spot);
      return;
    }
    // How does the screen spot move when we go sideways (a) or up (b) on the map?
    const sideways = screenSpotOf({ x: spot.x + testMove, y: spot.y, z: spot.z });
    const upward = screenSpotOf({ x: spot.x, y: spot.y + testMove, z: spot.z });
    const aX = (sideways.x - seen.x) / testMove;
    const aY = (sideways.y - seen.y) / testMove;
    const bX = (upward.x - seen.x) / testMove;
    const bY = (upward.y - seen.y) / testMove;
    // How much of each do we need? (Two equations with two unknowns.)
    const bottom = aX * bY - bX * aY;
    if (Math.abs(bottom) < 0.000001) {
      break; // we're looking along the sheet, so there's no answer
    }
    let stepX = (missX * bY - bX * missY) / bottom;
    let stepY = (aX * missY - missX * aY) / bottom;
    const stepLength = Math.hypot(stepX, stepY);
    if (stepLength > longestGapStep) {
      stepX = stepX / stepLength * longestGapStep;
      stepY = stepY / stepLength * longestGapStep;
    }
    spot.x = spot.x + stepX;
    spot.y = spot.y + stepY;
  }
  target.copy(cubeSpot);
}

// Step 30: move both picked cubes toward the mouse, keeping the gap between them.
// If they can't go all the way (a cube out of reach, crossed too far, or a
// foot above the head), find the farthest spot on the way that works, and
// stop there. We find it by halving: try halfway, then halfway again, 8 times.
function dragPair() {
  const firstMarker = limbMarkers[draggingLimb];
  const secondMarker = limbMarkers[secondLimb];
  const start = firstMarker.position.clone(); // where the pair is now
  const firstSpot = new THREE.Vector3();
  const secondSpot = new THREE.Vector3();

  // Does the pair fit if it moves this fraction of the way (0 = stay, 1 = all the way)?
  function pairFits(amount) {
    firstSpot.lerpVectors(start, dragPoint, amount);
    secondSpot.addVectors(firstSpot, secondOffset);
    return stretchPairToward(draggingLimb, firstSpot, secondLimb, secondSpot);
  }

  let good = 0;
  let stopped = false;
  if (pairFits(1)) {
    good = 1;
  } else {
    stopped = true;
    let bad = 1;
    for (let step = 0; step < 8; step++) {
      const middle = (good + bad) / 2;
      if (pairFits(middle)) {
        good = middle;
      } else {
        bad = middle;
      }
    }
    // Try the best one once more, so the body ends up stretched for it.
    if (pairFits(good) === false) {
      return; // even staying put doesn't fit, so don't move anything
    }
  }

  firstMarker.position.copy(firstSpot);
  secondMarker.position.copy(secondSpot);
  for (const limb of limbNames) {
    redrawLine(limb); // the body moved, so every line needs redrawing
  }

  // Stopped early? Put our dot back on the first cube (like stretchToward does).
  if (stopped && cursorIsOn) {
    const spot = screenSpotOf(firstMarker.position);
    const box = renderer.domElement.getBoundingClientRect();
    cursorX = keepBetween((spot.x + 1) / 2 * box.width, 0, box.width);
    cursorY = keepBetween((1 - spot.y) / 2 * box.height, 0, box.height);
    drawGameCursor();
  }
}

// Mouse let go: drop the limb, unless it was picked up with a number key
// (that kind is dropped by the next click instead, in pointerdown).
renderer.domElement.addEventListener("pointerup", function () {
  if (game.isInMaker || game.isInMenu) {
    return;
  }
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

// Drop the limb (or both limbs, if two were picked with Shift): snap each cube
// onto the hold near it, or send it back.
function dropLimb() {
  if (isInJump) {
    catchHold(); // in the middle of a jump: try to catch a hold (step 31)
    return;
  }
  if (isClippingWithHand()) {
    dropOnClip(); // clipping the rope on lead (part 17d)
    return;
  }
  // Let go over a gap: the limb hangs free, if the L key could do that too (Amy).
  const overGap = isDroppedOverGap();
  if (overGap && whyCantLetGo(liftedLimbs()) === "") {
    letGo();
    return;
  }
  const moves = movesForDrop();
  let slippedMove = null; // a hand that slipped off by bad luck (Amy)
  let underclingMove = false; // does this move grab or let go of an undercling?
  if (moves.length === 0) {
    // Dropped back on the same hold, so it isn't a move and costs nothing.
    statusText.textContent = limbLabels[draggingLimb];
  } else {
    const problem = whyMoveFails(moves);
    if (problem !== "") {
      statusText.textContent = problem; // the move doesn't work: say why
      if (overGap) {
        statusText.textContent = problem + ". " + whyCantLetGo(liftedLimbs()); // why it can't hang there
      }
    } else {
      underclingMove = movesTouchUndercling(moves) || onUndercling(climber);
      slippedMove = makeMove(moves);
      underclingMove = underclingMove || onUndercling(climber);
    }
  }

  // Redraw the climber from its data. If a limb didn't move to a new hold,
  // this puts its cube back on its old hold.
  const bodyBeforeDrop = body.position.clone();
  updateClimber();
  // Amy: a move can make the body jump a long way (like standing up into an
  // undercling). If it would move more than bigBodyMove, it slides there
  // instead: slowly when an undercling is involved, a bit faster otherwise.
  if (isFalling === false && bodyBeforeDrop.distanceTo(body.position) > bigBodyMove) {
    startSettle(bodyBeforeDrop, underclingMove ? underclingSettleSpeed : settleSpeed);
  }

  stopDragging();
  controls.enabled = true; // the camera can turn again

  // A hand slipped off but you held on (Amy): it stays in the air, picked
  // up, at the hold it slipped off, so you can grab another hold with it.
  if (slippedMove !== null && isFalling === false) {
    const message = statusText.textContent; // pickUpWithKey changes the status
    limbMarkers[slippedMove.limb].position.set(slippedMove.hold.x, slippedMove.hold.y, 0.35);
    pickUpWithKey(slippedMove.limb);
    statusText.textContent = message;
  }
}

// Is every limb you're moving over a gap, with no hold close enough to grab?
// (A limb that already hangs free just keeps hanging, so then it's false.)
function isDroppedOverGap() {
  return liftedLimbs().every(function (limb) {
    const spot = limbMarkers[limb].position;
    return isFree(climber[limb]) === false && isOffTheWall(spot) && findClosestHold(spot.x, spot.y) === null;
  });
}

// The holds the dragged cube (or cubes) would snap onto, as a list like
// [{ limb: "leftHand", hold: someHold }]. A cube on its own hold isn't a move,
// so it's left out. With no hold near a cube, it goes on the bare wall.
function movesForDrop() {
  const limbs = [draggingLimb];
  if (secondLimb !== null) {
    limbs.push(secondLimb);
  }
  const moves = [];
  for (const limb of limbs) {
    const spot = limbMarkers[limb].position.clone();
    if (isOffTheWall(spot) === false) {
      keepInLane(spot); // on the wall, but not right on its edge
    }
    const hold = findSpotFor(limb, spot.x, spot.y);
    if (isFree(climber[limb]) && hold.kind === "wall") {
      continue; // a limb that let go, dropped where there's no hold: it stays off the wall
    }
    if (hold.id !== climber[limb]) {
      moves.push({ limb: limb, hold: hold });
    }
  }
  return moves;
}

// Where every limb would be after these moves (the real climber doesn't change).
function pretendClimberFor(moves) {
  const pretendClimber = {
    leftHand: climber.leftHand,
    rightHand: climber.rightHand,
    leftFoot: climber.leftFoot,
    rightFoot: climber.rightFoot
  };
  for (const move of moves) {
    pretendClimber[move.limb] = move.hold.id;
  }
  return pretendClimber;
}

// Moving two limbs at once (Amy): 2 stamina cheaper than doing both moves.
const twoLimbDiscount = 2;

// The stamina cost of these moves: each move's normal cost, added up,
// minus twoLimbDiscount if two limbs move together.
// (The cheapest move costs 4, so two together is never less than 6.)
function costOf(moves) {
  let cost = 0;
  for (const move of moves) {
    cost = cost + moveCost(move.limb, move.hold);
  }
  if (moves.length === 2) {
    cost = cost - twoLimbDiscount;
  }
  return cost;
}

// Do these moves break a rule? Gives back "" if they're fine,
// or the message that says why not.
function whyMoveFails(moves) {
  // A wall of connected panels can have gaps, with nothing there to stand on.
  for (const move of moves) {
    if (move.hold.kind === "wall" && isOffTheWall(move.hold)) {
      return "No wall there";
    }
  }
  const pretendClimber = pretendClimberFor(moves);
  if (limbsNotOverstretched(pretendClimber) === false) {
    return "Out of reach";
  }
  if (isAcrossACrack(pretendClimber, moves)) {
    return "Too far across the gap";
  }
  for (const move of moves) {
    // Two partners (both hands, or both feet) moving together keep the same
    // gap, so they aren't checked against each other.
    if (moves.length === 2 && areCrossPartners(moves[0].limb, moves[1].limb)) {
      continue;
    }
    if (cubeNotCrossedTooFar(move.limb, limbMarkers[move.limb].position) === false) {
      return crossingMessage(move.limb);
    }
  }
  if (feetAreLowEnough(pretendClimber) === false) {
    return "Feet can't go above your hands";
  }
  const feetProblem = whyFeetTooHigh(pretendClimber);
  if (feetProblem !== "") {
    return feetProblem;
  }
  const floorProblem = whyUnderFloor(pretendClimber);
  if (floorProblem !== "") {
    return floorProblem;
  }
  if (feetTooFarApart(pretendClimber)) {
    return "Feet too far apart";
  }
  if (stamina < costOf(moves)) {
    return "Not enough stamina";
  }
  return "";
}

// Is this spot past the edge of a wall made of connected panels? (The older
// walls have no gaps, and cubes already stop at the edge of the lane.)
function isOffTheWall(spot) {
  return panelWallIsOn() && isOnPanels(spot.x, spot.y) === false;
}

// Two connected panels can be close on the flat map but far apart in the real
// world, with a crack between them. So this measures the REAL distance from each
// moved limb's shoulder or hip to its hold.
const crackWiggleRoom = 0.15; // the body's real spot is a bit rough near a gap
function isAcrossACrack(limbHolds, moves) {
  if (panelWallIsOn() === false) {
    return false; // the older walls have no cracks
  }
  const bodySpot = findBodySpot(limbHolds);
  return moves.some(function (move) {
    const join = wallPoint(bodySpot.x, bodySpot.y + limbJoinHeight[move.limb], 0.35); // 0.35 = where the cubes are
    const hold = wallPoint(move.hold.x, move.hold.y, 0.35);
    return join.distanceTo(hold) > maxLimbStretch[move.limb] + crackWiggleRoom;
  });
}

// What to say when the crossing rule stops a limb (Amy: say what to do instead).
function crossingMessage(limb) {
  if (isHandLimb(limb)) {
    return "Crossed too far. Try the other hand";
  }
  return "Crossed too far. Try the other foot";
}

// While a limb is dragged: show that message as long as the crossing rule is
// what stops it. ("Slipping!" matters more, so that one stays.)
function showCrossingMessage(limb, isStopped) {
  if (tooLowSince !== null) {
    return;
  }
  if (isStopped) {
    statusText.textContent = crossingMessage(limb);
  } else if (statusText.textContent === crossingMessage(limb)) {
    if (pickedUpWithKey) {
      showPickedUp(limbLabels[limb]);
    } else {
      statusText.textContent = limbLabels[limb]; // dragging with the mouse: let go to drop
    }
  }
}

// The moves are OK: do them.
// Amy: every time a limb grabs a hold, there's a tiny chance it just slips
// off: 1 in 10,000 for a hand, 1 in 1,000 for a foot. Math.random() gives a
// number from 0 up to (not including) 1, so it's below 1/10000 only 1 time
// in 10,000.
const handRandomSlipChance = 1 / 10000;
const footRandomSlipChance = 1 / 1000;

function isHandLimb(limb) {
  return limb === "leftHand" || limb === "rightHand";
}

// Did any limb in these moves slip off by bad luck? Gives back that move
// (its limb and the hold it slipped off), or null.
function limbSlippedByChance(moves) {
  for (const move of moves) {
    let chance = footRandomSlipChance;
    if (isHandLimb(move.limb)) {
      chance = handRandomSlipChance;
    }
    // Bare wall isn't a hold to slip off: a hand there is in the air
    // anyway, and a foot is smearing.
    if (move.hold.kind !== "wall" && Math.random() < chance) {
      return move;
    }
  }
  return null;
}

// The message for a bad-luck slip, like "Foot slipped (1 in 1,000 bad luck)".
function slipMessage(move) {
  if (isHandLimb(move.limb)) {
    return "Hand slipped (1 in 10,000 bad luck)";
  }
  return "Foot slipped (1 in 1,000 bad luck)";
}

// Amy: a slip doesn't make you fall straight away. The limb comes off the
// wall, and the position is worked out with it in the air. Below
// slipFallScore, you fall; otherwise you hang on and grab again.
const slipFallScore = 0;

function makeMove(moves) {
  // Work out the cost and the message before the limbs move.
  const cost = costOf(moves);
  let message = "";
  if (moves.length === 1) {
    const move = moves[0];
    message = limbLabels[move.limb] + ": " + holdName(move.hold) + ", -" + cost;
    if (isLongMove(move.limb, move.hold)) {
      message = message + ", long move";
    }
  } else {
    message = limbLabels[moves[0].limb] + " + " + limbLabels[moves[1].limb].toLowerCase() +
              ": " + holdName(moves[0].hold) + " + " + holdName(moves[1].hold) + ", -" + cost;
  }
  statusText.textContent = message;
  playGrab(); // step 40

  // Bad luck (1 in 10,000): did a hand slip off? It keeps its old hold in the
  // data, but it's in the air (dropLimb picks it up again).
  const slippedMove = limbSlippedByChance(moves);
  for (const move of moves) {
    if (move !== slippedMove) {
      climber[move.limb] = move.hold.id;
    }
  }
  moveCount = moveCount + 1;
  startStaminaTimer();
  recordHighPoint(); // a new high point? (part 20)
  updateDrainText(); // the new position might drain more or less (step 24)

  if (slippedMove !== null) {
    // The position with the slipped limb in the air (Amy). The limb isn't
    // reaching any more, so the body hangs where it was before the move
    // (the slipped limb still has its old hold in the data).
    const bodyBefore = findBodySpot(climber);
    liveBodySpot.x = bodyBefore.x;
    liveBodySpot.y = bodyBefore.y;
    const score = restScore(climber, [slippedMove.limb]);
    const slipText = slipMessage(slippedMove);
    if (score < slipFallScore) {
      stamina = stamina - cost;
      updateStaminaBar();
      fallAndCount(slipText + ", you fell!");
    } else {
      loseStamina(cost);
      statusText.textContent = slipText + "! Grab a hold";
    }
    return slippedMove; // dropLimb picks the hand up again
  } else if (reachedTheTop()) {
    // Reaching the top counts, even if it uses your last bit of stamina
    // (or the position is bad).
    stamina = stamina - cost;
    updateStaminaBar();
    finishClimb();
  } else if (positionTooLow(climber)) {
    // The new position is too bad to hold (the position value), so you fall.
    // (dropLimb calls updateClimber() right after, to draw the new holds.)
    stamina = stamina - cost;
    updateStaminaBar();
    fallAndCount("You fell!");
  } else if (limbsOnRealHolds(climber) <= 1) {
    stamina = stamina - cost;
    updateStaminaBar();
    fallAndCount("Only one limb on, you fell!");
  } else {
    rememberGoodPosition(); // first, because this move can use up your stamina
    loseStamina(cost);
    if (handOnFinish() && isFalling === false) {
      statusText.textContent = clipFirstText; // at the finish, but the last clip isn't clipped (lead)
    }
  }
  return null; // no hand slipped
}

// The cost label (step 25): while a limb is dragged over a hold, the cube
// shows what the move would cost. The number is red if the move won't work.
const costLabel = document.getElementById("cost-label");

// Would these moves work? (The same checks as dropLimb, plus: would the new
// position be too bad to hold?)
function moveWillWork(moves) {
  if (whyMoveFails(moves) !== "") {
    return false;
  }
  // Too bad a position to hold means you'd fall, unless that move finishes the climb.
  const pretendClimber = pretendClimberFor(moves);
  // (On lead you need the last clip for that, see reachedTheTop.)
  const reachesFinish = lastClipIsDone() && (findHold(pretendClimber.leftHand).kind === "finish" ||
                                             findHold(pretendClimber.rightHand).kind === "finish");
  if (positionTooLow(pretendClimber) && reachesFinish === false) {
    return false;
  }
  if (limbsOnRealHolds(pretendClimber) <= 1 && reachesFinish === false) {
    return false; // you'd fall: only one limb on a hold
  }
  return true;
}

// Called every frame by the animation loop: show, move, or hide the label.
function updateCostLabel() {
  if (draggingLimb === null || isFalling || isFinished || isInJump || isClippingWithHand()) {
    costLabel.style.display = "none"; // nothing is being dragged (or jumping, or clipping: that costs nothing)
    return;
  }
  const moves = movesForDrop();
  if (moves.length === 0) {
    costLabel.style.display = "none"; // its own hold (free)
    return;
  }

  costLabel.textContent = costOf(moves);
  if (moveWillWork(moves)) {
    costLabel.classList.remove("cant-move");
  } else {
    costLabel.classList.add("cant-move");
  }

  // Where is the (first) cube on the screen? project() turns a 3D point into the
  // camera's view: x and y go from -1 to 1 across the picture.
  const marker = limbMarkers[draggingLimb];
  const screenSpot = screenSpotOf(marker.position);
  const canvas = renderer.domElement;
  costLabel.style.left = (screenSpot.x + 1) / 2 * canvas.clientWidth + "px";
  costLabel.style.top = (1 - screenSpot.y) / 2 * canvas.clientHeight + "px";
  costLabel.style.display = "block";
}

// 15. Resting. The game scores your position (see restScore below). In a good
//     enough position, a rest gives back that much stamina, over 3 seconds.
//     Stamina doesn't drain while resting.
//     You only get a few rests on each climb (step 51, Amy): one for every
//     3 meters of the climb. And you can rest only once in the same position
//     (the same 4 holds). So the best plan is to save your rests for a few
//     really good spots.
const restTime = 3000;      // a rest always takes 3000 milliseconds (3 seconds)
const lowestRestScore = 5;  // you can only rest with this score or better
const metersPerRest = 3;    // you get one rest for every 3 meters of the climb
let isResting = false;
let restTimer = null;
let restedPositions = [];   // the positions you already rested in on this climb

const restButton = document.getElementById("rest-button");

// How good is each hold type for a hand, and for a foot?
// (A hand on a volume isn't in this list: it counts as a hand in the air. But
// a hand on a wedge scores like one on an edge: see handTypeOf.)
// Step 45 (Amy): edge is better than the planned numbers in every way; side
// pull is good for a hand but the worst for a foot; foot chip is feet only.
const handRestScore = { jug: 6, pocket: 2, sloper: 0, crimp: 0, pinch: -1, undercling: 0, edge: 3, sidepull: 2,
  gaston: 1, rail: 4, horn: 3 }; // step 48
const footRestScore = { jug: 2, pocket: 0, sloper: 2, crimp: 0, pinch: -1, undercling: 1, volume: 3, wall: 0, edge: 2, sidepull: -1, footchip: 0,
  gaston: -1, rail: 2, horn: 1 }; // step 48
// (A foot on the bare wall is a smear: 0 for the hold. A hand on the bare wall
// counts as a hand in the air, like a hand on a volume.)

// Underclings (step 32) work the other way round: you pull UP on them, so
// they're good when your hand is low, and bad when it's high.
const sidePullWrongSideScore = -2; // a hand on a side pull from the wrong side (step 47)
const laybackFootScore = 1;        // each foot pushing in a layback (step 47)
const underclingLowScore = 5;  // a hand on an undercling below the body's middle
const underclingHighScore = 2; // a hand on an undercling above it
const underclingOverHeadScore = -1; // a hand on an undercling way above your head
const overHeadGap = 0.2;            // "way above" = more than this over the top of the head

// Hands below the middle of the body, or feet above it, are hard to hold.
// A limb like that scores ONLY this; nothing else counts for that limb.
const handBelowMiddleScore = -3; // a hand lower than the body's middle
const footAboveMiddleScore = -2; // a foot higher than the body's middle

// Stemming (step 50): a foot on each wall of a corner, pushing outward. Each
// foot gets this many points. The sharper the corner, the better the push.
// A row counts for corners up to its angle (90 is square, 180 is flat).
const stemScores = [
  { upToAngle: 105, score: 3 },
  { upToAngle: 130, score: 2 },
  { upToAngle: 150, score: 1 }
];

// How many points does each foot get for stemming? 0 means not stemming.
// (This doesn't check if a foot is in the air: restScore does that.)
function stemFootScore(limbHolds, bodySpot) {
  if (isFree(limbHolds.leftFoot) || isFree(limbHolds.rightFoot)) {
    return 0; // a foot that let go can't push
  }
  let left = findHold(limbHolds.leftFoot);
  let right = findHold(limbHolds.rightFoot);
  if (left.x > right.x) {
    [left, right] = [right, left]; // crossed feet: swap, so left is the one further left
  }

  // The body must be between the feet, and above both of them.
  if (bodySpot.x <= left.x || bodySpot.x >= right.x) {
    return 0;
  }
  if (left.y > bodySpot.y || right.y > bodySpot.y) {
    return 0;
  }

  const angle = cornerAngleBetween(left, right);
  for (const row of stemScores) {
    if (angle <= row.upToAngle) {
      return row.score;
    }
  }
  return 0; // too flat to push against
}

// Score a position (four limb holds, like "climber"). Can be below 0, and
// there's no maximum. It decides if you can rest here, and how much stamina
// you get.
// It's also the "position value": a score below fallScore makes the
// climber fall (see positionTooLow).
// liftedLimbs (optional) is a list of limbs in the air right now, like
// ["leftHand"]. They aren't holding anything, so they don't count.
function restScore(limbHolds, liftedLimbs = []) {
  const leftHandHold = findHold(limbHolds.leftHand);
  const rightHandHold = findHold(limbHolds.rightHand);

  // The middle of the body: its real spot (the one the reach rule uses).
  // With limbs lifted, use where the body is right now, as it stretches
  // toward the dragged cube (liveBodySpot, from climber.js).
  let bodySpot = findBodySpot(limbHolds);
  if (liftedLimbs.length > 0) {
    bodySpot = liveBodySpot;
  }

  // A hand on a volume (step 32) can't really hold it, so it counts as a
  // hand in the air: no score for it, and it adds to liftedPenalty.
  const inAir = liftedLimbs.slice(); // a copy, so we don't change the list we were given
  // The same goes for a hand on the bare wall.
  if (inAir.includes("leftHand") === false && handCantHold(leftHandHold)) {
    inAir.push("leftHand");
  }
  if (inAir.includes("rightHand") === false && handCantHold(rightHandHold)) {
    inAir.push("rightHand");
  }
  // And a foot that let go (campusing).
  for (const foot of ["leftFoot", "rightFoot"]) {
    if (inAir.includes(foot) === false && isFree(limbHolds[foot])) {
      inAir.push(foot);
    }
  }

  let score = 0;

  // The hands: what kind of hold each one is on. But a hand below the
  // middle of the body only gets handBelowMiddleScore.
  const hands = [];
  if (inAir.includes("leftHand") === false) {
    hands.push(leftHandHold);
  }
  if (inAir.includes("rightHand") === false) {
    hands.push(rightHandHold);
  }
  // The lower of the hands that are holding on (feet are scored against it).
  // Underclings don't count (step 46), and with no hand left, the hips do.
  // (With no hand holding on at all, after a jump, it's the body's middle.)
  let lowerHandY = bodySpot.y;
  if (hands.length > 0) {
    lowerHandY = lowerHandForFeet(hands, bodySpot);
  }

  // Laybacks (step 47): which way the body leans away from a side pull it's
  // on the good side of (-1 left, 1 right, 0 none). Feet push the other way.
  let laybackLeanX = 0;
  for (const hand of hands) {
    if (hand.type === "sidepull" && laybackLeanX === 0) {
      laybackLeanX = sidePullLeanFor(hand, bodySpot);
    }
  }

  for (const hand of hands) {
    if ((hand.type === "sidepull" || hand.type === "gaston") && sidePullLeanFor(hand, bodySpot) === 0) {
      // On the wrong side of a side pull or gaston (Amy): hard to hold.
      score = score + sidePullWrongSideScore;
    } else if (hand.type === "undercling") {
      // Underclings are the opposite: good low, worse high, bad way over your head.
      const headTop = bodySpot.y + headTopHeight;
      if (hand.y > headTop + overHeadGap) {
        score = score + underclingOverHeadScore;
      } else if (hand.y < bodySpot.y) {
        score = score + underclingLowScore;
      } else {
        score = score + underclingHighScore;
      }
    } else if (hand.y < bodySpot.y) {
      score = score + handBelowMiddleScore;
    } else {
      score = score + handRestScore[handTypeOf(hand)] + sizeRestBonus(hand); // size: Amy
    }
  }

  const feet = [];
  if (inAir.includes("leftFoot") === false) {
    feet.push(findHold(limbHolds.leftFoot));
  }
  if (inAir.includes("rightFoot") === false) {
    feet.push(findHold(limbHolds.rightFoot));
  }
  for (const foot of feet) {
    // A foot above the middle of the body only gets footAboveMiddleScore.
    if (foot.y > bodySpot.y) {
      score = score + footAboveMiddleScore;
      continue; // nothing else counts for this foot
    }

    // The foot's hold.
    score = score + footRestScore[foot.type] + sizeRestBonus(foot); // size: Amy

    // Laybacks (step 47): a foot on the side pull's side of the body
    // pushes back against the pull, which helps.
    if (laybackLeanX !== 0 && (foot.x - bodySpot.x) * laybackLeanX < 0) {
      score = score + laybackFootScore;
    }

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

  // Stemming (step 50): with both feet on, each one can push on its wall.
  if (feet.length === 2) {
    score = score + 2 * stemFootScore(limbHolds, bodySpot);
  }

  // Limbs in the air make it harder to hang on (Amy's numbers).
  if (isCampusing(limbHolds) && inAir.length === 3) {
    score = score + campusHandPenalty; // campusing, with one hand holding on
  } else {
    score = score + liftedPenalty(inAir);
  }

  // The wall's angle where the body is: slabs help, overhangs hurt (step 35).
  score = score + wallBandAt(bodySpot).position;

  return score; // no maximum (Amy): the better the position, the higher the score
}

// Campusing (Amy): moving a hand with no feet on is -5, not the -8 that
// liftedPenalty has for three limbs in the air, or it would be too hard.
const campusHandPenalty = -5;

// Which hold type's numbers a hand uses. The wedge's flat top is just like an
// edge for a hand (Amy): the same score, and the same chance to slip in a jump.
function handTypeOf(hold) {
  return isWedge(hold) ? "edge" : hold.type;
}

// How good is this hold for a hand? The grader uses it (Amy): a jug is 6 and a
// crimp is 0, and big holds are a bit better. An undercling depends on how high it
// is, so it gets the number for a normal reach.
function holdQuality(hold) {
  if (hold.type === "undercling") {
    return underclingHighScore + sizeRestBonus(hold);
  }
  return handRestScore[handTypeOf(hold)] + sizeRestBonus(hold);
}

// Can a hand hold on to this? Not a volume (only the wedge), not a foot chip
// (step 45, it's too small), not the bare wall, and not a hand that let go.
function handCantHold(hold) {
  if (isWedge(hold)) {
    return false;
  }
  return hold.type === "volume" || hold.type === "footchip" || hold.type === "wall" || hold.type === "free";
}

// The extra penalty for limbs in the air:
//   one limb -1, both hands -6, both feet -3, one hand and one foot -2,
//   three limbs (after a jump) -8.
function liftedPenalty(liftedLimbs) {
  if (liftedLimbs.length === 0) {
    return 0;
  }
  if (liftedLimbs.length === 1) {
    return -1;
  }
  if (liftedLimbs.length >= 3) {
    return -8; // three limbs in the air (after a jump)
  }
  const hands = liftedLimbs.filter(function (limb) {
    return limb === "leftHand" || limb === "rightHand";
  }).length;
  if (hands === 2) {
    return -6; // both hands
  }
  if (hands === 0) {
    return -3; // both feet
  }
  return -2;   // one hand and one foot
}

// A name for the current position, like "h5 h6 h3 h4", so we can remember it.
function positionName() {
  const names = [climber.leftHand, climber.rightHand, climber.leftFoot, climber.rightFoot].map(function (id) {
    return isFree(id) ? "free" : id; // wherever a hand that let go is, it's the same position
  });
  return names.join(" ");
}

// How long is this climb, in meters? It's the straight distance from the
// middle of the 4 start holds to the finish, on the flat (unfolded) wall. So
// a roof or a climb that goes sideways counts too, not only going up.
function climbLength() {
  const finish = game.route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  let startX = 0;
  let startY = 0;
  for (const limb of limbNames) {
    const hold = findHold(game.route.startPositions[limb]);
    startX = startX + hold.x / 4; // adding a quarter of each one gives the average
    startY = startY + hold.y / 4;
  }
  return Math.hypot(finish.x - startX, finish.y - startY);
}

// How many rests do you get on this climb? Math.ceil rounds up, so 13.4 m
// gives 5 rests, and even a tiny climb gives 1.
function maxRests() {
  return Math.ceil(climbLength() / metersPerRest);
}

// Why can't you rest here? Gives back a message, or "" if you can.
function whyCantRest(score) {
  if (stamina === 0) {
    return "Out of stamina!";
  }
  if (restedPositions.length >= maxRests()) {
    return "No rests left (" + maxRests() + "/" + maxRests() + ")";
  }
  if (stamina === mostStamina()) {
    return "Stamina is full";
  }
  if (score < lowestRestScore) {
    return "Bad position to rest";
  }
  if (restedPositions.includes(positionName())) {
    return "Already rested here";
  }
  return "";
}

function rest() {
  if (isResting || isFalling || isFinished || isInJump) {
    return; // already resting, falling, or finished
  }

  const score = restScore(climber);
  const problem = whyCantRest(score);
  if (problem !== "") {
    statusText.textContent = problem;
    return;
  }
  restedPositions.push(positionName());

  isResting = true;
  restButton.disabled = true;
  const restNumber = "Rest " + restedPositions.length + "/" + maxRests(); // like "Rest 2/5"
  statusText.textContent = restNumber + "... +" + Math.round(score);
  playRest(true); // step 40

  // One step for each point of the score, spread over 3 seconds: a score of 6
  // means a step every 500 milliseconds. (Big holds can make a score like 6.5,
  // but there are no half steps, so we round it.)
  const steps = Math.round(score);
  let stepsDone = 0;
  restTimer = setInterval(function () {
    stamina = Math.min(stamina + 1, mostStamina()); // never above full
    updateStaminaBar();
    stepsDone = stepsDone + 1;
    playRestTick(stepsDone, true); // step 40: a blip for each step

    if (stepsDone === steps) {
      // The rest is finished.
      clearInterval(restTimer);
      isResting = false;
      restButton.disabled = false;
      statusText.textContent = restNumber + " done";
    }
  }, restTime / steps);
}

restButton.addEventListener("click", rest);

// The R key rests too (lowercase r, or R with Caps Lock on).
document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "rest") === false) {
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
    statusText.textContent = "Put the limb down first";
    return;
  }
  rest();
});

// 16. Restarting: put the climber on the start holds with full stamina.
function restartClimb() {
  const holds = game.route.startPositions;

  // Starting again: the elbows and knees can pick their sides fresh.
  resetJointSides();
  endJump();

  // Limbs onto those holds.
  climber.leftHand = holds.leftHand;
  climber.rightHand = holds.rightHand;
  climber.leftFoot = holds.leftFoot;
  climber.rightFoot = holds.rightFoot;
  updateClimber();

  // Full stamina (or less, if you hit the ground not long ago), and stop the timer. It starts again on the next move.
  stamina = startingStamina();
  clearInterval(staminaTimer);
  staminaTimer = null;
  updateStaminaBar();

  // Stop any fall that was happening.
  clearTimeout(fallTimer);
  isFalling = false;
  isDropping = false;
  stopRealFall();
  isOnRope = false;
  isHanging = false;
  isGoingDown = false;
  isGettingBackOn = false;
  stopHanging();
  stopAfterWin();
  ropeFalls = 0;
  isLowerKeyDown = false;
  goodPositions = [];
  rememberGoodPosition(); // the start holds

  // Take the rope out of the clips (lead, part 17d).
  stopClipping();
  unclipAll();

  // Stop any rest that was happening, and forget where you've rested.
  clearInterval(restTimer);
  isResting = false;
  restButton.disabled = false;
  restedPositions = [];

  // No limb selected.
  selectedLimb = null;
  for (const name of limbNames) {
    document.getElementById("button-" + name).classList.remove("selected");
    limbMarkers[name].scale.set(1, 1, 1);
  }

  // A fresh count of moves and time.
  moveCount = 0;
  climbStartTime = null;
  drainStartTime = null;
  updateDrainText(); // the drain starts slow again (plus any extra for the start position)
}

// The Reset player button makes the climber let go and fall first (part 17),
// then start again from the ground.
const resetPlayerButton = document.getElementById("reset-player");
resetPlayerButton.addEventListener("click", function () {
  if (isFinished || isGettingBackOn || (isFalling && isHanging === false)) {
    return; // presses during a fall, while swinging back to the wall, or after finishing, don't count
  }
  if (isHanging || ropeWillCatch()) {
    // Let go, and the rope takes you down to the ground (part 17c). It doesn't
    // count as a fall. If you're hanging already, you just go down.
    if (isHanging === false) {
      letGoOnRope("Letting go...");
    }
    isHanging = false; // no getting back on now
    isGoingDown = true;
    return;
  }
  fall("Letting go...", "Reset");
});

// The X key presses the Reset player button for you, so it runs the exact
// same code.
document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "resetPlayer") === false) {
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
//     restarts from the start holds.
const gravity = 9.8;           // how fast falling speeds up (Earth's gravity, in meters per second per second)
const landedWaitTime = 1000;   // how long to lie on the mat after landing, in milliseconds
let isDropping = false;        // true while the climber is moving down
let fallSpeed = 0;             // how fast the climber is falling right now
let fallTimer = null;
let fallEndMessage = "";       // what the status line says after the restart

// Make the climber fall, then restart from the start holds.
// startMessage is shown while falling, endMessage after the restart.
function fall(startMessage, endMessage) {
  if (isFalling) {
    return; // already falling, so ignore
  }
  isFalling = true;
  fallEndMessage = endMessage;
  if (game.rope !== "toprope" && countsForNothing() === false) {
    // Hitting the ground costs stamina, on lead and with no rope: more from higher up (Amy).
    const lossMessage = hitTheGround(fallBody.position.y - lowestBody);
    if (lossMessage !== "") {
      fallEndMessage = lossMessage;
    }
  }

  // Cancel anything the player was doing.
  stopDragging();
  endJump();
  controls.enabled = true;
  clearInterval(restTimer);
  isResting = false;

  statusText.textContent = startMessage;
  playFall(); // step 40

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
// (Only the 3D shapes move. restartClimb() fixes the climber's data later.)
function updateFall(seconds) {
  if (panelWallIsOn()) {
    // Connected panels: fall straight down in the real world (see fall.js).
    if (isFallingForReal() === false) {
      startRealFall(fallSpeed);
    }
    if (moveRealFall(seconds, gravity)) {
      landOnMat();
    }
    return;
  }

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
    landOnMat();
  }
}

// The fall is over: lie on the mat for a moment, then start again from the ground.
function landOnMat() {
  isDropping = false;
  playLanding(); // step 40: thump on the mat
  fallTimer = setTimeout(function () {
    if (canStartClimbing() === false && countsForNothing() === false) {
      showMenu(); // too tired for another try: the menu says how long to wait
      return;
    }
    restartClimb();
    statusText.textContent = fallEndMessage;
  }, landedWaitTime);
}

// 17b. Jumping: a dyno (step 31). Press J and all four limbs let go. The body
//      flies up, floats near the top for a moment, then falls. Grab holds fast
//      with 1-4! The first limb to catch a hold stops the fall. Hands can slip
//      off anything but a jug.
// The body flies smoothly, like a real jump: it pushes off fast, slows down,
// floats near the top, then falls faster and faster. Gravity is weaker near
// the top (when the body is moving slowly), which gives you time to grab.
// Step 63 (Amy): the better your position score, the harder you push off, so the
// higher you fly. Score +3 jumps about 1.0 high, +5 about 1.1, +10 about 1.3, and
// +13 or more about 1.5. (From +5 you're at the top after about 0.7 s, and back
// down where you started after about 1.4 s.)
const baseLaunchSpeed = 3.9;      // how fast the body pushes off from position score 0 (meters per second, up)
const launchSpeedPerPoint = 0.1;  // every point of position score adds this much speed
const fastestLaunchSpeed = 5.2;   // never faster than this
const lowestJumpScore = 3;        // with a lower position score than this you can't jump at all (Amy)
const topGravity = 1.5;           // the weakest gravity, when the body is almost still
const slowSpeed = 2;              // moving slower than this, gravity gets weaker
const jumpCost = 8;               // stamina to jump
const jumpCatchGraceTime = 1000;  // ms after the first catch with no position check
// The chance a hand slips off when it catches each kind of hold (1 = always).
// Amy (2026-12-21): every chance lowered by 5% (was jug 0.15, sloper 0.65,
// pocket 0.8, crimp 0.8, pinch 0.5, undercling 0.8).
// Amy: a hand can't hold a volume in a jump, so it always slips (1). (On a
// wedge it's the same as on an edge: see handTypeOf.)
const handSlipChance = { jug: 0.1, sloper: 0.6, pocket: 0.75, crimp: 0.75, pinch: 0.45, undercling: 0.75, volume: 1,
  edge: 0.4, sidepull: 0.5, footchip: 1, // step 45
  gaston: 0.5, rail: 0.2, horn: 0.3 };    // step 48
// The chance a FOOT slips off when it catches each kind of hold (Amy,
// 2026-12-21): jug, sloper, volume and undercling 10%; crimp, pinch and
// pocket 25% (both lowered by 5% from 15% and 30%). (A foot on the bare
// wall is smearing: it never slips.)
const footSlipChance = { jug: 0.1, sloper: 0.1, volume: 0.1, undercling: 0.1, pocket: 0.25, crimp: 0.25, pinch: 0.25, wall: 0,
  edge: 0.1, sidepull: 0.3, footchip: 0.3, // step 45
  gaston: 0.3, rail: 0.1, horn: 0.25 };    // step 48

let isInJump = false;  // true from pressing Jump until all four limbs hold on again
let isFlying = false;  // true until the first limb catches a hold
const limbInAir = { leftHand: false, rightHand: false, leftFoot: false, rightFoot: false };
const airOffset = {};  // where each cube hangs, compared to the body, while in the air
let jumpStartY = 0;    // the body's height when the jump started
let jumpSpeed = 0;     // how fast the body moves: up is +, down is -
let firstCatchTime = null; // when the first limb caught a hold (milliseconds)

// The J key starts a jump.
document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "jump") === false) {
    return;
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return;
  }
  startJump();
});

// Letting go (Amy): the L key lets go with the limb you picked up (or both).
// With nothing picked up, it lets go with both feet or both hands by itself.
// Hands: you stand on your feet, only on a slab of 45 degrees or more.
// Feet: you campus (hang from your hands), only on an overhang of 5 or more.
document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "letGo") === false) {
    return;
  }
  if (gameKeysAreOff()) {
    return; // the menu is open (see part 20)
  }
  if (event.repeat) {
    return;
  }
  letGo();
});

// L with nothing picked up (Amy): the wall's angle chooses which limbs let go.
// Both feet on an overhang, both hands on a slab, and none anywhere else.
function limbsToCut() {
  const angle = wallDegreesAt(liveBodySpot);
  if (angle >= overhangForCampusing) {
    return ["leftFoot", "rightFoot"];
  }
  if (angle <= slabForStanding) {
    return ["leftHand", "rightHand"];
  }
  return [];
}

// Why can't these limbs let go? Gives back a message, or "" if they can.
function whyCantLetGo(limbs) {
  const angle = wallDegreesAt(liveBodySpot);
  const handCount = limbs.filter(isHandLimb).length;
  if (handCount === 0) {
    return whyCantCampus(limbs, angle);
  }
  if (handCount < limbs.length) {
    return "Hands or feet, not both";
  }
  if (angle > slabForStanding) {
    return "Too steep: needs a " + -slabForStanding + "\u00b0 slab";
  }
  for (const foot of [climber.leftFoot, climber.rightFoot]) {
    if (findHold(foot).kind === "wall" || isFree(foot)) {
      return "Put both feet on holds first";
    }
  }
  return "";
}

// The same, for letting go with one or both feet. angle is the wall's, in degrees.
function whyCantCampus(feet, angle) {
  if (angle < overhangForCampusing) {
    return "Not steep enough: needs a " + overhangForCampusing + "\u00b0 overhang";
  }
  for (const hand of [climber.leftHand, climber.rightHand]) {
    if (handCantHold(findHold(hand))) {
      return "Put both hands on good holds first";
    }
  }
  // Try it on a copy: would the body hang into the floor?
  const pretendClimber = pretendClimberFor([]);
  for (const foot of feet) {
    pretendClimber[foot] = freeSpotId(liveBodySpot.x, liveBodySpot.y);
  }
  if (whyUnderFloor(pretendClimber) !== "") {
    return "Too close to the floor to hang";
  }
  return "";
}
const overhangForCampusing = 5; // degrees: the wall must lean out at least this much (Amy)
const slabForStanding = -45; // degrees: the wall must lean back at least this much (Amy)

function letGo() {
  if (isInJump || isFalling || isFinished || isResting) {
    return;
  }
  // The limbs you picked up, or if you didn't pick any, the ones that fit the wall.
  let limbs = liftedLimbs();
  if (limbs.length === 0) {
    // Both already off? Then there's nothing to do.
    if (isCampusing(climber)) {
      statusText.textContent = "Feet are already off";
      return;
    }
    if (isFree(climber.leftHand) && isFree(climber.rightHand)) {
      statusText.textContent = "Hands are already off";
      return;
    }
    limbs = limbsToCut();
    if (limbs.length === 0) {
      statusText.textContent = "Can't let go: feet need a " + overhangForCampusing + "\u00b0 overhang, hands a " +
                               -slabForStanding + "\u00b0 slab";
      return;
    }
  }
  const problem = whyCantLetGo(limbs);
  if (problem !== "") {
    statusText.textContent = problem; // still holding the limb, so it can go back
    return;
  }

  for (const limb of limbs) {
    // Any spot will do: updateClimber puts the limb where it belongs.
    climber[limb] = freeSpotId(liveBodySpot.x, liveBodySpot.y);
  }
  const bodyBefore = body.position.clone();
  stopDragging();
  controls.enabled = true; // the camera can turn again
  updateClimber();
  startSettle(bodyBefore); // the body slides up instead of jumping there
  startStaminaTimer();
  updateDrainText();
  if (isStanding(climber)) {
    statusText.textContent = "Standing!";
  } else if (isCampusing(climber)) {
    statusText.textContent = "Campusing!";
  } else {
    statusText.textContent = "One foot off";
  }
  if (positionTooLow(climber)) {
    fallAndCount("You fell!"); // like after a move
  } else {
    rememberGoodPosition();
  }
}

// How fast do you push off from a position with this score? (step 63)
function launchSpeedFor(score) {
  return Math.min(baseLaunchSpeed + launchSpeedPerPoint * score, fastestLaunchSpeed);
}

function startJump() {
  if (isInJump || isFalling || isFinished || isResting) {
    return;
  }
  if (draggingLimb !== null) {
    statusText.textContent = "Put the limb down first";
    return;
  }
  if (isStanding(climber)) {
    statusText.textContent = "Put both hands on holds first";
    return;
  }
  if (isFree(climber.leftFoot) || isFree(climber.rightFoot)) {
    statusText.textContent = "Put both feet on holds first";
    return;
  }
  if (game.route.isBoulder) {
    statusText.textContent = "No jumping on a boulder"; // or one jump could take you to the finish
    return;
  }
  // Look at the position now, while all four limbs still hold on.
  const score = restScore(climber);
  if (score < lowestJumpScore) {
    statusText.textContent = "Bad position to jump";
    return;
  }
  if (stamina < jumpCost) {
    statusText.textContent = "Not enough stamina to jump";
    return;
  }
  startStaminaTimer();
  loseStamina(jumpCost);
  if (isFalling) {
    return; // that was the last of your stamina
  }

  // Start from the body's real spot (not the sagging drawing).
  const bodySpot = findBodySpot(climber);
  body.position.x = bodySpot.x;
  body.position.y = bodySpot.y;
  jumpStartY = bodySpot.y;

  // Every limb lets go. Remember where each cube hangs compared to the body.
  for (const limb of limbNames) {
    limbInAir[limb] = true;
    airOffset[limb] = limbMarkers[limb].position.clone().sub(body.position);
  }
  isInJump = true;
  isFlying = true;
  jumpSpeed = launchSpeedFor(score); // push off!
  firstCatchTime = null;
  statusText.textContent = "Jump! Grab a hold (1-4)";
}

// Gravity during a jump: normal when the body moves fast, weaker as it slows
// down near the top, down to topGravity when it's almost still.
function jumpGravityAt(speed) {
  const speedPart = Math.min(Math.abs(speed) / slowSpeed, 1); // 0 = still, 1 = fast
  return topGravity + (gravity - topGravity) * speedPart;
}

// How high does a jump go from a position with this score? The same tiny steps as
// updateJump, until the body stops going up. (The grader's test climber uses it too.)
function jumpHeightFor(score) {
  const step = 0.005;
  let height = 0;
  let speed = launchSpeedFor(score);
  while (speed > 0) {
    speed = speed - jumpGravityAt(speed) * step;
    height = height + speed * step;
  }
  return height;
}

// Called every frame while flying: the body moves smoothly up, floats, and falls.
function updateJump(seconds) {
  // Work in tiny steps (0.005 s each), so the jump is just as high on a slow
  // computer (few, long frames) as on a fast one.
  const steps = Math.ceil(seconds / 0.005);
  const step = seconds / steps;
  for (let i = 0; i < steps; i++) {
    // Gravity slows the body going up, then speeds it up going down.
    jumpSpeed = jumpSpeed - jumpGravityAt(jumpSpeed) * step;
    body.position.y = body.position.y + jumpSpeed * step;

    if (jumpSpeed < 0 && body.position.y < jumpStartY) {
      // Back down where you started and no hand caught: you missed.
      fallFromJump("You missed the dyno!");
      return;
    }
  }
  feetComeOff();
  placeAirCubes();
}

// While flying (Amy): a foot that caught a hold stays on it only while the
// leg can still reach it from the moving body. Too far, and it comes off.
function feetComeOff() {
  for (const foot of ["leftFoot", "rightFoot"]) {
    if (limbInAir[foot] || foot === draggingLimb) {
      continue; // in the air already
    }
    const hold = findHold(climber[foot]);
    const joinY = body.position.y + limbJoinHeight[foot];
    if (reachBetween(hold.x, hold.y, body.position.x, joinY) > maxLimbStretch[foot]) {
      limbInAir[foot] = true;
      airOffset[foot] = limbMarkers[foot].position.clone().sub(body.position); // hang where it is now
      statusText.textContent = limbLabels[foot] + " came off! Grab with a hand";
    }
  }
}

// Put the cubes that are in the air where they hang from the body.
// (A cube being dragged follows the mouse instead, but stays in reach.)
function placeAirCubes() {
  liveBodySpot.x = body.position.x; // the position value uses the flying body
  liveBodySpot.y = body.position.y;
  for (const limb of limbNames) {
    if (limbInAir[limb] && limb !== draggingLimb) {
      limbMarkers[limb].position.copy(body.position).add(airOffset[limb]);
    }
  }
  if (draggingLimb !== null && limbInAir[draggingLimb]) {
    keepInReachInAir(draggingLimb, limbMarkers[draggingLimb].position);
  }
}

// In the air, a cube can only go as far as its limb reaches from the body's
// shoulder or hip. Gives back true if it had to be pulled back.
function keepInReachInAir(limb, spot) {
  let pulledBack = pullIntoReach(limb, spot, body.position);
  // And not out of your lane (step 38). Connected panels: it can go over a gap.
  if (panelWallIsOn()) {
    return keepAboveFloor(spot) || pulledBack;
  }
  if (keepInLane(spot)) {
    pulledBack = true;
  }
  return pulledBack;
}

// After the first catch, the body doesn't just stop in the air: it sags
// into the holds it caught (Amy). A hand: the body hangs below it, with the
// arm almost straight. Two hands: halfway between those spots. A foot never
// pulls the body, but the body can't sag so far that a caught foot is out of
// reach. The body slides there smoothly, faster when it's far away.
const catchSagSpeed = 6;         // bigger = the body gets there faster
const catchArmStraightness = 0.95; // the hanging arm is 95% straight

function sagIntoCatch(seconds) {
  const caughtLimbs = limbNames.filter(function (limb) {
    return limbInAir[limb] === false;
  });
  const target = hangSpotFor(caughtLimbs, body.position);

  // Slide part of the way there this frame (smooth, like a swing settling).
  const amount = 1 - Math.exp(-catchSagSpeed * seconds);
  body.position.x = body.position.x + (target.x - body.position.x) * amount;
  body.position.y = body.position.y + (target.y - body.position.y) * amount;
  placeAirCubes(); // the limbs still in the air hang from the moving body
}

// Where does the body hang after a jump, when these limbs caught their holds?
// (bodySpot is where the body is now.)
function hangSpotFor(caughtLimbs, bodySpot) {
  const caughtHands = caughtLimbs.filter(isHandLimb);

  // Where the body wants to hang: below the caught hands. (Only a hand
  // stops the flight, so there is always one by now.)
  const target = { x: bodySpot.x, y: bodySpot.y };
  if (caughtHands.length > 0) {
    target.x = 0;
    target.y = 0;
    for (const hand of caughtHands) {
      const hold = findHold(climber[hand]);
      const armLength = catchArmStraightness * maxLimbStretch[hand];
      target.x = target.x + hold.x;
      target.y = target.y + hold.y - armLength - limbJoinHeight[hand];
    }
    target.x = target.x / caughtHands.length;
    target.y = target.y / caughtHands.length;
  }

  // Every caught limb must still reach its hold from that spot.
  // (Pull the spot back toward a hold that is too far, a few times over.)
  for (let round = 0; round < 10; round++) {
    for (const limb of caughtLimbs) {
      const hold = findHold(climber[limb]);
      const joinY = target.y + limbJoinHeight[limb];
      const distance = reachBetween(hold.x, hold.y, target.x, joinY);
      const reach = maxLimbStretch[limb];
      if (distance > reach) {
        target.x = hold.x + (target.x - hold.x) / distance * reach;
        target.y = hold.y + (joinY - hold.y) / distance * reach - limbJoinHeight[limb];
      }
    }
  }
  return target;
}

// Fall in the middle of a jump. The fall keeps the speed the body already
// had going down, so it doesn't stop for a moment before falling.
function fallFromJump(message) {
  let speedDown = 0;
  if (isFlying && jumpSpeed < 0) {
    speedDown = -jumpSpeed; // jumpSpeed is - going down; fallSpeed is + going down
  }
  fallAndCount(message); // this starts the fall with fallSpeed = 0...
  fallSpeed = speedDown; // ...so give it the jump's speed instead
}

// A limb was dropped during a jump: try to catch the hold under it.
function catchHold() {
  const limb = draggingLimb;
  const marker = limbMarkers[limb];
  const isHand = limb === "leftHand" || limb === "rightHand";
  let hold = findClosestHold(marker.position.x, marker.position.y);
  if (hold === null && isHand === false && isOffTheWall(marker.position) === false) {
    hold = wallSpotFor(marker.position.x, marker.position.y); // a foot can smear on the bare wall
  }
  stopDragging();
  controls.enabled = true;

  if (hold === null) {
    // A hand can't catch the bare wall: that's a miss.
    statusText.textContent = "No hold there. Keep trying";
    placeAirCubes(); // the cube goes back to hanging from the body
    return;
  }

  // Hands and feet can slip off when they catch a hold (Amy's chances for
  // each type), and any grab has the bad-luck chance too.
  let slipText = "";
  const catchMove = { limb: limb, hold: hold };
  // Amy: a bigger hold slips less (a 2x hold half as often), a smaller one
  // more (see goodSizeOf in holds.js).
  if (isHand && Math.random() < handSlipChance[handTypeOf(hold)] / goodSizeOf(hold)) {
    slipText = "Hand slipped off";
  } else if (isHand === false && Math.random() < footSlipChance[hold.type] / goodSizeOf(hold)) {
    slipText = "Foot slipped off";
  } else if (limbSlippedByChance([catchMove]) !== null) {
    slipText = slipMessage(catchMove);
  }
  if (slipText !== "") {
    // Amy: you don't fall straight away. The hand stays in the air.
    placeAirCubes(); // its cube goes back to hanging from the body
    if (isFlying) {
      // Nothing has caught a hold yet, so you're still flying: try again!
      statusText.textContent = slipText + "! Keep trying";
      return;
    }
    // Something is holding on: work out the position with every limb that's
    // still in the air. Below slipFallScore, you fall.
    if (restScore(climber, liftedLimbs()) < slipFallScore) {
      fallFromJump(slipText + ", you fell!");
    } else {
      statusText.textContent = slipText + "! Grab a hold";
    }
    return;
  }

  // Caught it!
  playGrab(); // step 40
  climber[limb] = hold.id;
  limbInAir[limb] = false;
  marker.position.set(hold.x, hold.y, 0.35);
  const cost = holdExtraCost[hold.type];
  loseStamina(cost);
  if (isFalling) {
    return; // out of stamina
  }
  // Amy: only a HAND stops the fall. A foot catches its hold, but the body
  // keeps flying (and falling), so the foot can come off again if the body
  // drops too far below it (see feetComeOff).
  if (isFlying && isHand) {
    isFlying = false;
    firstCatchTime = Date.now();
    jumpSpeed = 0; // the hand holds the body: no more falling speed
  }
  let message = limbLabels[limb] + ": " + holdName(hold);
  if (cost > 0) {
    message = message + ", -" + cost;
  }
  statusText.textContent = message;

  // A hand on the finish hold, or every limb holding on again: the jump is over.
  const stillInAir = limbNames.filter(function (name) {
    return limbInAir[name];
  });
  const isAtTheTop = isHand && hold.kind === "finish" && lastClipIsDone(); // (see reachedTheTop)
  if (isAtTheTop || stillInAir.length === 0) {
    finishJump();
  } else {
    placeAirCubes();
  }
}

// Amy: when the 4th limb catches, the body doesn't teleport to its real spot.
// It starts where it was and slides there smoothly over a moment.
const settleSpeed = 8;  // bigger = the body gets there faster
const underclingSettleSpeed = 3; // slower, for standing up into an undercling
let settleSpeedNow = settleSpeed;
const bigBodyMove = 0.1; // a body move longer than this slides (Amy)
let settleTarget = null; // the body's real spot (null = not sliding)
let settleOffset = null; // how far from the real spot it still is
let settleLastSpot = null; // where we put the body last frame

function startSettle(fromSpot, speed = settleSpeed) {
  settleSpeedNow = speed;
  settleTarget = body.position.clone();
  settleOffset = fromSpot.clone().sub(settleTarget);
  body.position.copy(fromSpot);
  settleLastSpot = fromSpot.clone();
}

// Called every frame while the body slides into place.
function updateSettle(seconds) {
  if (body.position.distanceTo(settleLastSpot) > 0.0001) {
    settleTarget = null; // something else moved the body (a new move, a fall)
    return;
  }
  settleOffset.multiplyScalar(Math.exp(-settleSpeedNow * seconds)); // a part of the way
  if (settleOffset.length() < 0.005) {
    settleOffset.set(0, 0, 0); // close enough: arrive
  }
  body.position.copy(settleTarget).add(settleOffset);
  settleLastSpot.copy(body.position);
  if (settleOffset.length() === 0) {
    settleTarget = null; // done sliding
  }
}

// Amy: one second (catchSettleTime) after the first catch, the jump is over,
// even if some limbs are still in the air. Each of those limbs goes on the
// hold where its cube hangs (or the bare wall), and you can keep climbing.
const catchSettleTime = 1000; // milliseconds

function endCatchAfterAWhile() {
  if (isFalling || firstCatchTime === null || Date.now() - firstCatchTime < catchSettleTime) {
    return; // not caught yet, or not a second yet
  }
  if (draggingLimb !== null) {
    stopDragging(); // a limb you were moving stays where it is
  }
  for (const limb of limbNames) {
    if (limbInAir[limb]) {
      climber[limb] = landingSpotFor(limb, limbMarkers[limb].position);
      limbInAir[limb] = false;
    }
  }
  finishJump();
}

// Which hold (or bare wall) does a limb land on, if its cube hangs at this
// spot when a jump ends? Gives back the hold's id. (Can change the spot.)
function landingSpotFor(limb, spot) {
  if (isOffTheWall(spot)) {
    keepInLane(spot); // it hung over a gap: put it on the closest bit of wall
  }
  return findSpotFor(limb, spot.x, spot.y).id;
}

// Is a hand on an undercling in these limb holds?
function onUndercling(limbHolds) {
  return findHold(limbHolds.leftHand).type === "undercling" ||
         findHold(limbHolds.rightHand).type === "undercling";
}

// Amy: picking a hand up off an undercling made the body drop in one frame
// (it stops standing up). So while a limb is dragged, if the body's spot
// jumps more than bigBodyMove, the body you see slides there slowly instead.
// Small moves still follow the mouse right away. Only the drawing is
// smoothed: the rules use the real spot (liveBodySpot).
let realBodySpot = null;  // where the game last put the body
let drawnBodySpot = null; // where we're drawing it
let isSmoothingBody = false;

function smoothBodyJumps(seconds) {
  if (draggingLimb === null || isInJump) {
    // Not dragging: just remember where the body is, for the next drag.
    realBodySpot = body.position.clone();
    drawnBodySpot = body.position.clone();
    isSmoothingBody = false;
    return;
  }
  // Did the game move the body since last frame? If the body is still where
  // we drew it, nothing changed and the real spot is the same as before.
  let realNow = body.position.clone();
  if (drawnBodySpot !== null && body.position.distanceTo(drawnBodySpot) < 0.000001) {
    realNow = realBodySpot.clone();
  }
  if (drawnBodySpot === null) {
    drawnBodySpot = realNow.clone();
  }
  if (isSmoothingBody === false && realNow.distanceTo(drawnBodySpot) > bigBodyMove) {
    isSmoothingBody = true; // a big jump: start sliding
  }
  if (isSmoothingBody) {
    drawnBodySpot.lerp(realNow, 1 - Math.exp(-underclingSettleSpeed * seconds));
    if (drawnBodySpot.distanceTo(realNow) < 0.005) {
      isSmoothingBody = false; // caught up
    }
  }
  if (isSmoothingBody === false) {
    drawnBodySpot.copy(realNow);
  }
  realBodySpot = realNow;
  body.position.copy(drawnBodySpot);
}

// Do these moves grab an undercling, or let go of one? (Only hands count.)
function movesTouchUndercling(moves) {
  for (const move of moves) {
    if (move.limb === "leftHand" || move.limb === "rightHand") {
      const oldHold = findHold(climber[move.limb]);
      if (oldHold.type === "undercling" || move.hold.type === "undercling") {
        return true;
      }
    }
  }
  return false;
}

// The jump is over. It counts as one move.
function finishJump() {
  endJump();
  moveCount = moveCount + 1;
  const bodyBeforeLanding = body.position.clone();
  updateClimber(); // the body's real spot between the four holds
  startSettle(bodyBeforeLanding); // but it slides there instead of teleporting
  recordHighPoint();
  updateDrainText();
  if (reachedTheTop()) {
    finishClimb();
  } else if (positionTooLow(climber)) {
    fallAndCount("You fell!");
  } else if (limbsOnRealHolds(climber) <= 1) {
    fallAndCount("Only one limb on, you fell!");
  } else {
    rememberGoodPosition();
    statusText.textContent = "Dyno done! " + (handOnFinish() ? clipFirstText : statusText.textContent);
  }
}

// Forget the jump (it ended, or you fell, or the climb restarted).
function endJump() {
  isInJump = false;
  isFlying = false;
  jumpSpeed = 0;
  firstCatchTime = null;
  for (const limb of limbNames) {
    limbInAir[limb] = false;
  }
}

// Redraw the climber: normally from its data (updateClimber), but in the
// middle of a jump the cubes in the air hang from the body instead.
function refreshClimber() {
  if (isInJump) {
    placeAirCubes();
  } else {
    updateClimber();
  }
}

// 17c. Falling on a rope: toprope (step 69, Amy) or lead (step 71). It catches you, and you hang
//     on it. Your stamina fills up while you hang. Pick any limb to get back on
//     the wall, where you last had a good position. Hold T to get lowered. (rope.js draws it all.)
const ropeStaminaPerSecond = 50;    // how fast stamina fills up while you hang
const leastStaminaToGetBackOn = 50; // so you can't get on with nothing and fall right away
let isOnRope = false;     // true from the moment you fall until you're back on the wall
let isHanging = false;    // true once the rope has caught you
let isGettingBackOn = false; // true while you swing back to the wall (backon.js)
let ropeFallLength = 0;   // how far this fall goes before the rope catches you, in meters
let ropeFallHasStarted = false; // has rope.js started moving the climber for this fall?
let isGoingDown = false;  // true while the rope takes you down to the ground (Reset player)
let ropeFalls = 0;         // how many times you fell on this climb
let goodPositions = [];   // every good position of this try, from the start up to the last one

// Add the position you're in now to the list: the four limb holds, and where
// you'd hang on the rope if you let go there.
function rememberGoodPosition() {
  goodPositions.push({
    leftHand: climber.leftHand,
    rightHand: climber.rightHand,
    leftFoot: climber.leftFoot,
    rightFoot: climber.rightFoot,
    hangingSpot: hangingSpotFor(findBodySpot(climber))
  });
}

// Getting lowered part of the way (Amy): hold T, and the rope takes you down along
// the way you climbed up, until you let go of the key.
const loweringSpeed = 1;    // meters per second
let isLowerKeyDown = false;
let isLoweredNow = false;   // have you been lowered since you let go of the wall?

document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "lower") === false || gameKeysAreOff() || event.repeat) {
    return;
  }
  if (game.rope !== "toprope") {
    statusText.textContent = "Only on toprope";
    return;
  }
  if (isFinished || isGoingDown || isInJump || isGettingBackOn) {
    return;
  }
  isLowerKeyDown = true;
  if (isFalling === false) {
    letGoOnRope("Letting go..."); // (not a fall, so it isn't counted)
  }
});

document.addEventListener("keyup", function (event) {
  if (pressedKeyIs(event, "lower") && isLowerKeyDown) {
    isLowerKeyDown = false;
    if (isHanging) {
      statusText.textContent = "Pick a limb to get back on";
    }
  }
});

// Leaving the window while holding the key: the game never hears you let go of it.
window.addEventListener("blur", function () {
  isLowerKeyDown = false;
});

// Called every frame while you hang and hold the key.
function lowerABit(seconds) {
  // The next spot to go to: the latest good position that's lower than you are now.
  const height = hangingSpotNow().y;
  const next = goodPositions.findLast(function (position) {
    return position.hangingSpot.y < height - 0.03; // (0.03: don't stop for a spot you're already at)
  });
  if (next === undefined) {
    statusText.textContent = "Can't go lower. Pick a limb to get back on";
    return;
  }
  lowerToward(next.hangingSpot, loweringSpeed * seconds);
  isLoweredNow = true;
  statusText.textContent = "Going down...";
}

// The distance between two real spots, up and sideways only. How far out from the wall
// they are doesn't count: under a big overhang you hang far out, so the closest spot
// would be one high up on the overhang, and falling would hardly cost you anything.
function howFarSeenFromFront(spotA, spotB) {
  return Math.hypot(spotA.x - spotB.x, spotA.y - spotB.y);
}

// Which good position do you get back on? Normally the last one. After getting
// lowered, it's the one closest to where you hang. The later ones are forgotten,
// so the list is still the way you climbed up.
function positionToGetBackOn() {
  if (isLoweredNow) {
    const here = hangingSpotNow();
    let closest = 0;
    for (let i = 1; i < goodPositions.length; i = i + 1) {
      if (howFarSeenFromFront(goodPositions[i].hangingSpot, here) < howFarSeenFromFront(goodPositions[closest].hangingSpot, here)) {
        closest = i;
      }
    }
    goodPositions = goodPositions.slice(0, closest + 1);
  }
  return goodPositions[goodPositions.length - 1];
}

// How far would you fall right now before the rope catches you? null = it won't: you
// have no rope, nothing is clipped yet, or you'd hit the ground first.
function ropeFallLengthNow() {
  if (game.rope === "toprope") {
    return fallLength;
  }
  if (clippedClips.length === 0) { // (always 0 with no rope)
    return null;
  }
  return leadFallLength(clippedClips[clippedClips.length - 1].ropeSpot);
}

function ropeWillCatch() {
  return ropeFallLengthNow() !== null;
}

// A real fall on the rope: count it, then let go.
function fallOnRope(startMessage) {
  if (isFalling) {
    return; // already falling, so ignore
  }
  ropeFalls = ropeFalls + 1;
  letGoOnRope(startMessage);
}

// Come off the wall, onto the rope. isFalling stays true until you're back on the wall, so
// you can't move, rest or jump while you hang.
function letGoOnRope(startMessage) {
  ropeFallLength = ropeFallLengthNow(); // (first, because the next lines can move the body)
  isFalling = true;
  isOnRope = true;
  isHanging = false;
  // On lead you fall farther, so you get back on lower down, like after getting lowered.
  isLoweredNow = game.rope === "lead";
  ropeFallHasStarted = false;
  stopClipping();

  // Cancel anything the player was doing.
  stopDragging();
  endJump();
  controls.enabled = true;
  clearInterval(restTimer);
  clearInterval(staminaTimer); // no draining while you hang (getting back on starts it again)
  isResting = false;
  restButton.disabled = false;

  statusText.textContent = startMessage;
  playFall();
  fallSpeed = 0; // (fallFromJump changes this, right after)
}

// Called by the animation loop every frame while you're on the rope.
function updateRopeFall(seconds) {
  if (isGettingBackOn) {
    if (moveGettingBackOn(seconds)) {
      finishGettingBackOn();
    }
    return;
  }
  if (ropeFallHasStarted === false) {
    const lastClip = clippedClips[clippedClips.length - 1];
    startHanging(fallSpeed, ropeFallLength, lastClip === undefined ? undefined : lastClip.ropeSpot);
    ropeFallHasStarted = true;
  }
  const isCaught = moveHanging(seconds, gravity, isGoingDown || (isHanging && isLowerKeyDown));
  if (isGoingDown) {
    if (isCaught === false) {
      return; // still dropping
    }
    statusText.textContent = "Going down...";
    if (lowerToGround(seconds, findBodySpot(game.route.startPositions))) {
      restartClimb();
      statusText.textContent = "On the ground";
    }
    return;
  }
  if (isCaught && isHanging === false) {
    isHanging = true;
    let howFar = "";
    if (game.rope === "lead") {
      howFar = " after " + ropeFallLength.toFixed(1) + " m"; // toFixed(1): one number after the dot
    }
    statusText.textContent = brokenText + "Caught" + howFar + "! Pick a limb to get back on";
  }
  if (isHanging && isLowerKeyDown) {
    lowerABit(seconds);
  }
  if (isHanging) {
    const wasTooTired = stamina < leastStaminaToGetBackOn;
    stamina = Math.min(stamina + ropeStaminaPerSecond * seconds, mostStamina()); // never above full
    updateStaminaBar();
    if (wasTooTired && stamina >= leastStaminaToGetBackOn && isLowerKeyDown === false) {
      statusText.textContent = "Pick a limb to get back on";
    }
  }
}

// Go from hanging on the rope back to your last good position. First you see the climber
// swing back to the wall and grab the holds (Amy, backon.js). Pick a limb again to skip that.
function getBackOn() {
  if (isGettingBackOn) {
    finishGettingBackOn();
    return;
  }
  if (stamina < leastStaminaToGetBackOn) {
    statusText.textContent = "Hang a little longer first";
    return;
  }
  const position = positionToGetBackOn();
  isGettingBackOn = true;
  isLowerKeyDown = false;
  for (const limb of limbNames) {
    climber[limb] = position[limb];
  }
  resetJointSides();
  updateClimber(); // the rules know the new position now, and backon.js moves the climber you see
  startGettingBackOn();
  statusText.textContent = "Swinging back...";
}

// The climber is on the holds: now you can move again.
function finishGettingBackOn() {
  isGettingBackOn = false;
  isFalling = false;
  isOnRope = false;
  isHanging = false;
  stopHanging();

  // Start the timer again. The drain starts slow again too.
  staminaTimer = null;
  startStaminaTimer();
  updateDrainText();
  statusText.textContent = "Back on the wall";
}

// The rope buttons (step 70): No rope, Toprope or Lead. Changing the rope starts the
// climb again, so you can't fall on a rope and then finish without it.
const ropeMessages = {
  none: "No rope: falls hit the ground",
  toprope: "Toprope: the rope catches you",
  lead: "Lead: press C, then drag a hand to a clip"
};
for (const button of document.querySelectorAll("input[name=rope]")) {
  button.addEventListener("change", function () {
    game.rope = button.value;
    button.blur(); // or the arrow keys would change the rope later
    stopDragging();
    controls.enabled = true;
    restartClimb();
    jumpCameraToClimber();
    statusText.textContent = ropeMessages[game.rope];
  });
}

// 17d. Clipping on lead (step 70, Amy). Press C and the clips glow. Then drag a hand
//      to one and let go: the rope is in the clip, and the hand goes back to its hold.
//      It costs no stamina itself, but the drain goes on while you do it.
let isClipping = false; // did you press C?

function stopClipping() {
  isClipping = false;
  setClipsGlow(false);
}

// Is the limb you're dragging a hand that's going to clip? (Feet still move normally,
// and so do two limbs at once.)
function isClippingWithHand() {
  return isClipping && draggingLimb !== null && isHandLimb(draggingLimb) && secondLimb === null;
}

document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "clip") === false || gameKeysAreOff() || event.repeat) {
    return;
  }
  if (game.rope !== "lead") {
    statusText.textContent = "Clips are only for Lead";
    return;
  }
  if (isFinished || isFalling || isInJump || isResting) {
    return;
  }
  if (isClipping) {
    stopClipping(); // C again: you don't want to clip after all
    statusText.textContent = "Stopped clipping";
    return;
  }
  isClipping = true;
  setClipsGlow(true);
  statusText.textContent = "Drag a hand to a glowing clip";
});

// The hand was let go while clipping. Is it at a clip? Either way it goes back to its hold.
function dropOnClip() {
  const hand = draggingLimb;
  const spot = limbMarkers[hand].position;
  const clip = closestClip(spot.x, spot.y);
  const problem = clip === null ? "No clip there" : whyHandCantClip(hand, clip);

  if (problem === "") {
    clipRope(clip);
    stopClipping();
    startStaminaTimer(); // (clipping can be the first thing you do on a climb)
    updateDrainText();
    playGrab();
    statusText.textContent = "Clipped! " + clippedClips.length + (clippedClips.length === 1 ? " clip" : " clips");
  } else {
    statusText.textContent = problem; // you're still clipping, so you can try again
  }

  stopDragging();
  updateClimber(); // the hand goes back to its hold
  controls.enabled = true; // the camera can turn again

  if (problem === "" && reachedTheTop()) {
    finishClimb(); // you were at the finish already, and that was the last clip
  }
}

// Like isAcrossACrack, but for a hand that's clipping. Your body leans over to the clip while
// you drag, so this measures from where the body and the hand are NOW: is the real distance
// from the shoulder to the hand, or from the hand to the clip, too big?
function isClipAcrossACrack(hand, clip) {
  if (panelWallIsOn() === false) {
    return false; // the older walls have no cracks
  }
  const bodySpot = liveBodySpot;
  const handSpot = limbMarkers[hand].position;
  const shoulder = wallPoint(bodySpot.x, bodySpot.y + limbJoinHeight[hand], 0.35);
  const realHand = wallPoint(handSpot.x, handSpot.y, 0.35);
  const realClip = wallPoint(clip.x, clip.y - clipHandDrop, 0.35);
  return shoulder.distanceTo(realHand) > maxLimbStretch[hand] + crackWiggleRoom ||
         realHand.distanceTo(realClip) > clipReach + crackWiggleRoom;
}

// Why can't this hand clip this clip? Gives back "" if it can.
function whyHandCantClip(hand, clip) {
  const problem = whyCantClip(clip);
  if (problem !== "") {
    return problem;
  }
  if (isClipAcrossACrack(hand, clip)) {
    return "Too far across the gap";
  }
  if (restScore(climber, [hand]) < fallScore) {
    return "Your other hand can't hold on here";
  }
  return "";
}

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

// Did you reach the top? On lead the rope has to be in the last clip too (Amy).
function reachedTheTop() {
  return handOnFinish() && lastClipIsDone();
}

// What to say when a hand is on the finish hold, but the last clip isn't clipped yet.
const clipFirstText = "Clip the last clip first (C)";

function finishClimb() {
  isFinished = true;
  clearInterval(staminaTimer); // stop losing stamina

  // How long the climb took, in whole seconds.
  const seconds = Math.round((Date.now() - climbStartTime) / 1000);

  finishRoute.textContent = game.route.name + " (" + game.route.grade + ")";
  finishStats.textContent = seconds + " s, " + moveCount + " moves, " + Math.ceil(stamina) + " stamina";

  climbAgainButton.textContent = "Climb again";
  if (game.route.isBoulder) {
    recordBoulder(); // now it's green in the Pick a boulder pop-up (Amy)
    finishNote.textContent = winStaminaBack();
    climbAgainButton.textContent = account.lostStamina === 0 ? "Pick a boulder" : "Next boulder";
  } else if (game.route.isMakerTest) {
    finishNote.textContent = "Just a try, no ascent";
  } else if (ropeFalls > 0) {
    // Any fall means this finish counts for nothing (Amy).
    const falls = ropeFalls === 1 ? "1 fall" : ropeFalls + " falls";
    finishNote.textContent = falls + ", no ascent";
  } else if (game.rope === "toprope") {
    recordTopropeAscent(); // a half ascent
    if (isCompleted(game.route.id)) {
      finishNote.textContent = "Toprope (already a full ascent)";
    } else {
      finishNote.textContent = "Half ascent!";
    }
  } else {
    recordAscent(seconds); // on lead or with no rope: a full ascent. Save it in the account (part 20)
    finishNote.textContent = "Full ascent! Total: " + account.completedRoutes[game.route.id].ascents;
  }

  finishScreen.style.display = "block"; // show the screen (our dot can click "Climb again")
  statusText.textContent = "Top!";
  playFinish(); // step 40
  if (game.rope !== "none") {
    afterWin = "at the top"; // the rest happens behind the finish screen (part 19b)
    secondsAtTheTop = 0;
  }
}

// 19b. After a win on a rope (Amy): behind the finish screen, the belayer lowers you to the
//      mat, and you untie. Looks only: your finish is already saved.
const waitAtTheTop = 0.8; // seconds before you let go
let secondsAtTheTop = 0;

// Called every frame.
function updateAfterWin(seconds) {
  if (afterWin === "at the top") {
    secondsAtTheTop = secondsAtTheTop + seconds;
    if (secondsAtTheTop >= waitAtTheTop) {
      letGoAfterWin();
    }
  } else if (afterWin === "going down") {
    const isCaught = moveHanging(seconds, gravity, true); // true: no swinging
    if (isCaught && lowerToGround(seconds, findBodySpot(game.route.startPositions))) {
      stopHanging();
      startUntying(); // onthemat.js
      afterWin = "on the mat";
    }
  } else if (afterWin === "on the mat") {
    moveUntying(seconds);
  }
}

function letGoAfterWin() {
  const lastClip = clippedClips[clippedClips.length - 1]; // (undefined on a toprope)
  const clipSpot = lastClip === undefined ? undefined : lastClip.ropeSpot;
  const drop = dropAfterWin(clipSpot);
  if (drop === null) {
    afterWin = "nothing"; // the rope wouldn't hold you, so you stay at the top
    return;
  }
  startHanging(0, drop, clipSpot);
  if (drop === 0) {
    pullRopeTight();
  }
  afterWin = "going down";
}

// Called when the climb starts again.
function stopAfterWin() {
  afterWin = "nothing";
  stopOnTheMat();
}

// Is the climber you see on the way down, or down already? (For the camera.)
function isDownAfterWin() {
  return afterWin === "going down" || afterWin === "on the mat";
}

// Climb again: hide the screen and start over from the ground.
// (After a boulder it says "Next boulder", or "Pick a boulder" with full stamina.)
climbAgainButton.addEventListener("click", function () {
  if (game.route.isBoulder) {
    if (account.lostStamina === 0) {
      showMenu(); // the pop-up opens on top of the menu
    }
    chooseBoulder();
    return;
  }
  resetClimb(); // hides the screen and starts over (see part 20)
  statusText.textContent = "Choose a limb";
});

// Glide the camera a little closer to the climber's body every frame.
// The camera and its target move by the same amount, so the angle and zoom stay the same.
function followClimber(seconds) {
  if (game.isInMaker && game.isWatching === false) {
    return; // no climber in the route maker: the camera stays where you put it
  }
  if (game.isInMenu && game.isWatching === false) {
    return; // the menu shows the whole world strip (see showWorldBehindMenu)
  }
  if (draggingLimb !== null) {
    return; // hold the camera still while a limb is dragged (the body is stretching)
  }
  if (game.isWatching) {
    seconds = seconds * replaySpeed; // a faster replay needs a faster camera (Amy)
  }
  // What fraction of the way to go this frame (never more than all of it).
  let amount = (game.isWatching ? watchSpeed : followSpeed) * seconds;
  if (amount > 1) {
    amount = 1;
  }

  // A long fall gets faster than the glide (step 53). So if this step would leave
  // the camera too far behind, take a bigger one that leaves exactly
  // farthestBehindFall. After the landing, it glides the rest of the way.
  if (isDropping || isGoingDown || afterWin === "going down" || (isOnRope && isHanging === false)) {
    const gap = shownBody.position.distanceTo(controls.target);
    if (gap * (1 - amount) > farthestBehindFall) {
      amount = 1 - farthestBehindFall / gap;
    }
  }

  // step = (body position - target position) x amount
  const step = new THREE.Vector3();
  step.subVectors(shownBody.position, controls.target); // the body you see (step 34)
  step.multiplyScalar(amount);

  controls.target.add(step);
  camera.position.add(step);
  swingCameraGently(seconds); // turn to face a new wall, if it's really different
  keepCameraAboveFloor();
  controls.update();
}

// Move the camera to the climber all at once, with no glide. Like in
// followClimber, the camera and its target move by the same amount, so your angle
// and zoom stay the same.
function jumpCameraToClimber() {
  bendEverything(); // first put the body you see where the climber is now
  const step = new THREE.Vector3();
  step.subVectors(shownBody.position, controls.target);
  controls.target.add(step);
  camera.position.add(step);
  keepCameraAboveFloor();
  controls.update();
}

// Watching the grader's climber (Amy), live or in a replay: the camera goes to the
// climber and follows it, also in the menu and the route maker. Afterwards it
// goes back to where it was. "speed" is how quickly it follows (like followSpeed).
// With a holdToSee, the camera stands still, far enough back to see that hold and
// the climber.
let watchSpeed = followSpeed;
let cameraBefore = null; // where the camera was before you started watching

function startWatching(speed, holdToSee = null) {
  watchSpeed = speed;
  cameraBefore = { spot: camera.position.clone(), target: controls.target.clone() };
  game.isWatching = true;
  setClimberVisible(true); // the menu and the maker hide the climber
  freeCamera(); // the menu limits the camera's turning
  placeCameraInFront();
  if (holdToSee !== null) {
    watchSpeed = 0;
    const holdSpot = wallPoint(holdToSee.x, holdToSee.y, 0.35);
    const gap = shownBody.position.distanceTo(holdSpot);
    controls.target.lerpVectors(shownBody.position, holdSpot, 0.5); // halfway between them
    camera.position.copy(openCameraSpot(Math.max(cameraDistance, gap * 1.5)));
    controls.update();
  }
}

function stopWatching() {
  game.isWatching = false;
  setClimberVisible(false);
  camera.position.copy(cameraBefore.spot);
  controls.target.copy(cameraBefore.target);
  controls.update();
}

// 20. Starting a climb and going back to the menu. (The menu screen itself,
//     with its route cards and filters, is in menu.js.)
const menuScreen = document.getElementById("menu-screen");
const menuButton = document.getElementById("menu-button");
const backToMenuButton = document.getElementById("back-to-menu");

// Stop whatever the climb was doing and put the climber back at the start,
// with no finish screen.
function resetClimb() {
  freeCamera(); // the menu limits the camera's turning (limitMenuTurning)
  controls.maxDistance = farthestZoom; // the menu may have made this bigger (showWorldBehindMenu)
  finishScreen.style.display = "none";
  isFinished = false;
  restartClimb();
}

// The Boulder button in the menu. It works even when you're too tired for a real climb.
document.getElementById("boulder-button").addEventListener("click", chooseBoulder);

// With full stamina you pick a boulder yourself. If some is missing, you get a random one.
function chooseBoulder() {
  if (account.lostStamina === 0) {
    showBoulderPicker();
  } else {
    startBoulder(randomBoulder());
  }
}

// Every boulder has the same chance. (So a difficulty with more boulders comes up more.)
let lastBoulder = null;

function randomBoulder() {
  let next = lastBoulder;
  while (next === lastBoulder) { // pick again if it's the same one as last time
    // Math.random() is from 0 up to 1, so with 18 boulders this is a whole number from 0 to 17.
    next = boulders[Math.floor(Math.random() * boulders.length)];
  }
  return next;
}

function startBoulder(boulder) {
  lastBoulder = boulder;
  startClimb(boulder);
  let prize = "Just for fun!";
  if (account.lostStamina > 0) {
    // (The impossible one gives back 500, but you never win more than what's missing.)
    prize = "Top: +" + Math.min(boulder.staminaBack, account.lostStamina) + " stamina";
  }
  statusText.textContent = "Boulder (" + boulder.grade + "). " + prize;
}

makeBoulderButtons(startBoulder);

const ropeChoice = document.getElementById("rope-choice");
const makerReturnButton = document.getElementById("maker-return");

// Start: hide the menu and load the chosen route.
function startClimb(chosenRoute) {
  game.route = chosenRoute;
  // A boulder is too low for a rope, so the rope buttons hide. On other climbs you
  // have the rope you picked.
  if (chosenRoute.isBoulder) {
    game.rope = "none";
    ropeChoice.style.display = "none";
  } else {
    game.rope = document.querySelector("input[name=rope]:checked").value;
    ropeChoice.style.display = "";
  }
  buildWall();
  buildHolds();
  fadeOtherHolds(); // step 58: only this climb's holds stay bright
  resetClimb();
  placeCameraInFront();
  menuScreen.style.display = "none";
  game.isInMenu = false;
  setClimberVisible(true);              // the menu hid the climber
  gameArea.classList.remove("in-menu"); // and the climbing HUD (style.css)
  // "Back to maker" only shows while trying a route from the route maker (step 36).
  if (chosenRoute.isMakerTest || chosenRoute.isBoulder) {
    playStartClimb(); // step 40 (a menu climb already played it when the zoom began)
  }
  if (chosenRoute.isMakerTest) {
    makerReturnButton.style.display = "inline-block";
  } else {
    makerReturnButton.style.display = "none";
  }
  statusText.textContent = game.route.name + " (" + game.route.grade + "). Choose a limb";
}

// Back to the menu: end the climb and show the route list.
function showMenu() {
  playBackToMenu(); // step 40
  document.exitPointerLock(); // the menu uses the real mouse
  resetClimb();
  menuScreen.style.display = "block";
  game.isInMenu = true;
  showMenuScreen(); // redraw the panel (your newest results) and the world behind it
}

// Behind the menu: the whole strip of the world the switcher is on, with no
// climber and no HUD, seen from far enough back to fit every lane.
const menuPanelWidth = 380; // the left panel (#menu-panel in style.css)

function showWorldBehindMenu(route) {
  game.route = route;
  buildWall();
  buildHolds();
  resetClimb(); // the climber's holds must be this route's
  setClimberVisible(false);
  gameArea.classList.add("in-menu");

  // Far enough back to see the whole strip and the
  // whole wall, in the part of the screen the panel doesn't cover.
  // (wholeWallRoom in wall.js says how much space the whole wall takes up.)
  const wholeWall = wholeWallRoom();
  const stripWidth = wholeWall.right - wholeWall.left;
  const canvasWidth = renderer.domElement.clientWidth;
  const openPart = 1 - menuPanelWidth / canvasWidth; // how much of the screen you can see
  const halfView = Math.tan(camera.fov * Math.PI / 360); // half the view, per unit away
  const backForWidth = (stripWidth / 2 + 1) / (halfView * camera.aspect * openPart);
  // The tallest wall in the strip (a tilted panel is a bit less tall than its length).
  const wallTop = wholeWall.top;
  // Leave some room above and below: more for a tall wall, so its bottom doesn't
  // end up behind the menu's bottom bar (step 53).
  const roomAround = Math.max(1.5, wallTop / 10);
  const backForHeight = (wallTop / 2 + roomAround) / halfView;
  // Overhangs stick out toward you, so back up that much more (step 39).
  const mostOut = wholeWall.out;
  // A wide strip never puts the camera farther back than farthestZoom, or a long
  // row of your climbs would look tiny. But a tall wall may (step 53), so you
  // can always see its top.
  const distance = Math.max(Math.min(backForWidth + mostOut, farthestZoom), backForHeight + mostOut);

  // The panel covers the left part of the screen, so slide the camera left:
  // the strip then sits in the middle of the part you can see.
  const viewWidth = 2 * distance * halfView * camera.aspect; // world units across the screen
  let slide = (menuPanelWidth / 2) / canvasWidth * viewWidth;
  const isRound = isOnRoundWall(route);
  if (isRound) {
    // The camera has to turn around the exact middle of the island (step 72), or the
    // island would swing from side to side. So here the camera doesn't slide, but
    // the finished picture does: half the panel's width to the right.
    slide = 0;
    slidePicture(1);
  }

  // The strip's middle (with an even number of climbs, it's between two lanes).
  const stripMiddle = (wholeWall.left + wholeWall.right) / 2;

  // Look at the middle of the wall (a little lower, for the floor and signs).
  const lookHeight = wallTop / 2 - 0.5;
  controls.target.set(stripMiddle - slide, lookHeight, wholeWall.middleZ);
  camera.position.set(stripMiddle - slide, lookHeight + 1, wholeWall.middleZ + distance);
  // The controls pull the camera back in if it's past maxDistance, so allow this distance.
  controls.maxDistance = Math.max(farthestZoom, camera.position.distanceTo(controls.target));
  controls.update();
  limitMenuTurning(isRound);
}

// Slide the finished picture to the right, to make room for the menu panel. part is
// how much: 1 is half the panel's width, and 0 is not at all.
function slidePicture(part) {
  if (part === 0) {
    camera.clearViewOffset();
    return;
  }
  const width = renderer.domElement.clientWidth;
  const height = renderer.domElement.clientHeight;
  camera.setViewOffset(width, height, -menuPanelWidth / 2 * part, 0, width, height);
}

// --- Spinning the island (step 73) ---
// On a round wall, pointing at a climb's card spins the island until that climb is in
// front. The game always builds the climb you pick in front (at x = 0), so its side
// is in front right away. To hide that, the camera goes around by the same angle at
// the same moment, so the picture doesn't change. Then the camera swings back to the front.
const spinTime = 0.7;   // seconds
let spinFrom = 0;       // the angle the camera starts from
let spinTimePassed = null; // null = not spinning

function spinIslandTo(route) {
  if (game.route !== route) {
    const turn = ringTurnOf(route); // how far round it is from the climb in front now
    const fromMiddle = camera.position.clone().sub(controls.target);
    showWorldBehindMenu(route);
    fromMiddle.applyAxisAngle(new THREE.Vector3(0, 1, 0), -turn);
    camera.position.copy(controls.target).add(fromMiddle);
    controls.update();
  }
  spinFrom = controls.getAzimuthalAngle();
  spinTimePassed = 0;
}

function updateSpin(seconds) {
  spinTimePassed = spinTimePassed + seconds;
  const t = Math.min(spinTimePassed / spinTime, 1); // 0 at the start, 1 at the end
  const smooth = t * t * (3 - 2 * t);               // start slowly, end slowly (like updateZoom)
  const spot = spotAround(controls.target, spinFrom * (1 - smooth), camera.position);
  camera.position.copy(spot);
  controls.update();
  if (t === 1) {
    spinTimePassed = null;
  }
}

// A spot as high as "like" and as far from the middle, but at this angle around it.
function spotAround(middle, angle, like) {
  const out = Math.hypot(like.x - middle.x, like.z - middle.z);
  return new THREE.Vector3(middle.x + Math.sin(angle) * out, like.y, middle.z + Math.cos(angle) * out);
}

// Dragging the background stops the spin, so it never fights with your mouse.
controls.addEventListener("start", function () {
  spinTimePassed = null;
});

// In the menu you can drag the background to turn the view a LITTLE, but
// never all the way around: the camera can swing only menuTurnSide to the
// left or right, and menuTurnUp / menuTurnDown up or down, from where it
// started (all in radians; 0.35 is about 20 degrees). No zooming either.
const menuTurnSide = 0.35;
const menuTurnUp = 0.2;
const menuTurnDown = 0.15;
const menuTurnSpeed = 0.3; // turn slower than normal, so a small drag doesn't hit the limit right away
const roundTurnSpeed = 0.7; // a round wall has no limit to the side, so it can go faster

// isRound (step 72): around a round wall you can go as far as you like, to see
// every side. Up and down is still limited.
function limitMenuTurning(isRound) {
  const startUpDown = controls.getPolarAngle();       // how far the camera is tipped from straight up
  const startSide = controls.getAzimuthalAngle();     // how far it's swung around (0 = straight in front)
  controls.minAzimuthAngle = startSide - menuTurnSide;
  controls.maxAzimuthAngle = startSide + menuTurnSide;
  controls.minPolarAngle = startUpDown - menuTurnUp;
  controls.maxPolarAngle = startUpDown + menuTurnDown;
  controls.enableZoom = false;
  controls.rotateSpeed = menuTurnSpeed;
  if (isRound) {
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.rotateSpeed = roundTurnSpeed;
  }
}

// Climbing (or the route maker): the camera can turn freely again.
function freeCamera() {
  slidePicture(0); // the picture is back in the middle (a round wall's menu slides it)
  spinTimePassed = null;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = 0;
  controls.maxPolarAngle = Math.PI * 0.85; // same as at the top of this file
  controls.enableZoom = true;
  controls.rotateSpeed = 1; // OrbitControls' normal speed
}

// The mouse is over a climb's card in the menu: light up its lane and put
// the climber on its start holds. The climber's own lane is always the one
// in the middle (x = 0), so the strip is built again around this climb.
// (showWorldBehindMenu points the camera at the strip's middle, so the
// picture doesn't jump; only the climber moves over.) A round wall spins instead.
function showClimbInMenu(route) {
  if (zoomRoute !== null) {
    return; // already zooming into a climb
  }
  if (isOnRoundWall(route)) {
    spinIslandTo(route);
  } else if (game.route !== route) {
    showWorldBehindMenu(route);
  }
  setClimberVisible(true);
  lightUpLane(route);
}

// The mouse left the card: the lane stops glowing (the climber stays there).
function stopShowingClimb() {
  lightUpLane(null);
}

// Clicking a climb: the panel goes away, the camera zooms smoothly in to
// where the climb starts, and then the climb begins (startClimb).
const zoomTime = 0.8; // seconds
let zoomRoute = null;  // the climb we're zooming into, or null when not zooming
let zoomTimePassed = 0;
const zoomFromPosition = new THREE.Vector3();
const zoomFromTarget = new THREE.Vector3();
const zoomToPosition = new THREE.Vector3();
const zoomToTarget = new THREE.Vector3();

function zoomIntoClimb(route) {
  if (zoomRoute !== null) {
    return; // already zooming
  }
  if (canStartClimbing() === false) {
    return; // too tired: the button says how long to wait (stamina.js)
  }
  if (game.route !== route) {
    // (only if the mouse never went over its card)
    if (isOnRoundWall(route)) {
      spinIslandTo(route);
    } else {
      showWorldBehindMenu(route);
    }
  }
  playStartClimb(); // step 40: a whoosh while the camera zooms in
  setClimberVisible(true);
  lightUpLane(null);
  fadeOtherHolds(); // step 58: the other climbs fade as soon as you click
  menuScreen.style.display = "none"; // the panel and the bottom bar go away
  freeCamera(); // so the zoom isn't stopped by the menu's turning limits
  if (isOnRoundWall(route)) {
    slidePicture(1); // updateZoom slides it back a little every frame
  }

  // Where the camera is now, and where a climb puts it (placeCameraInFront).
  zoomFromPosition.copy(camera.position);
  zoomFromTarget.copy(controls.target);
  placeCameraInFront();
  zoomToPosition.copy(camera.position);
  zoomToTarget.copy(controls.target);
  // Back to the start; updateZoom moves it a little every frame.
  camera.position.copy(zoomFromPosition);
  controls.target.copy(zoomFromTarget);
  controls.update();

  zoomRoute = route;
  zoomTimePassed = 0;
}

// Called every frame while zooming.
function updateZoom(seconds) {
  zoomTimePassed = zoomTimePassed + seconds;
  const t = Math.min(zoomTimePassed / zoomTime, 1); // 0 at the start, 1 at the end
  // Ease in and out: start slowly, speed up, then slow down at the end.
  const smooth = t * t * (3 - 2 * t);
  camera.position.lerpVectors(zoomFromPosition, zoomToPosition, smooth);
  if (isOnRoundWall(zoomRoute)) {
    // You could be behind the island (step 73). A straight line would go right through
    // it, so go around the middle: the angle and the distance change a bit at a time.
    const middle = zoomFromTarget;
    const fromAngle = Math.atan2(zoomFromPosition.x - middle.x, zoomFromPosition.z - middle.z);
    const toAngle = Math.atan2(zoomToPosition.x - middle.x, zoomToPosition.z - middle.z);
    const fromSpot = spotAround(middle, fromAngle + (toAngle - fromAngle) * smooth, zoomFromPosition);
    const toSpot = spotAround(middle, fromAngle + (toAngle - fromAngle) * smooth, zoomToPosition);
    camera.position.lerpVectors(fromSpot, toSpot, smooth);
    slidePicture(1 - smooth);
  }
  controls.target.lerpVectors(zoomFromTarget, zoomToTarget, smooth);
  controls.update();
  if (t === 1) {
    const route = zoomRoute;
    zoomRoute = null;
    startClimb(route); // the camera is already where startClimb puts it
  }
}

menuButton.addEventListener("click", showMenu);
backToMenuButton.addEventListener("click", showMenu);

// Is this part of the page showing right now? (Give it the part's id.)
function isShowing(id) {
  return getComputedStyle(document.getElementById(id)).display !== "none";
}

// The M key goes back to the menu from any screen. On most screens it presses
// that screen's own Back button, so M and the button always do the same.
const popupIds = ["boulder-popup", "confirm-popup", "maker-check-popup", "edit-popup", "copy-popup", "maker-measuring-popup", "problem-popup"];
const screensWithBack = [
  { screen: "completions-screen", button: "completions-back" },
  { screen: "account-screen", button: "account-back" },
  { screen: "settings-screen", button: "settings-back" },
  { screen: "maker-panel", button: "maker-back" }
];

document.addEventListener("keydown", function (event) {
  if (pressedKeyIs(event, "menu") === false) {
    return;
  }
  if (event.repeat || event.metaKey || event.ctrlKey) {
    return; // holding the key down, or a computer shortcut like Cmd + M
  }
  if (isTyping() || event.defaultPrevented) {
    return; // typing in a box, or Settings just used this press to change a key
  }
  if (popupIds.some(isShowing)) {
    return; // a pop-up is open: close it first
  }
  if (isShowing("watch-popup")) {
    document.getElementById("watch-stop").click(); // stop the replay first
  }
  for (const place of screensWithBack) {
    if (isShowing(place.screen)) {
      document.getElementById(place.button).click();
      return;
    }
  }
  if (game.isInMenu === false) {
    showMenu(); // climbing, or on the finish screen
  }
});

whenStartClimbPressed(zoomIntoClimb); // clicking a climb zooms in, then starts it
whenClimbHovered(showClimbInMenu, stopShowingClimb); // the mouse over a climb's card

// The route maker (step 36) needs these too: its Try it button starts a
// climb, its Back button shows the menu, and it points the camera.
// The rules the grader's test climber has to follow (grader.js).
setUpGrader({
  whyMoveFails: whyMoveFails,
  moveCost: moveCost,
  restScore: restScore,
  holdQuality: holdQuality,
  handCantHold: handCantHold,
  positionDrain: positionDrain,
  wallDegreesAt: wallDegreesAt,
  handOnFinish: handOnFinish,
  positionTooLow: positionTooLow,
  limbsOnRealHolds: limbsOnRealHolds,
  feetAreLowEnough: feetAreLowEnough,
  feetTooFarApart: feetTooFarApart,
  costOf: costOf,
  isBareWall: function (x, y) {
    return findClosestHold(x, y) === null && isOffTheWall({ x: x, y: y }) === false;
  },
  drainSpeedUpSeconds: drainSpeedUpTime,
  climbLength: climbLength, // long climbs count their stamina less
  // For cutting feet and jumping:
  whyCantLetGo: whyCantLetGo,
  jumpCost: jumpCost,
  lowestJumpScore: lowestJumpScore,
  findClosestHold: findClosestHold,
  fallScore: fallScore, // moving a limb, the test climber never goes below this
  jumpHeightFor: jumpHeightFor, // depends on the position score (step 63)
  hangSpotFor: hangSpotFor,
  landingSpotFor: landingSpotFor,
  canCatch: function (hold) {
    return handSlipChance[handTypeOf(hold)] < 1; // a hand always slips off most volumes
  }
});
setUpMaker({
  startClimb: startClimb, showMenu: showMenu, resetClimb: resetClimb, controls: controls,
  startWatching: startWatching, stopWatching: stopWatching
});
whenWorldShown(showWorldBehindMenu); // the menu's switcher shows a world behind it
showMenuScreen();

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
  if (isOnRope) {
    updateRopeFall(seconds); // falling or hanging on the toprope (part 17c)
  }
  updateAfterWin(seconds); // getting lowered and untying (part 19b)
  if (isFlying) {
    updateJump(seconds); // in the air after pressing Jump (step 31)
  } else if (isInJump) {
    sagIntoCatch(seconds); // caught a hold: the body swings down into it
    endCatchAfterAWhile();  // and after a second, back to normal (Amy)
  }

  if (zoomRoute !== null) {
    updateZoom(seconds); // zooming in from the menu to a climb
  } else if (spinTimePassed !== null) {
    updateSpin(seconds); // the island turns to the climb you point at (step 73)
  }
  moveReplay(seconds); // the Watch button's climber (replay.js)
  followClimber(seconds);
  updateCostLabel(); // the move cost on a dragged cube (part 14)
  if (game.isInMaker === false) {
    checkLiftedPosition(); // a limb in the air: the position might be too low to hold
    updateSlipWarning();   // and then the climber turns red
  }

  if (settleTarget !== null) {
    updateSettle(seconds); // the body slides into place after a dyno
  }
  smoothBodyJumps(seconds); // no big jumps while dragging a limb (Amy)
  if (isFalling === false) {
    updateStanding(seconds, liftedLimbs()); // hands off, standing up on a slab (Amy)
  }

  // Redraw the limbs every frame, so the body keeps turning smoothly toward
  // its lean even when the mouse is still (see turnBodyToward in climber.js).
  for (const limb of limbNames) {
    redrawLine(limb);
  }

  bendEverything(); // move what you see onto the bent wall (step 34)
  const isClimbing = game.isInMenu === false && game.isInMaker === false;
  // On lead you see only your own clips. In the menu, on a toprope and with no rope you see
  // every climb's clips, but faded (Amy, see clips.js).
  let shownClips = "all";
  if (game.isInMaker) {
    shownClips = "hidden";
  } else if (isClimbing && game.rope === "lead") {
    shownClips = "yours";
  } else if (isClimbing && game.rope === "toprope") {
    shownClips = "toprope";
  }
  updateClips(shownClips);
  const clipSpots = clippedClips.map(function (clip) {
    return clip.ropeSpot;
  });
  const clippingHand = isClippingWithHand() ? draggingLimb : null; // it holds the rope (Amy)
  updateRope(game.rope !== "none" && isClimbing, clipSpots, clippingHand, seconds); // the rope (rope.js)
  updateSolidLimbs(); // and put the solid arms and legs on their lines (step 60)
  // In the menu of a round wall, the lamp goes around with you, so the side you're
  // looking at is never dark (step 72). The azimuthal angle is how far round you are.
  const lampFollows = game.isInMenu && isOnRoundWall(game.route);
  turnLamp(lampFollows ? controls.getAzimuthalAngle() : 0);
  updateShadows(shownBody.position); // keep the shadows near the climber (step 59)
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

console.log("Three.js scene is running");
