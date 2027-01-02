// grader.js: grades a climb with Amy's formula.
//
//   score = stamina used + 20 x (10 - average position) + angle points
//           + height points + angle change points + red move points
//           - hold quality points
//
// The angle points are 1 for each degree of overhang, or -3 for each degree of
// slab (see anglePointsFor).
// On a climb longer than 14 m, the stamina counts less (see staminaForGrade).
// A climb taller than 15 m gets height points (see heightPointsFor).
// Every time the wall's angle changes on the way up adds 5 points (see
// angleChangePointsFor).
// Every move that turns the climber red adds 15 points (see redMovePointsFor).
// Good holds make the grade lower: 10 to 30 points off (see holdQualityPointsFor).
//
// To know the stamina and the positions, someone has to climb it. So a "test
// climber" looks for the way to the finish that uses the least stamina. It uses
// the game's own rules (main.js hands them over with setUpGrader), so if you
// change a rule, the grades change with it.
//
// The search works like this. A "position" is which hold each limb is on.
// Start with the start position. Again and again, take the position that is
// cheapest to get to, and look at every position one move away from it. The
// first time a hand is on the finish, that was the cheapest way up.
// (This is called Dijkstra's algorithm.)

import { game } from "./state.js";
import { findHold, holdExtraCost, isFree, freeSpotId, wallSpotFor } from "./holds.js";
import { reachBetween } from "./wall.js";
import {
  climber, limbNames, limbMarkers, body, liveBodySpot, findBodySpot, freeLimbSpot,
  limbsNotOverstretched, limbJoinHeight, maxLimbStretch, stretchToward, keepFromCrossing,
  keepBodySpotsIn, stretchPairToward, updateClimber
} from "./climber.js";

const secondsPerMove = 2.5;     // the test climber takes this long for each move (Amy: was 3)
const fullLength = 14;          // meters of a climb that count fully for the grade
const extraLengthCounts = 1 / 2; // each meter after that counts as half (Amy)
const metersPerJump = 15;       // one jump for every 15 meters of the climb (Amy)
const pointsPerOverhangDegree = 1; // the score goes up this much for each degree of overhang (Amy: was 3)
const pointsPerSlabDegree = 3;     // and down this much for each degree of slab
const pointsPerAngleChange = 5;    // the score goes up this much each time the wall's angle changes (Amy)
const pointsPerRedMove = 15;       // and this much for each move where the climber goes red (Amy)
const dragSteps = 50;              // to look for red, a move is cut into this many small steps
const shortestRed = 1 / 10;        // red for less of the move than this is too quick to see, so it doesn't count (Amy)
// Hold quality (Amy): how many points come off for the holds the hands use.
const pointsOffForCrimps = 10;     // the least that ever comes off
const pointsOffForJugs = 30;       // the most that ever comes off
const jugQuality = 6;              // how good a normal jug is for a hand (a crimp is 0)
// Height points (Amy): what each meter adds to the score, from this height up.
const heightSteps = [
  { from: 15, to: 20, pointsPerMeter: 1 },
  { from: 20, to: 25, pointsPerMeter: 2 },
  { from: 25, to: 30, pointsPerMeter: 6 },
  { from: 30, to: 55, pointsPerMeter: 10 },
  { from: 55, to: Infinity, pointsPerMeter: 8 } // only a secret climb may be this tall
];
const grabGap = 0.3;            // a cube this close to a hold grabs it (the same as in the game)
const farthestHold = 2.2;       // holds farther than this from the body are never in reach
const longestSearch = 120000;   // milliseconds: after 2 minutes the test climber gives up
const longestLongGrade = 600000; // but a long grade gets 10 minutes
const wallSpotGap = 0.3;        // long grade: the bare wall spots for feet are this far apart
const farthestFoot = 1.8;       // and never farther than this from the body
const finishPull = 20;          // long grade: how much stamina 1 meter still to go counts for
const sliceTime = 40;           // milliseconds of searching before the page gets a turn
const showEvery = 500;          // live view: show a position after every so many milliseconds

// Every grade, with the score where the NEXT grade starts. These are Amy's
// numbers. She split 300 to 400 between 5.6, 5.7 and 5.8, and the grader uses
// three equal parts. Under 300, every grade is 50 points, and 5.0 is everything
// under 50. (Short climbs and slabs can even have a score below 0.)
const gradeBands = [
  { grade: "5.0", below: 50 },
  { grade: "5.1", below: 100 },
  { grade: "5.2", below: 150 },
  { grade: "5.3", below: 200 },
  { grade: "5.4", below: 250 },
  { grade: "5.5", below: 300 },
  { grade: "5.6", below: 334 },
  { grade: "5.7", below: 367 },
  { grade: "5.8", below: 400 },
  { grade: "5.9", below: 450 },
  { grade: "5.10", below: 500 },
  { grade: "5.11", below: 550 },
  { grade: "5.12", below: 600 },
  { grade: "5.13", below: 700 },
  { grade: "5.14", below: 800 },
  { grade: "5.15", below: Infinity } // 800 and up
];

function gradeForScore(score) {
  return gradeBands.find(function (band) {
    return score < band.below;
  }).grade;
}

// The rules that live in main.js. main.js calls setUpGrader once.
let rules = null;
function setUpGrader(mainRules) {
  rules = mainRules;
}

// --- Positions ---
// A position is saved as one piece of text, like "h3|h4|h1|h2" (left hand,
// right hand, left foot, right foot), so it can be a key in a Map.

