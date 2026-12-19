// maker.js: the route maker (step 36). Build a route by clicking holds onto
// the wall, change the wall's panels, then try climbing it straight away.
// (Saving it as a file comes in part 2.)

import * as THREE from "three";
import { camera, renderer } from "./scene.js";
import { game, allRoutes } from "./state.js";
import { buildWall, wallPoint, flatSpotFromRay } from "./wall.js";
import { buildHolds } from "./holds.js";
import { setClimberVisible } from "./climber.js";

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

const holdTypes = ["jug", "crimp", "sloper", "pocket", "pinch", "undercling", "volume"];
let chosenType = "jug";

// What clicking the wall does. They're in two lists, so the panel can show
// them under two headings: place/delete, and setting starts and the finish.
const placeModes = [
  { id: "place", label: "Place hold" },
  { id: "delete", label: "Delete hold" }
];
const setModes = [
  { id: "finish", label: "Set finish" },
  { id: "leftHand", label: "Left hand start" },
  { id: "rightHand", label: "Right hand start" },
  { id: "leftFoot", label: "Left foot start" },
  { id: "rightFoot", label: "Right foot start" }
];
let chosenMode = "place";

const limbLabels = { leftHand: "Left hand", rightHand: "Right hand", leftFoot: "Left foot", rightFoot: "Right foot" };

const gridSize = 0.1;     // holds snap to a 0.1 grid
const tooCloseGap = 0.15; // two holds can't be closer than this
const pickGap = 0.3;      // a click this close to a hold picks it
const wallHalfWidth = 2.9;

// The page parts.
const gameArea = document.getElementById("game-area");
const menuScreen = document.getElementById("menu-screen");
const makerPanel = document.getElementById("maker-panel");
const nameBox = document.getElementById("maker-name");
const gradeBox = document.getElementById("maker-grade");
const colorBox = document.getElementById("maker-color");
const wallList = document.getElementById("maker-wall-list");
const typeArea = document.getElementById("maker-types");
const placeModeArea = document.getElementById("maker-place-modes");
const setModeArea = document.getElementById("maker-set-modes");
const resetButton = document.getElementById("maker-reset");
const countText = document.getElementById("maker-count");
const startsText = document.getElementById("maker-starts");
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
  const startIds = Object.values(makerRoute.startPositions);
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
  countText.textContent = makerRoute.holds.length + " holds";

  const parts = [];
  for (const limb in limbLabels) {
    const id = makerRoute.startPositions[limb];
    parts.push(limbLabels[limb] + ": " + (id === null ? "not set" : id));
  }
  startsText.textContent = "Starts: " + parts.join(", ") + ". Finish: " + (finishId === null ? "not set" : finishId);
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
  if (flatSpotFromRay(raycaster.ray, 0.15, clickSpot) === null) {
    return; // missed the wall
  }
  clickWall(snap(clickSpot.x), snap(clickSpot.y));
});

// Do whatever the chosen mode does, at this spot on the (flat) wall.
function clickWall(x, y) {
  disarmReset(); // doing something else cancels a half-done Reset climb
  if (chosenMode === "place") {
    if (Math.abs(x) > wallHalfWidth || y < gridSize || y > wallLength()) {
      messageText.textContent = "That's off the wall.";
      return;
    }
    if (holdNear(x, y, tooCloseGap) !== null) {
      messageText.textContent = "There's already a hold there.";
      return;
    }
    const id = "m" + nextHoldNumber;
    nextHoldNumber = nextHoldNumber + 1;
    // Number(x.toFixed(1)) turns 1.2000000001 into 1.2.
    makerRoute.holds.push({ id: id, kind: "normal", type: chosenType, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) });
    messageText.textContent = "Placed " + id + " (" + chosenType + ").";
    refreshHolds();
    return;
  }

  // Every other mode picks a hold that's already there.
  const hold = holdNear(x, y, pickGap);
  if (hold === null) {
    messageText.textContent = "Click on a hold.";
    return;
  }

  if (chosenMode === "delete") {
    makerRoute.holds = makerRoute.holds.filter(function (other) {
      return other !== hold;
    });
    // It can't be a start or the finish any more.
    for (const limb in makerRoute.startPositions) {
      if (makerRoute.startPositions[limb] === hold.id) {
        makerRoute.startPositions[limb] = null;
      }
    }
    if (finishId === hold.id) {
      finishId = null;
    }
    messageText.textContent = "Deleted " + hold.id + ".";
  } else if (chosenMode === "finish") {
    if (Object.values(makerRoute.startPositions).includes(hold.id)) {
      messageText.textContent = "A start hold can't be the finish.";
      return;
    }
    finishId = hold.id;
    messageText.textContent = hold.id + " is the finish.";
  } else {
    // One of the four start modes: chosenMode is the limb's name.
    if (hold.id === finishId) {
      messageText.textContent = "The finish can't be a start hold.";
      return;
    }
    makerRoute.startPositions[chosenMode] = hold.id;
    messageText.textContent = limbLabels[chosenMode] + " starts on " + hold.id + ".";
  }
  refreshHolds();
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
  makeChoiceButtons(typeArea, holdTypes,
    function (type) { return type; },
    function (type) { return type === chosenType; },
    function (type) { chosenType = type; chosenMode = "place"; });
  makeChoiceButtons(placeModeArea, placeModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
  makeChoiceButtons(setModeArea, setModes,
    function (mode) { return mode.label; },
    function (mode) { return mode.id === chosenMode; },
    function (mode) { chosenMode = mode.id; });
}

