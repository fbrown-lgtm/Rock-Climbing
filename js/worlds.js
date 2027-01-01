// worlds.js: the worlds (step 37). Each world is a group of routes.
// A world unlocks once you have finished enough climbs (see climbsToUnlock below).

import { isCompleted, isOnlyToproped } from "./account.js";
import { allRoutes } from "./state.js";
import { world4Sections } from "../routes/world-4-wall.js";
import { world5Sections } from "../routes/world-5-wall.js";

// Every world, in order. routeIds are the route ids from the routes/ files,
// in the order the climbs stand on the wall, from left to right. (The cards in
// the menu follow allRoutes in state.js instead, so they can be in another order.)
// isOneWall: true (step 58) means the climbs fill the whole wall, side by side,
// with no filler strips between them (see laneEdgesFor in wall.js).
// climbsToUnlock: how many routes of the world BEFORE this one you must
// finish to open this one. 0 means it's always open.
// countsAnyWorld: true means finished climbs from every world count, not only
// from the world before.
// gradesToUnlock (steps 67 and 73): some of those finished climbs must have exactly
// these grades, like [{ grade: "5.10", count: 2 }] for two 5.10s. A harder climb still
// counts as one of the climbs, but not for this.
// isOpenForNow: true opens a world we're still building, whatever its rule says.
// title is the big name in the menu (Amy), and name is the number under it.
// wallSections (step 66): the wall was made first, as a list of sections, and the
// climbs go on it later. A section without a climb stays bare.
// isRound: true (step 72) means the sections stand in a ring, like an island, and
// not in a straight row (see turnAroundRing in wall.js). Then sideWidth says how wide
// every side of the ring is at the floor.
export const worlds = [
  {
    id: "world-1",
    name: "World 1",
    title: "Base Camp",
    // Step 58: these walls are all flat, so the order is about color: neighbors
    // never look alike. Every second climb is a new one that fills a gap.
    isOneWall: true,
    routeIds: [
      "warm-up-wall", "first-steps", "hold-sampler", "edge-walk", "sloper-slab", "horn-section",
      "pocket-line", "side-street", "undercling-roof", "tight-squeeze", "crimp-tower"
    ],
    climbsToUnlock: 0
  },
  {
    id: "world-2",
    name: "World 2",
    title: "Roof Row",
    // Step 58: neighbors have similar shapes. It goes from the wall that leans
    // back the most (Slab Dance) to the one that sticks out the most (Cave Roof).
    // Every second climb is a new one. Its panels are turned so they touch the
    // climbs on both sides. So if you change this order, or the shape of one of
    // these walls, the new climbs won't fit any more.
    // Pinball and Cool Down came later (2026-12-31, Amy). Pinball's turned panels go
    // from Cave Roof back to Cool Down, which is almost straight.
    // Slow Dance (2026-12-31, Amy) has the same panels as Slab Dance, so they fit together.
    isOneWall: true,
    routeIds: [
      "slow-dance", "slab-dance", "lean-back", "angle-test", "halfway-roof", "the-prow", "underdog",
      "cave-roof", "pinball", "cool-down"
    ],
    climbsToUnlock: 2 // Amy (2026-12-22): was 3
  },
  {
    id: "world-3",
    name: "World 3",
    title: "Skyscraper",
    // Taller walls, each a different height (steps 53 and 56).
    // Step 58: neighbors have similar shapes, so 30 comes before 25. Every second
    // climb is a new one with turned panels, like in World 2, so the new climbs
    // only fit this order.
    // Night Shift came later (2026-12-31, Amy). Its turned panels start at the edge of
    // The Long Haul, and nothing comes after it.
    isOneWall: true,
    routeIds: [
      "tall-wall-20", "long-stroll", "sidewinder", "stair-master", "tall-wall-30",
      "switchback", "tall-wall-25", "skyline", "long-haul",
      "night-shift"
    ],
    climbsToUnlock: 4, // Amy (2026-12-27): was 0 while testing
    countsAnyWorld: true // Amy (2026-12-27): 4 climbs from any world
  },
  {
    id: "world-4",
    name: "World 4",
    title: "The Wild Side",
    // Step 66: the wall came first. Step 67 put six climbs on it, and step 68
    // put five hard ones on the sections that were still bare. Hermit Crab (2026-12-31,
    // Amy) shares a section with Crab Walk: same start, then the path splits.
    isOneWall: true,
    wallSections: world4Sections,
    routeIds: [
      "cold-feet", "drifter", "front-porch", "crab-walk", "hermit-crab", "bat-cave", "undertow",
      "moonwalk", "crosswind", "picnic", "zigzag", "tightrope"
    ],
    climbsToUnlock: 8, // Amy (2026-12-30): 8 climbs from any world...
    countsAnyWorld: true,
    gradesToUnlock: [{ grade: "5.10", count: 1 }] // ...and one of them has to be a 5.10, not harder or easier
  },
  {
    id: "world-5",
    name: "World 5",
    title: "Shipwreck Island",
    // Step 72: a round wall, like an island. The wall came first. Step 73 puts one
    // climb on each side.
    isOneWall: true,
    isRound: true,
    sideWidth: 3.5, // how wide each side is at the floor, in meters
    wallSections: world5Sections,
    routeIds: [ // in the order of their sections
      "sandbar", "low-tide", "driftwood", "palm-tree", "coconut", "riptide", "kraken",
      "shipwreck", "lighthouse", "message-in-a-bottle", "buried-treasure", "beachcomber"
    ],
    climbsToUnlock: 15, // Amy (2026-12-31): 15 climbs from any world...
    countsAnyWorld: true,
    gradesToUnlock: [{ grade: "5.10", count: 2 }, { grade: "5.11", count: 1 }] // ...two 5.10s and a 5.11 are part of them
  }
];

