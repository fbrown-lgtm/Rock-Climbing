// settings.js: the Settings screen and the game's keys. It keeps the list of
// keys, lets the player change them, and saves them in localStorage. The rest
// of the game asks this file which key does what (pressedKeyIs / keyFor).

import { playKeyChanged, playResetKeys, playTargetHit } from "./sounds.js";

// Every key in the game. "id" is the name the code uses, "action" is what the
// player sees, and "key" is the key (written the way the browser names it in
// event.key, in lowercase). "fixed: true" means it can't be changed.
const keyBindings = [
  { id: "leftHand", action: "Pick up left hand", key: "1" },
  { id: "rightHand", action: "Pick up right hand", key: "2" },
  { id: "leftFoot", action: "Pick up left foot", key: "3" },
  { id: "rightFoot", action: "Pick up right foot", key: "4" },
  { id: "rest", action: "Rest", key: "r" },
  { id: "resetPlayer", action: "Reset player", key: "x" },
  { id: "lower", action: "Get lowered on toprope (hold the key)", key: "t" },
  { id: "clip", action: "Clip the rope on lead (then drag a hand to a clip)", key: "c" },
  { id: "menu", action: "Menu", key: "m" },
  { id: "fullscreen", action: "Fullscreen on / off", key: "f" },
  { id: "jump", action: "Jump (dyno)", key: "j" },
  { id: "letGo", action: "Let go (hands on a slab, feet on an overhang)", key: "l" },
  // The browser always uses Esc to give the mouse back, so it can't change.
  { id: "mouseBack", action: "Get your mouse back", key: "Escape", fixed: true }
];

// Remember the starting keys, so Reset keys can put them back.
// (Made from the list above: { leftHand: "1", rightHand: "2", ... })
const defaultKeys = {};
for (const binding of keyBindings) {
  defaultKeys[binding.id] = binding.key;
}

// --- Finding keys ---

// Find one binding by its id, like "rest".
function findBinding(id) {
  for (const binding of keyBindings) {
    if (binding.id === id) {
      return binding;
    }
  }
  return null;
}

// Which key does this action use right now? keyFor("rest") gives "r".
function keyFor(id) {
  return findBinding(id).key;
}

// Was the key in this keydown event the key for this action?
// toLowerCase() so "R" (Shift or Caps Lock) counts the same as "r".
function pressedKeyIs(event, id) {
  return keyWithoutShift(event).toLowerCase() === keyFor(id).toLowerCase();
}

// With Shift held, the 1 key says "!" and the A key says "A". Step 30 uses
// Shift + a limb's key, so we look at WHICH key was pressed instead
// (event.code is like "Digit1" or "KeyA") and use the plain 1 or a.
function keyWithoutShift(event) {
  if (event.shiftKey && event.code.startsWith("Digit")) {
    return event.code.slice(5); // "Digit1" -> "1"
  }
  if (event.shiftKey && event.code.startsWith("Key")) {
    return event.code.slice(3); // "KeyA" -> "A"
  }
  return event.key;
}

// How a key looks on the screen: "r" shows as "R", "Escape" as "Esc".
function keyName(key) {
  if (key === "Escape") {
    return "Esc";
  }
  if (key === " ") {
    return "Space";
  }
  return key.toUpperCase();
}

// --- Saving the keys ---
// The keys are saved by themselves, separate from the account,
// so Reset account doesn't change them.
const keysSaveKey = "summitSequenceKeys";

function saveKeys() {
  const saved = {};
  for (const binding of keyBindings) {
    saved[binding.id] = binding.key;
  }
  localStorage.setItem(keysSaveKey, JSON.stringify(saved));
}

// Load the saved keys, if there are any. Anything missing or broken
// just keeps its default key.
function loadKeys() {
  const savedText = localStorage.getItem(keysSaveKey);
  if (savedText === null) {
    return; // nothing saved yet: use the defaults
  }
  try {
    const saved = JSON.parse(savedText);
    for (const binding of keyBindings) {
      if (binding.fixed !== true && typeof saved[binding.id] === "string") {
        binding.key = saved[binding.id];
      }
    }
  } catch (error) {
    // Broken saved text: keep the default keys.
  }
}

// --- Showing the current keys on the game's buttons ---

// Put the current key in a button's label, like "Rest (R)".
function labelButton(buttonId, text, id) {
  document.getElementById(buttonId).textContent = text + " (" + keyName(keyFor(id)) + ")";
}

function updateKeyLabels() {
  labelButton("button-leftHand", "Left hand", "leftHand");
  labelButton("button-rightHand", "Right hand", "rightHand");
  labelButton("button-leftFoot", "Left foot", "leftFoot");
  labelButton("button-rightFoot", "Right foot", "rightFoot");
  labelButton("rest-button", "Rest", "rest");
  labelButton("reset-player", "Reset player", "resetPlayer");
  labelButton("menu-button", "Menu", "menu");
  document.getElementById("key-hints").textContent =
    keyName(keyFor("jump")) + " = jump | " +
    keyName(keyFor("letGo")) + " = let go | " +
    keyName(keyFor("lower")) + " = get lowered (toprope) | " +
    keyName(keyFor("clip")) + " = clip (lead) | " +
    keyName(keyFor("fullscreen")) + " = fullscreen | Esc = get your mouse back";
}