// The wall panel rows: a height box, an angle box, and a remove button each.
function showWallList() {
  wallList.innerHTML = "";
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
      rebuildWall();
    });

    row.append("Height ", heightBox, " Angle ", angleBox, removeButton);
    wallList.appendChild(row);
  });
}

document.getElementById("maker-add-panel").addEventListener("click", function () {
  makerRoute.wallPanels.push({ height: 3, angle: 0 });
  rebuildWall();
});

// The wall changed: build it again, and the holds on it, and the rows.
function rebuildWall() {
  buildWall();
  refreshHolds();
  showWallList();
}

nameBox.addEventListener("input", function () {
  makerRoute.name = nameBox.value;
});
gradeBox.addEventListener("input", function () {
  makerRoute.grade = gradeBox.value;
});
colorBox.addEventListener("input", function () {
  makerRoute.holdColor = colorBox.value;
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
  makerReturnButton.style.display = "none";

  showPanelValues();
  placeMakerCamera();
}

// Fill the panel's boxes and lists from makerRoute, and redraw the wall.
function showPanelValues() {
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
  makerRoute.startPositions = { leftHand: null, rightHand: null, leftFoot: null, rightFoot: null };
  makerRoute.holds = [];
  nextHoldNumber = 1;
  finishId = null;
}

// The button needs two clicks, so one slip can't erase your work.
let resetIsArmed = false;
const resetLabel = "Reset climb";

function disarmReset() {
  resetIsArmed = false;
  resetButton.textContent = resetLabel;
}

resetButton.addEventListener("click", function () {
  if (resetIsArmed === false) {
    resetIsArmed = true;
    resetButton.textContent = "Click again to erase";
    messageText.textContent = "Click Reset climb again to erase this route.";
    return;
  }
  clearMakerRoute();
  showPanelValues();
  messageText.textContent = "The route was erased. Start a new one!";
});

// Reset account (menu.js) erases the maker's route too.
function resetMakerRoute() {
  clearMakerRoute();
  // If the last climb was a maker try, the game is still on that route,
  // which is empty now. Go back to a real route.
  if (game.route === makerRoute && game.isInMaker === false) {
    game.route = allRoutes[0];
    buildWall();
    buildHolds();
    tools.resetClimb();
  }
}

function closeMaker() {
  game.isInMaker = false;
  setClimberVisible(true);
  gameArea.classList.remove("making");
  makerPanel.style.display = "none";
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

// Try it: climb the route right now. Every limb needs a start, and there
// must be a finish.
document.getElementById("maker-try").addEventListener("click", function () {
  const missing = [];
  for (const limb in limbLabels) {
    if (makerRoute.startPositions[limb] === null) {
      missing.push(limbLabels[limb].toLowerCase() + " start");
    }
  }
  if (finishId === null) {
    missing.push("finish");
  }
  if (missing.length > 0) {
    messageText.textContent = "Still needed: " + missing.join(", ") + ".";
    return;
  }
  closeMaker();
  tools.startClimb(makerRoute);
});

export { setUpMaker, resetMakerRoute };
