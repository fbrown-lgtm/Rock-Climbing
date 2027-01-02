// maker.js: the route maker (step 36). Build a route by clicking holds onto
// the wall, change the wall's panels, then try climbing it straight away.
// Save to menu adds it to the game's menu, and your work is kept in
// localStorage so a refresh doesn't lose it (part 2).

import * as THREE from "three";
import { volumeShapes, hasVolumeShape } from "./volumes.js";
import { camera, renderer } from "./scene.js";
import { game, allRoutes } from "./state.js";
import { wallDistanceOnRay, buildWall, wallPoint, flatSpotFromRay } from "./wall.js";
import { buildHolds, markHold, holdUnderLaser, volumeSpotUnderLaser, volumeSurfaceUnder } from "./holds.js";
import { setClimberVisible, limbsNotOverstretched, updateClimber } from "./climber.js";
import { isTyping } from "./menu.js";
import { gradeClimb, gradeForScore, putClimberIn, saveClimber, putClimberBack } from "./grader.js";
import { startReplay, stopReplay, nextReplaySpeed, replaySpeed } from "./replay.js";
import { isOnPanels, panelIdAt, keepOnPanels } from "./panels.js";
import {
  onePanelWall, findPanel, attachPanel, panelAndAttached, deletePanel, findBadPanels, findCracks, leanText,
  showHelpers, showPieceRings, hideHelpers, plusUnderLaser, ringUnderLaser, movePoint, pointSpotFromRay, dotUnderLaser,
  addCorner, removeCorner, whyCantRemoveCorner, smallDotUnderLaser, newName
} from "./shaper.js";
import {
  pullOff, clickOn, drawInHand, moveInHand, showInHand, clearHand, markSide, closestSides,
  showLoosePieces, pieceUnderLaser, pickUp, letGoOfPiece, liftOffFloor, newPiece
} from "./puzzle.js";
import { fixCrack, copyWall, edgesTogether, areStillTogether, clickEdges, followEdges, biggestAngle } from "./edges.js";
import { turnWall, turnAttached, isTooFlatToTurn, turnPiece, biggestTurn } from "./turns.js";
import { panelWallFromRows, keepsItsShape } from "./olddrafts.js";
import {
  playPlaceHold, playAddPanel, playSetHold, playDeleteHold, playRemovePanel, playNotReady, playColorChange, setFlyWind,
  playHoldType, playCheckOk, playNewDraft, playOpenDraft, playCopyDraft, playDeleteDraft
} from "./sounds.js";

// The route being made. It looks just like a route file's route.
// Holds get ids m1, m2, m3... while you make it.
const makerRoute = {
  id: "maker-test",
  name: "My Route",
  grade: "?", // the grader works it out (see measureGrade)
  holdColor: "#ff8800",
  isMakerTest: true, // climbing it counts for nothing in your account
  panelWall: onePanelWall(), // the wall: connected panels (see panels.js)
  startPositions: { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null },
  holds: []
};
let nextHoldNumber = 1; // for the next hold's id
let finishId = null;    // the id of the finish hold (null = not picked yet)
// The start holds (Amy): just a list of up to 4 hold ids, for no limb in
// particular. Try it and Save work out which limb goes on which (assignStarts).
let startIds = [];
const startHoldsNeeded = 4;
// What the climb looked like when it was graded, as text (see gradedParts).
// null = not graded yet.
let partsWhenGraded = null;
// Puzzle pieces that aren't on the wall yet (see puzzle.js). They're saved with
// the draft, but they aren't part of the climb.
let loosePieces = [];

// --- Keeping your work (step 36 part 2, then step 41): the route you're
// making is saved in localStorage after every change. Step 41: you can keep
// several routes ("drafts"). The open one is the one you're working on.
const draftsKey = "summitSequenceMakerDrafts";      // every draft, as a list
const openDraftKey = "summitSequenceMakerOpenDraft"; // the id of the open one
const oldWorkKey = "summitSequenceMakerRoute";       // before step 41 there was just one draft, saved here
let drafts = [];        // each draft is the "work" object that saveMakerWork makes
let openDraftId = null; // which draft is open

// The drafts row at the top of the panel (step 41).
const draftList = document.getElementById("maker-draft-list");

// Everything about the route you're making, as one object (so it can be saved).
function currentWork() {
  return {
    draftId: openDraftId,
    name: makerRoute.name,
    grade: makerRoute.grade,
    difficulty: makerRoute.difficulty,
    wayUp: makerRoute.wayUp, // the way the grader found (for the Watch button)
    stuck: makerRoute.stuck, // or where it got stuck (for the Show problem button)
    partsWhenGraded: partsWhenGraded,
    holdColor: makerRoute.holdColor,
    panelWall: makerRoute.panelWall,
    loosePieces: loosePieces,
    startIds: startIds,
    holds: makerRoute.holds,
    nextHoldNumber: nextHoldNumber,
    finishId: finishId
  };
}

// Save the open draft (every change ends up here, through refreshHolds).
function saveMakerWork() {
  forgetOldGrade(); // did this change the climb? Then its grade is out of date
  const index = drafts.findIndex(function (draft) {
    return draft.draftId === openDraftId;
  });
  if (index === -1) {
    drafts.push(currentWork()); // not in the list yet
  } else {
    drafts[index] = currentWork();
  }
  localStorage.setItem(draftsKey, JSON.stringify(drafts));
  localStorage.setItem(openDraftKey, openDraftId);
  showDraftList(); // the name might have changed
}

// Work out a saved climb's grade from its score again. The score stays the same,
// but the grades can change: a score of 750 was 5.13 before there was a 5.14.
function updateGrade(route) {
  if (route.difficulty !== undefined) {
    route.grade = gradeForScore(route.difficulty); // grader.js
  }
}

// Put a saved draft into the route maker.
function useWork(work) {
  openDraftId = work.draftId;
  makerRoute.name = work.name;
  makerRoute.grade = work.grade;
  makerRoute.difficulty = work.difficulty;
  makerRoute.wayUp = work.wayUp;
  makerRoute.stuck = work.stuck;
  updateGrade(makerRoute);
  // (Drafts from when you typed the grade yourself don't have this, so they
  // count as not graded yet.)
  partsWhenGraded = work.partsWhenGraded || null;
  makerRoute.holdColor = work.holdColor;
  makerRoute.panelWall = work.panelWall;
  loosePieces = work.loosePieces || []; // (older drafts don't have any)
  startIds = [];
  if (work.startIds !== undefined) {
    startIds = work.startIds;
  } else if (work.startPositions !== undefined) {
    // Work saved before Amy's change had a start for each limb: keep those
    // holds as the start list (each one only once, and no empty ones).
    for (const id of Object.values(work.startPositions)) {
      if (id !== null && startIds.includes(id) === false) {
        startIds.push(id);
      }
    }
  }
  makerRoute.holds = work.holds;
  nextHoldNumber = work.nextHoldNumber;
  finishId = work.finishId;
}

// An empty route (makerRoute's own starting values).
function emptyWork(name) {
  return {
    draftId: "d" + Date.now(), // the time in milliseconds: a new number every time
    name: name,
    grade: "?",
    holdColor: "#ff8800",
    panelWall: onePanelWall(),
    startIds: [],
    holds: [],
    nextHoldNumber: 1,
    finishId: null
  };
}

// Read a list from localStorage (or null if it's missing or broken).
function readSaved(key) {
  const saved = localStorage.getItem(key);
  if (saved === null) {
    return null;
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    return null; // broken text
  }
}

// Drafts from before connected panels had their wall as a list of rows
// (wallPanels). Give each one a wall of connected panels instead. The originals
// are kept, just as they were, in their own place in localStorage.
const oldDraftsKey = "summitSequenceMakerOldDrafts";
let movedMessage = ""; // what to say about it when you open the maker ("" = nothing)

function moveOldDrafts() {
  const oldDrafts = drafts.filter(function (draft) {
    return draft.panelWall === undefined;
  });
  if (oldDrafts.length === 0) {
    return;
  }
  // First keep the originals, then change the drafts.
  const kept = readSaved(oldDraftsKey) || [];
  localStorage.setItem(oldDraftsKey, JSON.stringify(kept.concat(oldDrafts)));

  const changedNames = [];
  for (const draft of oldDrafts) {
    if (keepsItsShape(draft) === false) {
      changedNames.push(draft.name);
    }
    draft.panelWall = panelWallFromRows(draft);
    delete draft.wallPanels;
  }
  localStorage.setItem(draftsKey, JSON.stringify(drafts));

  movedMessage = "Your old drafts use connected panels now.";
  if (changedNames.length > 0) {
    movedMessage = movedMessage + " Check the shape of: " + changedNames.join(", ") + ".";
  }
}

// When the page opens: load the drafts, and open the one that was open.
function loadDrafts() {
  drafts = readSaved(draftsKey) || [];
  if (drafts.length === 0) {
    // Before step 41 there was only one draft: it becomes the first one.
    const oldWork = readSaved(oldWorkKey);
    if (oldWork !== null) {
      oldWork.draftId = "d1";
      drafts.push(oldWork);
      localStorage.removeItem(oldWorkKey); // it lives in the list now
    } else {
      drafts.push(emptyWork("My Route"));
    }
  }
  moveOldDrafts();
  const savedOpenId = localStorage.getItem(openDraftKey);
  let open = drafts.find(function (draft) {
    return draft.draftId === savedOpenId;
  });
  if (open === undefined) {
    open = drafts[0];
  }
  useWork(open);
}
loadDrafts();

// Fill the drop-down list with every draft's name; the open one is picked.
function showDraftList() {
  draftList.innerHTML = "";
  for (const draft of drafts) {
    const option = document.createElement("option");
    option.value = draft.draftId;
    option.textContent = draft.name;
    option.selected = draft.draftId === openDraftId;
    draftList.appendChild(option);
  }
}

// Does a draft already have this name?
function nameIsUsed(name) {
  return drafts.some(function (draft) {
    return draft.name === name;
  });
}

// A name no other draft has: "My Route 2", "My Route 3"...
function newDraftName() {
  let number = drafts.length + 1;
  while (nameIsUsed("My Route " + number)) {
    number = number + 1;
  }
  return "My Route " + number;
}

// Copy (step 42): a copy of the open draft, called "Name copy" (or
// "Name copy 2"...), which then opens. The original stays as it was.
document.getElementById("maker-copy").addEventListener("click", function () {
  saveMakerWork();
  // JSON.stringify then JSON.parse makes a full copy, so changing the copy's
  // holds can't change the original's.
  const copy = JSON.parse(JSON.stringify(currentWork()));
  copy.draftId = "d" + Date.now();
  let name = makerRoute.name + " copy";
  let number = 2;
  while (nameIsUsed(name)) {
    name = makerRoute.name + " copy " + number;
    number = number + 1;
  }
  copy.name = name;
  drafts.push(copy);
  useWork(copy);
  showPanelValues();
  messageText.textContent = "Copied: " + copy.name;
  playCopyDraft(); // step 42 sound
});

// Delete (step 42): two clicks, like Reset climb. Then the next draft opens
// (or a new empty one, if it was the last). A climb you already saved to
// the menu stays there.
const deleteDraftButton = document.getElementById("maker-delete-draft");
const deleteDraftLabel = "Delete";
let deleteIsArmed = false;

function disarmDeleteDraft() {
  deleteIsArmed = false;
  deleteDraftButton.textContent = deleteDraftLabel;
}

deleteDraftButton.addEventListener("click", function () {
  if (deleteIsArmed === false) {
    disarmReset(); // only one "click again" button at a time
    deleteIsArmed = true;
    deleteDraftButton.textContent = "Delete?";
    messageText.textContent = "Click again to delete " + makerRoute.name;
    return;
  }
  const index = drafts.findIndex(function (draft) {
    return draft.draftId === openDraftId;
  });
  const deletedName = makerRoute.name;
  drafts.splice(index, 1); // take it out of the list
  if (drafts.length === 0) {
    drafts.push(emptyWork("My Route")); // never zero drafts
  }
  // The one that slid into its place, or the last one if it was at the end.
  useWork(drafts[Math.min(index, drafts.length - 1)]);
  showPanelValues(); // also saves the list without the deleted draft
  messageText.textContent = "Deleted " + deletedName + ", opened " + makerRoute.name;
  playDeleteDraft(); // step 42 sound
});

// New draft: save this one, then start an empty route.
document.getElementById("maker-new").addEventListener("click", function () {
  saveMakerWork();
  const work = emptyWork(newDraftName());
  drafts.push(work);
  useWork(work);
  chosenMode = "shape"; // start by shaping the wall, with its one panel picked
  pickedPanelId = "panel1";
  showPanelValues(); // shows the new route (and saves it)
  messageText.textContent = "New draft: " + work.name;
  playNewDraft(); // step 41 sound
});

// Open: save this one, then load the draft picked in the list.
document.getElementById("maker-open").addEventListener("click", function () {
  const work = drafts.find(function (draft) {
    return draft.draftId === draftList.value;
  });
  if (work === undefined || work.draftId === openDraftId) {
    messageText.textContent = "Already open";
    return;
  }
  saveMakerWork();
  useWork(work);
  showPanelValues();
  messageText.textContent = "Opened " + work.name;
  playOpenDraft(); // step 41 sound
});