// Does this world have any climbs yet?
export function hasClimbs(world) {
  return world.routeIds.length > 0;
}

// Is this route a climb of this world, or a bare section of its wall?
export function isPartOfWorld(route, world) {
  if (world.wallSections !== undefined && world.wallSections.includes(route)) {
    return true;
  }
  return world.routeIds.includes(route.id);
}

// How many of this world's routes have you finished? A climb you only finished
// on a toprope counts as half (step 69), so this can be a number like 5.5.
// (That's for the "Finished 5.5 of 11 climbs" text. Unlocking worlds is different, see below.)
export function finishedClimbsIn(world) {
  let count = 0;
  for (const routeId of world.routeIds) {
    if (isCompleted(routeId)) {
      count = count + 1;
    } else if (isOnlyToproped(routeId)) {
      count = count + 0.5;
    }
  }
  return count;
}

// The world just before this one (or null for the first world).
export function worldBefore(world) {
  const place = worlds.indexOf(world);
  if (place <= 0) {
    return null;
  }
  return worlds[place - 1];
}

// Does this climb count for unlocking worlds? Yes if you finished it, and a toprope
// counts just as much as a full ascent here (Amy).
function countsForUnlocking(routeId) {
  return isCompleted(routeId) || isOnlyToproped(routeId);
}

// How many finished climbs count toward unlocking this world?
// (Climbs you made yourself are not in any world, so they never count.)
export function climbsTowardUnlocking(world) {
  if (world.countsAnyWorld) {
    let count = 0;
    for (const oneWorld of worlds) {
      count = count + oneWorld.routeIds.filter(countsForUnlocking).length;
    }
    return count;
  }
  return worldBefore(world).routeIds.filter(countsForUnlocking).length;
}

// How many climbs of exactly this grade have you finished? (Toprope counts too.)
export function finishedOfGrade(grade) {
  return allRoutes.filter(function (oneRoute) {
    // Only climbs that are in a world count, not the ones you made.
    const isInAWorld = worlds.some(function (oneWorld) {
      return oneWorld.routeIds.includes(oneRoute.id);
    });
    return isInAWorld && countsForUnlocking(oneRoute.id) && oneRoute.grade === grade;
  }).length;
}

// Have you finished enough climbs of every grade this world asks for (steps 67 and 73)?
// Most worlds don't ask for any, so then the answer is always yes.
export function hasGradesToUnlock(world) {
  if (world.gradesToUnlock === undefined) {
    return true;
  }
  return world.gradesToUnlock.every(function (needed) {
    return finishedOfGrade(needed.grade) >= needed.count;
  });
}

// Is this world open? The first one always is. The others need enough
// finished climbs (climbsToUnlock), and some need certain grades too.
export function worldIsUnlocked(world) {
  if (worldBefore(world) === null || world.isOpenForNow) {
    return true;
  }
  return climbsTowardUnlocking(world) >= world.climbsToUnlock && hasGradesToUnlock(world);
}
