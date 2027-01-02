// account.js: the player's account. It saves and loads it in localStorage,
// records climbs (ascents, high points, falls, time climbed), keeps likes,
// and fills in the Account screen.

import { game, allRoutes } from "./state.js";
import { findHold, isFree } from "./holds.js";
import { climber } from "./climber.js";
import { wallPoint } from "./wall.js";

// --- Saving (step 19b) ---
// The player's account is saved in localStorage: a small storage box the
// browser keeps for this website, even after you close the tab.
// localStorage can only hold text, so JSON.stringify turns our object into
// text to save, and JSON.parse turns the text back into an object.
const saveKey = "summitSequenceAccount";
const menuMessage = document.getElementById("menu-message");

// A brand-new, empty account.
// Amy (2026-12-22): the climbs were regraded, so every old account is
// reset once. A saved account with an older accountVersion starts fresh.
const accountVersion = 2;

// Climbs that got a whole new design, so everyone's old progress on them is erased
// once (Amy, 2027-01-02). "grades" are the grades it had while people climbed it.
const redoneClimbs = [
  { id: "kraken", grades: ["5.14", "5.13"] }
];

function makeNewAccount() {
  return {
    version: accountVersion,
    likedRouteIds: [],
    completedRoutes: {},  // per route: ascents and fastest time (part 2)
    highPoints: {},       // per route: highest height reached, in meters (part 2)
    totalAscents: 0,
    lostStamina: 0,       // stamina you lost by hitting the ground, that isn't back yet (stamina.js)
    topropeAscents: {},   // per route: how many times you finished it on a toprope (step 69)
    finishedBoulders: [], // the ids of the boulders you've finished (Amy)
    erasedClimbs: redoneClimbs.map(function (climb) { return climb.id; }), // nothing old to erase (see eraseRedoneClimbs)
    ascentsByDifficulty: {},  // per grade, filled in as you climb
    totalFalls: 0,
    timeClimbed: 0        // in seconds
  };
}

// Erase the old progress on every redone climb. erasedClimbs remembers which ones are
// done already, so new progress on the new climb is never erased. Likes stay.
// Gives back true if it erased something or wrote something down, so it needs saving.
function eraseRedoneClimbs(someAccount) {
  if (someAccount.erasedClimbs === undefined) {
    someAccount.erasedClimbs = []; // an account from before this list
  }
  let changed = false;
  for (const climb of redoneClimbs) {
    if (someAccount.erasedClimbs.includes(climb.id)) {
      continue; // done already
    }
    const record = someAccount.completedRoutes[climb.id];
    if (record !== undefined) {
      takeOffTotals(someAccount, record.ascents, climb.grades);
    }
    delete someAccount.completedRoutes[climb.id];
    delete someAccount.highPoints[climb.id];
    if (someAccount.topropeAscents !== undefined) { // (old codes don't have it)
      delete someAccount.topropeAscents[climb.id];
    }
    someAccount.erasedClimbs.push(climb.id);
    changed = true;
  }
  return changed;
}

// Take the erased ascents off the total and off the count for its grade. We don't know
// which grade the climb had each time, so the first grade goes first. Never below 0.
function takeOffTotals(someAccount, ascents, grades) {
  someAccount.totalAscents = Math.max(0, someAccount.totalAscents - ascents);
  let left = ascents;
  for (const grade of grades) {
    const taken = Math.min(left, someAccount.ascentsByDifficulty[grade] || 0);
    if (taken > 0) {
      someAccount.ascentsByDifficulty[grade] = someAccount.ascentsByDifficulty[grade] - taken;
      left = left - taken;
    }
  }
}

// Read the saved account. If there isn't one, or it's broken, start fresh.
function loadAccount() {
  const savedText = localStorage.getItem(saveKey);
  if (savedText === null) {
    return makeNewAccount(); // nothing saved yet: first time playing
  }

  // try/catch: if anything inside "try" fails (like JSON.parse on broken text),
  // the code jumps to "catch" instead of crashing the game.
  try {
    const saved = JSON.parse(savedText);
    if (saved === null || Array.isArray(saved.likedRouteIds) === false) {
      throw new Error("The saved account is missing its parts.");
    }
    if (saved.version !== accountVersion) {
      menuMessage.textContent = "Climbs regraded: account reset";
      const fresh = makeNewAccount();
      localStorage.setItem(saveKey, JSON.stringify(fresh));
      return fresh;
    }
    // Accounts from before the toprope don't have this list yet.
    if (saved.topropeAscents === undefined) {
      saved.topropeAscents = {};
    }
    // And accounts from before lead climbing don't have this number.
    if (saved.lostStamina === undefined) {
      saved.lostStamina = 0;
    }
    // And older accounts don't have this list.
    if (saved.finishedBoulders === undefined) {
      saved.finishedBoulders = [];
    }
    if (eraseRedoneClimbs(saved)) {
      localStorage.setItem(saveKey, JSON.stringify(saved));
    }
    return saved;
  } catch (error) {
    menuMessage.textContent = "Couldn't read your saved data: new account started";
    return makeNewAccount();
  }
}

