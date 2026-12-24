// maker.js: the route maker (step 36). Build a route by clicking holds onto
// the wall, change the wall's panels, then try climbing it straight away.
// Save to menu adds it to the game's menu, and your work is kept in
// localStorage so a refresh doesn't lose it (part 2).

import * as THREE from "three";
import { camera, renderer } from "./scene.js";
import { game, allRoutes } from "./state.js";
import { buildWall, wallPoint, flatSpotFromRay } from "./wall.js";
import { buildHolds } from "./holds.js";
import { setClimberVisible, limbsNotOverstretched } from "./climber.js";
import { isTyping } from "./menu.js";
import { panelTest } from "../routes/route-panel-test.js";
import { isOnPanels, panelIdAt } from "./panels.js";
import {
  onePanelWall, findPanel, attachPanel, panelAndAttached, deletePanel, findBadPanels, findCracks, leanText,
  showHelpers, hideHelpers, plusUnderLaser
} from "./shaper.js";
import {
  playPlaceHold, playAddPanel, playSetHold, playDeleteHold, playRemovePanel, playNotReady, playColorChange, setFlyWind,
  playHoldType, playCheckOk, playNewDraft, playOpenDraft, playCopyDraft, playDeleteDraft
} from "./sounds.js";

// The route being made. It looks just like a route file's route.
// Holds get ids m1, m2, m3... while you make it.
const makerRoute = {
  id: "maker-test",
  name: "My Route",
  grade: "5.8",
  holdColor: "#ff8800",
  isMakerTest: true, // climbing it counts for nothing in your account
  wallPanels: [{ height: 10, angle: 0 }],
  startPositions: { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null },
  holds: []
};
let nextHoldNumber = 1; // for the next hold's id
let finishId = null;    // the id of the finish hold (null = not picked yet)
// The start holds (Amy): just a list of up to 4 hold ids, for no limb in
// particular. Try it and Save work out which limb goes on which (assignStarts).
let startIds = [];
const startHoldsNeeded = 4;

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
    holdColor: makerRoute.holdColor,
    wallPanels: makerRoute.wallPanels,
    panelWall: makerRoute.panelWall, // only for a wall of connected panels (undefined = none)
    startIds: startIds,
    holds: makerRoute.holds,
    nextHoldNumber: nextHoldNumber,
    finishId: finishId
  };
}

// Save the open draft (every change ends up here, through refreshHolds).
function saveMakerWork() {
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

// Put a saved draft into the route maker.
function useWork(work) {
  openDraftId = work.draftId;
  makerRoute.name = work.name;
  makerRoute.grade = work.grade;
  makerRoute.holdColor = work.holdColor;
  makerRoute.wallPanels = work.wallPanels;
  makerRoute.panelWall = work.panelWall;
  // A draft from before Amy's change has its corners on the whole route
  // (and the first version had one "corner": a right one). Copy them
  // onto every panel that doesn't have its own.
  for (const panel of makerRoute.wallPanels) {
    if (panel.leftCorner === undefined && work.leftCorner !== undefined) {
      panel.leftCorner = Object.assign({}, work.leftCorner);
    }
    const oldRight = work.rightCorner || work.corner;
    if (panel.rightCorner === undefined && oldRight !== undefined) {
      panel.rightCorner = Object.assign({}, oldRight);
    }
  }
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
    grade: "5.8",
    holdColor: "#ff8800",
    wallPanels: [{ height: 10, angle: 0 }],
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
  messageText.textContent = "Made a copy: " + copy.name + ".";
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
    messageText.textContent = "Click Delete? again to delete " + makerRoute.name + ".";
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
  messageText.textContent = "Deleted " + deletedName + ". Opened " + makerRoute.name + ".";
  playDeleteDraft(); // step 42 sound
});

