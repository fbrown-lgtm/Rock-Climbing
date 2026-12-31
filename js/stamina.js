// stamina.js: the stamina you lose by hitting the ground, on lead or with no rope
// (step 71, Amy).
// Every climb starts with that much less, until it has come back. It comes back
// slowly, but only while you're in the menu or making a climb. It's saved in the
// account, so refreshing the page doesn't bring it back.

import { game } from "./state.js";
import { account, saveAccount, countsForNothing } from "./account.js";

const maxStamina = 500;         // the most stamina you can have (Amy: was 375, raised in step 51 because rests are limited now)
const leastStaminaToStart = 50; // with less than this you can't start a climb
const secondsPerStamina = 2;    // 1 stamina comes back every 2 seconds
const feetPerMeter = 3.281;

// --- Losing it ---

// How much stamina does a ground fall cost? Nothing up to 10 feet. Above 10 feet it's
// 100, above 15 it's 150, above 20 it's 200, and so on: 50 more for every 5 feet.
// Math.ceil rounds up, so 17 feet: (17 - 10) / 5 = 1.4, rounded up to 2, and that's
// 1 extra step of 50. So 150.
function staminaLostFrom(feet) {
  if (feet <= 10) {
    return 0;
  }
  const extraSteps = Math.ceil((feet - 10) / 5) - 1;
  return Math.min(100 + extraSteps * 50, maxStamina);
}

// You hit the ground after falling this many meters. Takes the stamina away, and gives
// back the message for the status line, or "" if the fall cost nothing.
// (toFixed(1) shows one number after the dot, like 15.2)
function hitTheGround(meters) {
  const feet = meters * feetPerMeter;
  const loss = staminaLostFrom(feet);
  if (loss === 0) {
    return "";
  }
  account.lostStamina = Math.min(account.lostStamina + loss, maxStamina); // falls add up, but you can't go below 0
  saveAccount();
  showLostStamina();
  return "You hit the ground from " + feet.toFixed(1) + " feet and lost " + loss + " stamina. It comes back in the menu.";
}

// --- Starting a climb ---

// The most stamina you can have on this climb. A boulder has its own small bar.
function mostStamina() {
  if (game.route.isBoulder) {
    return game.route.stamina;
  }
  return maxStamina;
}

// Boulders, and trying a climb in the route maker, always start with full stamina.
function startingStamina() {
  if (countsForNothing()) {
    return mostStamina();
  }
  return maxStamina - account.lostStamina;
}

function canStartClimbing() {
  return maxStamina - account.lostStamina >= leastStaminaToStart;
}

// What the Start Climb buttons say.
function startClimbText() {
  if (canStartClimbing()) {
    return "Start Climb";
  }
  const missing = leastStaminaToStart - (maxStamina - account.lostStamina);
  return "Too tired: wait " + waitText(missing);
}

// How long until this much stamina is back, like "3 min 20 s".
function waitText(amount) {
  const seconds = amount * secondsPerStamina;
  return Math.floor(seconds / 60) + " min " + seconds % 60 + " s";
}

// --- Getting it back ---

const lostStaminaText = document.getElementById("lost-stamina");
const boulderButton = document.getElementById("boulder-button"); // main.js starts the boulder when you click it

// You climbed a boulder: some lost stamina comes back. Gives back the message for the
// finish screen.
function winStaminaBack() {
  if (account.lostStamina === 0) {
    return "You already have all your stamina.";
  }
  // Never more than what's missing.
  const amount = Math.min(game.route.staminaBack, account.lostStamina);
  account.lostStamina = account.lostStamina - amount;
  saveAccount();
  showLostStamina();
  if (account.lostStamina === 0) {
    return "You got " + amount + " stamina back. Now you have all of it!";
  }
  return "You got " + amount + " stamina back. Now you have " + (maxStamina - account.lostStamina) + "/" + maxStamina + ".";
}

// Show in the menu how much is missing (nothing if you have it all).
function showLostStamina() {
  if (account.lostStamina === 0) {
    lostStaminaText.textContent = "";
    boulderButton.textContent = "Boulders: pick one"; // nothing to get back, so it's just for fun
  } else {
    lostStaminaText.textContent = "Stamina: " + (maxStamina - account.lostStamina) + "/" + maxStamina +
      ". You hit the ground, so it's coming back. Full in " + waitText(account.lostStamina) + ".";
    boulderButton.textContent = "Boulder: win stamina back";
  }
  for (const button of document.querySelectorAll(".start-climb")) {
    button.textContent = startClimbText();
  }
}

// (game.isInMenu is also true in the route maker, but not while you try a climb there.)
setInterval(function () {
  if (account.lostStamina > 0 && game.isInMenu) {
    account.lostStamina = account.lostStamina - 1;
    saveAccount();
    showLostStamina();
  }
}, secondsPerStamina * 1000);

showLostStamina(); // when the page opens

export { mostStamina, winStaminaBack, hitTheGround, startingStamina, canStartClimbing, startClimbText, showLostStamina };
