// menu.js: the menu screen: a panel on the left with a world switcher
// (step 37), then a card for each route of the world it's on (with Like and
// Start buttons), and handles the search box, grade buttons, and the
// Liked / Completed filters. It also has the "Yes, erase everything" button
// of the Reset account pop-up, because that redraws the cards.

import { game, allRoutes } from "./state.js";
import { account, isCompleted, isOnlyToproped, isLiked, toggleLike, resetAccount, showAccount } from "./account.js";
import { startClimbText, showLostStamina } from "./stamina.js";
import { resetKeys } from "./settings.js";
import { resetMakerRoute, deleteMyRoute, gradeMyRoute, watchMyRoute, showMyProblem, editMyRoute, editCopyOf } from "./maker.js";
import { worlds, hasClimbs, finishedClimbsIn, climbsTowardUnlocking, finishedOfGrade, worldBefore, worldIsUnlocked } from "./worlds.js";
import {
  playLike, playSwitchWorld, playResetAccount, playSearchType, playHoverClimb, playGradeButton, playCheckbox
} from "./sounds.js";

// 20. The menu: the first screen you see. It lists the routes,
//     and Start loads one. Menu (M) and Back bring it back.
const routeList = document.getElementById("route-list");
const searchBox = document.getElementById("route-search");
const gradeButtons = document.querySelectorAll(".grade-button");
const noRoutesText = document.getElementById("no-routes");
const myRouteList = document.getElementById("my-route-list");
const noMyRoutesText = document.getElementById("no-my-routes");
const worldName = document.getElementById("world-name");
const worldNumber = document.getElementById("world-number"); // "World 1", small, under the name
const worldInfo = document.getElementById("world-info");
const filters = document.getElementById("filters");

// Which world the switcher is on (step 37, new main screen):
//   a world from worlds.js = that world's routes
//   "mine" = My climbs (the routes you made in the route maker), after the last world
let chosenWorld = worlds[0];

// The filters: what's typed in the search box, which grade is picked,
// and whether only liked or only completed routes should show.
let searchText = "";
let chosenGrade = "all";
let onlyLiked = false;
let onlyCompleted = false;

// Is the player typing in a text box right now (the search box, or a box in
// the route maker)? document.activeElement is whatever the keyboard is typing into.
function isTyping() {
  const box = document.activeElement;
  return box.tagName === "INPUT" && (box.type === "text" || box.type === "number");
}

// Should the game's keys (1-4, R, X, T, M) do nothing right now?
function gameKeysAreOff() {
  return game.isInMenu || isTyping();
}

// What the Start buttons do. The climb itself lives in main.js, so
// main.js hands its startClimb function over by calling this once.
let startClimbFunction = null;
function whenStartClimbPressed(theFunction) {
  startClimbFunction = theFunction;
}

// Does this route pass both filters? Gives back true or false.
function routeMatches(oneRoute) {
  // toLowerCase() so "warm" finds "Warm-Up Wall". includes() checks if one
  // piece of text is inside another ("" is inside everything).
  const nameMatches = oneRoute.name.toLowerCase().includes(searchText.toLowerCase());
  const gradeMatches = chosenGrade === "all" || oneRoute.grade === chosenGrade;
  // If the box isn't ticked, every route passes. If it is, the route must be liked/completed.
  const likedMatches = onlyLiked === false || isLiked(oneRoute.id);
  const completedMatches = onlyCompleted === false || isCompleted(oneRoute.id);
  return nameMatches && gradeMatches && likedMatches && completedMatches;
}

// Is this route in the place the switcher is on (a world, or My climbs)?
function isInChosenWorld(oneRoute) {
  if (chosenWorld === "mine") {
    return oneRoute.madeByYou === true;
  }
  return chosenWorld.routeIds.includes(oneRoute.id);
}

// Pick a grade ("all" for every grade), and highlight its button.
function chooseGrade(grade) {
  chosenGrade = grade;
  for (const button of gradeButtons) {
    // toggle() adds the class if the second part is true, and removes it if not.
    button.classList.toggle("selected", button.dataset.grade === grade);
  }
}