function positionOf(limbHolds) {
  return limbNames.map(function (limb) {
    return limbHolds[limb];
  }).join("|");
}

// Put the climber's data in a position, so the game's rules can check it.
function putClimberIn(position) {
  const holdIds = position.split("|");
  limbNames.forEach(function (limb, index) {
    climber[limb] = holdIds[index];
  });
}

// The climber as the game left it, to put back after each slice of searching.
function saveClimber() {
  const saved = {
    holds: Object.assign({}, climber),
    body: body.position.clone(),
    liveSpot: { x: liveBodySpot.x, y: liveBodySpot.y },
    markers: {}
  };
  for (const limb of limbNames) {
    saved.markers[limb] = limbMarkers[limb].position.clone();
  }
  return saved;
}

function putClimberBack(saved) {
  keepBodySpotsIn(null); // the game works them out itself again
  Object.assign(climber, saved.holds);
  body.position.copy(saved.body);
  liveBodySpot.x = saved.liveSpot.x;
  liveBodySpot.y = saved.liveSpot.y;
  for (const limb of limbNames) {
    limbMarkers[limb].position.copy(saved.markers[limb]);
  }
}

// Limbs that let go hang from the body, so their spots follow the body
// (the same thing updateClimber does).
function hangFreeLimbs() {
  if (limbNames.some(function (limb) { return isFree(climber[limb]); }) === false) {
    return; // every limb is on the wall
  }
  const bodySpot = findBodySpot(climber);
  for (const limb of limbNames) {
    if (isFree(climber[limb])) {
      const spot = freeLimbSpot(limb, bodySpot);
      climber[limb] = freeSpotId(spot.x, spot.y);
    }
  }
}

// --- Counting jumps (Amy) ---

// How many jumps may the test climber use on this climb? One for every 15 m,
// rounded up like the rests are: up to 15 m gives 1, up to 30 m gives 2.
function maxJumps() {
  return Math.ceil(rules.climbLength() / metersPerJump);
}

// A position and the jumps used so far in one piece of text: "1/h3|h4|h1|h2".
function keyFor(position, jumpsUsed) {
  return jumpsUsed + "/" + position;
}

// Just the position from that text: everything after the "/".
function positionIn(key) {
  return key.slice(key.indexOf("/") + 1);
}

// --- The search ---