// Write the account into localStorage.
function saveAccount() {
  localStorage.setItem(saveKey, JSON.stringify(account));
}

// "let", not "const", because Reset account replaces it with a new empty one.
// Other files can read "account", but only this file can replace it.
let account = loadAccount();

// Reset account: replace the account with a brand-new empty one, and save it.
function resetAccount() {
  account = makeNewAccount();
  saveAccount();
}

// --- Recording climbs. Trying a climb in the route maker counts for nothing, and
//     so does a boulder, so each of these stops right away then. ---

function countsForNothing() {
  return game.route.isMakerTest === true || game.route.isBoulder === true;
}

// A climb reached the top: count the ascent and maybe a new fastest time.
function recordAscent(seconds) {
  if (countsForNothing()) {
    return;
  }

  // The first ascent of a route needs a new record for it.
  if (account.completedRoutes[game.route.id] === undefined) {
    account.completedRoutes[game.route.id] = { ascents: 0, fastestTime: null };
  }
  const record = account.completedRoutes[game.route.id];
  record.ascents = record.ascents + 1;
  if (record.fastestTime === null || seconds < record.fastestTime) {
    record.fastestTime = seconds;
  }

  account.totalAscents = account.totalAscents + 1;
  // A grade nobody has climbed yet starts at 0.
  if (account.ascentsByDifficulty[game.route.grade] === undefined) {
    account.ascentsByDifficulty[game.route.grade] = 0;
  }
  account.ascentsByDifficulty[game.route.grade] = account.ascentsByDifficulty[game.route.grade] + 1;

  saveAccount();
}

// A climb reached the top on a toprope: a half ascent (step 69, Amy).
// They have their own list, so your normal ascents don't change.
function recordTopropeAscent() {
  if (countsForNothing()) {
    return;
  }
  const id = game.route.id;
  account.topropeAscents[id] = (account.topropeAscents[id] || 0) + 1; // (|| 0: use 0 if there's none yet)
  saveAccount();
}

// Finished a boulder. It isn't an ascent, but it turns green in the Pick a boulder pop-up (Amy).
function recordBoulder() {
  if (account.finishedBoulders.includes(game.route.id)) {
    return; // it's on the list already
  }
  account.finishedBoulders.push(game.route.id);
  saveAccount();
}

// After a move: if either hand is higher than ever before on this route, save it.
// A hold's y is its height in meters (the floor is at 0).
function recordHighPoint() {
  if (countsForNothing() || game.rope === "toprope") {
    return; // these climbs count for nothing, and high points are for climbing without a rope
  }
  // The real height of the higher hand. On an angled wall (step 34) a hold's
  // y is how far up the wall's surface it is, so wallPoint gives its height.
  // A hand that let go (standing on a slab) doesn't count.
  let height = 0;
  for (const hand of [climber.leftHand, climber.rightHand]) {
    if (isFree(hand) === false) {
      const hold = findHold(hand);
      height = Math.max(height, wallPoint(hold.x, hold.y, 0.15).y);
    }
  }
  const oldBest = account.highPoints[game.route.id];
  if (oldBest === undefined || height > oldBest) {
    account.highPoints[game.route.id] = height;
    saveAccount();
  }
}

// Ran out of stamina (Reset player doesn't count as a fall).
function recordFall() {
  if (countsForNothing()) {
    return;
  }
  account.totalFalls = account.totalFalls + 1;
  saveAccount();
}

// Called once a second by the stamina timer while you climb.
function addClimbSecond() {
  if (countsForNothing()) {
    return;
  }
  account.timeClimbed = account.timeClimbed + 1;
  saveAccount();
}

// Has this route been climbed at least once?
function isCompleted(routeId) {
  return account.completedRoutes[routeId] !== undefined;
}

// Is this route only half done? That means finished on a toprope, but never
// without one. (A full ascent always wins.)
function isOnlyToproped(routeId) {
  return account.topropeAscents[routeId] !== undefined && isCompleted(routeId) === false;
}

// Is this route liked? includes() checks if the id is in the list.
function isLiked(routeId) {
  return account.likedRouteIds.includes(routeId);
}

