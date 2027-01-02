// clips.js: the clips for lead climbing (step 70). On lead, the rope doesn't come
// from above. You take it up with you, and clip it into these on the way.
// This file picks a spot for every clip, draws them, and remembers which ones the
// rope is in. (Pressing C and dragging a hand to one is in main.js, part 17d.)
// On lead you see your own climb's clips. Everywhere else you see every climb's clips,
// faded like the holds of the other climbs (Amy).

import * as THREE from "three";
import { game } from "./state.js";
import { scene } from "./scene.js";
import { wallPoint, lanes, climbsOnSameWall, ringIsOn, turnAroundRing } from "./wall.js";
import { isOnPanels } from "./panels.js";
import { isOnBigHold } from "./holds.js";
import { hasVolumeShape, isWedge } from "./volumes.js";
import { makeTopClip, placeTopClip, topClipAbove, barLength, clipShape, clipHeight, ropeInClipAt, metalMaterial, strapMaterial, placeCylinder } from "./rope.js";

// --- Picking the spots ---
// Every clip goes beside a hold, so you can hold on with one hand and clip with
// the other. We start near the ground, and each time we take the highest spot
// that isn't too far from the last clip. The last clip is always the big one above the
// finish hold, the same one the rope goes through on a toprope (Amy).

const lowestFirstClip = 2.2;  // meters: the first clip is between these two heights
const highestFirstClip = 3.1;
const clipsNearGround = 1.5;  // the biggest gap between two clips, if you were on the ground...
const extraGapPerMeter = 0.15; // ...and how much bigger it gets for each meter up (Amy)
const smallestGap = 1;        // closer together than this isn't useful
const wallFront = 0.15;       // how far out the front of the wall is (for wallPoint)

// How far apart can two clips be when the lower one is this high?
// Example: 1.5 + 10 x 0.15 = 3 meters apart at 10 meters.
function biggestGapAt(height) {
  return clipsNearGround + height * extraGapPerMeter;
}

// Each climb has its own part of the wall, its lane (see wall.js). x is measured from the
// middle of the climb, so this moves it over to the lane. Gives back the real 3D spot.
function spotOnLane(lane, x, y, z) {
  return wallPoint(lane.centerX + x, y, z, lane.panels);
}

// Work out the clips for a route. lane is its part of the wall. Gives back a list, from the
// lowest to the highest, like [{ x: 0.7, y: 2.9, spot: (the real 3D spot) }, ...].
function pickClipSpots(route, lane) {
  const topClip = topClipFor(route, lane);
  const possible = possibleSpots(route, lane).filter(function (clip) {
    // Leave out the ones so close to the top clip that it does their job.
    return clip.y < topClip.y && clip.spot.distanceTo(topClip.spot) >= smallestGap;
  });
  const clips = [];
  let next = pickFirst(possible);
  while (next !== undefined) {
    clips.push(next);
    if (isCloseEnough(topClip, next)) {
      break; // the top clip is the next one
    }
    next = pickNext(possible, next);
  }
  clips.push(topClip);
  return clips;
}

// The clip above the finish hold. Its plate is high up, but the metal part hangs lower, right
// in front of the finish hold. y says where you clip it, like with the other clips.
function topClipFor(route, lane) {
  const finish = route.holds.find(function (hold) {
    return hold.kind === "finish";
  });
  const plateY = finish.y + topClipAbove;
  return { x: finish.x, y: plateY - 0.1, spot: spotOnLane(lane, finish.x, plateY, wallFront), plateY: plateY, isTopClip: true };
}

// Is this clip close enough to be the next one after last?
function isCloseEnough(clip, last) {
  return clip.spot.distanceTo(last.spot) <= biggestGapAt(last.spot.y);
}

// The highest spot in the right place for a first clip. If there isn't one there,
// it's the lowest one above that. (The list goes from low to high.)
function pickFirst(possible) {
  const highEnough = possible.filter(function (clip) {
    return clip.spot.y >= lowestFirstClip;
  });
  const lowEnough = highEnough.filter(function (clip) {
    return clip.spot.y <= highestFirstClip;
  });
  if (lowEnough.length > 0) {
    return lowEnough[lowEnough.length - 1];
  }
  return highEnough[0]; // (undefined if there are no spots at all)
}

