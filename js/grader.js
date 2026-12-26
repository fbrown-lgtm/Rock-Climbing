// grader.js: grades a climb with Amy's formula.
//
//   score = stamina used + 20 x (10 - average position) + 3 x average wall angle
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
import { findHold, holdExtraCost, isFree, freeSpotId } from "./holds.js";
import { reachBetween } from "./wall.js";
import {
  climber, limbNames, limbMarkers, body, liveBodySpot, findBodySpot, freeLimbSpot,
  limbsNotOverstretched, limbJoinHeight, maxLimbStretch, stretchToward, keepFromCrossing,
  keepBodySpotsIn
} from "./climber.js";

const secondsPerMove = 3;       // the test climber takes this long for each move
const grabGap = 0.3;            // a cube this close to a hold grabs it (the same as in the game)
const lowestLiftScore = -3;     // moving a limb, the position has to stay above this (you slip at -4)
const farthestHold = 2.2;       // holds farther than this from the body are never in reach
const longestSearch = 120000;   // milliseconds: after 2 minutes the test climber gives up
const sliceTime = 40;           // milliseconds of searching before the page gets a turn

// Every grade, with the score where the NEXT grade starts. These are Amy's
// numbers. She split 300 to 400 between 5.6, 5.7 and 5.8, and the grader uses
// three equal parts.
const gradeBands = [
  { grade: "5.5", below: 300 },
  { grade: "5.6", below: 334 },
  { grade: "5.7", below: 367 },
  { grade: "5.8", below: 400 },
  { grade: "5.9", below: 450 },
  { grade: "5.10", below: 500 },
  { grade: "5.11", below: 550 },
  { grade: "5.12", below: 600 },
  { grade: "5.13", below: Infinity }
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

// --- The search ---

// Find the cheapest way up game.route. Gives back a promise of:
//   { positions: [...], stamina: 218.5 }  the way up, or
//   { positions: null, ranOutOfTime }     no way up found, or
//   null                                  isCancelled() said stop.
// "known" is everything worked out so far, so a second search can use it again:
//   facts       about each position (see factsAbout)
//   bodySpots   where the body is in each position (see findBodySpot)
//   reachable   can the limbs reach all four holds of a position? true or false
//   moves       the normal moves you can make from each position
//   handPairs   every pair of holds your hands can get to without special moves
async function findWayUp(known, useSpecialMoves, stopTime, isCancelled) {
  const facts = known.facts;
  const costs = new Map();       // the cheapest cost to get to each position so far
  const cameFrom = new Map();    // the position before it on that way
  const moveCounts = new Map();  // how many moves that took
  const finished = new Set();    // positions we're done with

  // The to-do list. Every cost is a multiple of 0.5, so there's one list for
  // each cost: toDo[0] costs 0, toDo[1] costs 0.5, toDo[2] costs 1...
  const toDo = [];
  function addToDo(position, cost) {
    const place = Math.round(cost * 2);
    if (toDo[place] === undefined) {
      toDo[place] = [];
    }
    toDo[place].push(position);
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
  function lookAround(position) {
    putClimberIn(position);
    const here = factsAbout(position);
    const cost = costs.get(position);
    const moveCount = moveCounts.get(position);
    // The drain: the normal drain goes up as time passes, like in the game.
    const normalDrain = 1 + Math.floor(moveCount * secondsPerMove / rules.drainSpeedUpSeconds);
    const drained = Math.max(0, normalDrain + here.extraDrain) * secondsPerMove;

    // Is this a cheaper way to that position than we knew? Then remember it.
    function remember(nextPosition, moveCost) {
      const nextCost = cost + drained + moveCost;
      if (finished.has(nextPosition) || (costs.has(nextPosition) && costs.get(nextPosition) <= nextCost)) {
        return;
      }
      putClimberIn(nextPosition);
      const next = factsAbout(nextPosition);
      putClimberIn(position);
      if (next.isAtFinish === false && next.holdsOn === false) {
        return; // you'd fall
      }
      costs.set(nextPosition, nextCost);
      cameFrom.set(nextPosition, position);
      moveCounts.set(nextPosition, moveCount + 1);
      addToDo(nextPosition, nextCost);
    }

    if (known.moves.has(position) === false) {
      known.moves.set(position, movesFrom(position, here, known.reachable));
    }
    for (const move of known.moves.get(position)) {
      remember(move.nextPosition, move.cost);
    }
    if (useSpecialMoves) {
      lookAtCuttingFeet(here, remember);
      lookAtJumps(here, known.handPairs, remember);
    } else {
      known.handPairs.add(climber.leftHand + "|" + climber.rightHand);
    }
  }

  const start = positionOf(game.route.startPositions);
  costs.set(start, 0);
  moveCounts.set(start, 0);
  addToDo(start, 0);

  let saved = saveClimber();
  keepBodySpotsIn(known.bodySpots);
  let sliceEnd = performance.now() + sliceTime;
  for (let place = 0; place < toDo.length; place = place + 1) {
    const list = toDo[place] || [];
    // (The list can get longer while we go through it.)
    for (let i = 0; i < list.length; i = i + 1) {
      const position = list[i];
      if (finished.has(position)) {
        continue; // we already got here a cheaper way
      }
      finished.add(position);

      if (facts.has(position) && facts.get(position).isAtFinish) {
        putClimberBack(saved);
        return { positions: wayTo(position, cameFrom), stamina: costs.get(position) };
      }
      lookAround(position);

      // Let the page draw and hear clicks now and then, or it would freeze.
      if (performance.now() > sliceEnd) {
        putClimberBack(saved);
        await new Promise(function (resolve) {
          setTimeout(resolve, 0);
        });
        if (isCancelled()) {
          return null;
        }
        if (performance.now() > stopTime) {
          return { positions: null, ranOutOfTime: true };
        }
        saved = saveClimber();
        keepBodySpotsIn(known.bodySpots);
        sliceEnd = performance.now() + sliceTime;
      }
    }
  }
  putClimberBack(saved);
  return { positions: null, ranOutOfTime: false };
}

// Follow cameFrom back from the finish to the start.
function wayTo(position, cameFrom) {
  const positions = [position];
  while (cameFrom.has(positions[0])) {
    positions.unshift(cameFrom.get(positions[0])); // unshift = add at the front
  }
  return positions;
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
  if (Math.hypot(cube.x - hold.x, cube.y - hold.y) > grabGap) {
    return false;
  }
  if (rules.whyMoveFails([{ limb: limb, hold: hold }]) !== "") {
    return false;
  }
  // Can you hang on with the limb in the air, at the end and halfway there?
  // (stretchToward also moves liveBodySpot, which restScore uses.)
  if (rules.restScore(climber, [limb]) <= lowestLiftScore) {
    return false;
  }
  cube.set((oldHold.x + hold.x) / 2, (oldHold.y + hold.y) / 2, 0.35);
  stretchToward(limb, cube, true);
  return rules.restScore(climber, [limb]) > lowestLiftScore;
}

// --- Special moves (Amy): only when there's no way up without them ---

// Cutting feet, like the L key on an overhang: both feet come off the wall.
function lookAtCuttingFeet(here, remember) {
  if (isFree(climber.leftFoot) && isFree(climber.rightFoot)) {
    return; // they're off already
  }
  // The rules for letting go look at where the body is right now.
  liveBodySpot.x = here.bodySpot.x;
  liveBodySpot.y = here.bodySpot.y;
  const feet = ["leftFoot", "rightFoot"];
  if (rules.whyCantLetGo(feet) !== "") {
    return;
  }
  const position = positionOf(climber);
  for (const foot of feet) {
    climber[foot] = freeSpotId(here.bodySpot.x, here.bodySpot.y);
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
// It only jumps when all four limbs are on real holds. If it could jump off the
// bare wall too, there would be new places to land forever. And it only jumps to
// places its hands can't get to normally (they aren't in handPairs).
function lookAtJumps(here, handPairs, remember) {
  const isOnHolds = limbNames.every(function (limb) {
    const kind = findHold(climber[limb]).kind;
    return kind !== "wall" && kind !== "free";
  });
  if (isOnHolds === false) {
    return;
  }
  const position = positionOf(climber);
  const start = here.bodySpot;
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
      if (hold.id === climber[hand] || rules.canCatch(hold) === false || reachesInFlight(hand, hold, start) === false) {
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
function reachesInFlight(hand, hold, start) {
  const tries = 8;
  for (let i = 0; i <= tries; i = i + 1) {
    if (reaches(hand, hold, { x: start.x, y: start.y + rules.jumpHeight * i / tries })) {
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

// --- The grade ---

function average(numbers) {
  let total = 0;
  for (const number of numbers) {
    total = total + number;
  }
  return total / numbers.length;
}

// Grade game.route (its wall and holds must be the ones that are built).
// isCancelled is a function: when it gives back true, the search stops.
// Gives back a promise of { grade, score, usedSpecialMoves, ranOutOfTime }, or
// null if it was cancelled. With no way up, the grade is "?" and the score null.
async function gradeClimb(isCancelled) {
  try {
    return await workOutGrade(isCancelled);
  } finally {
    keepBodySpotsIn(null); // even if something went wrong
  }
}

async function workOutGrade(isCancelled) {
  const stopTime = performance.now() + longestSearch;
  const known = { facts: new Map(), bodySpots: new Map(), reachable: new Map(), moves: new Map(), handPairs: new Set() };
  let usedSpecialMoves = false;
  let wayUp = await findWayUp(known, false, stopTime, isCancelled);
  if (wayUp !== null && wayUp.positions === null && wayUp.ranOutOfTime === false) {
    // Impossible with normal moves, so try again with jumps and cutting feet (Amy).
    usedSpecialMoves = true;
    wayUp = await findWayUp(known, true, stopTime, isCancelled);
  }
  if (wayUp === null) {
    return null;
  }
  if (wayUp.positions === null) {
    return { grade: "?", score: null, usedSpecialMoves: false, ranOutOfTime: wayUp.ranOutOfTime };
  }

  // The average position counts after each move, so without the start.
  // (Slabs have an angle below 0, so they make the score lower.)
  const facts = wayUp.positions.map(function (position) {
    return known.facts.get(position);
  });
  const averagePosition = average(facts.slice(1).map(function (one) { return one.score; }));
  const averageAngle = average(facts.map(function (one) { return one.wallAngle; }));
  const score = Math.round(wayUp.stamina + 20 * (10 - averagePosition) + 3 * averageAngle);
  return { grade: gradeForScore(score), score: score, usedSpecialMoves: usedSpecialMoves, ranOutOfTime: false };
}

export { setUpGrader, gradeClimb };