// Picking in the list gives the keyboard back (so the fly keys don't change it).
draftList.addEventListener("change", function () {
  draftList.blur();
});

const holdTypes = ["jug", "crimp", "sloper", "pocket", "pinch", "undercling", "volume", "edge", "sidepull", "footchip", "gaston", "rail", "horn"];
// The words on the buttons (a type without one here shows its own name).
const holdTypeLabels = { sidepull: "side pull", footchip: "foot chip" };
// Step 45 (Amy): new holds are turned this many degrees (only the look changes).
const rotationBox = document.getElementById("maker-rotation");
// Amy: new holds are this many times bigger (0.5 to 5).
const scaleBox = document.getElementById("maker-scale");
const minScale = 0.5;
const maxScale = 5;
// Step 47: which way new side pulls face (their flat side).
const sideButton = document.getElementById("maker-side");
let chosenSide = "right";
sideButton.addEventListener("click", function () {
  chosenSide = chosenSide === "right" ? "left" : "right";
  sideButton.textContent = "Faces: " + chosenSide;
  sideButton.blur(); // give the keyboard back to the fly keys
});
// Step 64: the shape of new volumes. The pyramid is the shape from step 32.
const volumeChoices = ["pyramid", ...Object.keys(volumeShapes)];
let chosenVolumeShape = "pyramid";
const minRotation = -20;
const maxRotation = 20;
let chosenType = "jug";

// What clicking the wall does. They're in two lists, so the panel can show
// them under two headings: place/delete, and setting starts and the finish.
const placeModes = [
  { id: "place", label: "Place hold" },
  { id: "delete", label: "Delete hold" }
];
const setModes = [
  { id: "finish", label: "Place finish" },
  { id: "start", label: "Place start" }
];
// Changing the wall itself (panel editor, step 3).
const shapeModes = [
  { id: "shape", label: "Shape panels" }
];
let chosenMode = "place";

const gridSize = 0.1;     // holds snap to a 0.1 grid
const tooCloseGap = 0.15; // two holds can't be closer than this
const pickGap = 0.3;      // a click this close to a hold picks it

// The page parts.
const gameArea = document.getElementById("game-area");
const menuScreen = document.getElementById("menu-screen");
const makerPanel = document.getElementById("maker-panel");
const makerPanelRight = document.getElementById("maker-panel-right"); // Amy: the hold tools, on the right
const nameBox = document.getElementById("maker-name");
const gradeText = document.getElementById("maker-grade");
const watchButton = document.getElementById("maker-watch");
const problemButton = document.getElementById("maker-problem");
const colorBox = document.getElementById("maker-color");
const typeArea = document.getElementById("maker-types");
const volumeTools = document.getElementById("maker-volume-tools"); // only shown for volumes
const volumeShapeArea = document.getElementById("maker-volume-shapes");
const shapeModeArea = document.getElementById("maker-shape-mode");
const placeModeArea = document.getElementById("maker-place-modes");
const setModeArea = document.getElementById("maker-set-modes");
const resetButton = document.getElementById("maker-reset");
const countText = document.getElementById("maker-count");
const messageText = document.getElementById("maker-message");
const makerReturnButton = document.getElementById("maker-return");

// Things main.js owns (startClimb, showMenu, resetClimb, and the camera controls).
// main.js hands them over by calling setUpMaker once.
let tools = null;
function setUpMaker(mainTools) {
  tools = mainTools;
}

// Round to the grid, so a hold at 1.2345 becomes 1.2.
function snap(number) {
  return Math.round(number / gridSize) * gridSize;
}

// The closest hold to a flat spot, if it's within "gap" (or null).
// It skips the holds in the skipped list (a hold you're moving can't be in its own way).
function holdNear(x, y, gap, skipped = []) {
  let closest = null;
  let closestDistance = gap;
  for (const hold of makerRoute.holds) {
    if (skipped.includes(hold)) {
      continue;
    }
    const distance = Math.sqrt((hold.x - x) * (hold.x - x) + (hold.y - y) * (hold.y - y));
    if (distance < closestDistance) {
      closest = hold;
      closestDistance = distance;
    }
  }
  return closest;
}

// Give every hold the right kind: start, finish, or normal. Then redraw them.
function refreshHolds() {
  for (const hold of makerRoute.holds) {
    if (hold.id === finishId) {
      hold.kind = "finish";
    } else if (startIds.includes(hold.id)) {
      hold.kind = "start";
    } else {
      hold.kind = "normal";
    }
  }
  buildHolds(); // holds.js draws game.route's holds, and game.route is makerRoute
  saveMakerWork(); // every change ends up here, so keep the work
  countText.textContent = makerRoute.holds.length + " holds";
}

// --- Clicking the wall ---

// The mouse ray, from the camera through the clicked point.
const raycaster = new THREE.Raycaster();
const mousePoint = new THREE.Vector2();
const clickSpot = new THREE.Vector3();

// Aim the laser from the camera through the mouse.
function aimLaser(event) {
  const box = renderer.domElement.getBoundingClientRect();
  mousePoint.x = ((event.clientX - box.left) / box.width) * 2 - 1;
  mousePoint.y = -((event.clientY - box.top) / box.height) * 2 + 1;
  raycaster.setFromCamera(mousePoint, camera);
}

// A click is a press and let-go without moving much. A drag turns the camera.
let pressX = 0;
let pressY = 0;

renderer.domElement.addEventListener("pointerdown", function (event) {
  pressX = event.clientX;
  pressY = event.clientY;
  if (game.isInMaker && chosenMode === "shape") {
    aimLaser(event);
    startCornerDrag(event); // only if a corner's dot was pressed
    if (isHoldingCorner() === false) {
      startRingDrag(event); // only if a ring was pressed (you can grab it anywhere, so the dots go first)
    }
    if (heldRing === null && isHoldingCorner() === false) {
      startPanelDrag(event); // only if the picked panel was pressed
    }
  } else if (game.isInMaker && chosenMode !== "delete") {
    aimLaser(event);
    startHoldDrag(event); // only if a hold was pressed
  }
});

renderer.domElement.addEventListener("pointermove", function (event) {
  if (isHoldingCorner()) {
    aimLaser(event);
    dragCorner(event);
  } else if (heldRing !== null) {
    aimLaser(event);
    dragRing(event);
  } else if (heldPanel !== null) {
    aimLaser(event);
    dragPanel(event);
  } else if (heldHold !== null) {
    aimLaser(event);
    dragHold(event);
  }
});

// The browser stopped the drag (like when another window pops up).
renderer.domElement.addEventListener("pointercancel", function () {
  endCornerDrag();
  endRingDrag();
  endPanelDrag(false); // the piece goes back where it was
  endHoldDrag();
});

renderer.domElement.addEventListener("pointerup", function (event) {
  if (game.isInMaker === false) {
    return;
  }
  if (isHoldingCorner()) {
    endCornerDrag();
    return; // that was a corner, not a click on the wall
  }
  if (heldRing !== null) {
    const wasDragged = heldRing.hasMoved;
    endRingDrag();
    if (wasDragged) {
      return; // (a click on a ring counts as a click on what's behind it)
    }
  }
  if (heldPanel !== null && endPanelDrag(true)) {
    return; // that was a panel being moved
  }
  if (heldHold !== null && endHoldDrag()) {
    return; // that was a hold being moved
  }
  const moved = Math.abs(event.clientX - pressX) + Math.abs(event.clientY - pressY);
  if (moved > 5) {
    return; // that was a drag (turning the camera), not a click
  }
  aimLaser(event);
  if (chosenMode === "shape") {
    clickToShape();
    return;
  }
  if (pieceInFront() !== null) {
    messageText.textContent = "Loose piece: attach it to the wall first";
    return;
  }
  const spot = spotUnderMouse(chosenType);
  if (spot === null) {
    return; // missed the wall
  }
  clickWall(snap(spot.x), snap(spot.y), spot.volumeId);
});

// The flat spot under the mouse for a hold of this type: { x, y, volumeId }, or
// null if the mouse isn't over the wall. (The laser is already aimed.) If there's
// a volume there, it's the spot on the volume (step 65), and volumeId says which
// one. A volume can't go on a volume, so for those it's always the wall behind.
function spotUnderMouse(type) {
  if (type !== "volume") {
    const spot = volumeSpotUnderLaser(raycaster);
    if (spot !== null && spot.distance < wallDistanceOnRay(raycaster)) {
      return spot;
    }
  }
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) === null) {
    return null;
  }
  return { x: clickSpot.x, y: clickSpot.y, volumeId: undefined };
}

// Every hold that's on this volume (step 65).
function holdsOnVolume(volume) {
  return makerRoute.holds.filter(function (hold) {
    return hold.onVolume === volume.id;
  });
}

// Remember which volume a hold is on. (undefined = it's on the wall.)
function setVolume(hold, volumeId) {
  if (volumeId === undefined) {
    delete hold.onVolume;
  } else {
    hold.onVolume = volumeId;
  }
}

// Is this spot on the wall?
function isOnWall(x, y) {
  return isOnPanels(x, y) && y >= gridSize; // (not right down on the floor)
}

// Why can't a hold go at this spot? "" means it can. When you're moving a hold,
// movingHold is that hold. volumeId is the volume the spot is on (step 65).
function whyNotHere(x, y, movingHold = null, volumeId = undefined) {
  if (isOnWall(x, y) === false) {
    return "Off the wall";
  }
  const skipped = [movingHold];
  if (volumeId !== undefined) {
    const volume = makerRoute.holds.find(function (hold) { return hold.id === volumeId; });
    if (volumeSurfaceUnder(volume, x, y) === null) {
      return "Too close to the volume's edge";
    }
    skipped.push(volume); // it's fine to be close to the volume you're on
  }
  // Moving a volume moves the holds on it too, so they all have to fit.
  const passengers = movingHold === null ? [] : holdsOnVolume(movingHold);
  skipped.push(...passengers);
  if (holdNear(x, y, tooCloseGap, skipped) !== null) {
    return "Already a hold there";
  }
  for (const passenger of passengers) {
    const newX = passenger.x + x - movingHold.x;
    const newY = passenger.y + y - movingHold.y;
    if (isOnWall(newX, newY) === false) {
      return "Its hold would be off the wall";
    }
    if (holdNear(newX, newY, tooCloseGap, skipped) !== null) {
      return "Its hold would be too close to another";
    }
  }
  return "";
}