// Show only the buttons of grades that this world has (Amy). "All" always shows.
function showGradeButtons() {
  const gradesHere = allRoutes.filter(isInChosenWorld).map(function (oneRoute) {
    return oneRoute.grade;
  });
  for (const button of gradeButtons) {
    const grade = button.dataset.grade;
    const isUseful = grade === "all" || gradesHere.includes(grade);
    button.style.display = isUseful ? "" : "none";
  }
  // The picked grade isn't in this world? Go back to "All", or the list would be empty.
  if (chosenGrade !== "all" && gradesHere.includes(chosenGrade) === false) {
    chooseGrade("all");
  }
}

// Redraw the menu panel for the world the switcher is on: its name, how
// many climbs you've finished (or what unlocks it), and its route cards.
function showRouteCards() {
  worldName.classList.remove("locked");

  if (chosenWorld === "mine") {
    worldName.textContent = "My climbs";
    worldNumber.textContent = ""; // it's not a world, so it has no number
    worldInfo.textContent = countMyRoutes() + " climbs";
    filters.style.display = "block";
    showGradeButtons();
    showMyClimbs();
    return;
  }

  worldNumber.textContent = chosenWorld.name;
  if (hasClimbs(chosenWorld) === false) {
    // Only a wall so far (step 66), so there are no cards or filters to show.
    worldName.textContent = chosenWorld.title;
    worldInfo.textContent = "Coming soon";
    showNoCards();
  } else if (worldIsUnlocked(chosenWorld)) {
    worldName.textContent = chosenWorld.title;
    worldInfo.textContent = finishedClimbsIn(chosenWorld) + "/" + chosenWorld.routeIds.length + " climbs";
    filters.style.display = "block";
    showGradeButtons();
    showWorldRoutes();
  } else {
    // Locked: say what you still need, and show no routes.
    worldName.textContent = "\u{1F512} " + chosenWorld.title; // \u{1F512} is a lock
    worldName.classList.add("locked");
    worldInfo.textContent = "To unlock: " + whatUnlocks(chosenWorld);
    showNoCards();
  }
}

// What a locked world still needs, in a few words (Amy), like: climbs 6/15, 5.10s 1/2, 5.11s 0/1
function whatUnlocks(world) {
  // Most worlds count climbs from every world. World 2 only counts the ones in World 1.
  const climbsText = world.countsAnyWorld ? "climbs" : worldBefore(world).name + " climbs";
  const parts = [climbsText + " " + finishedOutOf(climbsTowardUnlocking(world), world.climbsToUnlock)];
  // Some worlds also need climbs of exactly these grades (steps 67 and 73).
  for (const needed of world.gradesToUnlock || []) {
    parts.push(needed.grade + "s " + finishedOutOf(finishedOfGrade(needed.grade), needed.count));
  }
  return parts.join(", ");
}

// Like "1/2". It never says more than you need, like 3/2.
function finishedOutOf(finished, needed) {
  return Math.min(finished, needed) + "/" + needed;
}

// Hide the filters and every card (for a world that's locked, or has no climbs yet).
function showNoCards() {
  filters.style.display = "none";
  routeList.innerHTML = "";
  myRouteList.innerHTML = "";
  noRoutesText.style.display = "none";
  noMyRoutesText.style.display = "none";
}

// What happens when the mouse goes over a climb's card, and leaves it.
// main.js hands both functions over by calling this once.
let hoverFunction = null;
let leaveFunction = null;
function whenClimbHovered(onHover, onLeave) {
  hoverFunction = onHover;
  leaveFunction = onLeave;
}

// What the world behind the menu shows. main.js hands its function over
// by calling this once (like whenStartClimbPressed).
let showWorldFunction = null;
function whenWorldShown(theFunction) {
  showWorldFunction = theFunction;
}

// Show the whole menu: the panel, and the switcher's world behind it.
function showMenuScreen() {
  showRouteCards();
  const route = routeToShowBehind();
  if (route !== null && showWorldFunction !== null) {
    showWorldFunction(route);
  }
}