// --- The Settings screen ---

const settingsScreen = document.getElementById("settings-screen");
const keyTable = document.getElementById("key-table");
const settingsMessage = document.getElementById("settings-message");

// The id of the action waiting for a new key, or null if none is.
let waitingForKey = null;

// Is the Settings screen waiting for a key right now? (main.js uses this so
// pressing F to choose a key doesn't also go fullscreen.)
function isChoosingKey() {
  return waitingForKey !== null;
}

// Fill in the key table from keyBindings.
function drawKeyTable() {
  keyTable.innerHTML = ""; // clear the old rows

  // The heading row.
  const headingRow = document.createElement("tr");
  for (const heading of ["Action", "Key", ""]) {
    const cell = document.createElement("th");
    cell.textContent = heading;
    headingRow.appendChild(cell);
  }
  keyTable.appendChild(headingRow);

  // One row for each key.
  for (const binding of keyBindings) {
    const row = document.createElement("tr");
    const actionCell = document.createElement("td");
    actionCell.textContent = binding.action;
    const keyCell = document.createElement("td");
    const buttonCell = document.createElement("td");

    if (binding.id === waitingForKey) {
      keyCell.textContent = "Press a key...";
    } else {
      keyCell.textContent = keyName(binding.key);
    }

    // Every key but the fixed one gets a Change button.
    if (binding.fixed !== true) {
      const changeButton = document.createElement("button");
      changeButton.textContent = "Change";
      changeButton.className = "change-key";
      changeButton.addEventListener("click", function () {
        waitingForKey = binding.id;
        settingsMessage.textContent = "Press the new key for " + binding.action + " (Esc to cancel).";
        changeButton.blur(); // so pressing Space or Enter doesn't click the button again
        drawKeyTable();
      });
      buttonCell.appendChild(changeButton);
    }

    row.appendChild(actionCell);
    row.appendChild(keyCell);
    row.appendChild(buttonCell);
    keyTable.appendChild(row);
  }
}

// A key was pressed while waiting: use it as the new key.
document.addEventListener("keydown", function (event) {
  if (waitingForKey === null) {
    return; // not choosing a key right now
  }
  event.preventDefault(); // stop the key doing anything else on the page

  if (event.key === "Escape") {
    waitingForKey = null;
    settingsMessage.textContent = "No change.";
    drawKeyTable();
    return;
  }
  // Only keys that type one character (letters, numbers, symbols, Space).
  // Keys like Shift, Tab, or the arrows have longer names, like "Shift".
  if (event.key.length !== 1) {
    settingsMessage.textContent = "That key can't be used. Try a letter, number, or symbol.";
    return;
  }

  const newKey = event.key.toLowerCase();
  const binding = findBinding(waitingForKey);
  const oldKey = binding.key;

  // If another action already uses the new key, the two swap keys.
  let message = binding.action + " is now " + keyName(newKey) + ".";
  for (const other of keyBindings) {
    if (other !== binding && other.key === newKey) {
      other.key = oldKey;
      message = message + " " + other.action + " was using it, so it's now " + keyName(oldKey) + ".";
    }
  }
  binding.key = newKey;

  waitingForKey = null;
  settingsMessage.textContent = message;
  playKeyChanged(); // step 40
  saveKeys();
  drawKeyTable();
  updateKeyLabels();
});

// Show the Settings screen.
function showSettings() {
  waitingForKey = null;
  settingsMessage.textContent = "";
  drawKeyTable();
  settingsScreen.style.display = "block";
}

document.getElementById("settings-button").addEventListener("click", showSettings);
document.getElementById("settings-back").addEventListener("click", function () {
  waitingForKey = null; // leaving stops any change that wasn't finished
  settingsScreen.style.display = "none";
});

// Put every key back to its starting key, save, and update the labels.
// (The Reset keys button uses this, and so does Reset account in menu.js.)
function resetKeys() {
  for (const binding of keyBindings) {
    binding.key = defaultKeys[binding.id];
  }
  waitingForKey = null;
  saveKeys();
  drawKeyTable();
  updateKeyLabels();
}

// Reset keys button: every key goes back to its starting key.
document.getElementById("reset-keys").addEventListener("click", function () {
  resetKeys();
  settingsMessage.textContent = "All keys are back to the starting keys.";
  playResetKeys(); // step 40
});

// When the game loads: use the saved keys, and show them on the buttons.
loadKeys();
updateKeyLabels();

// Mouse sensitivity: how far the game's dot (and the camera, when you drag
// to turn it) moves for each bit the real mouse moves. 1 is normal, 2 is
// twice as far, 0.5 is half. It's saved in localStorage, like the keys.
const sensitivitySaveKey = "summitSequenceSensitivity";
const sensitivitySlider = document.getElementById("sensitivity-slider");
const sensitivityValue = document.getElementById("sensitivity-value");
let mouseSensitivity = 1;

