// tracker.js: the Completions screen (steps 61 and 62). It shows the climbs in
// columns, one for each world or one for each grade (the Sort button switches).
// Every column has a progress bar, and its climbs go from easiest to hardest.
// The finished ones are green, and the ones you only finished on a toprope are
// yellow and count as half (step 69). At the top are your total progress and the
// hardest climb you've finished. Pointing at a climb shows its grade.
// It only reads the saved account (account.js). It never changes it.

import { allRoutes } from "./state.js";
import { isCompleted, isOnlyToproped } from "./account.js";
import { worlds, hasClimbs } from "./worlds.js";
import { playBackToMenu, playSwitchWorld } from "./sounds.js";

const completionsScreen = document.getElementById("completions-screen");
const sortButton = document.getElementById("sort-button");
const totalProgress = document.getElementById("total-progress");
const hardestClimb = document.getElementById("hardest-climb");
const climbColumns = document.getElementById("climb-columns");
const gradeBox = document.getElementById("grade-box");

// How the columns are sorted: "World" or "Difficulty". The Sort button changes it.
let sortBy = "World";

// Every grade, from easiest to hardest.
const grades = ["5.0", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "5.9", "5.10", "5.11", "5.12", "5.13", "5.14", "5.15"];

// --- The color of a climb's name (step 62) ---
// Each of these scores has its own color, written as [red, green, blue], from
// 0 to 255 each. A score between two of them gets a mix of their colors.
const colorStops = [
  { score: 50, color: [255, 160, 205] },  // pink
  { score: 300, color: [111, 220, 90] },  // green
  { score: 390, color: [255, 225, 53] },  // yellow
  { score: 475, color: [255, 154, 46] },  // orange
  { score: 525, color: [255, 90, 77] },   // red
  { score: 575, color: [213, 139, 255] }, // purple
  { score: 650, color: [109, 179, 255] }, // blue
  { score: 750, color: [70, 230, 215] },  // teal
  { score: 850, color: [255, 255, 255] }  // white
];

// The color for a grading score, as text the browser understands, like "rgb(255, 190, 50)".
function colorForScore(score) {
  const first = colorStops[0];
  const last = colorStops[colorStops.length - 1];
  // Scores past either end get the color at that end.
  const safeScore = Math.min(Math.max(score, first.score), last.score);

  // Find the two stops this score is between.
  let place = 1;
  while (safeScore > colorStops[place].score) {
    place = place + 1;
  }
  const before = colorStops[place - 1];
  const after = colorStops[place];

  // How far is it from one stop to the next? 0 is all "before", 1 is all "after".
  const amount = (safeScore - before.score) / (after.score - before.score);
  // Mix the red, then the green, then the blue.
  const mixed = before.color.map(function (value, i) {
    return Math.round(value + (after.color[i] - value) * amount);
  });
  return "rgb(" + mixed.join(", ") + ")";
}

// --- Picking and counting climbs ---

// The world a climb is in. (undefined for a climb you made yourself.)
function worldOf(climb) {
  return worlds.find(function (world) {
    return world.routeIds.includes(climb.id);
  });
}

// Every climb that is in a world, from the lowest grading score to the highest.
function climbsInOrder() {
  const climbs = allRoutes.filter(function (climb) {
    return worldOf(climb) !== undefined;
  });
  // sort() puts a before b when a.difficulty - b.difficulty is less than 0.
  climbs.sort(function (a, b) {
    return a.difficulty - b.difficulty;
  });
  return climbs;
}

// Only the finished climbs from a list.
function finishedOnly(climbs) {
  return climbs.filter(function (climb) {
    return isCompleted(climb.id);
  });
}

// How many climbs from a list are done? A climb you only finished on a toprope
// counts as half, so this can be a number like 5.5.
function countDone(climbs) {
  const toproped = climbs.filter(function (climb) {
    return isOnlyToproped(climb.id);
  });
  return finishedOnly(climbs).length + toproped.length / 2;
}

// --- Building the screen ---

// Make a progress bar for a list of climbs, with text like "5/11 (45.5%)", and give it back.
function makeProgressBar(climbs) {
  const finished = countDone(climbs);
  const percent = finished / climbs.length * 100;

  const bar = document.createElement("div");
  bar.className = "progress-bar";

  // The green part. Its width is the percent, so 50% fills half the bar.
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = percent + "%";

  const text = document.createElement("span");
  // toFixed(1) shows one number after the dot.
  text.textContent = finished + "/" + climbs.length + " (" + percent.toFixed(1) + "%)";

  bar.appendChild(fill);
  bar.appendChild(text);
  return bar;
}