// Find the cheapest way up game.route. Gives back a promise of:
//   { positions: [...], stamina: 218.5 }  the way up, or
//   { positions: null, ranOutOfTime, stuck }  no way up found (see whereStuck), or
//   null                                  isCancelled() said stop.
// "known" is everything worked out so far, so a second search can use it again:
//   facts       about each position (see factsAbout)
//   bodySpots   where the body is in each position (see findBodySpot)
//   reachable   can the limbs reach all four holds of a position? true or false
//   moves       the normal moves you can make from each position
//   handPairs   every pair of holds your hands can get to without special moves
// "moveKind" says which moves it may use:
//   "normal"   one limb to another hold
//   "special"  also jumps and cutting both feet
//   "every"    also everything in lookAtEveryMove (only for a long grade)
// Jumps are limited (see maxJumps), so the search also counts them. Each thing it
// remembers belongs to a position AND the jumps used to get there, like "1/h3|h4|h1|h2"
// (see keyFor). Getting somewhere with 1 jump used isn't as good as with 0, even if
// it's cheaper: you may need that jump higher up.
// "clock" is an object like { timeLeft: 120000, timeUsed: 0, ... }, in
// milliseconds (see workOutGrade).
async function findWayUp(known, moveKind, clock, isCancelled) {
  const facts = known.facts;
  const jumpLimit = maxJumps();
  // (The keys in these four are from keyFor.)
  const costs = new Map();       // the cheapest cost to get to each position so far
  const cameFrom = new Map();    // the key of the position before it on that way
  const moveCounts = new Map();  // how many moves that took
  const finished = new Set();    // positions we're done with

  // The to-do list. Every cost is a multiple of 0.5, so there's one list for
  // each cost: toDo[0] costs 0, toDo[1] costs 0.5, toDo[2] costs 1...
  const toDo = [];
  let placeNow = 0; // which list we're at

  // With every move there are far too many positions to try them all. So then the
  // ones closer to the finish go first: every meter still to go counts as extra
  // stamina. The way up it finds is a good one, but maybe not the very cheapest.
  function distanceCost(position) {
    if (moveKind !== "every") {
      return 0;
    }
    const [leftHand, rightHand] = position.split("|").map(findHold);
    const metersToGo = Math.min(
      Math.hypot(leftHand.x - finish.x, leftHand.y - finish.y),
      Math.hypot(rightHand.x - finish.x, rightHand.y - finish.y)
    );
    return metersToGo * finishPull;
  }
  const finish = game.route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  const wallSpots = moveKind === "every" ? wallSpotsForFeet() : [];

  // Have we been in this position already, with this many jumps or fewer? The
  // cheapest ways go first, so that way was cheaper (or the same) too.
  function isDone(position, jumpsUsed) {
    for (let jumps = 0; jumps <= jumpsUsed; jumps = jumps + 1) {
      if (finished.has(keyFor(position, jumps))) {
        return true;
      }
    }
    return false;
  }

  function addToDo(position, jumpsUsed, cost) {
    // (Never before the list we're at now, or it would be missed.)
    const place = Math.max(placeNow, Math.round((cost + distanceCost(position)) * 2));
    if (toDo[place] === undefined) {
      toDo[place] = [];
    }
    toDo[place].push({ position: position, jumpsUsed: jumpsUsed });
  }

  // Everything about the position the climber is in now, worked out only once.
  function factsAbout(position) {
    if (facts.has(position) === false) {
      const bodySpot = findBodySpot(climber);
      facts.set(position, {
        bodySpot: bodySpot,
        score: rules.restScore(climber),
        extraDrain: rules.positionDrain().extra,
        wallAngle: rules.wallDegreesAt(bodySpot),
        isAtFinish: rules.handOnFinish(),
        holdsOn: rules.positionTooLow(climber) === false && rules.limbsOnRealHolds(climber) > 1
      });
    }
    return facts.get(position);
  }

  // Look at every position one move away from this one.
  function lookAround(position, jumpsUsed) {
    putClimberIn(position);
    const here = factsAbout(position);
    const key = keyFor(position, jumpsUsed);
    const cost = costs.get(key);
    const moveCount = moveCounts.get(key);
    // The drain: the normal drain goes up as time passes, like in the game.
    const normalDrain = 1 + Math.floor(moveCount * secondsPerMove / rules.drainSpeedUpSeconds);
    const drained = Math.max(0, normalDrain + here.extraDrain) * secondsPerMove;

    // Is this a cheaper way to that position than we knew? Then remember it.
    // (A normal move leaves out nextJumpsUsed, so the count stays the same.)
    function remember(nextPosition, moveCost, nextJumpsUsed = jumpsUsed) {
      const nextCost = cost + drained + moveCost;
      const nextKey = keyFor(nextPosition, nextJumpsUsed);
      if (isDone(nextPosition, nextJumpsUsed) || (costs.has(nextKey) && costs.get(nextKey) <= nextCost)) {
        return;
      }
      putClimberIn(nextPosition);
      const next = factsAbout(nextPosition);
      putClimberIn(position);
      if (next.isAtFinish === false && next.holdsOn === false) {
        return; // you'd fall
      }
      costs.set(nextKey, nextCost);
      cameFrom.set(nextKey, key);
      moveCounts.set(nextKey, moveCount + 1);
      addToDo(nextPosition, nextJumpsUsed, nextCost);
    }
    function rememberJump(nextPosition, moveCost) {
      remember(nextPosition, moveCost, jumpsUsed + 1);
    }

    if (known.moves.has(position) === false) {
      known.moves.set(position, movesFrom(position, here, known.reachable));
    }
    for (const move of known.moves.get(position)) {
      remember(move.nextPosition, move.cost);
    }
    if (moveKind === "every") {
      lookAtEveryMove(position, here, wallSpots, known.reachable, remember);
    }
    if (moveKind !== "normal") {
      lookAtLettingGo(here, ["leftFoot", "rightFoot"], remember);
      if (jumpsUsed < jumpLimit) {
        lookAtJumps(here, known.handPairs, wallSpots, rememberJump);
      }
    } else {
      known.handPairs.add(climber.leftHand + "|" + climber.rightHand);
    }
  }

  const start = positionOf(game.route.startPositions);
  costs.set(keyFor(start, 0), 0);
  moveCounts.set(keyFor(start, 0), 0);
  addToDo(start, 0, 0);

  let saved = saveClimber();
  keepBodySpotsIn(known.bodySpots);
  let sliceStart = performance.now();
  while (placeNow < toDo.length) {
    const list = toDo[placeNow] || [];
    // (The list can get longer while we go through it.)
    for (let i = 0; i < list.length; i = i + 1) {
      const position = list[i].position;
      const jumpsUsed = list[i].jumpsUsed;
      if (isDone(position, jumpsUsed)) {
        continue; // we already got here a cheaper way
      }
      const key = keyFor(position, jumpsUsed);
      finished.add(key);

      if (facts.has(position) && facts.get(position).isAtFinish) {
        putClimberBack(saved);
        return { positions: wayTo(key, cameFrom), stamina: costs.get(key) };
      }
      lookAround(position, jumpsUsed);

      // Let the page draw and hear clicks now and then, or it would freeze.
      // Only the time spent searching counts, so if the browser puts the tab to
      // sleep for a while, the clock stops too.
      const timeSpent = performance.now() - sliceStart;
      if (timeSpent > sliceTime) {
        clock.timeLeft = clock.timeLeft - timeSpent;
        clock.timeUsed = clock.timeUsed + timeSpent;
        clock.showTime(Math.floor(clock.timeUsed / 1000));
        putClimberBack(saved);
        if (performance.now() >= clock.nextShow) {
          // The live view (Amy): the page draws the climber in this position.
          clock.nextShow = performance.now() + showEvery;
          putClimberIn(position);
          updateClimber();
          clock.whenShown();
        }
        await letThePageWork();
        if (isCancelled()) {
          return null;
        }
        if (clock.timeLeft <= 0) {
          return { positions: null, ranOutOfTime: true, stuck: whereStuck(costs, facts) };
        }
        saved = saveClimber();
        keepBodySpotsIn(known.bodySpots);
        sliceStart = performance.now();
      }
    }
    placeNow = placeNow + 1;
  }
  putClimberBack(saved);
  return { positions: null, ranOutOfTime: false, stuck: whereStuck(costs, facts) };
}

