// worlds.js: the worlds (step 37). Each world is a group of routes.
// A world unlocks once you have finished enough climbs in the world before it.

import { isCompleted } from "./account.js";

// Every world, in order. routeIds are the route ids from the routes/ files.
// climbsToUnlock: how many routes of the world BEFORE this one you must
// finish (in normal mode) to open this one. 0 means it's always open.
export const worlds = [
  {
    id: "world-1",
    name: "World 1",
    // In order of their grading scores (regraded 2026-12-26).
    routeIds: ["warm-up-wall", "hold-sampler", "pocket-line", "sloper-slab", "undercling-roof", "crimp-tower"],
    climbsToUnlock: 0
  },
  {
    id: "world-2",
    name: "World 2",
    routeIds: ["angle-test", "slab-dance", "the-prow", "cave-roof"],
    climbsToUnlock: 2 // Amy (2026-12-22): was 3
  },
  {
    id: "world-3",
    name: "World 3",
    // Taller walls, each a different height (steps 53 and 56).
    routeIds: ["tall-wall-20", "sidewinder", "tall-wall-25", "tall-wall-30", "long-haul"],
    climbsToUnlock: 0 // always open for now, for testing. Step 58 decides how it unlocks.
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

// Is this world open? The first one always is. The others need enough
// finished climbs in the world before them (World 3 needs 0 for now).
export function worldIsUnlocked(world) {
  const previous = worldBefore(world);
  if (previous === null) {
    return true;
  }
  return finishedClimbsIn(previous) >= world.climbsToUnlock;
}