// Put the grade box just below and right of the mouse.
function moveGradeBox(event) {
  // Near the right or bottom edge it stops, so it never leaves the window.
  const mostLeft = window.innerWidth - gradeBox.offsetWidth - 8;
  const mostTop = window.innerHeight - gradeBox.offsetHeight - 8;
  gradeBox.style.left = Math.min(event.clientX + 14, mostLeft) + "px";
  gradeBox.style.top = Math.min(event.clientY + 18, mostTop) + "px";
}

function hideGradeBox() {
  gradeBox.style.display = "none";
}

// Make the row for one climb and give it back.
function makeClimbRow(climb) {
  const row = document.createElement("p");
  row.className = "climb-row";
  row.textContent = climb.name;
  row.style.color = colorForScore(climb.difficulty);
  if (isCompleted(climb.id)) {
    row.classList.add("finished"); // the green background (style.css)
    row.textContent = "\u2713 " + climb.name; // \u2713 is a check mark
  } else if (isOnlyToproped(climb.id)) {
    row.classList.add("toproped"); // the yellow background
    row.textContent = "\u00BD " + climb.name; // \u00BD is a half sign
  }

  // Pointing at the row shows its grade in a small box that follows the mouse.
  row.addEventListener("mouseenter", function (event) {
    gradeBox.textContent = climb.grade + ", score " + climb.difficulty + ", " + worldOf(climb).name;
    gradeBox.style.color = colorForScore(climb.difficulty);
    gradeBox.style.display = "block";
    moveGradeBox(event);
  });
  row.addEventListener("mousemove", moveGradeBox);
  row.addEventListener("mouseleave", hideGradeBox);
  return row;
}

// Make one column (a title, a progress bar and the climbs) and add it to the screen.
// smallTitle goes under the title, like "World 1". A grade's column doesn't have one ("").
function addColumn(title, smallTitle, climbs) {
  const column = document.createElement("div");
  column.className = "climb-column";

  const heading = document.createElement("h2");
  heading.textContent = title;
  column.appendChild(heading);
  if (smallTitle !== "") {
    const smallHeading = document.createElement("p");
    smallHeading.className = "column-world";
    smallHeading.textContent = smallTitle;
    column.appendChild(smallHeading);
  }
  column.appendChild(makeProgressBar(climbs));

  for (const climb of climbs) {
    column.appendChild(makeClimbRow(climb));
  }
  climbColumns.appendChild(column);
}

// Fill in the columns: one for each world, or one for each grade.
function showColumns() {
  sortButton.textContent = sortBy;
  climbColumns.innerHTML = ""; // clear the old columns
  climbColumns.scrollLeft = 0; // start at the first column again
  const climbs = climbsInOrder();

  if (sortBy === "World") {
    for (const world of worlds) {
      if (hasClimbs(world) === false) {
        continue; // only a wall so far, so there's nothing to finish (step 66)
      }
      addColumn(world.title, world.name, climbs.filter(function (climb) {
        return worldOf(climb) === world;
      }));
    }
  } else {
    for (const grade of grades) {
      const climbsOfGrade = climbs.filter(function (climb) {
        return climb.grade === grade;
      });
      // Skip a grade that has no climbs yet (like 5.0 right now).
      if (climbsOfGrade.length > 0) {
        addColumn(grade, "", climbsOfGrade);
      }
    }
  }
}

// Fill in the top of the screen: total progress and the hardest climb.
// Only climbs that are in a world count, not the ones you made.
function showTotals() {
  const climbs = climbsInOrder();
  totalProgress.innerHTML = ""; // clear the old bar
  totalProgress.appendChild(makeProgressBar(climbs));

  const finished = finishedOnly(climbs);
  if (finished.length === 0) {
    hardestClimb.textContent = "None yet";
    hardestClimb.style.color = "white";
  } else {
    // They go from easiest to hardest, so the last one is the hardest.
    const hardest = finished[finished.length - 1];
    hardestClimb.textContent = hardest.name;
    hardestClimb.style.color = colorForScore(hardest.difficulty);
  }
}

// Draw everything again from the saved account, then show the screen.
function showCompletions() {
  showTotals();
  showColumns();
  completionsScreen.style.display = "block";
}

// The Sort button switches between World and Difficulty, then redraws the columns.
sortButton.addEventListener("click", function () {
  if (sortBy === "World") {
    sortBy = "Difficulty";
  } else {
    sortBy = "World";
  }
  playSwitchWorld();
  showColumns();
});

document.getElementById("completions-button").addEventListener("click", showCompletions);
document.getElementById("completions-back").addEventListener("click", function () {
  playBackToMenu();
  hideGradeBox();
  completionsScreen.style.display = "none";
});