// New draft: save this one, then start an empty route.
document.getElementById("maker-new").addEventListener("click", function () {
  saveMakerWork();
  const work = emptyWork(newDraftName());
  drafts.push(work);
  useWork(work);
  showPanelValues(); // shows the empty route (and saves it)
  messageText.textContent = "Started a new draft: " + work.name + ".";
  playNewDraft(); // step 41 sound
});

// Open: save this one, then load the draft picked in the list.
document.getElementById("maker-open").addEventListener("click", function () {
  const work = drafts.find(function (draft) {
    return draft.draftId === draftList.value;
  });
  if (work === undefined || work.draftId === openDraftId) {
    messageText.textContent = "That draft is already open.";
    return;
  }
  saveMakerWork();
  useWork(work);
  showPanelValues();
  messageText.textContent = "Opened " + work.name + ".";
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
  sideButton.textContent = "Side pulls and gastons face: " + chosenSide;
  sideButton.blur(); // give the keyboard back to the fly keys
});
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
// Only for walls of connected panels (panel editor, step 3).
const shapeModes = [
  { id: "shape", label: "Shape panels" }
];
let chosenMode = "place";

const gridSize = 0.1;     // holds snap to a 0.1 grid
const tooCloseGap = 0.15; // two holds can't be closer than this
const pickGap = 0.3;      // a click this close to a hold picks it
const wallHalfWidth = 2.9;

// The page parts.
const gameArea = document.getElementById("game-area");
const menuScreen = document.getElementById("menu-screen");
const makerPanel = document.getElementById("maker-panel");
const makerPanelRight = document.getElementById("maker-panel-right"); // Amy: the hold tools, on the right
const nameBox = document.getElementById("maker-name");
const gradeBox = document.getElementById("maker-grade");
const colorBox = document.getElementById("maker-color");
const wallList = document.getElementById("maker-wall-list");
const typeArea = document.getElementById("maker-types");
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

// How tall the wall is, measured up its surface.
function wallLength() {
  let total = 0;
  for (const panel of makerRoute.wallPanels) {
    total = total + panel.height;
  }
  return total;
}

// The closest hold to a flat spot, if it's within "gap" (or null).
function holdNear(x, y, gap) {
  let closest = null;
  let closestDistance = gap;
  for (const hold of makerRoute.holds) {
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

// A click is a press and let-go without moving much. A drag turns the camera.
let pressX = 0;
let pressY = 0;

renderer.domElement.addEventListener("pointerdown", function (event) {
  pressX = event.clientX;
  pressY = event.clientY;
});

renderer.domElement.addEventListener("pointerup", function (event) {
  if (game.isInMaker === false) {
    return;
  }
  const moved = Math.abs(event.clientX - pressX) + Math.abs(event.clientY - pressY);
  if (moved > 5) {
    return; // that was a drag (turning the camera), not a click
  }
  const box = renderer.domElement.getBoundingClientRect();
  mousePoint.x = ((event.clientX - box.left) / box.width) * 2 - 1;
  mousePoint.y = -((event.clientY - box.top) / box.height) * 2 + 1;
  raycaster.setFromCamera(mousePoint, camera);
  if (chosenMode === "shape") {
    clickToShape();
    return;
  }
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) === null) {
    return; // missed the wall
  }
  clickWall(snap(clickSpot.x), snap(clickSpot.y));
});

// Is this spot on the wall?
function isOnWall(x, y) {
  if (makerRoute.panelWall !== undefined) {
    return isOnPanels(x, y) && y >= gridSize; // (not right down on the floor)
  }
  return Math.abs(x) <= wallHalfWidth && y >= gridSize && y <= wallLength();
}