// The highest spot that isn't too far from the last clip. If they're all too far,
// it's the closest one above it.
function pickNext(possible, last) {
  const above = possible.filter(function (clip) {
    return clip.y > last.y && clip.spot.distanceTo(last.spot) >= smallestGap;
  });
  const closeEnough = above.filter(function (clip) {
    return isCloseEnough(clip, last);
  });
  if (closeEnough.length > 0) {
    return closeEnough[closeEnough.length - 1];
  }
  return above[0];
}

// Every spot where a clip could go, except beside the finish. The list goes from low to high.
function possibleSpots(route, lane) {
  const spots = [];
  for (const hold of route.holds) {
    const isHoldableWedge = route.clipsBesideVolumes && isWedge(hold); // hands can hold a wedge, but no other volume
    const isBareVolume = hold.type === "volume" && !isHoldableWedge;
    if (hold.kind === "finish" || isBareVolume || hold.type === "footchip") {
      continue; // nothing to hold on to there while you clip (and the finish has the top clip)
    }
    spots.push(...spotsBeside(hold, route, lane));
  }
  spots.sort(function (a, b) {
    return a.y - b.y;
  });
  return spots;
}

// The free spots left and right of a hold, a bit higher than its middle.
// World 5's climbs are mostly volumes (step 73), so they have clipsBesideVolumes: true.
// Then wedges and holds on volumes get clips too, just past the volume's edge. The older
// climbs don't have it, so their clips stay where they were.
function spotsBeside(hold, route, lane) {
  const spots = [];
  // The volume that's in the way: the wedge itself, or the one this hold is on (undefined = none).
  const volume = hold.type === "volume" ? hold : route.holds.find(function (other) {
    return other.id === hold.onVolume;
  });
  const side = 0.2 + (hold.type === "volume" ? 0 : holdRoom(hold)); // bigger holds need more room
  for (const direction of [-1, 1]) { // left, and then right
    let x = hold.x + direction * side;
    const y = hold.y + 0.1;
    while (route.clipsBesideVolumes && volume !== undefined && isOnBigHold(volume, x, y)) {
      x = x + direction * 0.05; // still on the volume, so a bit further
    }
    if (isFreeSpot(route, lane, x, y)) {
      spots.push({ x: x, y: y, spot: spotOnLane(lane, x, y, wallFront) });
    }
  }
  return spots;
}

// About how far a hold reaches from its middle, in meters.
function holdRoom(hold) {
  const size = hold.scale || 1;
  if (hold.type === "volume") {
    return 0.5 * size;
  }
  return 0.18 * size;
}

// Is this spot on the wall, with no hold in the way? (Other climbs can have holds
// on the same wall too, so we check those as well.)
function isFreeSpot(route, lane, x, y) {
  if (lane.panelWall !== undefined) { // connected panels
    if (isOnPanels(lane.centerX + x, y, lane.panels) === false) {
      return false;
    }
  } else if (x < lane.left + 0.1 || x > lane.right - 0.1) {
    return false;
  }
  const holdsHere = climbsOnSameWall(route).flatMap(function (climb) {
    return climb.holds;
  });
  return holdsHere.every(function (hold) {
    if (route.clipsBesideVolumes && hasVolumeShape(hold)) {
      return isOnBigHold(hold, x, y) === false; // the real outline of the volume
    }
    return Math.hypot(hold.x - x, hold.y - y) > holdRoom(hold) + 0.05;
  });
}

// --- Drawing them ---
// Like in a real gym, each clip hangs on a short strap from a plate on the wall.
// (Climbers call the plate, the strap and the clip together a quickdraw.)

const plateShape = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12);
const strapShape = new THREE.BoxGeometry(0.03, 1, 0.012); // 1 meter long until we stretch it
const strapLength = 0.13;
const clipSize = 0.65;    // the size compared to the clip above the finish hold
const outFromWall = 0.05; // the strap and the clip hang this far in front of the wall

// The clips have their own metal, so they can glow while you're clipping.
const clipMetal = metalMaterial.clone();
const glowColor = new THREE.Color("#ffd400");
const noGlow = new THREE.Color("black");

