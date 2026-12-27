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
import { firstSteps } from "../routes/route-w1-first-steps.js";
import { edgeWalk } from "../routes/route-w1-edge-walk.js";
import { hornSection } from "../routes/route-w1-horn-section.js";
import { sideStreet } from "../routes/route-w1-side-street.js";
import { tightSqueeze } from "../routes/route-w1-tight-squeeze.js";
import { angleTest } from "../routes/route-angle-test.js";
import { slabDance } from "../routes/route-w2-slab-dance.js";
import { theProw } from "../routes/route-w2-the-prow.js";
import { caveRoof } from "../routes/route-w2-cave-roof.js";
import { leanBack } from "../routes/route-w2-lean-back.js";
import { halfwayRoof } from "../routes/route-w2-halfway-roof.js";
import { underdog } from "../routes/route-w2-underdog.js";
import { tallWall20 } from "../routes/route-w3-tall-20.js";
import { tallWall25 } from "../routes/route-w3-tall-25.js";
import { tallWall30 } from "../routes/route-w3-tall-30.js";
import { sidewinder } from "../routes/route-w3-sidewinder.js";
import { longHaul } from "../routes/route-w3-long-haul.js";
import { longStroll } from "../routes/route-w3-long-stroll.js";
import { stairMaster } from "../routes/route-w3-stair-master.js";
import { switchback } from "../routes/route-w3-switchback.js";
import { skyline } from "../routes/route-w3-skyline.js";

// Every route in the game. The menu shows one card for each.
// New routes get imported above and added to this list.
export const allRoutes = [
  // World 1 (in order of their grading scores; five of them are from step 58)
  warmUpWall, firstSteps, hornSection, edgeWalk, holdSampler, pocketLine,
  sloperSlab, underclingRoof, sideStreet, tightSqueeze, crimpTower,
  // World 2 (in order of their scores; leanBack, halfwayRoof and underdog are from step 58)
  angleTest, leanBack, slabDance, halfwayRoof, theProw, underdog, caveRoof,
  // World 3 (in order of their scores; longStroll, stairMaster, switchback and skyline are from step 58)
  longStroll, tallWall20, sidewinder, stairMaster, tallWall25,
  tallWall30, switchback, longHaul, skyline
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
