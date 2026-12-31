// boulderpicker.js: the "Pick a boulder" pop-up (Amy). With full stamina you can choose
// which boulder you climb. If some is missing you get a random one instead (main.js).

import { boulders, difficulties } from "../routes/boulders.js";
import { account } from "./account.js";

const popup = document.getElementById("boulder-popup");
const list = document.getElementById("boulder-list");
const buttons = {}; // every boulder's button, by the boulder's id

// Make one row for each difficulty, with a button for each of its boulders.
// startBoulder is the function to call with the boulder you click.
function makeBoulderButtons(startBoulder) {
  for (const grade of Object.keys(difficulties)) { // "easy", "medium", "hard"...
    const row = document.createElement("p");
    row.textContent = grade + " ";
    let number = 1;
    for (const boulder of boulders) {
      if (boulder.grade !== grade) {
        continue; // it goes in another row
      }
      const button = document.createElement("button");
      button.textContent = number;
      number = number + 1;
      button.addEventListener("click", function () {
        popup.style.display = "none";
        startBoulder(boulder);
      });
      row.appendChild(button);
      buttons[boulder.id] = button;
    }
    list.appendChild(row);
  }
}

function showBoulderPicker() {
  // The boulders you've finished are green (Amy). toggle(name, true) adds the CSS class,
  // and toggle(name, false) takes it away (after Reset account).
  for (const boulder of boulders) {
    buttons[boulder.id].classList.toggle("finished", account.finishedBoulders.includes(boulder.id));
  }
  popup.style.display = "block";
}

document.getElementById("boulder-cancel").addEventListener("click", function () {
  popup.style.display = "none";
});

export { makeBoulderButtons, showBoulderPicker };