// Put a new hold of the chosen type at this spot. Gives back the new hold,
// or null if it can't go there (the message says why). volumeId is the volume
// it goes on, or undefined for the wall.
function placeHoldAt(x, y, volumeId) {
  const problem = whyNotHere(x, y, null, volumeId);
  if (problem !== "") {
    messageText.textContent = problem;
    return null;
  }
  const id = "m" + nextHoldNumber;
  nextHoldNumber = nextHoldNumber + 1;
  // Number(x.toFixed(1)) turns 1.2000000001 into 1.2.
  const hold = { id: id, kind: "normal", type: chosenType, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  // Amy: holds only turn from -20 to 20 degrees.
  const rotation = Math.max(minRotation, Math.min(maxRotation, Number(rotationBox.value) || 0));
  rotationBox.value = rotation; // show the number that was really used
  if (rotation !== 0) {
    hold.rotation = rotation; // only saved when the hold is turned
  }
  const scale = Math.max(minScale, Math.min(maxScale, Number(scaleBox.value) || 1));
  scaleBox.value = scale; // show the number that was really used
  if (scale !== 1) {
    hold.scale = scale; // only saved when the hold isn't normal size
  }
  if (chosenType === "sidepull" || chosenType === "gaston") {
    hold.side = chosenSide;
  }
  let typeText = chosenType;
  if (chosenType === "volume") {
    typeText = chosenVolumeShape + " volume";
    if (chosenVolumeShape !== "pyramid") {
      hold.shape = chosenVolumeShape; // only saved when it isn't the pyramid
    }
  }
  setVolume(hold, volumeId);
  makerRoute.holds.push(hold);
  const place = volumeId === undefined ? "" : " on a volume";
  messageText.textContent = "Placed " + typeText + place;
  playPlaceHold(); // step 40
  return hold;
}

// --- Moving a hold (Amy) ---

// Press on a hold and drag it. Only its x and y change, so it keeps its type,
// size, rotation and side, and it stays a start or the finish.
let heldHold = null; // null = none, otherwise see startHoldDrag
const holdPressGap = 0.15; // a press this close to a hold's middle counts too (for tiny holds, and a pocket's hole)

// The hold the mouse is on, or null. (The laser is already aimed.)
function holdUnderMouse(wallSpot) {
  const hit = holdUnderLaser(raycaster);
  // (The back of a hold is inside the wall, so only count what's in front of it.)
  if (hit !== null && hit.distance < wallDistanceOnRay(raycaster)) {
    return makerRoute.holds.find(function (hold) { return hold.id === hit.id; });
  }
  return holdNear(wallSpot.x, wallSpot.y, holdPressGap);
}

// The mouse went down. Was it on a hold?
function startHoldDrag(event) {
  const wallSpot = flatSpotFromRay(raycaster.ray, 0.15, new THREE.Vector3());
  if (wallSpot === null || pieceInFront() !== null) {
    return;
  }
  const hold = holdUnderMouse(wallSpot);
  if (hold === null) {
    return; // bare wall, so the drag turns the camera
  }
  const spot = spotUnderMouse(hold.type);
  heldHold = {
    hold: hold,
    startX: hold.x,
    startY: hold.y,
    startVolume: hold.onVolume,
    // How far the hold's middle is from the mouse, so it doesn't jump when you
    // grab it by its side.
    fromMouseX: hold.x - spot.x,
    fromMouseY: hold.y - spot.y,
    hasMoved: false
  };
  tools.controls.enabled = false; // or the camera would turn too
  // Keep hearing the mouse even if it goes over the side panels.
  renderer.domElement.setPointerCapture(event.pointerId);
}

function dragHold(event) {
  const moved = Math.abs(event.clientX - pressX) + Math.abs(event.clientY - pressY);
  if (heldHold.hasMoved === false && moved <= 5) {
    return; // still just a click
  }
  if (heldHold.hasMoved === false) {
    heldHold.hasMoved = true;
    disarmReset(); // doing something else cancels a half-done Reset climb
  }
  const hold = heldHold.hold;
  const spot = spotUnderMouse(hold.type);
  if (spot === null) {
    return; // the mouse isn't over the wall
  }
  // Number(...toFixed(1)) turns 1.2000000001 into 1.2.
  const x = Number(snap(spot.x + heldHold.fromMouseX).toFixed(1));
  const y = Number(snap(spot.y + heldHold.fromMouseY).toFixed(1));
  const problem = whyNotHere(x, y, hold, spot.volumeId);
  if (problem !== "") {
    messageText.textContent = problem; // the hold waits at the last good spot
    return;
  }
  messageText.textContent = "Moving...";
  if (x === hold.x && y === hold.y && spot.volumeId === hold.onVolume) {
    return; // it didn't move, so there's nothing to redraw
  }
  for (const passenger of holdsOnVolume(hold)) { // the holds on a volume go along with it
    passenger.x = Number((passenger.x + x - hold.x).toFixed(2));
    passenger.y = Number((passenger.y + y - hold.y).toFixed(2));
  }
  setVolume(hold, spot.volumeId);
  hold.x = x;
  hold.y = y;
  buildHolds(); // (it's saved when you let go)
}

// Let go of the hold. Gives back true if it was a drag, and false if it was
// just a click.
function endHoldDrag() {
  if (heldHold === null) {
    return false;
  }
  const held = heldHold;
  heldHold = null;
  tools.controls.enabled = true;
  if (held.hasMoved === false) {
    return false;
  }
  if (held.hold.x === held.startX && held.hold.y === held.startY && held.hold.onVolume === held.startVolume) {
    messageText.textContent = "Back where it was";
  } else {
    messageText.textContent = "Moved";
    playPlaceHold();
  }
  refreshHolds(); // saves the draft, and forgets the grade if the hold moved
  return true;
}

// Do whatever the chosen mode does, at this spot on the (flat) wall. volumeId is
// the volume that was clicked, if any.
function clickWall(x, y, volumeId) {
  disarmReset(); // doing something else cancels a half-done Reset climb
  if (chosenMode === "place") {
    placeHoldAt(x, y, volumeId);
    refreshHolds();
    return;
  }

  // Every other mode picks a hold that's already there: the one you clicked
  // on, or else the closest one.
  let hold = holdUnderMouse({ x: x, y: y });
  if (hold === null) {
    hold = holdNear(x, y, pickGap);
  }
  if (hold === null) {
    if (chosenMode === "delete") {
      messageText.textContent = "Click a hold";
      return;
    }
    // Set start / Set finish on bare wall (Amy): place a new hold there
    // first, and it becomes the start or finish below. (A full set of 4
    // starts can't take another, so don't place one then.)
    if (chosenMode === "start" && startIds.length === startHoldsNeeded) {
      messageText.textContent = "Already " + startHoldsNeeded + " starts. Click one to remove it";
      return;
    }
    hold = placeHoldAt(x, y, volumeId);
    if (hold === null) {
      return; // off the wall, or too close to another hold
    }
  }

  if (chosenMode === "delete") {
    makerRoute.holds = makerRoute.holds.filter(function (other) {
      return other !== hold;
    });
    // The holds on a deleted volume go back to the wall (step 65).
    for (const passenger of holdsOnVolume(hold)) {
      setVolume(passenger, undefined);
    }
    // It can't be a start or the finish any more.
    startIds = startIds.filter(function (id) {
      return id !== hold.id;
    });
    if (finishId === hold.id) {
      finishId = null;
    }
    messageText.textContent = "Deleted";
    playDeleteHold(); // step 40
  } else if (chosenMode === "finish") {
    if (startIds.includes(hold.id)) {
      messageText.textContent = "A start can't be the finish";
      return;
    }
    finishId = hold.id;
    messageText.textContent = "Finish placed";
    playSetHold("finish"); // step 40
  } else if (chosenMode === "start") {
    // Click a hold to make it a start hold; click it again to take that away.
    if (hold.id === finishId) {
      messageText.textContent = "The finish can't be a start";
      return;
    }
    if (startIds.includes(hold.id)) {
      startIds = startIds.filter(function (id) {
        return id !== hold.id;
      });
      messageText.textContent = "Start removed (" + startIds.length + "/" + startHoldsNeeded + ")";
      playSetHold("startOff"); // step 40
    } else {
      if (startIds.length === startHoldsNeeded) {
        messageText.textContent = "Already " + startHoldsNeeded + " starts. Click one to remove it";
        return;
      }
      // (Starts that are too far apart are caught by the check screen later.)
      startIds.push(hold.id);
      messageText.textContent = "Start placed (" + startIds.length + "/" + startHoldsNeeded + ")";
      playSetHold("start"); // step 40
    }
  }
  refreshHolds();
}

// Which limb starts on which start hold (Amy): the two highest holds are
// for the hands and the two lowest for the feet. In each pair, the one
// further left is the left one. Only works with exactly 4 start holds.
function assignStarts() {
  const starts = startIds.map(function (id) {
    return makerRoute.holds.find(function (hold) {
      return hold.id === id;
    });
  });
  // Highest first (and, at the same height, left first).
  starts.sort(function (a, b) {
    return b.y - a.y || a.x - b.x;
  });
  const hands = [starts[0], starts[1]];
  const feet = [starts[2], starts[3]];
  // Left first.
  hands.sort(function (a, b) { return a.x - b.x; });
  feet.sort(function (a, b) { return a.x - b.x; });
  makerRoute.startPositions = {
    leftHand: hands[0].id,
    rightHand: hands[1].id,
    leftFoot: feet[0].id,
    rightFoot: feet[1].id
  };
}

// Can the climber reach all four starts at once? (true until all four are set)
function startsAreReachable() {
  const starts = makerRoute.startPositions;
  if (Object.values(starts).includes(null)) {
    return true; // not all set yet, so nothing to check
  }
  return limbsNotOverstretched(starts); // climber.js: is there a body spot that reaches all four?
}

// --- The side panel ---

// A row of buttons, one per choice. The picked one is highlighted.
function makeChoiceButtons(area, choices, labelOf, isPicked, pick) {
  area.innerHTML = "";
  for (const choice of choices) {
    const button = document.createElement("button");
    button.className = "maker-choice";
    if (isPicked(choice)) {
      button.classList.add("selected");
    }
    button.textContent = labelOf(choice);
    button.addEventListener("click", function () {
      pick(choice);
      showChoices();
    });
    area.appendChild(button);
  }
}

function showChoices() {
  showShapeTools();
  makeChoiceButtons(typeArea, holdTypes,
    function (type) { return holdTypeLabels[type] || type; },
    function (type) { return type === chosenType; },
    function (type) { chosenType = type; chosenMode = "place"; playHoldType(type); });
  // The volume shapes only matter while "volume" is the chosen type (step 64).
  volumeTools.style.display = chosenType === "volume" ? "block" : "none";
  makeChoiceButtons(volumeShapeArea, volumeChoices,
    function (shape) { return shape; },
    function (shape) { return shape === chosenVolumeShape; },
    function (shape) { chosenVolumeShape = shape; chosenMode = "place"; playHoldType("volume"); });
  makeChoiceButtons(placeModeArea, placeModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
  makeChoiceButtons(shapeModeArea, shapeModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; messageText.textContent = "Click a panel"; });
  makeChoiceButtons(setModeArea, setModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
}

// --- A wall of connected panels (panel editor) ---

// Shaping (step 3): click a panel to pick it, then change its angle, attach
// panels to its sides, or delete it.
let pickedPanelId = null; // the picked panel (null = none)
const panelAngleBox = document.getElementById("maker-panel-angle");
const panelLeanText = document.getElementById("maker-panel-lean");
const panelProblemText = document.getElementById("maker-panel-problem");
const deletePanelButton = document.getElementById("maker-panel-delete");

// Show the picked panel's angle, and redraw the yellow, the + buttons and the red.
function showShapeTools() {
  disarmDeletePanel();
  const panelWall = makerRoute.panelWall;
  // The picked panel might be gone (deleted, or another draft was opened).
  if (pickedPanelId !== null && findPanel(panelWall, pickedPanelId) === undefined) {
    pickedPanelId = null;
  }
  const isPicked = chosenMode === "shape" && pickedPanelId !== null;
  document.getElementById("maker-picked-panel").style.display = isPicked ? "block" : "none";
  if (isPicked) {
    const panel = findPanel(panelWall, pickedPanelId);
    panelAngleBox.value = Number(panel.angle.toFixed(1)); // (a click can make it 87.32145)
    panelLeanText.textContent = "Real angle: " + leanText(panelWall, pickedPanelId);
    deletePanelButton.disabled = panel.attachedTo === undefined; // the first panel stays
    showCornerTools();
  }

  const hasCrack = findCracks(panelWall).length > 0;
  fixCrackButton.style.display = hasCrack ? "inline-block" : "none";
  undoFixButton.style.display = canUndoFix() ? "inline-block" : "none";
  let problem = "";
  if (findBadPanels(panelWall).length > 0) {
    problem = "Red panels overlap or go under the floor";
  } else if (hasCrack) {
    problem = "Red line = crack between panels";
  }
  panelProblemText.textContent = problem;
  showHelpers(panelWall, isPicked ? pickedPanelId : null, pickedPoint);

  // The loose pieces. (The picked one might be gone, like the picked panel.)
  const pieceIsThere = loosePieces.some(function (piece) { return piece.id === pickedPieceId; });
  if (pieceIsThere === false || chosenMode !== "shape") {
    pickedPieceId = null;
  }
  disarmDeletePiece();
  deletePieceButton.style.display = pickedPieceId === null ? "none" : "inline-block";
  showLoosePieces(loosePieces, pickedPieceId, makerRoute.holdColor);
  if (pickedPieceId !== null) {
    showPieceRings(loosePieces.find(function (piece) { return piece.id === pickedPieceId; }));
  }
}

// A click on the wall while shaping (the laser is already aimed).
function clickToShape() {
  disarmReset(); // doing something else cancels a half-done Reset climb
  const sideNumber = plusUnderLaser(raycaster);
  if (sideNumber !== null) {
    pickedPanelId = attachPanel(makerRoute.panelWall, pickedPanelId, sideNumber); // pick the new one
    playAddPanel();
    rebuildWall();
    messageText.textContent = "Panel attached";
    return;
  }
  pickedPanelId = null;
  pickedPieceId = null;
  const piece = pieceInFront();
  if (piece !== null) {
    pickedPieceId = piece.id;
    messageText.textContent = "Loose piece: drag it to the wall";
    showShapeTools();
    return;
  }
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) !== null) {
    pickedPanelId = panelIdAt(clickSpot.x, clickSpot.y); // null if it missed every panel
  }
  if (pickedPanelId === null) {
    messageText.textContent = "Click a panel";
  } else {
    messageText.textContent = "Panel picked";
  }
  showShapeTools();
}

// Dragging a corner (step 4). Panels that share the corner all change shape.
// Step 5: dragging a small white dot pulls out a NEW corner, and clicking a
// blue dot without dragging picks that corner, so you can remove it.
let draggedPoint = null;  // the name of the point being held (null = none)
let splitSide = null;     // the side whose small white dot is being held (null = none)
let cornerHasMoved = false; // false until the mouse really moves, so a click isn't a drag
let newCornerStart = null; // where a new corner was added, like { x, y } (null = not a new one)
let cornerPairs = [];     // the edges that were together before the drag (see edges.js)
let pickedPoint = null;   // the picked corner (null = none)
const cornerCountText = document.getElementById("maker-corner-count");
const removeCornerButton = document.getElementById("maker-corner-remove");

function isHoldingCorner() {
  return draggedPoint !== null || splitSide !== null;
}

