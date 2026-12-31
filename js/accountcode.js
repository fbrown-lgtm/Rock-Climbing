// accountcode.js: the account code. A code is your whole account turned into
// one long piece of text, so you can carry it to another computer.

import { allRoutes } from "./state.js";
import { account, saveAccount, isLiked, showAccount } from "./account.js";
import { showMenuScreen } from "./menu.js";

// Every code starts with this, so the game can tell a real code from other text.
// (The 1 is the kind of code. If codes ever change, the new ones can say 2.)
const codeStart = "SUMMIT1-";

const copyCodeButton = document.getElementById("copy-code");
const codeMessage = document.getElementById("code-message");
const codeText = document.getElementById("code-text");

const linkCodeBox = document.getElementById("link-code-box");
const linkAccountButton = document.getElementById("link-account");
const linkMessage = document.getElementById("link-message");

// Turn the account into a code.
// JSON.stringify turns the object into text, like when we save it. btoa then
// rewrites that text using only letters, numbers, +, / and =, so nothing gets
// changed by accident when you send it. It isn't secret: anyone can undo it.
function makeAccountCode() {
  return codeStart + btoa(JSON.stringify(account));
}

// The Copy my code button: show the code in the box, and copy it too.
copyCodeButton.addEventListener("click", async function () {
  codeText.value = makeAccountCode();
  codeText.style.display = "block";
  codeText.select(); // highlight it all, ready to copy by hand

  // Copying takes a moment, so "await" waits for it. The browser can say no,
  // and then the code jumps to "catch".
  try {
    await navigator.clipboard.writeText(codeText.value);
    codeMessage.textContent = "Copied! Your code is a copy of your account right now, so make a new one after you climb more.";
  } catch (error) {
    codeMessage.textContent = "The browser didn't let the game copy. Click in the box, select it all, and copy it yourself.";
  }

  // The box is at the bottom of a long page, so scroll down to show it.
  codeText.scrollIntoView();
});

// --- Reading a code (part 2) ---

// Turn a code back into an account. It's makeAccountCode backwards: atob undoes
// btoa, and JSON.parse undoes JSON.stringify. Gives back null if it isn't a real code.
function readAccountCode(code) {
  if (code.startsWith(codeStart) === false) {
    return null;
  }
  // If part of the code is missing, atob or JSON.parse fails and we jump to "catch".
  try {
    const otherAccount = JSON.parse(atob(code.slice(codeStart.length)));
    // Reading these also fails if the account is missing its parts.
    Object.keys(otherAccount.completedRoutes);
    Object.keys(otherAccount.highPoints);
    Object.keys(otherAccount.ascentsByDifficulty);
    if (Array.isArray(otherAccount.likedRouteIds) === false) {
      return null;
    }
    return otherAccount;
  } catch (error) {
    return null;
  }
}

// --- Combining two accounts (part 3) ---

// Add one climb's results from the other account to yours.
function combineClimb(oneRoute, otherAccount) {
  const id = oneRoute.id;

  // Likes: keep the likes from both.
  if (otherAccount.likedRouteIds.includes(id) && isLiked(id) === false) {
    account.likedRouteIds.push(id);
  }

  // High point: keep the higher one. (|| 0 means "use 0 if there isn't one".)
  if (otherAccount.highPoints[id] !== undefined) {
    account.highPoints[id] = Math.max(account.highPoints[id] || 0, otherAccount.highPoints[id]);
  }

  // Toprope ascents: keep the bigger number. (Codes from before the toprope don't have any.)
  const theirTopropes = (otherAccount.topropeAscents || {})[id];
  if (theirTopropes !== undefined) {
    account.topropeAscents[id] = Math.max(account.topropeAscents[id] || 0, theirTopropes);
  }

  const theirs = otherAccount.completedRoutes[id];
  if (theirs === undefined) {
    return; // the other account hasn't finished this climb
  }
  if (account.completedRoutes[id] === undefined) {
    account.completedRoutes[id] = { ascents: 0, fastestTime: theirs.fastestTime };
  }
  const mine = account.completedRoutes[id];
  mine.fastestTime = Math.min(mine.fastestTime, theirs.fastestTime);

  // Ascents: the bigger number wins. The totals only go up by what's new, so
  // using the same code again adds 0.
  const newAscents = Math.max(0, theirs.ascents - mine.ascents);
  mine.ascents = mine.ascents + newAscents;
  account.totalAscents = account.totalAscents + newAscents;
  account.ascentsByDifficulty[oneRoute.grade] = (account.ascentsByDifficulty[oneRoute.grade] || 0) + newAscents;
}

// Combine the other account into yours, then save it.
function combineAccounts(otherAccount) {
  for (const oneRoute of allRoutes) {
    // Climbs you made are skipped. They aren't in the code, and a climb with
    // the same name on the other computer could be a different climb.
    if (oneRoute.madeByYou !== true) {
      combineClimb(oneRoute, otherAccount);
    }
  }
  // Boulders that either account has finished. (|| []: older accounts don't have this list.)
  for (const id of otherAccount.finishedBoulders || []) {
    if (account.finishedBoulders.includes(id) === false) {
      account.finishedBoulders.push(id);
    }
  }
  account.totalFalls = Math.max(account.totalFalls, otherAccount.totalFalls);
  account.timeClimbed = Math.max(account.timeClimbed, otherAccount.timeClimbed);
  saveAccount();
}

// The Link account button: check the code, then combine the two accounts.
linkAccountButton.addEventListener("click", function () {
  const code = linkCodeBox.value.trim(); // trim() cuts off spaces at the ends
  if (code === "") {
    linkMessage.textContent = "Paste a code in the box first.";
    return;
  }

  const otherAccount = readAccountCode(code);
  if (otherAccount === null) {
    linkMessage.textContent = "That isn't a real code. Make sure you copied all of it.";
    return;
  }
  // The accounts were reset once, when the climbs were regraded (see account.js).
  if (otherAccount.version !== account.version) {
    linkMessage.textContent = "That code is from a different version of the game. Update the game on both computers, then make a new code.";
    return;
  }

  const climbsBefore = Object.keys(account.completedRoutes).length;
  combineAccounts(otherAccount);
  const newClimbs = Object.keys(account.completedRoutes).length - climbsBefore;

  showAccount();    // show the new numbers
  showMenuScreen(); // redraw the cards behind, with the new likes and finished climbs
  linkCodeBox.value = "";
  linkMessage.textContent = "Linked! New finished climbs from the other computer: " + newClimbs + ".";
  linkMessage.scrollIntoView(); // redrawing the table can move the page
});

// Hide the old code when you leave the Account screen, because it goes out of date.
document.getElementById("account-back").addEventListener("click", function () {
  codeText.style.display = "none";
  codeMessage.textContent = "";
  linkCodeBox.value = "";
  linkMessage.textContent = "";
});