// Like a route, or un-like it if it's already liked. Then save.
// (menu.js redraws the cards after calling this.)
function toggleLike(routeId) {
  if (isLiked(routeId)) {
    // filter() keeps every id that is NOT this one, so this one is removed.
    account.likedRouteIds = account.likedRouteIds.filter(function (id) {
      return id !== routeId;
    });
  } else {
    account.likedRouteIds.push(routeId);
  }
  saveAccount();
}

// --- The Account screen ---
const accountScreen = document.getElementById("account-screen");
const accountStats = document.getElementById("account-stats");

// Turn seconds into text like "3 min 20 s".
// Math.floor rounds down, and % gives what's left over after dividing.
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const leftOver = seconds % 60;
  return minutes + " min " + leftOver + " s";
}

// Add one line of text to the Account screen.
function addStatLine(text) {
  const line = document.createElement("p");
  line.textContent = text;
  accountStats.appendChild(line);
}

// Add one row to a table. "cellType" is "th" for the heading row, "td" for the rest.
function addTableRow(table, cellType, texts) {
  const row = document.createElement("tr");
  for (const text of texts) {
    const cell = document.createElement(cellType);
    cell.textContent = text;
    row.appendChild(cell);
  }
  table.appendChild(row);
}

// Fill in the Account screen from the saved account, then show it.
function showAccount() {
  accountStats.innerHTML = ""; // clear the old numbers

  addStatLine("Ascents: " + account.totalAscents);
  // Only the grades you have climbed, like "5.4: 2 | 5.7: 1".
  const gradeList = ["5.0", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "5.10", "5.11", "5.12", "5.13", "5.14", "5.15"];
  const climbedGrades = gradeList.filter(function (grade) {
    return account.ascentsByDifficulty[grade] > 0;
  });
  const gradeCounts = climbedGrades.map(function (grade) {
    return grade + ": " + account.ascentsByDifficulty[grade];
  });
  if (gradeCounts.length > 0) {
    addStatLine(gradeCounts.join(" | "));
  }
  let topropeTotal = 0;
  for (const times of Object.values(account.topropeAscents)) {
    topropeTotal = topropeTotal + times;
  }
  addStatLine("Toproped: " + topropeTotal);
  addStatLine("Falls: " + account.totalFalls);
  addStatLine("Time: " + formatTime(account.timeClimbed));

  // The names of the liked routes, joined with commas.
  const likedNames = [];
  for (const oneRoute of allRoutes) {
    if (isLiked(oneRoute.id)) {
      likedNames.push(oneRoute.name);
    }
  }
  if (likedNames.length === 0) {
    addStatLine("Liked: none");
  } else {
    addStatLine("Liked: " + likedNames.join(", "));
  }

  // A table with one row per route: high point, ascents, fastest time.
  const table = document.createElement("table");
  addTableRow(table, "th", ["Route", "High point", "Ascents", "Toprope", "Fastest"]);
  for (const oneRoute of allRoutes) {
    let highPoint = "-";
    if (account.highPoints[oneRoute.id] !== undefined) {
      highPoint = account.highPoints[oneRoute.id].toFixed(1) + " m";
    }
    let ascents = 0;
    let fastest = "-";
    if (isCompleted(oneRoute.id)) {
      ascents = account.completedRoutes[oneRoute.id].ascents;
      fastest = account.completedRoutes[oneRoute.id].fastestTime + " s";
    }
    addTableRow(table, "td", [oneRoute.name + " (" + oneRoute.grade + ")", highPoint, ascents, account.topropeAscents[oneRoute.id] || 0, fastest]);
  }
  accountStats.appendChild(table);

  accountScreen.style.display = "block";
}

document.getElementById("account-button").addEventListener("click", showAccount);
document.getElementById("account-back").addEventListener("click", function () {
  accountScreen.style.display = "none";
});

// The red Reset account button opens the "Are you sure?" pop-up.
// Only "Yes, erase everything" in the pop-up actually erases the account.
const resetAccountButton = document.getElementById("reset-account");
const confirmPopup = document.getElementById("confirm-popup");

resetAccountButton.addEventListener("click", function () {
  confirmPopup.style.display = "block"; // show the pop-up
});

document.getElementById("confirm-cancel").addEventListener("click", function () {
  confirmPopup.style.display = "none"; // hide it, and nothing is erased
});

// Share these with the other files.
export {
  countsForNothing,
  account,
  saveAccount,
  recordAscent,
  recordTopropeAscent,
  eraseRedoneClimbs,
  recordBoulder,
  recordHighPoint,
  recordFall,
  addClimbSecond,
  isCompleted,
  isOnlyToproped,
  isLiked,
  toggleLike,
  resetAccount,
  showAccount
};