// The mouse went down (the laser is already aimed). Was it on a dot?
function startCornerDrag(event) {
  draggedPoint = dotUnderLaser(raycaster);
  if (draggedPoint === null) {
    splitSide = smallDotUnderLaser(raycaster);
  }
  if (isHoldingCorner() === false) {
    return;
  }
  cornerHasMoved = false;
  newCornerStart = null;
  cornerPairs = edgesTogether(makerRoute.panelWall);
  disarmReset(); // doing something else cancels a half-done Reset climb
  tools.controls.enabled = false; // or the camera would turn too
  // Keep hearing the mouse even if it goes over the side panels.
  renderer.domElement.setPointerCapture(event.pointerId);
}

function dragCorner(event) {
  const panelWall = makerRoute.panelWall;
  const moved = Math.abs(event.clientX - pressX) + Math.abs(event.clientY - pressY);
  if (cornerHasMoved === false && moved <= 5) {
    return; // still just a click
  }
  cornerHasMoved = true;
  if (splitSide !== null) {
    // The first real move of a small white dot: now it becomes a corner.
    draggedPoint = addCorner(panelWall, pickedPanelId, splitSide);
    splitSide = null;
    newCornerStart = Object.assign({}, panelWall.points[draggedPoint]); // a copy
  }
  pickedPoint = draggedPoint;

  const wanted = pointSpotFromRay(panelWall, draggedPoint, raycaster.ray);
  if (wanted === null) {
    return; // the mouse isn't over that panel's sheet
  }
  const point = panelWall.points[draggedPoint];
  const oldX = point.x;
  const oldY = point.y;
  const problem = movePoint(panelWall, draggedPoint, wanted);
  messageText.textContent = problem === "" ? "Moving a corner" : problem;
  if (point.x === oldX && point.y === oldY) {
    return; // it didn't move, so there's nothing to redraw
  }
  if (event.shiftKey === false) {
    // Panels whose edges were together with this one's follow along.
    const changedIds = [];
    for (const panel of panelWall.panels) {
      if (panel.points.includes(draggedPoint)) {
        changedIds.push(...panelAndAttached(panelWall, panel.id));
      }
    }
    makerRoute.panelWall = followEdges(panelWall, changedIds, cornerPairs);
  }
  // Redraw the wall and holds. Holds that are off the wall only go when you
  // let go of the mouse, so passing through a small shape doesn't lose them.
  buildWall();
  buildHolds();
  showShapeTools();
}

function endCornerDrag() {
  if (isHoldingCorner() === false) {
    return;
  }
  const point = draggedPoint;
  draggedPoint = null;
  splitSide = null;
  tools.controls.enabled = true;

  if (cornerHasMoved === false) {
    // Just a click: pick the corner.
    pickedPoint = point; // (null for a small white dot)
    messageText.textContent = "Drag a white dot to add a corner";
    if (point !== null) {
      messageText.textContent = "Corner picked";
    }
    showShapeTools();
    return;
  }
  // A new corner that never got anywhere isn't needed.
  const spot = makerRoute.panelWall.points[point];
  if (newCornerStart !== null && spot.x === newCornerStart.x && spot.y === newCornerStart.y) {
    removeCorner(makerRoute.panelWall, pickedPanelId, point);
  }
  messageText.textContent = "Drag a dot";
  if (cornerPairs.length > 0) {
    moveHoldsBackOn(); // another panel might have followed and got smaller
  }
  rebuildWall(); // takes away holds that aren't on the wall now, and saves
}

// Dragging a ring turns the picked panel or loose piece, like a wheel: the spot you
// grabbed follows the mouse round the ring. The purple ring tips it toward you
// or away from you, and the blue one turns it left or right. One of
// them folds the panel round the side it's attached by, like a door. (The first
// panel leans from the floor.) The other one is in turns.js.
// Close to another panel's edge, its own edge clicks onto it. And edges that are
// together already stay together: the other panel follows (see edges.js). Holding
// Shift while you drag stops both, so you can pull edges apart.
let heldRing = null;      // null = none, otherwise see startRingDrag
const foldSnap = 5;       // degrees
const openEnough = 0.5;   // 1 = you see the ring as a perfect circle, 0 = as a straight line

// Where a real 3D spot is on the screen, in pixels.
function screenSpotOf(spot) {
  const box = renderer.domElement.getBoundingClientRect();
  const onScreen = spot.clone().project(camera); // from -1 to 1 across the screen
  return { x: (onScreen.x + 1) / 2 * box.width, y: (1 - onScreen.y) / 2 * box.height };
}

// The mouse went down (the laser is already aimed). Was it on a ring?
function startRingDrag(event) {
  const piece = pieceUnderLaser(raycaster); // (a loose piece can be in front of a ring too)
  const pieceDistance = piece === null ? Infinity : piece.distance;
  const hit = ringUnderLaser(raycaster, Math.min(wallDistanceOnRay(raycaster), pieceDistance));
  if (hit === null) {
    return;
  }
  const ring = hit.ring;
  // How far in the real world is one pixel, that far away? (worldHeight is how
  // much of the world fits in the height of the screen there.)
  const distance = ring.middle.distanceTo(camera.position);
  const worldHeight = 2 * distance * Math.tan(camera.fov / 2 * Math.PI / 180);
  const unitsPerPixel = worldHeight / renderer.domElement.clientHeight;

  const toCamera = camera.position.clone().sub(ring.middle).normalize();
  heldRing = {
    ring: ring,
    unitsPerPixel: unitsPerPixel,
    isOpen: Math.abs(toCamera.dot(ring.axis)) > openEnough, // does it look like a circle, or like a line?
    along: alongRing(ring, hit.spot, toCamera),
    lastArrow: mouseOnRing(ring),
    hasMoved: false, // so a click isn't a drag
    turned: 0, // how far round it has gone so far, in degrees
    startHolds: structuredClone(makerRoute.holds),
    startPiece: loosePieces.find(function (piece) { return piece.id === pickedPieceId; }), // (undefined for a panel)
    startWall: copyWall(makerRoute.panelWall), // every step of the drag starts from this one
    holdPanels: makerRoute.holds.map(function (hold) { return panelIdAt(hold.x, hold.y); }), // the panel each hold is on
    pairs: edgesTogether(makerRoute.panelWall), // the edges that were together
    clickedEdge: "" // which edge it's clicked onto ("" = none)
  };
  disarmReset(); // doing something else cancels a half-done Reset climb
  tools.controls.enabled = false; // or the camera would turn too
  renderer.domElement.setPointerCapture(event.pointerId);
}

// For a ring that looks like a circle: the arrow from its middle to the mouse, on
// the ring's own flat sheet. (null if the laser misses the sheet)
function mouseOnRing(ring) {
  const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(ring.axis, ring.middle);
  const spot = raycaster.ray.intersectPlane(sheet, new THREE.Vector3());
  return spot === null ? null : spot.sub(ring.middle);
}

// For a ring that looks (almost) like a line: which way to drag on the screen,
// 1 long. The front of the ring follows the mouse. If you grabbed the back of it,
// that part goes the opposite way.
function alongRing(ring, grabbedSpot, toCamera) {
  const frontArrow = toCamera.clone().addScaledVector(ring.axis, -toCamera.dot(ring.axis));
  const frontSpot = ring.middle.clone().addScaledVector(frontArrow.normalize(), ring.radius);
  const goesTo = frontSpot.clone().add(ring.axis.clone().cross(frontArrow)); // when it turns a little
  const from = screenSpotOf(frontSpot);
  const to = screenSpotOf(goesTo);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const isBack = grabbedSpot.clone().sub(ring.middle).dot(frontArrow) < -0.3 * ring.radius;
  const way = isBack ? -1 : 1;
  return { x: way * (to.x - from.x) / length, y: way * (to.y - from.y) / length };
}

// (The laser is already aimed.)
function dragRing(event) {
  const moveX = event.clientX - pressX;
  const moveY = event.clientY - pressY;
  if (heldRing.isOpen) {
    // How far did the mouse go round the middle since last time? Adding up small
    // steps lets you go round more than once.
    const arrow = mouseOnRing(heldRing.ring);
    if (arrow === null || heldRing.lastArrow === null) {
      return;
    }
    const step = Math.atan2(heldRing.lastArrow.clone().cross(arrow).dot(heldRing.ring.axis), heldRing.lastArrow.dot(arrow));
    heldRing.turned = heldRing.turned + step * 180 / Math.PI;
    heldRing.lastArrow = arrow;
  } else {
    // Distance along a circle / radius = the angle, in radians.
    const pixels = moveX * heldRing.along.x + moveY * heldRing.along.y;
    heldRing.turned = pixels * heldRing.unitsPerPixel / heldRing.ring.radius * 180 / Math.PI;
  }
  if (heldRing.hasMoved === false && Math.abs(moveX) + Math.abs(moveY) <= 5) {
    return; // still just a click
  }
  heldRing.hasMoved = true;
  const degrees = heldRing.turned;
  if (heldRing.ring.kind === "fold") {
    dragFold(degrees, event.shiftKey);
  } else if (heldRing.ring.kind === "turn") {
    dragTurn(degrees, event.shiftKey);
  } else {
    dragPieceTurn(degrees);
  }
}

// The ring that folds a panel round the side it's attached by.
function dragFold(degrees, isLoose) {
  const panelWall = copyWall(heldRing.startWall);
  const panel = findPanel(panelWall, pickedPanelId);
  const wanted = panel.angle + degrees;
  panel.angle = keepAngleAllowed(panel, wanted);

  // Try to click with the exact angle first. If nothing clicks, use steps of 5.
  const click = isLoose ? null : clickEdges(panelWall, pickedPanelId, heldRing.pairs);
  panel.angle = keepAngleAllowed(panel, Math.round(panel.angle / foldSnap) * foldSnap);
  let newWall = click === null ? panelWall : click.panelWall;
  if (isLoose === false) {
    const changedIds = click === null ? panelAndAttached(panelWall, pickedPanelId) : click.panelIds;
    newWall = followEdges(newWall, changedIds, heldRing.pairs);
  }
  showClick(click);

  const angle = Math.round(findPanel(newWall, pickedPanelId).angle);
  const cameApart = heldRing.pairs.some(function (pair) {
    return areStillTogether(newWall, pair) === false;
  });
  if (click !== null) {
    messageText.textContent = "Click! Let go to keep it";
  } else if (Math.abs(wanted) > biggestAngle(panel) + foldSnap) {
    messageText.textContent = "Most is " + biggestAngle(panel) + "\u00b0";
  } else if (cameApart) {
    messageText.textContent = angle + "\u00b0, edges apart";
  } else {
    messageText.textContent = angle + "\u00b0";
  }

  showTurnedWall(newWall);
}

// The other ring on a panel.
function dragTurn(degrees, isLoose) {
  const startWall = heldRing.startWall;
  const panel = findPanel(startWall, pickedPanelId);
  const wanted = Math.round(degrees / foldSnap) * foldSnap;
  if (panel.attachedTo === undefined) {
    const turnedWall = turnWall(startWall, wanted);
    const isAtEnd = Math.abs(turnedWall.turn) === biggestTurn;
    messageText.textContent = isAtEnd ? "Most is " + biggestTurn + "\u00b0" :
      "Whole wall: " + Math.abs(turnedWall.turn) + "\u00b0";
    showTurnedWall(turnedWall);
    return;
  }
  if (isTooFlatToTurn(panel)) {
    messageText.textContent = "Fold it with the other ring first";
    return;
  }

  const turned = turnAttached(startWall, pickedPanelId, wanted, foldSnap);
  let newWall = turned.panelWall;
  if (isLoose === false) {
    // The panel it's attached to changed shape too.
    const changedIds = panelAndAttached(startWall, pickedPanelId).concat([panel.attachedTo]);
    newWall = followEdges(newWall, changedIds, heldRing.pairs);
  }
  messageText.textContent = Math.abs(turned.degrees) + "\u00b0";
  if (turned.degrees !== wanted) {
    messageText.textContent = "Can't turn more that way";
  }

  // The holds on the turned panels go along.
  const turnedIds = panelAndAttached(startWall, pickedPanelId);
  heldRing.startHolds.forEach(function (oldHold, i) {
    let spot = oldHold;
    if (turnedIds.includes(heldRing.holdPanels[i])) {
      spot = turned.moveSpot(oldHold);
    }
    makerRoute.holds[i].x = Number(spot.x.toFixed(3));
    makerRoute.holds[i].y = Number(spot.y.toFixed(3));
  });
  showTurnedWall(newWall);
}

// Either ring on a loose piece. It can go all the way round.
function dragPieceTurn(degrees) {
  const wanted = Math.round(degrees / foldSnap) * foldSnap;
  const piece = heldRing.startPiece;
  const matrix = liftOffFloor(piece.panelWall, turnPiece(piece.matrix, heldRing.ring, wanted));
  loosePieces = loosePieces.map(function (other) {
    return other.id === piece.id ? Object.assign({}, piece, { matrix: matrix.toArray() }) : other;
  });
  const isTipping = heldRing.ring.kind === "tip piece";
  messageText.textContent = wanted + "\u00b0";
  showShapeTools();
}