// See-through copies of the metal and the strap, for when you're not leading (Amy).
// The other climbs' holds are at 0.2, but clips are so thin that you can't see them then.
const fadedClipOpacity = 0.5; // 0 is invisible, 1 is solid
const fadedMetal = metalMaterial.clone();
const fadedStrap = strapMaterial.clone();
for (const material of [fadedMetal, fadedStrap]) {
  material.transparent = true;
  material.opacity = fadedClipOpacity;
}

let clips = [];             // the clips you can use: your climb's, from low to high (only on lead)
let clipThings = [];        // the 3D things we added to the scene for all the clips you see
let shownClips = "hidden";  // what you see now: "yours", "all", "toprope" or "hidden"
let lanesWithClips = null;  // the lanes they were drawn on (buildWall makes new ones)

// Draw the big clip above the finish hold (rope.js makes it).
function drawTopClip(clip, lane, isFaded) {
  const parts = isFaded ? makeTopClip(fadedMetal, fadedStrap, fadedMetal) : makeTopClip(metalMaterial, strapMaterial, clipMetal);
  clip.ropeSpot = placeTopClip(parts, clip.spot, spotOnLane(lane, clip.x, clip.plateY, wallFront + barLength));
  clip.looseParts = [parts.strap, parts.clip]; // these come off if it breaks
  addToWall(Object.values(parts), lane);
}

function drawClip(clip, lane, isFaded) {
  if (clip.isTopClip) {
    drawTopClip(clip, lane, isFaded);
    return;
  }
  const plate = new THREE.Mesh(plateShape, isFaded ? fadedMetal : metalMaterial);
  plate.position.copy(clip.spot);
  // A cylinder points up, so turn it to point straight out of the wall.
  const out = spotOnLane(lane, clip.x, clip.y, wallFront + 1).sub(clip.spot).normalize();
  plate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);

  const top = spotOnLane(lane, clip.x, clip.y, wallFront + outFromWall);
  const strapEnd = hangingBelow(clip, lane, top, strapLength);
  const strap = new THREE.Mesh(strapShape, isFaded ? fadedStrap : strapMaterial);
  placeCylinder(strap, top, strapEnd); // (it works for any shape that points up)

  const metalEnd = hangingBelow(clip, lane, top, strapLength + clipHeight * clipSize);
  const metal = new THREE.Mesh(clipShape, isFaded ? fadedMetal : clipMetal);
  placeCylinder(metal, metalEnd, strapEnd);
  metal.scale.set(clipSize, clipSize, clipSize);
  // The rope lies on the bottom of the clip.
  clip.ropeSpot = metalEnd.clone().lerp(strapEnd, ropeInClipAt);

  clip.looseParts = [strap, metal]; // these come off if the clip breaks (the plate stays on the wall)

  addToWall([plate, strap, metal], lane);
}

// Put the 3D parts of a clip in the scene, and remember them so we can take them away later.
function addToWall(things, lane) {
  for (const thing of things) {
    if (ringIsOn()) {
      turnAroundRing(thing, lane); // on a round wall it goes to its own side, like the holds (step 73)
    }
    scene.add(thing);
    clipThings.push(thing);
  }
}

// The spot this far below the top of the strap. On an overhang things hang
// straight down, away from the wall. On a slab the wall is in the way there, so
// they lie on it.
function hangingBelow(clip, lane, top, distance) {
  const straightDown = top.clone();
  straightDown.y = top.y - distance;
  const onWall = spotOnLane(lane, clip.x, clip.y - distance, wallFront + outFromWall);
  return onWall.z > straightDown.z ? onWall : straightDown;
}

// Called every frame. wanted is which clips you should see:
//   "yours":  only your climb's, in full color (on lead)
//   "all":    every climb's, faded (in the menu or with no rope)
//   "toprope": the same, but without your own top clip: rope.js draws that one, with the rope in it
//   "hidden": none (in the route maker)
// It only has work to do when that changes, or when there's a new wall.
function updateClips(wanted) {
  if (wanted === shownClips && lanes === lanesWithClips) {
    return;
  }
  shownClips = wanted;
  lanesWithClips = lanes;
  for (const thing of clipThings) {
    scene.remove(thing); // take the old ones away
  }
  clipThings = [];
  clips = [];
  clippedClips = [];
  if (wanted === "yours") {
    drawYourClips();
  } else if (wanted !== "hidden") {
    drawAllClips(wanted === "toprope");
  }
}