// Which route's strip to show behind the menu: the middle climb of the
// world, so the whole strip is centered. For My climbs, your first route
// (or nothing, if you haven't made any, so the old wall stays).
function routeToShowBehind() {
  if (chosenWorld === "mine") {
    const myRoute = allRoutes.find(function (oneRoute) {
      return oneRoute.madeByYou;
    });
    if (myRoute === undefined && game.route.isBoulder) {
      return allRoutes[0]; // you just did a boulder, so show a real wall again
    }
    if (myRoute === undefined) {
      return null;
    }
    return myRoute;
  }
  if (hasClimbs(chosenWorld) === false) {
    // No climbs yet: the middle section of the bare wall (step 66).
    return chosenWorld.wallSections[Math.floor(chosenWorld.wallSections.length / 2)];
  }
  const middleId = chosenWorld.routeIds[Math.floor(chosenWorld.routeIds.length / 2)];
  const middleRoute = allRoutes.find(function (oneRoute) {
    return oneRoute.id === middleId;
  });
  if (middleRoute === undefined) {
    return null;
  }
  return middleRoute;
}

// The switcher's arrows: step is 1 for the next world, -1 for the one before.
// After the last world comes My climbs, then it goes round to World 1 again.
function switchWorld(step) {
  const choices = worlds.concat(["mine"]);
  const place = choices.indexOf(chosenWorld);
  // + choices.length, then % choices.length, wraps round at both ends.
  const newPlace = (place + step + choices.length) % choices.length;
  chosenWorld = choices[newPlace];
  menuMessage.textContent = "";
  playSwitchWorld(); // step 40
  showMenuScreen();
}

document.getElementById("world-next").addEventListener("click", function () {
  switchWorld(1);
});
document.getElementById("world-back").addEventListener("click", function () {
  switchWorld(-1);
});

// The routes of the world you picked.
function showWorldRoutes() {
  routeList.innerHTML = ""; // clear out any old cards
  myRouteList.style.display = "none";
  noMyRoutesText.style.display = "none";
  let cardsShown = 0;

  for (const oneRoute of allRoutes) {
    // Skip routes from other worlds, and routes that don't pass the filters.
    if (isInChosenWorld(oneRoute) === false) {
      continue;
    }
    if (routeMatches(oneRoute) === false) {
      continue;
    }
    routeList.appendChild(makeRouteCard(oneRoute));
    cardsShown = cardsShown + 1;
  }

  // No cards? Say so.
  if (cardsShown === 0) {
    noRoutesText.style.display = "block";
  } else {
    noRoutesText.style.display = "none";
  }
}

// The routes you saved from the route maker.
function showMyClimbs() {
  myRouteList.innerHTML = "";
  routeList.innerHTML = "";
  noRoutesText.style.display = "none";
  myRouteList.style.display = "block";
  let myCardsShown = 0;

  for (const oneRoute of allRoutes) {
    if (oneRoute.madeByYou && routeMatches(oneRoute)) {
      myRouteList.appendChild(makeRouteCard(oneRoute));
      myCardsShown = myCardsShown + 1;
    }
  }

  // An empty list says why it's empty.
  if (myCardsShown > 0) {
    noMyRoutesText.style.display = "none";
  } else {
    noMyRoutesText.style.display = "block";
    if (myRoutesSaved()) {
      noMyRoutesText.textContent = "No matches";
    } else {
      noMyRoutesText.textContent = "Make one in the Route maker!";
    }
  }
}

// How many routes have you saved from the route maker?
function countMyRoutes() {
  let count = 0;
  for (const oneRoute of allRoutes) {
    if (oneRoute.madeByYou) {
      count = count + 1;
    }
  }
  return count;
}


// Have you saved any routes from the route maker at all?
function myRoutesSaved() {
  return countMyRoutes() > 0;
}

