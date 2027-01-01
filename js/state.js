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
import { pinball } from "../routes/route-w2-pinball.js";
import { coolDown } from "../routes/route-w2-cool-down.js";
import { slowDance } from "../routes/route-w2-slow-dance.js";
import { tallWall20 } from "../routes/route-w3-tall-20.js";
import { tallWall25 } from "../routes/route-w3-tall-25.js";
import { tallWall30 } from "../routes/route-w3-tall-30.js";
import { sidewinder } from "../routes/route-w3-sidewinder.js";
import { longHaul } from "../routes/route-w3-long-haul.js";
import { longStroll } from "../routes/route-w3-long-stroll.js";
import { stairMaster } from "../routes/route-w3-stair-master.js";
import { switchback } from "../routes/route-w3-switchback.js";
import { skyline } from "../routes/route-w3-skyline.js";
import { nightShift } from "../routes/route-w3-night-shift.js";
import { frontPorch } from "../routes/route-w4-front-porch.js";
import { picnic } from "../routes/route-w4-picnic.js";
import { drifter } from "../routes/route-w4-drifter.js";
import { zigzag } from "../routes/route-w4-zigzag.js";
import { crabWalk } from "../routes/route-w4-crab-walk.js";
import { crosswind } from "../routes/route-w4-crosswind.js";
import { hermitCrab } from "../routes/route-w4-hermit-crab.js";
import { coldFeet } from "../routes/route-w4-cold-feet.js";
import { tightrope } from "../routes/route-w4-tightrope.js";
import { batCave } from "../routes/route-w4-bat-cave.js";
import { undertow } from "../routes/route-w4-undertow.js";
import { moonwalk } from "../routes/route-w4-moonwalk.js";
import { buriedTreasure } from "../routes/route-w5-buried-treasure.js";
import { shipwreck } from "../routes/route-w5-shipwreck.js";
import { sandbar } from "../routes/route-w5-sandbar.js";
import { lowTide } from "../routes/route-w5-low-tide.js";
import { driftwood } from "../routes/route-w5-driftwood.js";
import { palmTree } from "../routes/route-w5-palm-tree.js";
import { coconut } from "../routes/route-w5-coconut.js";
import { riptide } from "../routes/route-w5-riptide.js";
import { kraken } from "../routes/route-w5-kraken.js";
import { lighthouse } from "../routes/route-w5-lighthouse.js";
import { messageInABottle } from "../routes/route-w5-message-in-a-bottle.js";
import { beachcomber } from "../routes/route-w5-beachcomber.js";

// Every route in the game. The menu shows one card for each.
// New routes get imported above and added to this list.
export const allRoutes = [
  // World 1 (in order of their grading scores; five of them are from step 58)
  warmUpWall, firstSteps, edgeWalk, hornSection, pocketLine, sloperSlab, holdSampler,
  sideStreet, tightSqueeze, underclingRoof, crimpTower,
  // World 2 (in order of their scores; leanBack, halfwayRoof and underdog are from step 58,
  // slowDance, coolDown and pinball came after step 68)
  slowDance, coolDown, angleTest, leanBack, halfwayRoof, slabDance, underdog, caveRoof,
  theProw, pinball,
  // World 3 (in order of their scores; longStroll, stairMaster, switchback and skyline are from step 58,
  // nightShift came after step 68)
  longStroll, tallWall20, sidewinder, nightShift, stairMaster, tallWall25, tallWall30,
  switchback, skyline, longHaul,
  // World 4 (in order of their scores; the first six are from step 67, the hard ones from step 68,
  // hermitCrab came later)
  frontPorch, picnic, drifter, zigzag, crabWalk, hermitCrab, crosswind, coldFeet,
  moonwalk, tightrope, undertow, batCave,
  // World 5 (step 73, in order of their scores)
  sandbar, beachcomber, lowTide, driftwood, palmTree, messageInABottle, coconut,
  lighthouse, buriedTreasure, riptide, shipwreck, kraken
];

export const game = {
  // The route being climbed. It changes when you pick one in the menu.
  route: allRoutes[0],
  // Which rope are you using? "none", "toprope" (step 69) or "lead" (step 70).
  // The game starts on toprope (Amy). The rope buttons in main.js change it.
  rope: "toprope",
  // Is the menu showing? The page starts on the menu.
  isInMenu: true,
  // Is the route maker open? (Step 36, maker.js.)
  isInMaker: false,
  // Are you watching the grader's climber, live or in a replay? (maker.js)
  isWatching: false
};