// Draw the wall while a ring is dragged.
function showTurnedWall(newWall) {
  if (JSON.stringify(newWall) === JSON.stringify(makerRoute.panelWall)) {
    return; // nothing to redraw
  }
  makerRoute.panelWall = newWall;
  buildWall();
  buildHolds();
  showShapeTools(); // the angle box too
}

// Light up the edge the panel clicked onto, and play the click once.
function showClick(click) {
  if (click === null) {
    heldRing.clickedEdge = "";
    markSide(null, false);
    return;
  }
  const edgeName = click.edge.panelId + " " + click.edge.names.join(" ");
  if (edgeName !== heldRing.clickedEdge) {
    playAddPanel();
  }
  heldRing.clickedEdge = edgeName;
  markSide({ start: click.edge.spots[0], end: click.edge.spots[1] }, false);
}

function endRingDrag() {
  if (heldRing === null) {
    return;
  }
  heldRing = null;
  markSide(null, false);
  tools.controls.enabled = true;
  moveHoldsBackOn();
  rebuildWall(); // this also saves
}

// Fitting edges together can make a panel a bit smaller. Holds that are just off
// its edge now move back onto it, so you don't lose them.
const closeToWall = 1; // the most a hold moves

function moveHoldsBackOn() {
  for (const hold of makerRoute.holds) {
    if (isOnPanels(hold.x, hold.y)) {
      continue;
    }
    const spot = { x: hold.x, y: hold.y };
    keepOnPanels(spot, gridSize); // moves the spot onto the closest panel
    if (Math.hypot(spot.x - hold.x, spot.y - hold.y) <= closeToWall) {
      hold.x = Number(spot.x.toFixed(2));
      hold.y = Number(spot.y.toFixed(2));
    }
  }
}

// The closest angle to this one that the panel can really have.
function keepAngleAllowed(panel, angle) {
  const biggest = biggestAngle(panel);
  return Math.max(-biggest, Math.min(biggest, angle));
}

// Moving a panel like a puzzle piece (see puzzle.js). Press on the picked panel
// and drag: it comes off the wall, with everything attached to it. Close to a
// free side it clicks on, and letting go keeps it there. Letting go anywhere
// else leaves it floating there as a loose piece, and you can drag those too.
let heldPanel = null;     // null = none, otherwise see holdPanel
let pickedPieceId = null; // the loose piece you clicked (null = none)

// The loose piece under the mouse (the laser is already aimed), like
// { id, spot, distance }. null if there's none, or the wall is in front of it.
function pieceInFront() {
  const piece = pieceUnderLaser(raycaster);
  if (piece === null) {
    return null;
  }
  const wallSpot = flatSpotFromRay(raycaster.ray, 0.15, new THREE.Vector3());
  if (wallSpot !== null && panelIdAt(wallSpot.x, wallSpot.y) !== null) {
    const wallDistance = wallPoint(wallSpot.x, wallSpot.y, 0.15).distanceTo(camera.position);
    if (wallDistance < piece.distance) {
      return null;
    }
  }
  return piece;
}

// The mouse went down (the laser is already aimed). Was it on a loose piece, or
// on the picked panel?
function startPanelDrag(event) {
  const panelWall = makerRoute.panelWall;
  if (plusUnderLaser(raycaster) !== null) {
    return;
  }
  const piece = pieceInFront();
  if (piece !== null) {
    holdPanel(event, null, piece.id, piece.spot);
    return;
  }
  if (pickedPanelId === null) {
    return;
  }
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) === null || panelIdAt(clickSpot.x, clickSpot.y) !== pickedPanelId) {
    return; // not on it, so this turns the camera
  }
  if (findPanel(panelWall, pickedPanelId).attachedTo === undefined) {
    return; // the first panel stays: the whole wall is built from it
  }
  holdPanel(event, pickedPanelId, null, wallPoint(clickSpot.x, clickSpot.y, 0.15));
}

// Get ready to drag a panel of the wall (panelId) or a loose piece (pieceId).
// The other one is null. grabSpot is where you grabbed it, in the real world.
function holdPanel(event, panelId, pieceId, grabSpot) {
  heldPanel = {
    id: panelId,
    pieceId: pieceId,
    grabSpot: grabSpot,
    oldWall: makerRoute.panelWall, // to put it back
    oldHolds: makerRoute.holds,
    pulled: null,               // the wall in two parts (null until the mouse really moves)
    clickKey: "",               // which two sides are clicked together ("" = none)
    result: null                // the wall with the piece clicked on (null = it's not on)
  };
  tools.controls.enabled = false; // or the camera would turn too
  renderer.domElement.setPointerCapture(event.pointerId);
}

const handGap = 0.5; // how much closer to you a panel comes when you pull it off

function dragPanel(event) {
  const moved = Math.abs(event.clientX - pressX) + Math.abs(event.clientY - pressY);
  if (heldPanel.pulled === null) {
    if (moved <= 5) {
      return; // still just a click
    }
    disarmReset(); // doing something else cancels a half-done Reset climb
    if (heldPanel.pieceId === null) {
      heldPanel.pulled = pullOff(heldPanel.oldWall, heldPanel.id, heldPanel.oldHolds);
    } else {
      const piece = loosePieces.find(function (onePiece) { return onePiece.id === heldPanel.pieceId; });
      heldPanel.pulled = pickUp(piece, heldPanel.oldWall, heldPanel.oldHolds);
    }
    drawInHand(heldPanel.pulled, makerRoute.holdColor);
    showLoosePieces(otherPieces(heldPanel.pieceId), null, makerRoute.holdColor); // it's in your hand now
    showWallAndHolds(heldPanel.pulled.rest, heldPanel.pulled.restHolds);
  }

  // The piece follows the mouse on a sheet that faces the camera and goes
  // through the spot you grabbed (a bit closer to you, so it's in front of the wall).
  const forward = camera.getWorldDirection(new THREE.Vector3());
  const closer = heldPanel.pieceId === null ? handGap : 0; // (a loose piece is closer already)
  const sheet = new THREE.Plane().setFromNormalAndCoplanarPoint(
    forward, heldPanel.grabSpot.clone().addScaledVector(forward, -closer));
  const mouseSpot = raycaster.ray.intersectPlane(sheet, new THREE.Vector3());
  if (mouseSpot === null) {
    return;
  }
  moveInHand(heldPanel.pulled, mouseSpot.sub(heldPanel.grabSpot), false);

  const closest = closestSides(heldPanel.pulled);
  const clickKey = closest === null ? "" : [
    closest.pieceSide.panelId, closest.pieceSide.sideNumber, closest.target.panelId, closest.target.sideNumber].join(" ");
  if (clickKey !== heldPanel.clickKey) {
    heldPanel.clickKey = clickKey;
    tryToClick(closest);
  }
  if (heldPanel.result !== null && heldPanel.result.problem !== undefined) {
    moveInHand(heldPanel.pulled, mouseSpot, true); // red: it doesn't fit (mouseSpot is the move now)
  }
}

// The piece got close to a new side (or left one: closest is null). Show it
// clicked on, or in your hand.
function tryToClick(closest) {
  const pulled = heldPanel.pulled;
  heldPanel.result = null;
  if (closest === null) {
    showWallAndHolds(pulled.rest, pulled.restHolds);
    showInHand(true);
    markSide(null, false);
    messageText.textContent = "Drag it to a side of the wall";
    return;
  }
  const isHome = isOldPlace(closest);
  if (isHome) {
    heldPanel.result = { panelWall: heldPanel.oldWall, holds: heldPanel.oldHolds }; // keeps its angle too
  } else {
    heldPanel.result = clickOn(pulled, closest.pieceSide, closest.target);
  }
  const isBadFit = heldPanel.result.problem !== undefined;
  if (isBadFit) {
    showWallAndHolds(pulled.rest, pulled.restHolds);
    messageText.textContent = heldPanel.result.problem;
  } else {
    showWallAndHolds(heldPanel.result.panelWall, heldPanel.result.holds);
    messageText.textContent = isHome ? "Where it was" : "Click! Let go to keep it";
    if (isHome === false) {
      playAddPanel();
    }
  }
  showInHand(isBadFit);
  markSide(closest.target, isBadFit);
}

// Is this where the panel was before you pulled it off?
function isOldPlace(closest) {
  if (heldPanel.pieceId !== null) {
    return false; // it was a loose piece
  }
  const oldPanel = findPanel(heldPanel.oldWall, heldPanel.id);
  const target = findPanel(heldPanel.pulled.rest, closest.target.panelId);
  // (It was folded along its first side, and a side starts at the point with its number.)
  return closest.pieceSide.panelId === heldPanel.id && closest.pieceSide.sideNumber === 0 && oldPanel.attachedTo === target.id &&
    target.points[closest.target.sideNumber] === oldPanel.points[1];
}

// Show a wall while you're still dragging. Nothing is saved until you let go.
function showWallAndHolds(panelWall, holds) {
  makerRoute.panelWall = panelWall;
  makerRoute.holds = holds;
  buildWall();
  buildHolds();
  showHelpers(panelWall, null, null);
}

// Let go of the panel. isKept is false if the browser stopped the drag. Gives
// back true if it was a drag, or false if it was just a click.
function endPanelDrag(isKept) {
  if (heldPanel === null) {
    return false;
  }
  const { id, pieceId, pulled, result, oldWall, oldHolds } = heldPanel;
  heldPanel = null;
  tools.controls.enabled = true;
  if (pulled === null) {
    return false;
  }
  const clicksOn = result !== null && result.problem === undefined;
  pickedPanelId = null;
  pickedPieceId = null;
  if (isKept && clicksOn && result.panelWall !== oldWall) {
    makerRoute.panelWall = result.panelWall;
    makerRoute.holds = result.holds;
    loosePieces = otherPieces(pieceId);
    pickedPanelId = result.clickedId;
    messageText.textContent = "Attached";
  } else if (isKept && result === null) {
    // Not close to any side: it floats here now.
    const newId = pieceId === null ? nameForPiece() : pieceId;
    makerRoute.panelWall = pulled.rest;
    makerRoute.holds = pulled.restHolds;
    loosePieces = otherPieces(pieceId).concat(letGoOfPiece(pulled, newId));
    pickedPieceId = newId;
    messageText.textContent = "Loose piece: not part of the climb";
  } else {
    // It didn't fit, or it's back in its old place: everything is like before.
    makerRoute.panelWall = oldWall;
    makerRoute.holds = oldHolds;
    pickedPanelId = id;
    pickedPieceId = pieceId;
    messageText.textContent = clicksOn ? "Back where it was" : "Didn't fit, so it went back";
  }
  clearHand();
  matchStartsToHolds();
  rebuildWall(); // takes away holds that aren't on the wall now, and saves
  return true;
}

// Every loose piece except this one.
function otherPieces(pieceId) {
  return loosePieces.filter(function (piece) {
    return piece.id !== pieceId;
  });
}

// An id no loose piece has yet.
function nameForPiece() {
  return newName("piece", loosePieces.map(function (piece) { return piece.id; }));
}

// Holds on a loose piece can't be starts or the finish, because they aren't on
// the wall. But each hold still remembers its kind, so when its piece clicks on
// again, it goes back to being one (if there's still room).
function matchStartsToHolds() {
  const ids = makerRoute.holds.map(function (hold) { return hold.id; });
  startIds = startIds.filter(function (id) { return ids.includes(id); });
  if (ids.includes(finishId) === false) {
    finishId = null;
  }
  for (const hold of makerRoute.holds) {
    if (hold.kind === "start" && startIds.includes(hold.id) === false && startIds.length < startHoldsNeeded) {
      startIds.push(hold.id);
    }
    if (hold.kind === "finish" && finishId === null) {
      finishId = hold.id;
    }
  }
}

document.getElementById("maker-piece-add").addEventListener("click", function () {
  disarmReset();
  const piece = newPiece(nameForPiece(), makerRoute.panelWall, loosePieces);
  loosePieces = loosePieces.concat(piece);
  chosenMode = "shape"; // so you can drag it straight away
  pickedPanelId = null;
  pickedPieceId = piece.id;
  playAddPanel();
  showChoices();
  saveMakerWork();
  messageText.textContent = "Piece added: drag it to the wall";
});

// Delete piece: two clicks, like Delete panel.
const deletePieceButton = document.getElementById("maker-piece-delete");
let deletePieceIsArmed = false;

function disarmDeletePiece() {
  deletePieceIsArmed = false;
  deletePieceButton.textContent = "Delete piece";
}

deletePieceButton.addEventListener("click", function () {
  if (deletePieceIsArmed === false) {
    disarmReset();
    deletePieceIsArmed = true;
    deletePieceButton.textContent = "Delete?";
    messageText.textContent = "Click again to delete the piece and its holds";
    return;
  }
  loosePieces = otherPieces(pickedPieceId);
  messageText.textContent = "Piece deleted";
  playRemovePanel();
  showShapeTools();
  saveMakerWork();
});