// Give the page a turn, and come back right after it. setTimeout would be the
// simple way, but in a tab you aren't looking at, browsers only let it come back
// about once a second. A message we send to ourselves isn't slowed down like that.
const pageTurn = new MessageChannel();
function letThePageWork() {
  return new Promise(function (resolve) {
    pageTurn.port1.onmessage = resolve;
    pageTurn.port2.postMessage("");
  });
}

// Follow cameFrom back from the finish to the start.
function wayTo(key, cameFrom) {
  const keys = [key];
  while (cameFrom.has(keys[0])) {
    keys.unshift(cameFrom.get(keys[0])); // unshift = add at the front
  }
  return keys.map(positionIn);
}

// --- Where did it get stuck? (Amy's Show problem button) ---
const mostStuckTries = 200; // look at no more than this many positions

// No way up: which position got a hand closest to the finish, and which hold
// should have come next? "costs" has every position the test climber got to.
// Gives back { position: "h9|h8|h5|h5", holdId: "h10", reason: "..." }.
function whereStuck(costs, facts) {
  const finish = game.route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  function distanceToFinish(hold) {
    if (hold.kind === "wall" || hold.kind === "free") {
      return Infinity; // a hand that isn't on a hold doesn't count
    }
    return Math.hypot(hold.x - finish.x, hold.y - finish.y);
  }

  // The closest a hand got, every position where a hand got that close, and
  // every hold a hand was on.
  let closest = Infinity;
  let closestHand = null; // the hold that hand was on
  let positions = [];
  const heldIds = new Set();
  for (const position of new Set([...costs.keys()].map(positionIn))) { // (a Set skips doubles)
    if (facts.has(position) && facts.get(position).isAtFinish) {
      continue; // (when time runs out, it can be one move away from the finish)
    }
    const hands = position.split("|").slice(0, 2).map(findHold);
    for (const hand of hands) {
      heldIds.add(hand.id.split(" ")[0]); // "h3 left" is a part of h3
    }
    const hand = distanceToFinish(hands[0]) < distanceToFinish(hands[1]) ? hands[0] : hands[1];
    if (distanceToFinish(hand) < closest - 0.001) {
      closest = distanceToFinish(hand);
      closestHand = hand;
      positions = [];
    }
    if (distanceToFinish(hand) < closest + 0.001) {
      positions.push(position);
    }
  }

  // The next hold: the one closest to that hand, out of the holds that are closer
  // to the finish and were never held. (Not the ones a hand always slips off.)
  let next = finish;
  for (const hold of game.route.holds) {
    if (heldIds.has(hold.id) || rules.canCatch(hold) === false || distanceToFinish(hold) >= closest) {
      continue;
    }
    if (Math.hypot(hold.x - closestHand.x, hold.y - closestHand.y) < Math.hypot(next.x - closestHand.x, next.y - closestHand.y)) {
      next = hold;
    }
  }

  // Of those positions, take the one where a hand gets the furthest with that move
  // (see whyNoHand). If it's the same, the one with the body closest to the hold.
  function bodyDistance(position) {
    const bodySpot = facts.get(position).bodySpot;
    return Math.hypot(bodySpot.x - next.x, bodySpot.y - next.y);
  }
  const before = saveClimber();
  const distances = new Map(positions.map(function (position) {
    return [position, bodyDistance(position)];
  }));
  positions.sort(function (a, b) {
    return distances.get(a) - distances.get(b);
  });
  let best = null;
  for (const position of positions.slice(0, mostStuckTries)) {
    for (const hand of ["leftHand", "rightHand"]) {
      const problem = whyNoHand(position, hand, findHold(next.id));
      if (best === null || problem.howFar > best.howFar) {
        best = { position: position, holdId: next.id, reason: problem.reason, howFar: problem.howFar };
      }
    }
  }
  putClimberBack(before);
  return { position: best.position, holdId: best.holdId, reason: best.reason };
}

// Why can't this hand go to that hold? The checks are in the same order as in
// canMove, and howFar says how many of them went well.
function whyNoHand(position, hand, hold) {
  putClimberIn(position);
  updateClimber(); // the other cubes and the body go where they belong
  const cube = limbMarkers[hand].position;
  cube.set(hold.x, hold.y, 0.35);
  stretchToward(hand, cube, true);
  if (Math.hypot(cube.x - hold.x, cube.y - hold.y) > grabGap) {
    return { howFar: 0, reason: "out of reach" };
  }
  const problem = rules.whyMoveFails([{ limb: hand, hold: hold }]);
  if (problem !== "") {
    return { howFar: 1, reason: problem };
  }
  if (rules.restScore(climber, [hand]) < rules.fallScore) {
    return { howFar: 2, reason: "slips off while reaching" };
  }
  climber[hand] = hold.id;
  hangFreeLimbs();
  if (rules.positionTooLow(climber) || rules.limbsOnRealHolds(climber) < 2) {
    return { howFar: 3, reason: "can touch it, but can't hold on" };
  }
  return { howFar: 2, reason: "slips off on the way" };
}

// --- Normal moves: one limb to another hold ---