// Load the saved sensitivity (if there is one) and show it on the slider.
const savedSensitivity = parseFloat(localStorage.getItem(sensitivitySaveKey));
if (savedSensitivity > 0) {
  mouseSensitivity = savedSensitivity;
}
sensitivitySlider.value = mouseSensitivity;
sensitivityValue.textContent = mouseSensitivity.toFixed(1); // always like "1.0", so the width never changes

// Moving the slider: use the new number right away, and save it.
sensitivitySlider.addEventListener("input", function () {
  mouseSensitivity = parseFloat(sensitivitySlider.value);
  sensitivityValue.textContent = mouseSensitivity.toFixed(1); // always like "1.0", so the width never changes
  localStorage.setItem(sensitivitySaveKey, mouseSensitivity);
});
// Let go of the slider: give the keyboard back to the game (so arrow keys
// don't keep moving the slider).
sensitivitySlider.addEventListener("change", function () {
  sensitivitySlider.blur();
});

// The test box under the slider: click it and the mouse becomes a dot in the
// box (Pointer Lock, like the game's own dot), moved with the same
// sensitivity. Touch the red target and it jumps somewhere else.
const testBox = document.getElementById("sensitivity-test");
const testDot = document.getElementById("test-dot");
const testTarget = document.getElementById("test-target");
const testText = document.getElementById("sensitivity-test-text");
const targetSize = 24; // the target's width and height (style.css)
let testDotX = 0;
let testDotY = 0;
let targetsHit = 0;

// Put an element's middle at (x, y) inside the box.
function placeInTestBox(element, x, y) {
  element.style.left = (x - element.offsetWidth / 2) + "px";
  element.style.top = (y - element.offsetHeight / 2) + "px";
}

// The target jumps to a random spot in the box (not too close to the edges).
function moveTestTarget() {
  const x = targetSize + Math.random() * (testBox.clientWidth - 2 * targetSize);
  const y = targetSize + Math.random() * (testBox.clientHeight - 2 * targetSize);
  testTarget.dataset.x = x;
  testTarget.dataset.y = y;
  placeInTestBox(testTarget, x, y);
}

testBox.addEventListener("click", function () {
  if (document.pointerLockElement === testBox) {
    return; // already trying it
  }
  testDotX = testBox.clientWidth / 2;
  testDotY = testBox.clientHeight / 2;
  testDot.style.display = "block";
  placeInTestBox(testDot, testDotX, testDotY);
  moveTestTarget();
  testBox.requestPointerLock();
});

// Esc (or anything else) turns the lock off: hide the dot again.
document.addEventListener("pointerlockchange", function () {
  if (document.pointerLockElement !== testBox) {
    testDot.style.display = "none";
  }
});

testBox.addEventListener("mousemove", function (event) {
  if (document.pointerLockElement !== testBox) {
    return;
  }
  // Same as the game: how far the mouse moved, times the sensitivity,
  // kept inside the box.
  testDotX = Math.min(Math.max(testDotX + event.movementX * mouseSensitivity, 0), testBox.clientWidth);
  testDotY = Math.min(Math.max(testDotY + event.movementY * mouseSensitivity, 0), testBox.clientHeight);
  placeInTestBox(testDot, testDotX, testDotY);

  // On the target? Count it and move the target.
  const dx = testDotX - parseFloat(testTarget.dataset.x);
  const dy = testDotY - parseFloat(testTarget.dataset.y);
  if (Math.sqrt(dx * dx + dy * dy) < targetSize / 2) {
    targetsHit = targetsHit + 1;
    testText.textContent = "Targets hit: " + targetsHit + ". Esc stops.";
    playTargetHit(targetsHit); // step 40
    moveTestTarget();
  }
});

// Share these with the other files.
// "Camera turns by itself" checkbox (Amy), saved like the sensitivity. When it's off,
// the camera still follows the climber, but it only turns when you turn it
// (see cameraStaysStill in main.js).
const cameraTurnSaveKey = "summitSequenceCameraTurns";
const cameraTurnCheckbox = document.getElementById("camera-turn-checkbox");
let cameraTurnsByItself = localStorage.getItem(cameraTurnSaveKey) !== "off"; // on unless you turned it off
cameraTurnCheckbox.checked = cameraTurnsByItself;

cameraTurnCheckbox.addEventListener("change", function () {
  cameraTurnsByItself = cameraTurnCheckbox.checked;
  if (cameraTurnsByItself) {
    localStorage.setItem(cameraTurnSaveKey, "on");
  } else {
    localStorage.setItem(cameraTurnSaveKey, "off");
  }
  cameraTurnCheckbox.blur(); // give the keyboard back to the game
});

export { keyBindings, keyFor, pressedKeyIs, isChoosingKey, showSettings, resetKeys, mouseSensitivity, cameraTurnsByItself };
