// settings.js: the Settings screen. It shows every key and what it does.
// The list of keys lives here as data. (In step 23 the game will read its
// keys from this list, so changing a key here changes it everywhere.)

// Every key in the game: what it does ("action") and which key it is ("key").
// "key" is written the way the browser names it in event.key.
const keyBindings = [
  { action: "Pick up left hand", key: "1" },
  { action: "Pick up right hand", key: "2" },
  { action: "Pick up left foot", key: "3" },
  { action: "Pick up right foot", key: "4" },
  { action: "Rest", key: "r" },
  { action: "Reset player", key: "x" },
  { action: "Save checkpoint (practice mode)", key: "t" },
  { action: "Menu", key: "m" },
  { action: "Fullscreen on / off", key: "f" },
  { action: "Get your mouse back", key: "Escape" }
];

// How a key looks on the screen: "r" shows as "R", "Escape" as "Esc".
function keyName(key) {
  if (key === "Escape") {
    return "Esc";
  }
  return key.toUpperCase();
}

const settingsScreen = document.getElementById("settings-screen");
const keyTable = document.getElementById("key-table");

// Fill in the key table from keyBindings, then show the Settings screen.
function showSettings() {
  keyTable.innerHTML = ""; // clear the old rows

  // The heading row.
  const headingRow = document.createElement("tr");
  for (const heading of ["Action", "Key"]) {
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
    keyCell.textContent = keyName(binding.key);
    row.appendChild(actionCell);
    row.appendChild(keyCell);
    keyTable.appendChild(row);
  }

  settingsScreen.style.display = "block";
}

document.getElementById("settings-button").addEventListener("click", showSettings);
document.getElementById("settings-back").addEventListener("click", function () {
  settingsScreen.style.display = "none";
});

// Share these with the other files (step 23 will use keyBindings).
export { keyBindings, showSettings };