// Every move you can make from the position the climber is in, as a list like
// [{ nextPosition: "h5|h4|h1|h2", cost: 4 }, ...].
function movesFrom(position, here, reachable) {
  const moves = [];
  for (const limb of limbNames) {
    const oldId = climber[limb];
    const oldHold = findHold(oldId);
    for (const routeHold of game.route.holds) {
      const hold = findHold(routeHold.id);
      const isTooFar = Math.abs(hold.x - here.bodySpot.x) > farthestHold ||
                       Math.abs(hold.y - here.bodySpot.y) > farthestHold;
      if (hold.id === oldId || isTooFar) {
        continue;
      }

      // The quick checks first: crossing, and feet too high or too far apart.
      const cube = { x: hold.x, y: hold.y };
      keepFromCrossing(limb, cube); // pulls the cube back if it would cross too far
      if (Math.abs(cube.x - hold.x) > grabGap) {
        continue;
      }
      climber[limb] = hold.id;
      if (rules.feetAreLowEnough(climber) === false || rules.feetTooFarApart(climber)) {
        putClimberIn(position);
        continue;
      }

      // Then: can the four limbs reach these four holds at all?
      hangFreeLimbs();
      const nextPosition = positionOf(climber);
      if (reachable.has(nextPosition) === false) {
        reachable.set(nextPosition, limbsNotOverstretched(climber));
      }
      putClimberIn(position);
      if (reachable.get(nextPosition) && canMove(limb, oldHold, hold)) {
        moves.push({ nextPosition: nextPosition, cost: rules.moveCost(limb, hold) });
      }
    }
  }
  return moves;
}

// Would dragging this limb to this hold work? Moves the limb's cube like the
// mouse would, and asks the game's rules.
function canMove(limb, oldHold, hold) {
  const cube = limbMarkers[limb].position;
  cube.set(hold.x, hold.y, 0.35);
  stretchToward(limb, cube, true); // pulls the cube back if it can't go that far
  // The bare wall can't be grabbed from a bit away, so there the cube has to get
  // exactly to the spot.
  const gap = hold.kind === "wall" ? 0.001 : grabGap;
  if (Math.hypot(cube.x - hold.x, cube.y - hold.y) > gap) {
    return false;
  }
  // If the cube can't get all the way there, another hold can be closer. Then the
  // limb would grab that one, just like in the game.
  if (hold.kind !== "wall") {
    const grabbed = rules.findClosestHold(cube.x, cube.y);
    if (grabbed === null || grabbed.id !== hold.id) {
      return false;
    }
  }
  if (rules.whyMoveFails([{ limb: limb, hold: hold }]) !== "") {
    return false;
  }
  // Can you hang on with the limb in the air, at the end and halfway there?
  // (stretchToward also moves liveBodySpot, which restScore uses.)
  if (rules.restScore(climber, [limb]) < rules.fallScore) {
    return false;
  }
  cube.set((oldHold.x + hold.x) / 2, (oldHold.y + hold.y) / 2, 0.35);
  stretchToward(limb, cube, true);
  return rules.restScore(climber, [limb]) >= rules.fallScore;
}

// --- Special moves (Amy): only when there's no way up without them ---

// Letting go with these limbs, like the L key: both feet on an overhang is
// cutting feet.
function lookAtLettingGo(here, limbs, remember) {
  if (limbs.every(function (limb) { return isFree(climber[limb]); })) {
    return; // they're off already
  }
  // The rules for letting go look at where the body is right now.
  liveBodySpot.x = here.bodySpot.x;
  liveBodySpot.y = here.bodySpot.y;
  if (rules.whyCantLetGo(limbs) !== "") {
    return;
  }
  const position = positionOf(climber);
  for (const limb of limbs) {
    climber[limb] = freeSpotId(here.bodySpot.x, here.bodySpot.y);
  }
  hangFreeLimbs();
  const nextPosition = positionOf(climber);
  putClimberIn(position);
  remember(nextPosition, 0); // letting go is free, but hanging there drains a lot
}

// Jumping, like the J key. The body flies straight up, a hand catches a hold,
// and the body swings in under it. The other hand catches a hold from there (or
// the same one). The feet land where they hang: on a hold, or on the bare wall.
// (Bad luck isn't counted: the test climber never slips off a catch.)
// It only jumps when all four limbs are on real holds (or, for a long grade, on
// wallSpots). If it could jump off any bit of bare wall, there would be new places
// to land forever. And it only jumps to places its hands can't get to normally
// (they aren't in handPairs).
function lookAtJumps(here, handPairs, wallSpots, remember) {
  if (here.score < rules.lowestJumpScore) {
    return; // the position is too low to jump from (Amy)
  }
  const isOnHolds = limbNames.every(function (limb) {
    const hold = findHold(climber[limb]);
    const isOnWallSpot = wallSpots.some(function (spot) { return spot.id === hold.id; });
    return isOnWallSpot || (hold.kind !== "wall" && hold.kind !== "free");
  });
  if (isOnHolds === false) {
    return;
  }
  const position = positionOf(climber);
  const start = here.bodySpot;
  const jumpHeight = rules.jumpHeightFor(here.score); // a better position jumps higher (step 63)
  // Where each limb hangs, compared to the body.
  const offsets = {};
  for (const limb of limbNames) {
    const hold = findHold(climber[limb]);
    offsets[limb] = { x: hold.x - start.x, y: hold.y - start.y };
  }

  for (const hand of ["leftHand", "rightHand"]) {
    const otherHand = hand === "leftHand" ? "rightHand" : "leftHand";
    for (const routeHold of game.route.holds) {
      const hold = findHold(routeHold.id);
      if (hold.id === climber[hand] || rules.canCatch(hold) === false || reachesInFlight(hand, hold, start, jumpHeight) === false) {
        continue;
      }
      const catchCost = rules.jumpCost + holdExtraCost[hold.type];

      climber[hand] = hold.id;
      const hangSpot = rules.hangSpotFor([hand], start);
      if (hold.kind === "finish") {
        // One hand on the finish is enough.
        landTheRest([hand], hangSpot, offsets);
        const finishPosition = positionOf(climber);
        putClimberIn(position);
        remember(finishPosition, catchCost);
        continue;
      }
      putClimberIn(position);

      // Now the other hand.
      for (const otherRouteHold of game.route.holds) {
        const otherHold = findHold(otherRouteHold.id);
        if (rules.canCatch(otherHold) === false || reaches(otherHand, otherHold, hangSpot) === false) {
          continue;
        }
        climber[hand] = hold.id;
        climber[otherHand] = otherHold.id;
        if (handPairs.has(climber.leftHand + "|" + climber.rightHand)) {
          putClimberIn(position);
          continue;
        }
        landTheRest([hand, otherHand], rules.hangSpotFor([hand, otherHand], hangSpot), offsets);
        const nextPosition = positionOf(climber);
        putClimberIn(position);
        remember(nextPosition, catchCost + holdExtraCost[otherHold.type]);
      }
    }
  }
}

