// state.js: values that more than one file needs to read AND change.
// A file can't change a "let" variable that lives in another file, so these
// live together in one object, "game". Any file can import it and write
// things like game.route = someRoute, and every other file sees the change.

// Load the route data for each route.
import { warmUpWall } from "../routes/route-5-6.js";
import { holdSampler } from "../routes/route-5-7.js";
import { sloperSlab } from "../routes/route-5-8.js";
import { pocketLine } from "../routes/route-5-9.js";
import { underclingRoof } from "../routes/route-5-10.js";
import { crimpTower } from "../routes/route-5-12.js";
import { angleTest } from "../routes/route-angle-test.js";
import { slabDance } from "../routes/route-w2-slab-dance.js";
import { theProw } from "../routes/route-w2-the-prow.js";
import { caveRoof } from "../routes/route-w2-cave-roof.js";
import { tallWall20 } from "../routes/route-w3-tall-20.js";
import { tallWall25 } from "../routes/route-w3-tall-25.js";
import { tallWall30 } from "../routes/route-w3-tall-30.js";
import { sidewinder } from "../routes/route-w3-sidewinder.js";
import { longHaul } from "../routes/route-w3-long-haul.js";

// Every route in the game. The menu shows one card for each.
// New routes get imported above and added to this list.
export const allRoutes = [
  warmUpWall, holdSampler, pocketLine, sloperSlab, underclingRoof, crimpTower, // World 1
  angleTest, slabDance, theProw, caveRoof,                                     // World 2
  tallWall20, sidewinder, tallWall25, tallWall30, longHaul                     // World 3 (steps 53 and 56)
];

export const game = {
  // The route being climbed. It changes when you pick one in the menu.
  route: allRoutes[0],
  // Is practice mode on? (The practice checkbox in main.js changes it.)
  practiceMode: false,
  // Is the menu showing? The page starts on the menu.
  isInMenu: true,
  // Is the route maker open? (Step 36, maker.js.)
  isInMaker: false,
  // Are you watching the grader's climber, live or in a replay? (maker.js)
  isWatching: false
};