// Put a new hold of the chosen type at this spot. Gives back the new hold,
// or null if it can't go there (the message says why).
function placeHoldAt(x, y) {
  if (isOnWall(x, y) === false) {
    messageText.textContent = "That's off the wall.";
    return null;
  }
  if (holdNear(x, y, tooCloseGap) !== null) {
    messageText.textContent = "There's already a hold there.";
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
  makerRoute.holds.push(hold);
  messageText.textContent = "Placed " + id + " (" + chosenType + ").";
  playPlaceHold(); // step 40
  return hold;
}

// Do whatever the chosen mode does, at this spot on the (flat) wall.
function clickWall(x, y) {
  disarmReset(); // doing something else cancels a half-done Reset climb
  if (chosenMode === "place") {
    placeHoldAt(x, y);
    refreshHolds();
    return;
  }

  // Every other mode picks a hold that's already there.
  let hold = holdNear(x, y, pickGap);
  if (hold === null) {
    if (chosenMode === "delete") {
      messageText.textContent = "Click on a hold.";
      return;
    }
    // Set start / Set finish on bare wall (Amy): place a new hold there
    // first, and it becomes the start or finish below. (A full set of 4
    // starts can't take another, so don't place one then.)
    if (chosenMode === "start" && startIds.length === startHoldsNeeded) {
      messageText.textContent = "You already have " + startHoldsNeeded + " start holds. Click one to take it away first.";
      return;
    }
    hold = placeHoldAt(x, y);
    if (hold === null) {
      return; // off the wall, or too close to another hold
    }
  }

  if (chosenMode === "delete") {
    makerRoute.holds = makerRoute.holds.filter(function (other) {
      return other !== hold;
    });
    // It can't be a start or the finish any more.
    startIds = startIds.filter(function (id) {
      return id !== hold.id;
    });
    if (finishId === hold.id) {
      finishId = null;
    }
    messageText.textContent = "Deleted " + hold.id + ".";
    playDeleteHold(); // step 40
  } else if (chosenMode === "finish") {
    if (startIds.includes(hold.id)) {
      messageText.textContent = "A start hold can't be the finish.";
      return;
    }
    finishId = hold.id;
    messageText.textContent = hold.id + " is the finish.";
    playSetHold("finish"); // step 40
  } else if (chosenMode === "start") {
    // Click a hold to make it a start hold; click it again to take that away.
    if (hold.id === finishId) {
      messageText.textContent = "The finish can't be a start hold.";
      return;
    }
    if (startIds.includes(hold.id)) {
      startIds = startIds.filter(function (id) {
        return id !== hold.id;
      });
      messageText.textContent = hold.id + " isn't a start hold any more (" + startIds.length + " of " + startHoldsNeeded + ").";
      playSetHold("startOff"); // step 40
    } else {
      if (startIds.length === startHoldsNeeded) {
        messageText.textContent = "You already have " + startHoldsNeeded + " start holds. Click one to take it away first.";
        return;
      }
      // (Starts that are too far apart are caught by the check screen later.)
      startIds.push(hold.id);
      messageText.textContent = hold.id + " is a start hold (" + startIds.length + " of " + startHoldsNeeded + ").";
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
  showShapeTools(); // first, because it can change the mode
  makeChoiceButtons(typeArea, holdTypes,
    function (type) { return holdTypeLabels[type] || type; },
    function (type) { return type === chosenType; },
    function (type) { chosenType = type; chosenMode = "place"; playHoldType(type); });
  makeChoiceButtons(placeModeArea, placeModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
  makeChoiceButtons(shapeModeArea, shapeModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; messageText.textContent = "Click a panel to pick it."; });
  makeChoiceButtons(setModeArea, setModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
}

// The wall panel rows: a height box, an angle box, and a remove button each.
function showWallList() {
  wallList.innerHTML = "";
  // Connected panels don't have these rows: they have the shape tools instead.
  const hasPanelWall = makerRoute.panelWall !== undefined;
  document.getElementById("maker-add-panel").style.display = hasPanelWall ? "none" : "";
  document.getElementById("maker-shape").style.display = hasPanelWall ? "block" : "none";
  if (hasPanelWall) {
    return;
  }
  makerRoute.wallPanels.forEach(function (panel, index) {
    const row = document.createElement("div");
    row.className = "maker-wall-row";

    const heightBox = document.createElement("input");
    heightBox.type = "number";
    heightBox.step = "0.5";
    heightBox.value = panel.height;
    const angleBox = document.createElement("input");
    angleBox.type = "number";
    angleBox.step = "5";
    angleBox.value = panel.angle;

    // "change" happens when you finish typing a number (or click the arrows).
    heightBox.addEventListener("change", function () {
      panel.height = Math.max(0.5, Number(heightBox.value) || 0.5);
      rebuildWall();
    });
    angleBox.addEventListener("change", function () {
      panel.angle = Math.max(-80, Math.min(80, Number(angleBox.value) || 0));
      rebuildWall();
    });

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.disabled = makerRoute.wallPanels.length === 1; // keep at least one
    removeButton.addEventListener("click", function () {
      makerRoute.wallPanels.splice(index, 1); // take this panel out of the list
      playRemovePanel(); // step 40
      rebuildWall();
    });

    row.append("Height ", heightBox, " Angle ", angleBox, removeButton);
    wallList.appendChild(row);
    wallList.appendChild(cornerRowFor(panel)); // Amy: this panel's corners
  });
}

// Amy: each panel's corners, on a small line under its row. A left and a
// right corner, each with where its fold is (x) and its angle (180 = no
// corner, 90 = square like a room).
const minCornerAngle = 90;
const maxCornerX = 2.5;   // a fold stays at least 0.5 from the wall's edges
const minCornerGap = 0.5; // the left fold stays at least this far left of the right one

function cornerRowFor(panel) {
  const row = document.createElement("div");
  row.className = "maker-corner-row";
  row.title = "This panel's corners. The part outside a fold swings out toward you. Angle 180 = no corner, 90 = square like a room.";
  const leftBoxes = cornerBoxes(panel.leftCorner, -1);
  const rightBoxes = cornerBoxes(panel.rightCorner, 1);

  function changeCorners() {
    const left = readCornerBoxes(leftBoxes);
    const right = readCornerBoxes(rightBoxes);
    // Two corners: the left fold must stay left of the right one.
    if (left.angle < 180 && right.angle < 180 && left.x > right.x - minCornerGap) {
      left.x = right.x - minCornerGap;
      messageText.textContent = "The left fold has to be left of the right fold.";
    }
    setCorner(panel, "leftCorner", left);
    setCorner(panel, "rightCorner", right);
    rebuildWall(); // this also redraws these rows with the numbers really used
  }
  for (const box of [leftBoxes.x, leftBoxes.angle, rightBoxes.x, rightBoxes.angle]) {
    box.addEventListener("change", changeCorners);
  }
  // Two short lines, so they fit in the panel.
  row.append("Left corner: x ", leftBoxes.x, " angle ", leftBoxes.angle, document.createElement("br"),
    "Right corner: x ", rightBoxes.x, " angle ", rightBoxes.angle);
  return row;
}

// An x box and an angle box, showing a corner (or none: angle 180).
function cornerBoxes(corner, side) {
  const xBox = document.createElement("input");
  xBox.type = "number";
  xBox.step = "0.5";
  xBox.value = side; // a starting spot for a new corner: -1 or 1
  const angleBox = document.createElement("input");
  angleBox.type = "number";
  angleBox.step = "15";
  angleBox.value = 180;
  if (corner !== undefined) {
    xBox.value = corner.x;
    angleBox.value = corner.angle;
  }
  return { x: xBox, angle: angleBox };
}

// Read an x box and an angle box: gives back { x, angle }.
function readCornerBoxes(boxes) {
  const x = Math.max(-maxCornerX, Math.min(maxCornerX, Number(boxes.x.value) || 0));
  const angle = Math.max(minCornerAngle, Math.min(180, Number(boxes.angle.value) || 180));
  return { x: x, angle: angle };
}

// Put a corner on a panel, or take it off if its angle is 180 (flat).
function setCorner(panel, name, corner) {
  if (corner.angle === 180) {
    delete panel[name];
  } else {
    panel[name] = corner;
  }
}

document.getElementById("maker-add-panel").addEventListener("click", function () {
  makerRoute.wallPanels.push({ height: 3, angle: 0 });
  playAddPanel(); // step 40
  rebuildWall();
});

// --- A wall of connected panels (panel editor) ---

// Start a new draft on a panel wall. (The open draft is kept.)
function openPanelDraft(name, panelWall) {
  saveMakerWork();
  const work = emptyWork(name);
  let number = 2;
  while (nameIsUsed(work.name)) {
    work.name = name + " " + number;
    number = number + 1;
  }
  work.panelWall = panelWall;
  drafts.push(work);
  return work;
}

// A new draft with one panel, to build your own wall from.
document.getElementById("maker-panel-new").addEventListener("click", function () {
  useWork(openPanelDraft("Panel Route", onePanelWall()));
  chosenMode = "shape";
  pickedPanelId = "panel1";
  showPanelValues();
  messageText.textContent = "Click a green + to attach another panel to that side.";
  playNewDraft();
});

// A new draft on the test wall from route-panel-test.js, with its holds.
document.getElementById("maker-panel-draft").addEventListener("click", function () {
  // Full copies, so changing this draft can't change the test route.
  const copy = JSON.parse(JSON.stringify(panelTest));
  const work = openPanelDraft(copy.name, copy.panelWall);
  work.holds = copy.holds;
  work.holdColor = copy.holdColor;
  work.nextHoldNumber = work.holds.length + 1; // its holds are m1, m2, m3...
  work.startIds = copy.startIds;
  work.finishId = copy.finishId;
  useWork(work);
  showPanelValues();
  messageText.textContent = "This wall is 6 connected panels. Place holds on it, or click Try it.";
  playNewDraft();
});

// Shaping (step 3): click a panel to pick it, then change its angle, attach
// panels to its sides, or delete it.
let pickedPanelId = null; // the picked panel (null = none)
const panelAngleBox = document.getElementById("maker-panel-angle");
const panelLeanText = document.getElementById("maker-panel-lean");
const panelProblemText = document.getElementById("maker-panel-problem");
const deletePanelButton = document.getElementById("maker-panel-delete");
const biggestFold = 90;     // an attached panel folds at most this far either way
const biggestFirstLean = 80; // the first panel can't lie flat on the floor

// Show the picked panel's angle, and redraw the yellow, the + buttons and the red.
function showShapeTools() {
  disarmDeletePanel();
  const panelWall = makerRoute.panelWall;
  if (panelWall === undefined) {
    pickedPanelId = null;
    if (chosenMode === "shape") {
      chosenMode = "place"; // this draft has no connected panels
    }
    hideHelpers();
    return;
  }
  // The picked panel might be gone (deleted, or another draft was opened).
  if (pickedPanelId !== null && findPanel(panelWall, pickedPanelId) === undefined) {
    pickedPanelId = null;
  }
  const isPicked = chosenMode === "shape" && pickedPanelId !== null;
  document.getElementById("maker-picked-panel").style.display = isPicked ? "block" : "none";
  if (isPicked) {
    const panel = findPanel(panelWall, pickedPanelId);
    panelAngleBox.value = panel.angle;
    panelLeanText.textContent = "It's really " + leanText(panelWall, pickedPanelId) + ".";
    deletePanelButton.disabled = panel.attachedTo === undefined; // the first panel stays
  }

  let problem = "";
  if (findBadPanels(panelWall).length > 0) {
    problem = "Red panels go through each other or under the floor. Change an angle to fix them.";
  } else if (findCracks(panelWall).length > 0) {
    problem = "Red lines are cracks: those panels don't really touch, so you can't climb across a wide one.";
  }
  panelProblemText.textContent = problem;
  showHelpers(panelWall, isPicked ? pickedPanelId : null);
}

// A click on the wall while shaping (the laser is already aimed).
function clickToShape() {
  disarmReset(); // doing something else cancels a half-done Reset climb
  const sideNumber = plusUnderLaser(raycaster);
  if (sideNumber !== null) {
    pickedPanelId = attachPanel(makerRoute.panelWall, pickedPanelId, sideNumber); // pick the new one
    playAddPanel();
    rebuildWall();
    messageText.textContent = "Attached a panel. Change its angle to fold it.";
    return;
  }
  pickedPanelId = null;
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) !== null) {
    pickedPanelId = panelIdAt(clickSpot.x, clickSpot.y); // null if it missed every panel
  }
  if (pickedPanelId === null) {
    messageText.textContent = "Click a panel to pick it.";
  } else {
    messageText.textContent = "Picked a panel. Click a + to attach another one to that side.";
  }
  showShapeTools();
}

panelAngleBox.addEventListener("change", function () {
  const panel = findPanel(makerRoute.panelWall, pickedPanelId);
  const biggest = panel.attachedTo === undefined ? biggestFirstLean : biggestFold;
  panel.angle = Math.max(-biggest, Math.min(biggest, Number(panelAngleBox.value) || 0));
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
    messageText.textContent = "Click Delete? again to delete this panel and its holds.";
    if (panelCount > 1) {
      messageText.textContent = "Click Delete? again to delete " + panelCount + " panels (this one and the ones attached after it) and their holds.";
    }
    return;
  }
  // Pick the panel it was attached to, so you can carry on from there.
  const parentId = findPanel(makerRoute.panelWall, pickedPanelId).attachedTo;
  deletePanel(makerRoute.panelWall, pickedPanelId);
  pickedPanelId = parentId;
  messageText.textContent = panelCount === 1 ? "Deleted the panel." : "Deleted " + panelCount + " panels.";
  playRemovePanel();
  rebuildWall();
});

// The wall changed: build it again, and the holds on it, and the rows.
function rebuildWall() {
  buildWall();
  removeHoldsOffTheWall();
  refreshHolds();
  showWallList();
  showShapeTools();
}

// Amy: when a panel is removed (or made shorter), the holds that were up
// there would float in the air. So any hold above the top of the wall goes,
// and it can't be a start or the finish any more.
// (With connected panels, it's any hold that isn't on a panel now.)
function removeHoldsOffTheWall() {
  const wallHeight = wallLength();
  const kept = makerRoute.holds.filter(function (hold) {
    if (makerRoute.panelWall !== undefined) {
      return isOnPanels(hold.x, hold.y);
    }
    return hold.y <= wallHeight;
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
  messageText.textContent = "Removed " + removedCount + " holds that weren't on the wall any more.";
  saveMakerWork();
}

nameBox.addEventListener("input", function () {
  makerRoute.name = nameBox.value;
  saveMakerWork();
});
gradeBox.addEventListener("input", function () {
  makerRoute.grade = gradeBox.value;
  saveMakerWork();
});
colorBox.addEventListener("input", function () {
  makerRoute.holdColor = colorBox.value;
  playColorChange(colorBox.value); // step 40
  refreshHolds();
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
  if (game.isInMaker === false) {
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
}

// Fill the panel's boxes and lists from makerRoute, and redraw the wall.
function showPanelValues() {
  showDraftList();
  nameBox.value = makerRoute.name;
  gradeBox.value = makerRoute.grade;
  colorBox.value = makerRoute.holdColor;
  disarmReset();
  showChoices();
  rebuildWall();
}

// --- Reset climb: erase the route being made ---

// Put makerRoute back to a brand-new, empty route.
function clearMakerRoute() {
  makerRoute.name = "My Route";
  makerRoute.grade = "5.8";
  makerRoute.holdColor = "#ff8800";
  makerRoute.wallPanels = [{ height: 10, angle: 0 }];
  makerRoute.panelWall = undefined;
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
    messageText.textContent = "Click Reset climb again to erase this route.";
    return;
  }
  clearMakerRoute();
  showPanelValues();
  messageText.textContent = "The route was erased. Start a new one!";
});

// Reset account (menu.js) erases the maker's route and your saved routes too.
function resetMakerRoute() {
  // Every draft is erased (step 41): just one empty draft is left.
  const work = emptyWork("My Route");
  drafts = [work];
  useWork(work);
  saveMakerWork();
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
// Step 44 (Amy): two panels next to each other can differ by at most
// maxPanelBend degrees. Bend more (like 80 then -80) and the upper panel
// folds back through the lower one.
const maxPanelBend = 90;

function panelsDontFold() {
  const panels = makerRoute.wallPanels;
  for (let i = 1; i < panels.length; i++) {
    if (Math.abs(panels[i].angle - panels[i - 1].angle) > maxPanelBend) {
      return false;
    }
  }
  return true;
}

function routeChecks() {
  const checks = [];
  checks.push({ text: "The route has a name", passed: makerRoute.name.trim() !== "" });
  const allStartsSet = startIds.length === startHoldsNeeded;
  checks.push({
    text: "There are " + startHoldsNeeded + " start holds (you have " + startIds.length + ")",
    passed: allStartsSet
  });
  checks.push({ text: "There is a finish hold", passed: finishId !== null });
  if (makerRoute.panelWall !== undefined) {
    checks.push({
      text: "No panels go through each other or under the floor (they're red)",
      passed: findBadPanels(makerRoute.panelWall).length === 0
    });
  }
  checks.push({
    text: "No panel bends more than " + maxPanelBend + "\u00b0 from the one below it (or the wall folds into itself)",
    passed: panelsDontFold()
  });
  // The reach check only works once all four starts are set. Then the
  // game picks which limb goes on which start hold (assignStarts).
  if (allStartsSet) {
    assignStarts();
    checks.push({ text: "The starts are close enough to reach", passed: startsAreReachable() });
  } else {
    checks.push({ text: "The starts are close enough to reach (set all four starts first)", passed: false });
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
  allRoutes.push(savedRoute);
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
    return { id: newIds[hold.id], kind: hold.kind, type: hold.type, x: hold.x, y: hold.y, rotation: hold.rotation, side: hold.side, scale: hold.scale };
  });
  const starts = makerRoute.startPositions;
  return {
    id: "my-" + dashName(makerRoute.name),
    name: makerRoute.name,
    grade: makerRoute.grade,
    holdColor: makerRoute.holdColor,
    madeByYou: true, // the menu card says "Made by you"
    wallPanels: makerRoute.wallPanels.map(function (panel) {
      // Amy: each panel keeps its own corners (undefined = none).
      return { height: panel.height, angle: panel.angle, leftCorner: panel.leftCorner, rightCorner: panel.rightCorner };
    }),
    startPositions: {
      leftHand: newIds[starts.leftHand],
      rightHand: newIds[starts.rightHand],
      leftFoot: newIds[starts.leftFoot],
      rightFoot: newIds[starts.rightFoot]
    },
    holds: holds
  };
}

document.getElementById("maker-save").addEventListener("click", function () {
  if (makerRoute.panelWall !== undefined) {
    // My climbs can't show these walls in its row yet. (The draft is kept.)
    messageText.textContent = "Climbs on connected panels can't go in the menu yet. Your draft is saved.";
    return;
  }
  if (routeIsReady() === false) {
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
    messageText.textContent = "Saved " + route.name + " to the menu!";
  } else {
    allRoutes[oldIndex] = route;
    messageText.textContent = "Updated " + route.name + " in the menu.";
  }
});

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

// Reset account: take every saved route out of the menu and localStorage.
function deleteMyRoutes() {
  localStorage.removeItem(myRoutesKey);
  for (let i = allRoutes.length - 1; i >= 0; i = i - 1) {
    if (allRoutes[i].madeByYou) {
      allRoutes.splice(i, 1);
    }
  }
}

export { setUpMaker, resetMakerRoute, deleteMyRoute };