// Can this limb reach the hold from a body at bodySpot?
function reaches(limb, hold, bodySpot) {
  const joinY = bodySpot.y + limbJoinHeight[limb];
  return reachBetween(hold.x, hold.y, bodySpot.x, joinY) <= maxLimbStretch[limb];
}

// Can this hand reach the hold at some moment of the jump? Tries 9 heights,
// from where the body starts up to the top of the jump.
function reachesInFlight(hand, hold, start, jumpHeight) {
  const tries = 8;
  for (let i = 0; i <= tries; i = i + 1) {
    if (reaches(hand, hold, { x: start.x, y: start.y + jumpHeight * i / tries })) {
      return true;
    }
  }
  return false;
}

// After a jump: every limb that caught nothing lands where it hangs from the body.
function landTheRest(caughtHands, bodySpot, offsets) {
  for (const limb of limbNames) {
    if (caughtHands.includes(limb) === false) {
      climber[limb] = rules.landingSpotFor(limb, { x: bodySpot.x + offsets[limb].x, y: bodySpot.y + offsets[limb].y });
    }
  }
}

// --- Every other move the game allows: only for a long grade (Amy) ---

function lookAtEveryMove(position, here, wallSpots, reachable, remember) {
  // Letting go with just one foot, or with one or both hands (on a steep slab).
  for (const limbs of [["leftFoot"], ["rightFoot"], ["leftHand"], ["rightHand"], ["leftHand", "rightHand"]]) {
    lookAtLettingGo(here, limbs, remember);
  }
  lookAtWallSpots(position, here, wallSpots, reachable, remember);
  lookAtPairs(position, here, reachable, remember);
}

// The bare wall has endless places for a foot, so we only try spots on a grid.
// Makes the list of all of them, from the floor up to the highest hold.
function wallSpotsForFeet() {
  const xs = game.route.holds.map(function (hold) { return hold.x; });
  const ys = game.route.holds.map(function (hold) { return hold.y; });
  const firstColumn = Math.floor((Math.min(...xs) - 1) / wallSpotGap);
  const lastColumn = Math.ceil((Math.max(...xs) + 1) / wallSpotGap);
  const lastRow = Math.ceil(Math.max(...ys) / wallSpotGap);
  const spots = [];
  for (let column = firstColumn; column <= lastColumn; column = column + 1) {
    for (let row = 1; row <= lastRow; row = row + 1) {
      const spot = wallSpotFor(column * wallSpotGap, row * wallSpotGap);
      // A foot dropped too close to a hold grabs the hold instead.
      if (rules.isBareWall(spot.x, spot.y)) {
        spots.push(spot);
      }
    }
  }
  return spots;
}

// One foot to the bare wall.
function lookAtWallSpots(position, here, wallSpots, reachable, remember) {
  for (const foot of ["leftFoot", "rightFoot"]) {
    const oldHold = findHold(climber[foot]);
    for (const spot of wallSpots) {
      if (Math.hypot(spot.x - here.bodySpot.x, spot.y - here.bodySpot.y) > farthestFoot) {
        continue;
      }
      if (Math.hypot(spot.x - oldHold.x, spot.y - oldHold.y) < wallSpotGap - 0.01) {
        continue; // it would hardly move
      }
      climber[foot] = spot.id;
      const nextPosition = canReachAll(reachable);
      putClimberIn(position);
      if (nextPosition !== null && canMove(foot, oldHold, spot)) {
        remember(nextPosition, rules.moveCost(foot, spot));
      }
    }
  }
}

// Two limbs at once, each to a hold (like Shift and a second limb's key).
function lookAtPairs(position, here, reachable, remember) {
  const holds = game.route.holds.map(function (hold) {
    return findHold(hold.id);
  }).filter(function (hold) {
    return Math.abs(hold.x - here.bodySpot.x) <= farthestHold && Math.abs(hold.y - here.bodySpot.y) <= farthestHold;
  });
  for (let a = 0; a < limbNames.length; a = a + 1) {
    for (let b = a + 1; b < limbNames.length; b = b + 1) {
      const limbA = limbNames[a];
      const limbB = limbNames[b];
      if (isFree(climber[limbA]) || isFree(climber[limbB])) {
        continue;
      }
      for (const holdA of holds) {
        for (const holdB of holds) {
          if (holdA.id === climber[limbA] || holdB.id === climber[limbB]) {
            continue; // that's just one limb
          }
          climber[limbA] = holdA.id;
          climber[limbB] = holdB.id;
          const nextPosition = canReachAll(reachable);
          putClimberIn(position);
          const moves = [{ limb: limbA, hold: holdA }, { limb: limbB, hold: holdB }];
          if (nextPosition !== null && canMovePair(moves)) {
            remember(nextPosition, rules.costOf(moves));
          }
        }
      }
    }
  }
}