// Build the card for one route and give it back.
function makeRouteCard(oneRoute) {
  const card = document.createElement("div");
  card.className = "route-card";

  const name = document.createElement("h3");
  name.textContent = oneRoute.name;

  const grade = document.createElement("p");
  grade.textContent = oneRoute.grade;

  // Your results on this route, if you have any.
  const results = document.createElement("p");
  results.className = "route-results";
  const record = account.completedRoutes[oneRoute.id];
  const highPoint = account.highPoints[oneRoute.id];
  if (record !== undefined) {
    // toFixed(1) shows one number after the dot, like 9.5
    results.textContent = "\u2713 " + record.ascents + (record.ascents === 1 ? " ascent" : " ascents") + ", best " + record.fastestTime + " s";
  } else if (isOnlyToproped(oneRoute.id)) {
    results.textContent = "\u00BD Toproped " + account.topropeAscents[oneRoute.id] + "x"; // \u00BD is a half sign
  } else if (highPoint !== undefined) {
    results.textContent = "High: " + highPoint.toFixed(1) + " m";
  } // not tried yet: it stays empty

  // Clicking anywhere on the card (the Start button too) starts the
  // climb: main.js zooms in, then starts it (see whenStartClimbPressed).
  const startButton = document.createElement("button");
  startButton.textContent = startClimbText(); // "Start", or how long to wait
  startButton.classList.add("start-climb");   // (stamina.js finds the buttons with this)
  if (isCompleted(oneRoute.id)) {
    startButton.classList.add("sent"); // green: a full ascent (style.css)
  } else if (isOnlyToproped(oneRoute.id)) {
    startButton.classList.add("toproped"); // yellow: only half done (style.css)
  }
  card.addEventListener("click", function () {
    startClimbFunction(oneRoute);
  });

  // The mouse over the card lights up the climb's lane behind the menu and
  // puts the climber on it (see whenClimbHovered).
  card.addEventListener("mouseenter", function () {
    playHoverClimb(); // step 40
    if (hoverFunction !== null) {
      hoverFunction(oneRoute);
    }
  });
  card.addEventListener("mouseleave", function () {
    if (leaveFunction !== null) {
      leaveFunction();
    }
  });

  // The Like button shows a full heart when liked, an empty one when not.
  const likeButton = document.createElement("button");
  likeButton.className = "like-button";
  likeButton.title = "Like"; // shows when you point at the heart
  if (isLiked(oneRoute.id)) {
    likeButton.textContent = "\u2665"; // \u2665 is a full heart
    likeButton.classList.add("liked");
  } else {
    likeButton.textContent = "\u2661"; // \u2661 is an empty heart
  }
  likeButton.addEventListener("click", function (event) {
    event.stopPropagation(); // a Like click is not a click on the card (no climb starts)
    toggleLike(oneRoute.id);
    playLike(isLiked(oneRoute.id)); // step 40: a pop up for a like, down for an unlike
    showRouteCards(); // redraw so the heart changes
  });

  card.appendChild(name);
  card.appendChild(grade);
  card.appendChild(results);
  card.appendChild(startButton);
  card.appendChild(likeButton);

  // The Edit button (Amy) opens the climb in the route maker. A climb from one of
  // the worlds opens as a copy, so the real one can't change.
  const editButton = document.createElement("button");
  editButton.className = "edit-climb";
  editButton.textContent = "Edit";
  if (oneRoute.madeByYou !== true) {
    editButton.title = "Edit a copy"; // shows when you point at the button
  }
  editButton.addEventListener("click", function (event) {
    event.stopPropagation(); // don't start the climb
    menuMessage.textContent = "";
    if (oneRoute.madeByYou) {
      editMyRoute(oneRoute); // maker.js
    } else {
      editCopyOf(oneRoute); // maker.js
    }
  });
  card.appendChild(editButton);

  // Routes you made that have no score yet (you typed the grade yourself, or
  // it's "?") have a button to grade them. After a "?", it's a long grade (Amy).
  if (oneRoute.madeByYou && oneRoute.difficulty === undefined) {
    const gradeClimbButton = document.createElement("button");
    gradeClimbButton.className = "grade-climb";
    const isLong = oneRoute.grade === "?";
    gradeClimbButton.textContent = isLong ? "Long grade" : "Grade climb";
    gradeClimbButton.addEventListener("click", async function (event) {
      event.stopPropagation(); // don't start the climb
      showWorldFunction(oneRoute); // the test climber needs this climb's wall and holds
      const message = await gradeMyRoute(oneRoute, isLong); // maker.js
      if (message === null) {
        menuMessage.textContent = "Grading cancelled";
      } else {
        menuMessage.textContent = oneRoute.name + ": " + message;
      }
      showMenuScreen(); // the new grade on the card and on the wall tag
    });
    card.appendChild(gradeClimbButton);
  }

  // Routes you made that got a "?" have a Show problem button (Amy): it shows where
  // the grader got stuck.
  if (oneRoute.madeByYou && oneRoute.difficulty === undefined && oneRoute.grade === "?") {
    const problemButton = document.createElement("button");
    problemButton.className = "show-problem";
    problemButton.textContent = "Show problem";
    problemButton.addEventListener("click", async function (event) {
      event.stopPropagation(); // don't start the climb
      showWorldFunction(oneRoute); // the climber needs this climb's wall and holds
      const message = await showMyProblem(oneRoute); // maker.js
      menuMessage.textContent = oneRoute.name + ": " + message;
      showMenuScreen(); // back to the whole row of climbs
    });
    card.appendChild(problemButton);
  }

  // Routes you made that have a score have a Watch button (Amy): the climber goes
  // up the way the grader found.
  if (oneRoute.madeByYou && oneRoute.difficulty !== undefined) {
    const watchButton = document.createElement("button");
    watchButton.className = "watch-climb";
    watchButton.textContent = "Watch";
    watchButton.addEventListener("click", async function (event) {
      event.stopPropagation(); // don't start the climb
      showWorldFunction(oneRoute); // the climber needs this climb's wall and holds
      const message = await watchMyRoute(oneRoute); // maker.js
      menuMessage.textContent = oneRoute.name + ": " + message;
      showMenuScreen(); // back to the whole row of climbs
    });
    card.appendChild(watchButton);
  }

  // Routes you made have an X button in the corner to delete them.
  // It needs two clicks: the first one asks "Delete?".
  if (oneRoute.madeByYou) {
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-route";
    deleteButton.textContent = "X";
    deleteButton.title = "Delete this route";
    deleteButton.addEventListener("click", function (event) {
      event.stopPropagation(); // don't start the climb you're deleting
      if (deleteButton.textContent === "X") {
        deleteButton.textContent = "Delete?"; // first click: ask
        return;
      }
      deleteMyRoute(oneRoute.id); // second click: delete it (maker.js)
      menuMessage.textContent = oneRoute.name + " deleted";
      showMenuScreen(); // (the deleted route might have been the one behind the menu)
    });
    card.appendChild(deleteButton);
  }
  return card;
}

