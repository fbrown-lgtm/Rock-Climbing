// menu.js: the menu screen. It shows a card for each route (with Like and
// Start Climb buttons), and handles the search box, grade buttons, and the
// Liked / Completed filters. It also has the "Yes, erase everything" button
// of the Reset account pop-up, because that redraws the cards.

import { game, allRoutes } from "./state.js";
import { account, isCompleted, isLiked, toggleLike, resetAccount, showAccount } from "./account.js";
import { resetKeys } from "./settings.js";
import { resetMakerRoute, deleteMyRoute } from "./maker.js";

// 20. The menu: the first screen you see. It lists the routes,
//     and Start Climb loads one. Menu (M) and Back to menu bring it back.
const routeList = document.getElementById("route-list");
const searchBox = document.getElementById("route-search");
const gradeButtons = document.querySelectorAll(".grade-button");
const noRoutesText = document.getElementById("no-routes");
const myRouteList = document.getElementById("my-route-list");
const noMyRoutesText = document.getElementById("no-my-routes");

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

// What the Start Climb buttons do. The climb itself lives in main.js, so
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

// Make one card for each route that passes the filters:
// its name, its grade, and a Start Climb button.
// The game's routes go in the "Routes" section, and the routes you saved
// from the route maker go in the "My climbs" section under it.
function showRouteCards() {
  routeList.innerHTML = ""; // clear out any old cards
  myRouteList.innerHTML = "";
  let cardsShown = 0;
  let myCardsShown = 0;

  for (const oneRoute of allRoutes) {
    if (routeMatches(oneRoute) === false) {
      continue; // skip this route and go on to the next one
    }
    const card = makeRouteCard(oneRoute);
    if (oneRoute.madeByYou) {
      myRouteList.appendChild(card);
      myCardsShown = myCardsShown + 1;
    } else {
      routeList.appendChild(card);
      cardsShown = cardsShown + 1;
    }
  }

  // An empty section says why it's empty.
  if (cardsShown === 0) {
    noRoutesText.style.display = "block";
  } else {
    noRoutesText.style.display = "none";
  }
  if (myCardsShown > 0) {
    noMyRoutesText.style.display = "none";
  } else {
    noMyRoutesText.style.display = "block";
    if (myRoutesSaved()) {
      noMyRoutesText.textContent = "None of your climbs match.";
    } else {
      noMyRoutesText.textContent = "You haven't saved any climbs yet. Make one in the Route maker!";
    }
  }
}

// Have you saved any routes from the route maker at all?
function myRoutesSaved() {
  for (const oneRoute of allRoutes) {
    if (oneRoute.madeByYou) {
      return true;
    }
  }
  return false;
}

// Build the card for one route and give it back.
function makeRouteCard(oneRoute) {
  const card = document.createElement("div");
  card.className = "route-card";

  const name = document.createElement("h3");
  name.textContent = oneRoute.name;

  const grade = document.createElement("p");
  grade.textContent = "Grade: " + oneRoute.grade;

  // Your results on this route, if you have any.
  const results = document.createElement("p");
  results.className = "route-results";
  const record = account.completedRoutes[oneRoute.id];
  const highPoint = account.highPoints[oneRoute.id];
  if (record !== undefined) {
    // toFixed(1) shows one number after the dot, like 9.5
    results.textContent = "\u2713 Completed | Ascents: " + record.ascents + " | Fastest: " + record.fastestTime + " s";
  } else if (highPoint !== undefined) {
    results.textContent = "High point: " + highPoint.toFixed(1) + " m";
  } else {
    results.textContent = "Not tried yet";
  }

  const startButton = document.createElement("button");
  startButton.textContent = "Start Climb";
  startButton.addEventListener("click", function () {
    startClimbFunction(oneRoute); // main.js's startClimb (see whenStartClimbPressed)
  });

  // The Like button shows a full heart when liked, an empty one when not.
  const likeButton = document.createElement("button");
  likeButton.className = "like-button";
  if (isLiked(oneRoute.id)) {
    likeButton.textContent = "\u2665 Liked"; // \u2665 is a full heart
    likeButton.classList.add("liked");
  } else {
    likeButton.textContent = "\u2661 Like";  // \u2661 is an empty heart
  }
  likeButton.addEventListener("click", function () {
    toggleLike(oneRoute.id);
    showRouteCards(); // redraw so the heart changes
  });

  card.appendChild(name);
  card.appendChild(grade);
  // Routes saved from the route maker say so.
  if (oneRoute.madeByYou) {
    const madeBy = document.createElement("p");
    madeBy.textContent = "Made by you";
    card.appendChild(madeBy);
  }
  card.appendChild(results);
  card.appendChild(startButton);
  card.appendChild(likeButton);

  // Routes you made have an X button in the corner to delete them.
  // It needs two clicks: the first one asks "Delete?".
  if (oneRoute.madeByYou) {
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-route";
    deleteButton.textContent = "X";
    deleteButton.title = "Delete this route";
    deleteButton.addEventListener("click", function () {
      if (deleteButton.textContent === "X") {
        deleteButton.textContent = "Delete?"; // first click: ask
        return;
      }
      deleteMyRoute(oneRoute.id); // second click: delete it (maker.js)
      menuMessage.textContent = oneRoute.name + " was deleted.";
      showRouteCards();
    });
    card.appendChild(deleteButton);
  }
  return card;
}

// Typing in the search box: remember the text and redraw the cards.
// The "input" event happens every time the text changes.
searchBox.addEventListener("input", function () {
  searchText = searchBox.value;
  showRouteCards();
});

// Liked and Completed checkboxes: remember if they're ticked, then redraw.
const likedCheckbox = document.getElementById("filter-liked");
const completedCheckbox = document.getElementById("filter-completed");

likedCheckbox.addEventListener("change", function () {
  onlyLiked = likedCheckbox.checked;
  showRouteCards();
});

completedCheckbox.addEventListener("change", function () {
  onlyCompleted = completedCheckbox.checked;
  showRouteCards();
});

// Grade buttons: remember the grade, highlight that button, redraw the cards.
for (const button of gradeButtons) {
  button.addEventListener("click", function () {
    chosenGrade = button.dataset.grade; // reads the button's data-grade
    for (const other of gradeButtons) {
      other.classList.remove("selected");
    }
    button.classList.add("selected");
    showRouteCards();
  });
}

// The Reset account pop-up's "Yes" button (the pop-up itself is in account.js).
const menuMessage = document.getElementById("menu-message");
const confirmPopup = document.getElementById("confirm-popup");
document.getElementById("confirm-yes").addEventListener("click", function () {
  // Start a brand-new account, save it, and redraw.
  resetAccount();
  resetKeys(); // the keys go back to the starting keys too
  resetMakerRoute(); // and the route in the route maker is erased
  confirmPopup.style.display = "none";
  showAccount();    // the stats are all zero now
  showRouteCards(); // no more Liked or Completed on the cards
  menuMessage.textContent = "Your account, keys, and the routes you made were reset.";
});

// Share these with the other files.
export { isTyping, gameKeysAreOff, showRouteCards, whenStartClimbPressed };