// The quick checks: could the climber's limbs all be on these holds? Gives back
// the position, or null if they can't.
function canReachAll(reachable) {
  if (rules.feetAreLowEnough(climber) === false || rules.feetTooFarApart(climber)) {
    return null;
  }
  hangFreeLimbs();
  const position = positionOf(climber);
  if (reachable.has(position) === false) {
    reachable.set(position, limbsNotOverstretched(climber));
  }
  return reachable.get(position) ? position : null;
}

// Would dragging these two limbs together work? Like canMove, but both cubes have
// to get all the way to their holds. (You can pick the second limb up when the
// first one is anywhere, so any gap between the two is possible.)
function canMovePair(moves) {
  const [first, second] = moves;
  if (stretchPairToward(first.limb, first.hold, second.limb, second.hold, true) === false) {
    return false;
  }
  for (const move of moves) {
    limbMarkers[move.limb].position.set(move.hold.x, move.hold.y, 0.35);
  }
  const limbs = [first.limb, second.limb];
  if (rules.restScore(climber, limbs) < rules.fallScore || rules.whyMoveFails(moves) !== "") {
    return false;
  }
  // And when they're both just off their old holds?
  const oldA = findHold(climber[first.limb]);
  const oldB = findHold(climber[second.limb]);
  return stretchPairToward(first.limb, oldA, second.limb, oldB, true) &&
         rules.restScore(climber, limbs) >= rules.fallScore;
}

// --- The grade ---

function average(numbers) {
  let total = 0;
  for (const number of numbers) {
    total = total + number;
  }
  return total / numbers.length;
}

// The stamina part of the score. A long climb uses more stamina even when every
// move is easy, so without this, long easy climbs would get very hard grades.
// Example: a 20 m climb has 6 m extra. They count as 3 m, so the climb counts
// as 17 m, and we use 17/20 of the stamina.
function staminaForGrade(stamina, length) {
  if (length <= fullLength) {
    return stamina; // not a long climb, so all of it counts
  }
  const extraLength = length - fullLength;
  const countedLength = fullLength + extraLength * extraLengthCounts;
  return stamina * countedLength / length;
}

// The angle part of the score, from the climb's average wall angle in degrees
// (below 0 = slab, above 0 = overhang). An overhang already drains more stamina
// and lowers the position score, so its angle only counts a little extra (Amy).
// Example: 25 degrees of overhang add 25 points, and 18 degrees of slab take
// away 54.
function anglePointsFor(averageAngle) {
  if (averageAngle > 0) {
    return averageAngle * pointsPerOverhangDegree;
  }
  return averageAngle * pointsPerSlabDegree; // the angle is below 0, so this is below 0 too
}

// The angle change part of the score. "wallAngles" has the wall's angle in degrees
// at each position on the way up, in order. Count how often an angle is different
// from the one just before it.
// Example: straight, then an overhang, then straight again is 2 changes, so 10 points.
function angleChangePointsFor(wallAngles) {
  let changes = 0;
  for (let i = 1; i < wallAngles.length; i++) {
    if (wallAngles[i] !== wallAngles[i - 1]) {
      changes = changes + 1;
    }
  }
  return changes * pointsPerAngleChange;
}

// Does the climber go red in the move between these two positions? This drags the
// limb in a straight line, one small step at a time, and counts the spots where the
// position score is too low to hold on.
function isRedMove(before, after) {
  const holdsBefore = before.split("|");
  const holdsAfter = after.split("|");
  // Which limbs grabbed a new hold? (A limb that let go isn't dragged anywhere.)
  const movedLimbs = limbNames.filter(function (limb, index) {
    return holdsAfter[index] !== holdsBefore[index] && isFree(holdsAfter[index]) === false;
  });
  if (movedLimbs.length !== 1) {
    return false; // a jump, cutting feet, or two limbs at once: not a normal drag
  }

  const limb = movedLimbs[0];
  const oldHold = findHold(holdsBefore[limbNames.indexOf(limb)]);
  const newHold = findHold(holdsAfter[limbNames.indexOf(limb)]);
  const cube = limbMarkers[limb].position;
  putClimberIn(before);
  let redSpots = 0;
  for (let step = 0; step <= dragSteps; step++) {
    const part = step / dragSteps; // 0 is at the old hold, 1 is at the new hold
    cube.set(
      oldHold.x + (newHold.x - oldHold.x) * part,
      oldHold.y + (newHold.y - oldHold.y) * part,
      0.35
    );
    stretchToward(limb, cube, true); // the body moves along, and restScore uses that
    if (rules.restScore(climber, [limb]) < rules.fallScore) {
      redSpots = redSpots + 1;
    }
  }
  if (Math.hypot(cube.x - newHold.x, cube.y - newHold.y) > grabGap) {
    return false; // the limb can't be dragged that far, so this was a jump
  }
  return redSpots / (dragSteps + 1) >= shortestRed;
}