// Typing in the search box: remember the text and redraw the cards.
// The "input" event happens every time the text changes.
searchBox.addEventListener("input", function () {
  searchText = searchBox.value;
  playSearchType(); // step 40
  showRouteCards();
});

// Liked and Completed checkboxes: remember if they're ticked, then redraw.
const likedCheckbox = document.getElementById("filter-liked");
const completedCheckbox = document.getElementById("filter-completed");

likedCheckbox.addEventListener("change", function () {
  onlyLiked = likedCheckbox.checked;
  playCheckbox(likedCheckbox.checked); // step 40
  showRouteCards();
});

completedCheckbox.addEventListener("change", function () {
  onlyCompleted = completedCheckbox.checked;
  playCheckbox(completedCheckbox.checked); // step 40
  showRouteCards();
});

// Grade buttons: remember the grade, highlight that button, redraw the cards.
for (const button of gradeButtons) {
  button.addEventListener("click", function () {
    chooseGrade(button.dataset.grade); // reads the button's data-grade
    playGradeButton(Array.from(gradeButtons).indexOf(button)); // step 40: its place in the row
    showRouteCards();
  });
}

// The Reset account pop-up's "Yes" button (the pop-up itself is in account.js).
const menuMessage = document.getElementById("menu-message");
const confirmPopup = document.getElementById("confirm-popup");
document.getElementById("confirm-yes").addEventListener("click", function () {
  // Start a brand-new account, save it, and redraw.
  playResetAccount(); // step 40
  resetAccount();
  showLostStamina(); // a new account has all its stamina
  resetKeys(); // the keys go back to the starting keys too
  resetMakerRoute(); // and the route in the route maker is erased
  confirmPopup.style.display = "none";
  chosenWorld = worlds[0]; // the worlds are locked again, so go back to World 1
  showAccount();    // the stats are all zero now
  showMenuScreen(); // no more Liked or Completed on the cards
  menuMessage.textContent = "Everything was reset";
});

// Share these with the other files.
export { isTyping, gameKeysAreOff, showRouteCards, showMenuScreen, whenStartClimbPressed, whenWorldShown, whenClimbHovered };
