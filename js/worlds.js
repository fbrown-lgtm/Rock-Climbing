// worlds.js: the worlds (step 37). Each world is a group of routes.
// A world unlocks once you have finished enough climbs (see climbsToUnlock below).

import { isCompleted } from "./account.js";

// Every world, in order. routeIds are the route ids from the routes/ files,
// in the order the climbs stand on the wall, from left to right. (The cards in
// the menu follow allRoutes in state.js instead, so they can be in another order.)
// isOneWall: true (step 58) means the climbs fill the whole wall, side by side,
// with no filler strips between them (see laneEdgesFor in wall.js).
// climbsToUnlock: how many routes of the world BEFORE this one you must
// finish (in normal mode) to open this one. 0 means it's always open.
// countsAnyWorld: true means finished climbs from every world count, not only
// from the world before.
export const worlds = [
  {
    id: "world-1",
    name: "World 1",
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
    // Step 58: neighbors have similar shapes. It goes from the wall that leans
    // back the most (Slab Dance) to the one that sticks out the most (Cave Roof).
    // Every second climb is a new one. Its panels are turned so they touch the
    // climbs on both sides. So if you change this order, or the shape of one of
    // these walls, the new climbs won't fit any more.
    isOneWall: true,
    routeIds: ["slab-dance", "lean-back", "angle-test", "halfway-roof", "the-prow", "underdog", "cave-roof"],
    climbsToUnlock: 2 // Amy (2026-12-22): was 3
  },
  {
    id: "world-3",
    name: "World 3",
    // Taller walls, each a different height (steps 53 and 56).
    // Step 58: neighbors have similar shapes, so 30 comes before 25. Every second
    // climb is a new one with turned panels, like in World 2, so the new climbs
    // only fit this order.
    isOneWall: true,
    routeIds: [
      "tall-wall-20", "long-stroll", "sidewinder", "stair-master", "tall-wall-30",
      "switchback", "tall-wall-25", "skyline", "long-haul"
    ],
    climbsToUnlock: 4, // Amy (2026-12-27): was 0 while testing
    countsAnyWorld: true // Amy (2026-12-27): 4 climbs from any world
  }
];

// How many of this world's routes have you finished?
export function finishedClimbsIn(world) {
  let count = 0;
  for (const routeId of world.routeIds) {
    if (isCompleted(routeId)) {
      count = count + 1;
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

// How many finished climbs count toward unlocking this world?
// (Climbs you made yourself are not in any world, so they never count.)
export function climbsTowardUnlocking(world) {
  if (world.countsAnyWorld) {
    let count = 0;
    for (const oneWorld of worlds) {
      count = count + finishedClimbsIn(oneWorld);
    }
    return count;
  }
  return finishedClimbsIn(worldBefore(world));
}

// Is this world open? The first one always is. The others need enough
// finished climbs (climbsToUnlock).
export function worldIsUnlocked(world) {
  if (worldBefore(world) === null) {
    return true;
  }
  return climbsTowardUnlocking(world) >= world.climbsToUnlock;
}