// The red move part of the score. "positions" is the way up, from start to finish.
// Example: 3 moves where the climber goes red add 45 points.
function redMovePointsFor(positions) {
  let redMoves = 0;
  for (let i = 1; i < positions.length; i++) {
    if (isRedMove(positions[i - 1], positions[i])) {
      redMoves = redMoves + 1;
    }
  }
  return redMoves * pointsPerRedMove;
}

// The hold quality part of the score: how many points come OFF. It takes the average
// of every hold the hands grab on the way up, so a hold both hands use counts twice.
// Example: only jugs (6) is 30 points off, only edges (3) is 20, only crimps (0) is 10.
function holdQualityPointsFor(positions) {
  const qualities = [];
  let holdsBefore = []; // empty, so both start holds count as grabbed
  for (const position of positions) {
    const holdsNow = position.split("|");
    for (const hand of ["leftHand", "rightHand"]) {
      const index = limbNames.indexOf(hand);
      const hold = findHold(holdsNow[index]);
      if (holdsNow[index] !== holdsBefore[index] && rules.handCantHold(hold) === false) {
        qualities.push(rules.holdQuality(hold));
      }
    }
    holdsBefore = holdsNow;
  }
  if (qualities.length === 0) {
    return pointsOffForCrimps; // the hands never held on to anything
  }

  // How far is the average from a crimp (0) to a jug (1)?
  const part = average(qualities) / jugQuality;
  const pointsOff = pointsOffForCrimps + (pointsOffForJugs - pointsOffForCrimps) * part;
  // Pinches are worse than crimps and big jugs are better than jugs, so stay between 10 and 30.
  return Math.min(pointsOffForJugs, Math.max(pointsOffForCrimps, pointsOff));
}

// The height part of the score. "height" is how high the finish hold is, in meters.
// Every meter only gets the points of its own step.
// Example: 30 m has 5 meters in each of the first three steps, so
// that's 5 x 1 + 5 x 2 + 5 x 6 = 45 points.
function heightPointsFor(height) {
  let points = 0;
  for (const step of heightSteps) {
    if (height > step.from) {
      const metersInStep = Math.min(height, step.to) - step.from;
      points = points + metersInStep * step.pointsPerMeter;
    }
  }
  return points;
}

// Grade game.route (its wall and holds must be the ones that are built).
// isCancelled is a function: when it gives back true, the search stops.
// isLong: a long grade, with 10 minutes and every move the game allows.
// showTime is a function that gets the seconds used so far, again and again.
// Gives back a promise of { grade, score, usedSpecialMoves, ranOutOfTime }, or
// null if it was cancelled. With no way up, the grade is "?" and the score null.
async function gradeClimb(isCancelled, isLong = false, showTime = function () {}, whenShown = function () {}) {
  const before = saveClimber();
  try {
    return await workOutGrade(isCancelled, isLong, showTime, whenShown);
  } finally {
    putClimberBack(before); // even if something went wrong
  }
}

async function workOutGrade(isCancelled, isLong, showTime, whenShown) {
  // (The live view starts after 1 second, so quick climbs don't flash by.)
  const clock = { timeLeft: longestSearch, timeUsed: 0, showTime: showTime, nextShow: performance.now() + 1000, whenShown: whenShown };
  const known = { facts: new Map(), bodySpots: new Map(), reachable: new Map(), moves: new Map(), handPairs: new Set() };
  let usedSpecialMoves = false;
  let wayUp = await findWayUp(known, "normal", clock, isCancelled);
  if (wayUp !== null && wayUp.positions === null && wayUp.ranOutOfTime === false) {
    // Impossible with normal moves, so try again with jumps and cutting feet (Amy).
    usedSpecialMoves = true;
    wayUp = await findWayUp(known, "special", clock, isCancelled);
  }
  if (isLong && wayUp !== null && wayUp.positions === null) {
    // Still nothing: use every move, for the rest of the 10 minutes.
    usedSpecialMoves = true;
    clock.timeLeft = clock.timeLeft + longestLongGrade - longestSearch;
    wayUp = await findWayUp(known, "every", clock, isCancelled);
  }
  if (wayUp === null) {
    return null;
  }
  if (wayUp.positions === null) {
    return { grade: "?", score: null, usedSpecialMoves: false, ranOutOfTime: wayUp.ranOutOfTime, stuck: wayUp.stuck };
  }

  // The average position counts after each move, so without the start.
  const facts = wayUp.positions.map(function (position) {
    return known.facts.get(position);
  });
  const averagePosition = average(facts.slice(1).map(function (one) { return one.score; }));
  const wallAngles = facts.map(function (one) { return one.wallAngle; });
  const averageAngle = average(wallAngles);
  const staminaPart = staminaForGrade(wayUp.stamina, rules.climbLength());
  const finish = game.route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  const score = Math.round(
    staminaPart + 20 * (10 - averagePosition) + anglePointsFor(averageAngle) +
    heightPointsFor(finish.y) + angleChangePointsFor(wallAngles) +
    redMovePointsFor(wayUp.positions) - holdQualityPointsFor(wayUp.positions)
  );
  return { grade: gradeForScore(score), score: score, usedSpecialMoves: usedSpecialMoves, ranOutOfTime: false, wayUp: wayUp.positions };
}

export { setUpGrader, gradeClimb, gradeForScore, putClimberIn, saveClimber, putClimberBack };