// The corner count, and the Remove corner button (only while a panel is picked).
function showCornerTools() {
  const panel = findPanel(makerRoute.panelWall, pickedPanelId);
  // The picked corner might be gone, or on a panel that isn't picked any more.
  if (panel.points.includes(pickedPoint) === false) {
    pickedPoint = null;
  }
  cornerCountText.textContent = "Corners: " + panel.points.length + "/8";
  removeCornerButton.disabled = pickedPoint === null;
}

removeCornerButton.addEventListener("click", function () {
  disarmReset();
  const problem = whyCantRemoveCorner(makerRoute.panelWall, pickedPanelId, pickedPoint);
  if (problem !== "") {
    messageText.textContent = problem;
    return;
  }
  removeCorner(makerRoute.panelWall, pickedPanelId, pickedPoint);
  pickedPoint = null;
  messageText.textContent = "Corner removed";
  playRemovePanel();
  rebuildWall();
});

panelAngleBox.addEventListener("change", function () {
  const panel = findPanel(makerRoute.panelWall, pickedPanelId);
  const pairs = edgesTogether(makerRoute.panelWall);
  panel.angle = keepAngleAllowed(panel, Number(panelAngleBox.value) || 0);
  makerRoute.panelWall = followEdges(makerRoute.panelWall, panelAndAttached(makerRoute.panelWall, pickedPanelId), pairs);
  buildWall(); // so moveHoldsBackOn asks about the new wall
  moveHoldsBackOn();
  rebuildWall(); // this also shows the angle that was really used
});

// Delete panel: two clicks, because everything attached after it goes too.
let deletePanelIsArmed = false;

function disarmDeletePanel() {
  deletePanelIsArmed = false;
  deletePanelButton.textContent = "Delete panel";
}

deletePanelButton.addEventListener("click", function () {
  const panelCount = panelAndAttached(makerRoute.panelWall, pickedPanelId).length;
  if (deletePanelIsArmed === false) {
    disarmReset();
    deletePanelIsArmed = true;
    deletePanelButton.textContent = "Delete?";
    messageText.textContent = "Click again to delete the panel and its holds";
    if (panelCount > 1) {
      messageText.textContent = "Click again to delete " + panelCount + " panels and their holds";
    }
    return;
  }
  // Pick the panel it was attached to, so you can carry on from there.
  const parentId = findPanel(makerRoute.panelWall, pickedPanelId).attachedTo;
  deletePanel(makerRoute.panelWall, pickedPanelId);
  pickedPanelId = parentId;
  messageText.textContent = panelCount === 1 ? "Panel deleted" : panelCount + " panels deleted";
  playRemovePanel();
  rebuildWall();
});

// Fix crack: bend a panel and move corners so one crack closes (see fixCrack in
// edges.js). If you don't like it, Undo fix puts everything back.
const fixCrackButton = document.getElementById("maker-crack-fix");
const undoFixButton = document.getElementById("maker-crack-undo");
let lastFix = null; // the climb { before, after } the last fix, as text (null = none)

// Everything a fix can change, as text, so it's easy to compare and to put back.
function climbAsText() {
  return JSON.stringify({
    draftId: openDraftId,
    panelWall: makerRoute.panelWall,
    holds: makerRoute.holds,
    startIds: startIds,
    finishId: finishId
  });
}

// Only while nothing has changed since the fix, so undoing can't lose newer work.
function canUndoFix() {
  return lastFix !== null && lastFix.after === climbAsText();
}

fixCrackButton.addEventListener("click", function () {
  disarmReset();
  const fixedWall = fixCrack(makerRoute.panelWall);
  if (fixedWall === null) {
    messageText.textContent = "Can't fix it. Try an angle or a corner";
    return;
  }
  const before = climbAsText();
  makerRoute.panelWall = fixedWall;
  messageText.textContent = "Crack fixed";
  playAddPanel();
  buildWall(); // so moveHoldsBackOn asks about the new wall
  moveHoldsBackOn();
  rebuildWall();
  lastFix = { before: before, after: climbAsText() };
  showShapeTools(); // now Undo fix shows
});

undoFixButton.addEventListener("click", function () {
  disarmReset();
  const old = JSON.parse(lastFix.before);
  makerRoute.panelWall = old.panelWall;
  makerRoute.holds = old.holds;
  startIds = old.startIds;
  finishId = old.finishId;
  lastFix = null;
  messageText.textContent = "Fix undone";
  playRemovePanel();
  rebuildWall();
});

// The wall changed: build it again, and the holds on it.
function rebuildWall() {
  buildWall();
  removeHoldsOffTheWall();
  refreshHolds();
  showShapeTools();
}

// Amy: when a panel is deleted (or made smaller), the holds that were there
// would float in the air. So any hold that isn't on a panel now goes, and it
// can't be a start or the finish any more.
function removeHoldsOffTheWall() {
  const kept = makerRoute.holds.filter(function (hold) {
    return isOnPanels(hold.x, hold.y);
  });
  const removedCount = makerRoute.holds.length - kept.length;
  if (removedCount === 0) {
    return;
  }
  makerRoute.holds = kept;
  const keptIds = kept.map(function (hold) {
    return hold.id;
  });
  startIds = startIds.filter(function (id) {
    return keptIds.includes(id);
  });
  if (finishId !== null && keptIds.includes(finishId) === false) {
    finishId = null;
  }
  messageText.textContent = "Removed " + removedCount + " holds that were off the wall";
  saveMakerWork();
}

nameBox.addEventListener("input", function () {
  makerRoute.name = nameBox.value;
  saveMakerWork();
});
colorBox.addEventListener("input", function () {
  makerRoute.holdColor = colorBox.value;
  playColorChange(colorBox.value); // step 40
  refreshHolds();
  showLoosePieces(loosePieces, pickedPieceId, makerRoute.holdColor);
});

// --- Opening and closing the maker ---

// Point the camera at the bottom part of the wall.
function placeMakerCamera() {
  const middle = wallPoint(0, 3, 0.15);
  tools.controls.target.copy(middle);
  camera.position.set(middle.x, middle.y, middle.z + 9);
  tools.controls.update();
}

// --- Flying around (Amy): W/S fly forward and backward (the way the camera
// looks), the up/down arrows fly up and down the SCREEN, and A/D or
// left/right fly left and right on the screen. So if you turn the camera,
// the keys turn with it.
let flySpeed = 3; // units per second (the Fly speed slider changes it)

const speedSlider = document.getElementById("maker-speed");
const speedText = document.getElementById("maker-speed-text");
// "input" happens while you drag the slider.
speedSlider.addEventListener("input", function () {
  flySpeed = Number(speedSlider.value);
  speedText.textContent = speedSlider.value;
});
// Once you let go, take the keyboard away from the slider, so the arrow
// keys fly the camera instead of moving the slider.
speedSlider.addEventListener("change", function () {
  speedSlider.blur();
});
const keysHeld = {}; // like { KeyW: true } while W is held down

document.addEventListener("keydown", function (event) {
  if (game.isInMaker && isTyping() === false) {
    keysHeld[event.code] = true;
  }
});
document.addEventListener("keyup", function (event) {
  keysHeld[event.code] = false;
});

let lastFlyTime = null;
function fly(time) {
  requestAnimationFrame(fly); // run again next frame
  // Seconds since the last frame (never more than 0.1).
  const seconds = lastFlyTime === null ? 0 : Math.min((time - lastFlyTime) / 1000, 0.1);
  lastFlyTime = time;
  if (game.isInMaker === false || game.isWatching) {
    setFlyWind(false); // step 40: no wind outside the maker
    return;
  }
  let moveRight = 0;
  let moveUp = 0;
  let moveForward = 0;
  if (keysHeld.KeyW) { moveForward = moveForward + 1; }
  if (keysHeld.KeyS) { moveForward = moveForward - 1; }
  if (keysHeld.ArrowUp) { moveUp = moveUp + 1; }
  if (keysHeld.ArrowDown) { moveUp = moveUp - 1; }
  if (keysHeld.KeyD || keysHeld.ArrowRight) { moveRight = moveRight + 1; }
  if (keysHeld.KeyA || keysHeld.ArrowLeft) { moveRight = moveRight - 1; }
  if (moveRight === 0 && moveUp === 0 && moveForward === 0) {
    setFlyWind(false); // step 40: the wind fades out when you stop
    return;
  }
  setFlyWind(true); // step 40: a quiet wind while you fly
  // The camera's own "right", "up" and "forward" directions: turn plain right
  // (1, 0, 0), up (0, 1, 0) and forward (0, 0, -1, a camera looks along -z)
  // the same way the camera is turned (its quaternion).
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const step = new THREE.Vector3();
  step.addScaledVector(right, moveRight * flySpeed * seconds);
  step.addScaledVector(up, moveUp * flySpeed * seconds);
  step.addScaledVector(forward, moveForward * flySpeed * seconds);

  // Move the camera and the spot it circles by the same amount, so the angle stays.
  tools.controls.target.add(step);
  camera.position.add(step);
  tools.controls.update();
}
requestAnimationFrame(fly);

function showMaker() {
  document.exitPointerLock(); // the maker uses the real mouse
  tools.resetClimb(); // stop the climb you were on (its stamina timer, a fall...)
  game.route = makerRoute;
  game.isInMenu = true;  // the climbing keys are off
  game.isInMaker = true;
  setClimberVisible(false);
  gameArea.classList.add("making"); // hides the climbing HUD (style.css)
  menuScreen.style.display = "none";
  makerPanel.style.display = "block";
  makerPanelRight.style.display = "block";
  makerReturnButton.style.display = "none";

  showPanelValues();
  placeMakerCamera();
  if (movedMessage !== "") {
    messageText.textContent = movedMessage; // only the first time
    movedMessage = "";
  }
}

// Fill the panel's boxes and lists from makerRoute, and redraw the wall.
function showPanelValues() {
  showDraftList();
  nameBox.value = makerRoute.name;
  colorBox.value = makerRoute.holdColor;
  disarmReset();
  showChoices();
  rebuildWall();
}

// --- Reset climb: erase the route being made ---

// Put makerRoute back to a brand-new, empty route.
function clearMakerRoute() {
  makerRoute.name = "My Route";
  partsWhenGraded = null; // not graded yet
  makerRoute.holdColor = "#ff8800";
  makerRoute.panelWall = onePanelWall();
  loosePieces = [];
  makerRoute.startPositions = { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null };
  startIds = [];
  makerRoute.holds = [];
  nextHoldNumber = 1;
  finishId = null;
  saveMakerWork(); // the saved work is empty now too
}

// The button needs two clicks, so one slip can't erase your work.
let resetIsArmed = false;
const resetLabel = "Reset climb";

function disarmReset() {
  resetIsArmed = false;
  resetButton.textContent = resetLabel;
  disarmDeleteDraft(); // doing anything else cancels a half-done Delete too
}

resetButton.addEventListener("click", function () {
  if (resetIsArmed === false) {
    disarmDeleteDraft(); // only one "click again" button at a time
    resetIsArmed = true;
    resetButton.textContent = "Click again to erase";
    messageText.textContent = "Click again to erase this route";
    return;
  }
  clearMakerRoute();
  showPanelValues();
  messageText.textContent = "Route erased";
});

// Reset account (menu.js) erases the maker's route and your saved routes too.
function resetMakerRoute() {
  // Every draft is erased (step 41): just one empty draft is left.
  const work = emptyWork("My Route");
  drafts = [work];
  useWork(work);
  saveMakerWork();
  localStorage.removeItem(oldDraftsKey); // and the originals from moveOldDrafts
  deleteMyRoutes();
  // If the last climb was a maker try or a saved route, that route is gone
  // now. Go back to a real route.
  if ((game.route === makerRoute || game.route.madeByYou) && game.isInMaker === false) {
    game.route = allRoutes[0];
    buildWall();
    buildHolds();
    tools.resetClimb();
  }
}

function closeMaker() {
  hideHelpers(); // no yellow, + or red while climbing
  showLoosePieces([], null, makerRoute.holdColor); // and no loose pieces
  game.isInMaker = false;
  setClimberVisible(true);
  gameArea.classList.remove("making");
  makerPanel.style.display = "none";
  makerPanelRight.style.display = "none";
}

document.getElementById("maker-button").addEventListener("click", showMaker);
makerReturnButton.addEventListener("click", showMaker);

document.getElementById("maker-back").addEventListener("click", function () {
  closeMaker();
  // Load a real route again, so the menu (and its reset) has holds to use.
  game.route = allRoutes[0];
  buildWall();
  buildHolds();
  tools.showMenu();
});

// --- The check screen (Amy): before Try it or Save to menu, check that
// the route is ready. If anything fails, a pop-up lists every check with a
// tick or a cross. If everything passes, there's no pop-up at all.

// Every check, as a list like [{ text: "Has a finish hold", passed: true }].
function routeChecks() {
  const checks = [];
  checks.push({ text: "Name", passed: makerRoute.name.trim() !== "" });
  const allStartsSet = startIds.length === startHoldsNeeded;
  checks.push({
    text: "Start holds: " + startIds.length + "/" + startHoldsNeeded,
    passed: allStartsSet
  });
  checks.push({ text: "Finish hold", passed: finishId !== null });
  checks.push({
    text: "No red panels",
    passed: findBadPanels(makerRoute.panelWall).length === 0
  });
  // The reach check only works once all four starts are set. Then the
  // game picks which limb goes on which start hold (assignStarts).
  if (allStartsSet) {
    assignStarts();
    checks.push({ text: "Starts in reach", passed: startsAreReachable() });
  } else {
    checks.push({ text: "Starts in reach (set all four first)", passed: false });
  }
  return checks;
}