function drawYourClips() {
  const yourLane = lanes.find(function (lane) {
    return lane.route === game.route;
  });
  clips = pickClipSpots(game.route, yourLane);
  for (const clip of clips) {
    drawClip(clip, yourLane, false);
  }
}

// These are only to look at, so they don't go in the clips list.
function drawAllClips(isOnToprope) {
  for (const lane of lanes) {
    const drawn = []; // the clips on this lane so far
    for (const climb of climbsOnSameWall(lane.route)) {
      const hasFinish = climb.holds.some(function (hold) {
        return hold.kind === "finish";
      });
      if (climb.isBoulder || !hasFinish) {
        continue; // a boulder is too short for a rope, and without a finish there's no last clip
      }
      for (const clip of pickClipSpots(climb, lane)) {
        // Two climbs on the same part of the wall can have a clip in the same spot.
        const isDouble = drawn.some(function (other) {
          return other.spot.distanceTo(clip.spot) < 0.05;
        });
        const isInUse = isOnToprope && climb === game.route && clip.isTopClip;
        if (isDouble === false && !isInUse) {
          drawn.push(clip);
          drawClip(clip, lane, true);
        }
      }
    }
  }
}

// --- Clipping ---

let clippedClips = []; // the clips the rope goes through, in the order you clipped them

// The clip a hand at this flat spot could clip, or null if none is close enough.
// (The metal part hangs a bit lower than the plate.)
const clipReach = 0.6; // meters (Amy: it was 0.3)
function closestClip(x, y) {
  let closest = null;
  let closestDistance = clipReach;
  for (const clip of clips) {
    const distance = Math.hypot(clip.x - x, clip.y - clipHandDrop - y);
    if (distance < closestDistance) {
      closest = clip;
      closestDistance = distance;
    }
  }
  return closest;
}
const clipHandDrop = 0.15;

// Why can't the rope go in this clip? Gives back "" if it can.
function whyCantClip(clip) {
  if (clip.isBroken) {
    return "That clip broke";
  }
  if (clippedClips.includes(clip)) {
    return "Already clipped";
  }
  const last = clippedClips[clippedClips.length - 1];
  if (last !== undefined && clip.y < last.y) {
    return "You already clipped a higher one";
  }
  return "";
}

// Is the rope in the last clip, the highest one? You need that to reach the top on lead
// (Amy). It's also fine if that clip broke, because then you can't clip it any more, or if
// you aren't on lead: the clips you see then are only to look at.
function lastClipIsDone() {
  if (game.rope !== "lead" || clips.length === 0) {
    return true;
  }
  const last = clips[clips.length - 1];
  return clippedClips.includes(last) || last.isBroken === true;
}

function clipRope(clip) {
  clippedClips.push(clip);
}

// Take the rope out of every clip, and fix the broken ones (when you start again from
// the ground).
function unclipAll() {
  clippedClips = [];
  for (const clip of clips) {
    setBroken(clip, false);
  }
}

// --- Breaking (Amy) ---
// When you fall, your highest clip can break. If it does, the next one can break too,
// but never more than that.
const breakChance = 0.01;  // 1%, for each clip
const mostBrokenClips = 2; // in one fall

// Called when you fall on lead. Gives back how many clips broke: 0, 1 or 2.
function breakClips() {
  let broken = 0;
  // Math.random() is from 0 up to 1, so it's below 0.01 about 1 time in 100. The first
  // time a clip holds, the loop stops.
  while (broken < mostBrokenClips && clippedClips.length > 0 && Math.random() < breakChance) {
    const highest = clippedClips.pop(); // pop takes the last one out of the list
    setBroken(highest, true);
    broken = broken + 1;
  }
  return broken;
}

function setBroken(clip, isBroken) {
  clip.isBroken = isBroken;
  for (const part of clip.looseParts) {
    part.visible = isBroken === false;
  }
}

// Make the clips glow, so you can see where to drag your hand.
function setClipsGlow(isOn) {
  clipMetal.emissive.copy(isOn ? glowColor : noGlow);
}

export { updateClips, clips, clippedClips, closestClip, clipReach, clipHandDrop, whyCantClip, lastClipIsDone, clipRope, unclipAll, breakClips, setClipsGlow };
