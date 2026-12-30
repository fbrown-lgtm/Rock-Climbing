// tracker.js: the Completions screen (step 61). It shows one column for each
// world, with a progress bar and that world's climbs from easiest to hardest.
// The finished ones are green. At the top are your total progress and the
// hardest climb you've finished.
// It only reads the saved account (account.js). It never changes it.

import { allRoutes } from "./state.js";
import { isCompleted } from "./account.js";
import { worlds, finishedClimbsIn } from "./worlds.js";
import { playBackToMenu } from "./sounds.js";

const completionsScreen = document.getElementById("completions-screen");
const totalProgress = document.getElementById("total-progress");
const hardestClimb = document.getElementById("hardest-climb");
const worldColumns = document.getElementById("world-columns");

// The color of a climb's name, by its grade: easy grades are green, hard ones are blue.
const gradeColors = {
  "5.5": "#6fdc5a",
  "5.6": "#6fdc5a",
  "5.7": "#6fdc5a",
  "5.8": "#ffe135",
  "5.9": "#ffe135",
  "5.10": "#ff9a2e",
  "5.11": "#ff5a4d",
  "5.12": "#d58bff",
  "5.13": "#6db3ff"
};

// All the climbs of one world, from the lowest grading score to the highest.
function climbsInOrder(world) {
  const climbs = allRoutes.filter(function (route) {
    return world.routeIds.includes(route.id);
  });
  // sort() puts a before b when a.difficulty - b.difficulty is less than 0.
  climbs.sort(function (a, b) {
    return a.difficulty - b.difficulty;
  });
  return climbs;
}

// Make a progress bar with text on it, like "5/11 (45.5%)", and give it back.
function makeProgressBar(finished, total) {
  const percent = finished / total * 100;

  const bar = document.createElement("div");
  bar.className = "progress-bar";

  // The green part. Its width is the percent, so 50% fills half the bar.
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = percent + "%";

  const text = document.createElement("span");
  // toFixed(1) shows one number after the dot.
  text.textContent = finished + "/" + total + " (" + percent.toFixed(1) + "%)";

  bar.appendChild(fill);
  bar.appendChild(text);
  return bar;
}

// Make the column for one world and give it back.
function makeWorldColumn(world) {
  const column = document.createElement("div");
  column.className = "world-column";

  const title = document.createElement("h2");
  title.textContent = world.name;
  column.appendChild(title);
  column.appendChild(makeProgressBar(finishedClimbsIn(world), world.routeIds.length));

  for (const climb of climbsInOrder(world)) {
    const row = document.createElement("p");
    row.className = "climb-row";
    row.textContent = climb.name;
    row.style.color = gradeColors[climb.grade];
    if (isCompleted(climb.id)) {
      row.classList.add("finished"); // the green background (style.css)
      row.textContent = "\u2713 " + climb.name; // \u2713 is a check mark
    }
    column.appendChild(row);
  }
  return column;
}

// Fill in the top of the screen: total progress and the hardest climb.
// Only climbs that are in a world count, not the ones you made.
function showTotals() {
  let finished = 0;
  let total = 0;
  let hardest = null; // the hardest finished climb found so far

  for (const world of worlds) {
    finished = finished + finishedClimbsIn(world);
    total = total + world.routeIds.length;
    for (const climb of climbsInOrder(world)) {
      if (isCompleted(climb.id) && (hardest === null || climb.difficulty > hardest.difficulty)) {
        hardest = climb;
      }
    }
  }

  totalProgress.innerHTML = ""; // clear the old bar
  totalProgress.appendChild(makeProgressBar(finished, total));

  if (hardest === null) {
    hardestClimb.textContent = "None yet";
    hardestClimb.style.color = "white";
  } else {
    hardestClimb.textContent = hardest.name;
    hardestClimb.style.color = gradeColors[hardest.grade];
  }
}

// Draw everything again from the saved account, then show the screen.
function showCompletions() {
  showTotals();
  worldColumns.innerHTML = ""; // clear the old columns
  for (const world of worlds) {
    worldColumns.appendChild(makeWorldColumn(world));
  }
  completionsScreen.style.display = "block";
}

document.getElementById("completions-button").addEventListener("click", showCompletions);
document.getElementById("completions-back").addEventListener("click", function () {
  playBackToMenu();
  completionsScreen.style.display = "none";
});