const checkPopup = document.getElementById("maker-check-popup");
const checkList = document.getElementById("maker-check-list");

// Is the route ready? If not, show the check screen. Gives back true if ready.
function routeIsReady() {
  const checks = routeChecks();
  const allPassed = checks.every(function (check) {
    return check.passed;
  });
  if (allPassed) {
    return true; // no pop-up
  }
  checkList.innerHTML = "";
  for (const check of checks) {
    const item = document.createElement("li");
    // A green tick or a red cross in front of each check.
    item.textContent = (check.passed ? "\u2714 " : "\u2718 ") + check.text;
    item.className = check.passed ? "check-passed" : "check-failed";
    checkList.appendChild(item);
  }
  checkPopup.style.display = "block";
  playNotReady(); // step 40
  return false;
}

document.getElementById("maker-check-ok").addEventListener("click", function () {
  checkPopup.style.display = "none";
  playCheckOk(); // step 40
});

// Try it: climb the route right now.
document.getElementById("maker-try").addEventListener("click", function () {
  if (routeIsReady() === false) {
    return;
  }
  closeMaker();
  tools.startClimb(makerRoute);
});

// --- The grade (Amy): grader.js works it out with Amy's formula ---

// Everything the grade depends on, as one piece of text. If the text is the
// same as last time, the grade is still right. (The name and the color don't
// matter, and a hold's rotation is only for looks. But a volume with one of the
// shapes from step 64 is grabbed on top, so its shape and rotation do matter.)
function gradedParts() {
  return partsOfGrade(currentWork());
}

// The same, for any draft.
function partsOfGrade(work) {
  const holds = work.holds.map(function (hold) {
    const parts = [hold.id, hold.type, hold.x, hold.y, hold.side, hold.scale];
    if (hasVolumeShape(hold)) {
      parts.push(hold.shape, hold.rotation, "top");
    }
    return parts;
  });
  return JSON.stringify([work.panelWall, holds, work.startIds, work.finishId]);
}

// Was the climb graded, but the test climber found no way up?
function needsLongGrade() {
  return partsWhenGraded !== null && makerRoute.difficulty === undefined;
}

// If the climb changed after it was graded, forget the grade. Then show it.
function forgetOldGrade() {
  if (partsWhenGraded === null || partsWhenGraded !== gradedParts()) {
    partsWhenGraded = null;
    makerRoute.grade = "?";
    makerRoute.difficulty = undefined;
    makerRoute.wayUp = undefined;
    makerRoute.stuck = undefined;
  }
  // Only a climb with a grade has a way up to watch.
  watchButton.style.display = makerRoute.difficulty === undefined ? "none" : "";
  problemButton.style.display = needsLongGrade() ? "" : "none";
  document.getElementById("maker-grade-button").textContent = needsLongGrade() ? "Long grade" : "Grade";
  if (partsWhenGraded === null) {
    gradeText.textContent = "none";
  } else if (makerRoute.difficulty === undefined) {
    gradeText.textContent = "?";
  } else {
    gradeText.textContent = makerRoute.grade + " (" + makerRoute.difficulty + ")";
  }
}

const measuringPopup = document.getElementById("maker-measuring-popup");
const measuringText = document.getElementById("maker-measuring-text");
const measuringTime = document.getElementById("maker-measuring-time");
let stopMeasuring = false; // the Cancel button sets this to true

// 75 seconds -> "Time: 1:15"
function showMeasuringTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0"); // 5 -> "05"
  measuringTime.textContent = minutes + ":" + rest;
}

document.getElementById("maker-measuring-cancel").addEventListener("click", function () {
  stopMeasuring = true;
});

// Grade this route and put the grade and score in it. It has to be game.route,
// with its wall and holds built. The test climber needs time, so this is an
// "async" function: "await" waits for the answer while the page keeps working.
// The pop-up covers the page, so nothing can change meanwhile.
// Gives back (a promise of) a message about the grade, or null if you cancelled.
// isLong: a long grade (Amy), for climbs that got a "?". It tries every move the
// game allows, for up to 10 minutes.
async function gradeWithPopup(route, isLong) {
  stopMeasuring = false;
  measuringText.textContent = isLong
    ? "Up to 10 minutes. Don't close this tab."
    : "Up to 2 minutes";
  showMeasuringTime(0);
  measuringPopup.style.display = "block";
  // Move the keyboard to Cancel, so Enter can't press the grade button again.
  document.getElementById("maker-measuring-cancel").focus();
  let result = null;
  try {
    result = await gradeClimb(function () {
      return stopMeasuring;
    }, isLong, showMeasuringTime, function () {
      // The live view (Amy): the climber shows a position the grader is checking.
      if (game.isWatching === false) {
        tools.startWatching(liveFollowSpeed);
      }
    });
  } finally {
    measuringPopup.style.display = "none"; // even if something went wrong
    if (game.isWatching) {
      tools.stopWatching();
    }
  }
  if (result === null) {
    return null;
  }
  route.grade = result.grade;
  route.difficulty = undefined;
  route.wayUp = undefined;
  if (result.score !== null) {
    route.difficulty = result.score;
    route.wayUp = result.wayUp; // so the Watch button can show it
  }
  route.stuck = result.stuck; // for the Show problem button (undefined if it got a grade)
  if (route.stuck !== undefined) {
    route.stuck.ranOutOfTime = result.ranOutOfTime;
  }

  if (result.ranOutOfTime) {
    return "Grade: ? (out of time)";
  }
  if (result.score === null) {
    return "Grade: ? (no way up)";
  }
  let message = "Grade: " + result.grade + " (" + result.score + ")";
  if (result.usedSpecialMoves) {
    message = message + (isLong ? ", special moves" : ", jump or cut feet");
  }
  return message;
}

// Grade the climb you're making, if it isn't graded already. (A long grade is for
// a climb that got a "?", so that one always runs.)
async function measureGrade(isLong) {
  if (partsWhenGraded !== null && isLong === false) {
    return "Grade: " + gradeText.textContent;
  }
  const message = await gradeWithPopup(makerRoute, isLong);
  if (message !== null) {
    partsWhenGraded = gradedParts();
    saveMakerWork();
  }
  return message;
}

document.getElementById("maker-grade-button").addEventListener("click", async function () {
  if (routeIsReady() === false) {
    return;
  }
  // The button says "Long grade" when the last grade was "?" (see forgetOldGrade).
  const message = await measureGrade(needsLongGrade());
  messageText.textContent = message === null ? "Grading cancelled" : message;
});

// --- The Watch button (Amy): see the climber go up the way the grader found. ---
const watchPopup = document.getElementById("watch-popup");
const watchText = document.getElementById("watch-text");
const liveFollowSpeed = 1;   // the live view jumps around, so the camera follows it slowly
const replayFollowSpeed = 3;

document.getElementById("watch-stop").addEventListener("click", stopReplay);

// The speed button (Amy): each click goes to the next speed, 1x, 2x, 4x.
const watchSpeedButton = document.getElementById("watch-speed");

function showReplaySpeed() {
  watchSpeedButton.textContent = replaySpeed + "x";
}

watchSpeedButton.addEventListener("click", function () {
  nextReplaySpeed();
  showReplaySpeed();
});

// Show the replay. The promise is done when the replay is over (or you pressed Stop).
function replayWithPopup(route) {
  showReplaySpeed(); // back to 1x
  watchPopup.style.display = "block";
  document.getElementById("watch-stop").focus(); // so Enter can't press Watch again
  return new Promise(function (resolve) {
    startReplay(route.wayUp, function (moveNumber) {
      watchText.textContent = "Move " + moveNumber + "/" + (route.wayUp.length - 1);
    }, function () {
      watchPopup.style.display = "none";
      tools.stopWatching();
      resolve();
    });
    tools.startWatching(replayFollowSpeed);
  });
}

// Watch this route (it has to be game.route, with its wall and holds built).
// Climbs graded before there was a Watch button have no way up saved, so those
// get graded again first. Gives back (a promise of) a message.
async function watchRoute(route) {
  if (route.wayUp === undefined) {
    const oldGrade = route.grade;
    const oldScore = route.difficulty;
    // (A long grade, because maybe this climb only got its grade from one. It
    // still tries the normal moves first, so other climbs are just as quick.)
    const message = await gradeWithPopup(route, true);
    if (message === null) {
      return "Grading cancelled";
    }
    if (route.wayUp === undefined) {
      route.grade = oldGrade; // keep the grade it had
      route.difficulty = oldScore;
      return "No way up found, nothing to watch";
    }
  }
  await replayWithPopup(route);
  return "Grade: " + route.grade + " (" + route.difficulty + ")";
}

watchButton.addEventListener("click", async function () {
  if (routeIsReady() === false) {
    return;
  }
  const message = await watchRoute(makerRoute);
  saveMakerWork(); // maybe it got its way up just now
  messageText.textContent = message;
});

// --- The Show problem button (Amy): where did the grader get stuck on a "?" climb? ---
const problemPopup = document.getElementById("problem-popup");
const problemText = document.getElementById("problem-text");
const problemReason = document.getElementById("problem-reason");
const problemHint = document.getElementById("problem-hint");
let closeProblem = null; // what the Close button does (see problemWithPopup)

document.getElementById("problem-close").addEventListener("click", function () {
  closeProblem();
});

// Show the climber where it got stuck, and the next hold in red. The promise is
// done when you press Close.
function problemWithPopup(route) {
  const stuck = route.stuck;
  problemText.textContent = "Can't get the red hold";
  problemReason.textContent = "Why: " + stuck.reason;
  problemHint.textContent = stuck.ranOutOfTime
    ? "It ran out of time, so there might be a way"
    : "Maybe a foothold is missing";
  const before = saveClimber();
  putClimberIn(stuck.position);
  updateClimber();
  markHold(stuck.holdId);
  tools.startWatching(0, route.holds.find(function (hold) {
    return hold.id === stuck.holdId;
  }));
  problemPopup.style.display = "block";
  document.getElementById("problem-close").focus();
  return new Promise(function (resolve) {
    closeProblem = function () {
      problemPopup.style.display = "none";
      putClimberBack(before);
      buildHolds(); // the red hold gets its own color back
      tools.stopWatching();
      resolve();
    };
  });
}

// Show the problem of this route (it has to be game.route, with its wall and holds
// built). Climbs that got their "?" before there was a Show problem button get
// graded again first. Gives back (a promise of) a message.
async function showProblem(route) {
  if (route.stuck === undefined) {
    const message = await gradeWithPopup(route, false);
    if (message === null) {
      return "Grading cancelled";
    }
    if (route.stuck === undefined) {
      return message; // no problem after all: it got a grade
    }
  }
  await problemWithPopup(route);
  return "Move or add a hold, or try Long grade";
}

problemButton.addEventListener("click", async function () {
  if (routeIsReady() === false) {
    return;
  }
  const message = await showProblem(makerRoute);
  saveMakerWork(); // maybe it was graded again just now
  messageText.textContent = message;
});

// --- Save to menu (Amy): the route goes into the game's own menu, saved in
// localStorage (not as a file on the computer). Saved routes are real routes:
// climbing them counts in your account.
const myRoutesKey = "summitSequenceMyRoutes";

// "My Big Route!" -> "my-big-route" (for the route's id).
function dashName(name) {
  const words = name.toLowerCase().match(/[a-z0-9]+/g); // just the letters and numbers
  if (words === null) {
    return "my-route";
  }
  return words.join("-");
}

// Every saved route, from localStorage (a list, maybe empty).
function loadMyRoutes() {
  const saved = localStorage.getItem(myRoutesKey);
  if (saved === null) {
    return [];
  }
  try {
    return JSON.parse(saved);
  } catch (error) {
    return []; // broken text: no saved routes
  }
}

// When the page opens, add your saved routes to the menu's list.
for (const savedRoute of loadMyRoutes()) {
  updateGrade(savedRoute);
  allRoutes.push(savedRoute);
}

// A way up with the holds' new ids: "m7|m4 left|wall 0.30 1.20|m2" -> "h5|h3 left|...".
// (Only the first word of each limb's spot can be a hold's id.)
function wayUpWithNewIds(wayUp, newIds) {
  if (wayUp === undefined) {
    return undefined;
  }
  return wayUp.map(function (position) {
    return position.split("|").map(function (spot) {
      const words = spot.split(" ");
      words[0] = newIds[words[0]] || words[0]; // "wall" and "free" stay the same
      return words.join(" ");
    }).join("|");
  });
}

// The same for where the grader got stuck.
function stuckWithNewIds(stuck, newIds) {
  if (stuck === undefined) {
    return undefined;
  }
  const newStuck = Object.assign({}, stuck); // a copy
  newStuck.position = wayUpWithNewIds([stuck.position], newIds)[0];
  newStuck.holdId = newIds[stuck.holdId];
  return newStuck;
}

// A finished copy of makerRoute: holds sorted bottom to top (then left to
// right) and renamed h1, h2..., with the starts and finish renamed to match.
function finishedRoute() {
  const sorted = makerRoute.holds.slice().sort(function (a, b) {
    return a.y - b.y || a.x - b.x;
  });
  const newIds = {}; // old id (like "m7") -> new id (like "h3")
  sorted.forEach(function (hold, index) {
    newIds[hold.id] = "h" + (index + 1);
  });
  const holds = sorted.map(function (hold) {
    return { id: newIds[hold.id], kind: hold.kind, type: hold.type, x: hold.x, y: hold.y, rotation: hold.rotation, side: hold.side, scale: hold.scale, shape: hold.shape,
      onVolume: newIds[hold.onVolume] }; // (undefined if it's on the wall)
  });
  const starts = makerRoute.startPositions;
  return {
    id: "my-" + dashName(makerRoute.name),
    name: makerRoute.name,
    grade: makerRoute.grade,
    difficulty: makerRoute.difficulty, // the score, for the tag on the wall
    wayUp: wayUpWithNewIds(makerRoute.wayUp, newIds),
    stuck: stuckWithNewIds(makerRoute.stuck, newIds),
    holdColor: makerRoute.holdColor,
    madeByYou: true, // it goes in My climbs
    // A full copy, so changing the draft later can't change the saved climb.
    panelWall: JSON.parse(JSON.stringify(makerRoute.panelWall)),
    startPositions: {
      leftHand: newIds[starts.leftHand],
      rightHand: newIds[starts.rightHand],
      leftFoot: newIds[starts.leftFoot],
      rightFoot: newIds[starts.rightFoot]
    },
    holds: holds
  };
}

document.getElementById("maker-save").addEventListener("click", async function () {
  if (routeIsReady() === false) {
    return;
  }
  const gradeMessage = await measureGrade(false); // (never a long grade: saving would take too long)
  if (gradeMessage === null) {
    messageText.textContent = "Grading cancelled, not saved";
    return;
  }
  const route = finishedRoute();

  // A route with the same name gets replaced (that's how you update one).
  const myRoutes = loadMyRoutes().filter(function (other) {
    return other.id !== route.id;
  });
  myRoutes.push(route);
  localStorage.setItem(myRoutesKey, JSON.stringify(myRoutes));

  // The menu's list: replace the old one in the same place, or add it at the end.
  const oldIndex = allRoutes.findIndex(function (other) {
    return other.id === route.id;
  });
  if (oldIndex === -1) {
    allRoutes.push(route);
    messageText.textContent = "Saved " + route.name + ". " + gradeMessage;
  } else {
    allRoutes[oldIndex] = route;
    messageText.textContent = "Updated " + route.name + ". " + gradeMessage;
  }
});

// The Grade climb or Long grade button on a saved route's menu card: grade it, and save the
// grade. Gives back the same message as gradeWithPopup (null = cancelled).
async function gradeMyRoute(route, isLong) {
  const message = await gradeWithPopup(route, isLong);
  if (message !== null) {
    saveMyRouteGrade(route);
  }
  return message;
}

// The Watch button on a saved route's menu card. Gives back a message.
async function watchMyRoute(route) {
  const message = await watchRoute(route);
  saveMyRouteGrade(route); // maybe it got its way up just now
  return message;
}

// The Show problem button on a saved route's menu card. Gives back a message.
async function showMyProblem(route) {
  const message = await showProblem(route);
  saveMyRouteGrade(route); // maybe it was graded again just now
  return message;
}

// Put a saved route's grade, score and way up (or where it got stuck) in localStorage.
function saveMyRouteGrade(route) {
  const myRoutes = loadMyRoutes();
  for (const saved of myRoutes) {
    if (saved.id === route.id) {
      saved.grade = route.grade;
      saved.difficulty = route.difficulty;
      saved.wayUp = route.wayUp;
      saved.stuck = route.stuck;
    }
  }
  localStorage.setItem(myRoutesKey, JSON.stringify(myRoutes));
}

// The X on a saved route's menu card: take that one route out of the menu
// and out of localStorage.
function deleteMyRoute(routeId) {
  const myRoutes = loadMyRoutes().filter(function (other) {
    return other.id !== routeId;
  });
  localStorage.setItem(myRoutesKey, JSON.stringify(myRoutes));
  const index = allRoutes.findIndex(function (other) {
    return other.id === routeId;
  });
  if (index !== -1) {
    allRoutes.splice(index, 1);
  }
}

// --- The Edit button on a saved route's menu card (Amy): open the climb in the
// route maker. A draft belongs to a saved climb if saving it would replace that
// climb, so if it makes the same id. The saved climb only changes when you press
// Save to menu.

const editPopup = document.getElementById("edit-popup");
const editText = document.getElementById("edit-text");
let routeToEdit = null;  // the climb the pop-up is asking about
let draftOfRoute = null; // and your draft of it

function editMyRoute(route) {
  const sameName = drafts.filter(function (draft) {
    return "my-" + dashName(draft.name) === route.id;
  });
  if (sameName.length === 0) {
    openSavedVersion(route);
    return;
  }
  const savedParts = climbParts(workFromRoute(route, null));
  const sameClimb = sameName.find(function (draft) {
    return climbParts(draft) === savedParts;
  });
  if (sameClimb !== undefined) {
    takeSavedGrade(route, sameClimb);
    openDraftOf(route, sameClimb);
    return;
  }
  // The draft is different, so ask. (With more than one, the newest: it's last.)
  routeToEdit = route;
  draftOfRoute = sameName[sameName.length - 1];
  editText.textContent = "Your draft of " + route.name + " is different. Both are kept.";
  editPopup.style.display = "block";
}

// The Edit button on a built-in climb (Amy): edit a copy of it, called "My Crimp
// Tower" for example. Saving the copy puts it in My climbs, and the built-in climb
// never changes. You can have as many copies as you want: the next one is
// "My Crimp Tower 2". If you already have one, a pop-up asks which one you want.

const copyPopup = document.getElementById("copy-popup");
const copyText = document.getElementById("copy-text");
let routeToCopy = null; // the built-in climb the pop-up is asking about

function editCopyOf(route) {
  const newest = newestCopyNumber(route);
  if (newest === 0) {
    openNewCopy(route); // no copies yet
    return;
  }
  routeToCopy = route;
  copyText.textContent = "Your newest: " + copyName(route, newest);
  copyPopup.style.display = "block";
}

document.getElementById("copy-mine").addEventListener("click", function () {
  copyPopup.style.display = "none";
  openNewestCopy(routeToCopy);
});
document.getElementById("copy-new").addEventListener("click", function () {
  copyPopup.style.display = "none";
  openNewCopy(routeToCopy);
});
document.getElementById("copy-cancel").addEventListener("click", function () {
  copyPopup.style.display = "none";
});

// The name of copy number 1, 2, 3...: "My Crimp Tower", "My Crimp Tower 2"...
function copyName(route, number) {
  if (number === 1) {
    return "My " + route.name;
  }
  return "My " + route.name + " " + number;
}

// The number of your newest copy of this climb (0 = you don't have any). It looks
// at your drafts and at the climbs you saved.
function newestCopyNumber(route) {
  const savedRoutes = allRoutes.filter(function (other) { return other.madeByYou; });
  let newest = 0;
  for (const work of drafts.concat(savedRoutes)) {
    if (work.name === copyName(route, 1)) {
      newest = Math.max(newest, 1);
    }
    const start = copyName(route, 1) + " ";
    const number = Number(work.name.slice(start.length)); // "My Crimp Tower 2" -> 2
    if (work.name.startsWith(start) && Number.isInteger(number)) { // (words give NaN, not a number)
      newest = Math.max(newest, number);
    }
  }
  return newest;
}

// Open the copy with the highest number: your draft of it, or the saved climb if
// you deleted the draft.
function openNewestCopy(route) {
  const name = copyName(route, newestCopyNumber(route));
  const draft = drafts.find(function (other) { return other.name === name; });
  if (draft !== undefined) {
    openDraftOf(route, draft);
  } else {
    openSavedVersion(allRoutes.find(function (other) {
      return other.madeByYou && other.name === name;
    }));
  }
  messageText.textContent = "Editing " + name;
}

// Make one more copy of the built-in climb, and open it.
function openNewCopy(route) {
  const work = workFromRoute(route, "d" + Date.now());
  work.name = copyName(route, newestCopyNumber(route) + 1);
  // The color box needs a code like "#ff8800", and these climbs use names like "orange".
  work.holdColor = "#" + new THREE.Color(route.holdColor).getHexString();
  drafts.push(work);
  useWork(work);
  showMaker(); // (this saves the new draft too)
  messageText.textContent = "Editing a copy of " + route.name;
  playOpenDraft();
}

document.getElementById("edit-draft").addEventListener("click", function () {
  editPopup.style.display = "none";
  openDraftOf(routeToEdit, draftOfRoute);
});
document.getElementById("edit-saved").addEventListener("click", function () {
  editPopup.style.display = "none";
  draftOfRoute.name = oldDraftName(draftOfRoute.name); // so the two drafts don't get mixed up
  openSavedVersion(routeToEdit);
});
document.getElementById("edit-cancel").addEventListener("click", function () {
  editPopup.style.display = "none";
});

// "My Route" -> "My Route (old draft)", or "My Route (old draft 2)"...
function oldDraftName(name) {
  let newName = name + " (old draft)";
  let number = 2;
  while (nameIsUsed(newName)) {
    newName = name + " (old draft " + number + ")";
    number = number + 1;
  }
  return newName;
}

// Open the draft you already have of this climb.
function openDraftOf(route, draft) {
  useWork(draft);
  showMaker();
  showEditMessage(route);
}

// The Grade climb and Long grade buttons on the menu card only grade the saved
// climb. The draft is the same climb, so give it that grade too, or saving it
// would lose a long grade. Its holds get the saved climb's ids, because the way up
// uses those.
function takeSavedGrade(route, draft) {
  if (route.difficulty === undefined || route.panelWall === undefined) {
    return;
  }
  const work = workFromRoute(route, draft.draftId);
  work.partsWhenGraded = partsOfGrade(work);
  Object.assign(draft, work); // copies every value of work into the draft
}

// Make a new draft from the saved climb, and open it.
function openSavedVersion(route) {
  const work = workFromRoute(route, "d" + Date.now());
  takeSavedGrade(route, work);
  drafts.push(work);
  useWork(work);
  showMaker(); // (this saves the new draft too)
  showEditMessage(route);
}

function showEditMessage(route) {
  let message = "Editing " + route.name + " (new name = new climb)";
  if (route.panelWall === undefined && keepsItsShape(route) === false) {
    message = message + ". Check the wall's shape";
  }
  messageText.textContent = message;
  playOpenDraft();
}

// The opposite of finishedRoute: a draft ("work" object) made from a saved climb.
function workFromRoute(route, draftId) {
  // A full copy, so changing the draft can't change the saved climb.
  const copy = JSON.parse(JSON.stringify(route));
  const finish = copy.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  return {
    draftId: draftId,
    name: copy.name,
    grade: copy.grade,
    difficulty: copy.difficulty,
    wayUp: copy.wayUp,
    holdColor: copy.holdColor,
    // Climbs saved before connected panels have rows, like the old drafts.
    panelWall: copy.panelWall || panelWallFromRows(copy),
    // Two limbs can start on the same hold in old climbs. A Set keeps each id once.
    startIds: Array.from(new Set(Object.values(copy.startPositions))),
    holds: copy.holds,
    nextHoldNumber: 1, // new holds are m1, m2... and these are h1, h2..., so no mix-ups
    finishId: finish === undefined ? null : finish.id
  };
}

// Everything you can change in a climb except its name, as one piece of text, to
// see if a draft and a saved climb are the same. The same hold has a different id
// in each, so this lists the holds from bottom to top, without their ids.
function climbParts(work) {
  const starts = work.startIds || Object.values(work.startPositions || {}); // (old drafts)
  const sorted = work.holds.slice().sort(function (a, b) {
    return a.y - b.y || a.x - b.x;
  });
  const holds = sorted.map(function (hold) {
    return [
      hold.type, hold.x, hold.y, hold.rotation || 0, hold.side, hold.scale || 1, hold.shape, hold.onVolume !== undefined,
      starts.includes(hold.id), hold.id === work.finishId
    ];
  });
  return JSON.stringify([work.holdColor, work.panelWall, holds]);
}

// Reset account: take every saved route out of the menu and localStorage.
function deleteMyRoutes() {
  localStorage.removeItem(myRoutesKey);
  for (let i = allRoutes.length - 1; i >= 0; i = i - 1) {
    if (allRoutes[i].madeByYou) {
      allRoutes.splice(i, 1);
    }
  }
}

export { setUpMaker, resetMakerRoute, deleteMyRoute, gradeMyRoute, watchMyRoute, showMyProblem, editMyRoute, editCopyOf };
