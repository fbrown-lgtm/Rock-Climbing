// edges.js: clicking the edges of two panels together in the route maker, like
// the flaps of a cardboard box. On the flat map there's a gap between them, but
// folded up they can meet.
//
// Edges aren't written down as "clicked together" anywhere. Two edges are
// together if their ends are in the same real places. So when one panel
// changes, we look at which edges were together before, and move the other panel
// to match (followEdges).

import * as THREE from "three";
import { foldedPanelsOf } from "./panels.js";
import { findPanel, panelAndAttached, whyPointIsBad, findBadPanels, findCracks } from "./shaper.js";

const front = 0.15;        // how far out the front of the wall is, on the flat map
const touching = 0.01;     // spots closer than this are in the same place
const clickSwing = 0.4;    // a panel clicks when its edge has at most this far left to swing
const biggestStretch = 1;  // and a corner moves at most this far to make the edges fit

function copyWall(panelWall) {
  return JSON.parse(JSON.stringify(panelWall));
}

// Every edge with no panel attached to it, like { panelId, names, spots }: the
// names of its two points, and where they really are in 3D.
function freeEdges(panelWall) {
  const edges = [];
  for (const folded of foldedPanelsOf(panelWall, front)) {
    const names = findPanel(panelWall, folded.id).points;
    folded.sides.forEach(function (side, i) {
      if (side.isEdge) {
        const edgeNames = [names[i], names[(i + 1) % names.length]];
        edges.push({
          panelId: folded.id,
          names: edgeNames,
          spots: edgeNames.map(function (name) { return realSpot(panelWall, folded, name); })
        });
      }
    });
  }
  return edges;
}

function realSpot(panelWall, folded, pointName) {
  const point = panelWall.points[pointName];
  return new THREE.Vector3(point.x, point.y, front).applyMatrix4(folded.matrix);
}

// Are these two edges in the same place? Points go counterclockwise round every
// panel, so two edges that meet run opposite ways: one's start is the other's end.
function areTogether(edgeA, edgeB) {
  return edgeA.spots[0].distanceTo(edgeB.spots[1]) < touching &&
    edgeA.spots[1].distanceTo(edgeB.spots[0]) < touching;
}

// Every two edges that are together now, as a list of [edge, edge].
function edgesTogether(panelWall) {
  const edges = freeEdges(panelWall);
  const pairs = [];
  for (let i = 0; i < edges.length; i = i + 1) {
    for (let j = i + 1; j < edges.length; j = j + 1) {
      if (edges[i].panelId !== edges[j].panelId && areTogether(edges[i], edges[j])) {
        pairs.push([edges[i], edges[j]]);
      }
    }
  }
  return pairs;
}

// Is this pair of edges (from before a change) still together?
function areStillTogether(panelWall, pair) {
  const edges = freeEdges(panelWall);
  const [edgeA, edgeB] = pair.map(function (old) { return sameEdge(edges, old); });
  return edgeA !== undefined && edgeB !== undefined && areTogether(edgeA, edgeB);
}

// Find an edge from before a change again (undefined if it's gone).
function sameEdge(edges, old) {
  return edges.find(function (edge) {
    return edge.panelId === old.panelId && edge.names.join() === old.names.join();
  });
}

// --- Making two edges fit ---

// Bring two edges together on a copy of the wall. First panel turnId turns round
// the side it's attached by (null = nothing turns), and "moving" is an edge that
// turns with it. Then the ends of the edges move to where the two panels meet.
// Gives back { panelWall, swing, stretch }: how far the edge had to swing, and the
// most any corner moved. Or null if they can't fit.
function fitEdges(oldWall, turnId, moving, still) {
  const panelWall = copyWall(oldWall);
  let swing = 0;
  if (turnId !== null) {
    swing = turnToward(panelWall, turnId, moving, still);
    if (swing === null) {
      return null;
    }
  }

  const folded = foldedPanelsOf(panelWall, front);
  const movingPanel = folded.find(function (one) { return one.id === moving.panelId; });
  const stillPanel = folded.find(function (one) { return one.id === still.panelId; });
  const meetingLine = lineBetween(movingPanel, stillPanel);

  let stretch = 0;
  for (const end of [0, 1]) {
    const stillName = still.names[1 - end]; // (they run opposite ways)
    const target = realSpot(panelWall, stillPanel, stillName);
    if (meetingLine !== null) {
      meetingLine.closestPointToPoint(target, false, target); // the closest spot on the line
    }
    for (const [panel, name] of [[movingPanel, moving.names[end]], [stillPanel, stillName]]) {
      const onMap = target.clone().applyMatrix4(panel.unfold);
      const point = panelWall.points[name];
      const distance = Math.hypot(onMap.x - point.x, onMap.y - point.y);
      if (distance > 0.0005) { // (less is only rounding)
        const isOnFloor = panelWall.panels[0].points.slice(0, 2).includes(name);
        if (isOnFloor) {
          return null; // the first panel's bottom stays on the floor
        }
        point.x = onMap.x;
        point.y = onMap.y;
        stretch = Math.max(stretch, distance);
      }
    }
  }

  // Did it work? The shapes have to be allowed, and the edges really together.
  // (They might not be, if a point they share had to go to two places at once.)
  const hasBadShape = moving.names.concat(still.names).some(function (name) {
    return whyPointIsBad(panelWall, name) !== "";
  });
  if (hasBadShape || areStillTogether(panelWall, [moving, still]) === false) {
    return null;
  }
  return { panelWall: panelWall, swing: swing, stretch: stretch };
}

// Turn a panel until the end of "moving" that's furthest from the fold is level
// with the end of "still" it goes to. Gives back how far that end swung, or null
// if it would have to fold too far.
function turnToward(panelWall, turnId, moving, still) {
  const folded = foldedPanelsOf(panelWall, front);
  const turning = findPanel(panelWall, turnId);
  const turnFolded = folded.find(function (one) { return one.id === turnId; });
  const hingeStart = realSpot(panelWall, turnFolded, turning.points[0]);
  const hingeEnd = realSpot(panelWall, turnFolded, turning.points[1]);
  const hinge = hingeEnd.clone().sub(hingeStart).normalize();

  // The arrow from the hinge straight out to a spot.
  function fromHinge(spot) {
    const arrow = spot.clone().sub(hingeStart);
    return arrow.addScaledVector(hinge, -arrow.dot(hinge));
  }
  const movingPanel = folded.find(function (one) { return one.id === moving.panelId; });
  const stillPanel = folded.find(function (one) { return one.id === still.panelId; });
  const ends = [0, 1].map(function (end) {
    return {
      from: fromHinge(realSpot(panelWall, movingPanel, moving.names[end])),
      to: fromHinge(realSpot(panelWall, stillPanel, still.names[1 - end]))
    };
  });
  const far = ends[0].to.length() > ends[1].to.length() ? ends[0] : ends[1];
  if (far.from.length() < 0.05 || far.to.length() < 0.05) {
    return null; // right on the hinge: turning doesn't move it
  }
  // How far round the hinge is it from one arrow to the other?
  const turn = Math.atan2(far.from.clone().cross(far.to).dot(hinge), far.from.dot(far.to));
  const biggest = biggestAngle(turning);
  const angle = turning.angle + turn * 180 / Math.PI;
  if (Math.abs(angle) > biggest + 10) {
    return null;
  }
  turning.angle = Math.max(-biggest, Math.min(biggest, angle)); // (a bit too far: moving the corners fixes the rest)
  return Math.abs(turn) * far.from.length(); // distance along a circle = angle x radius
}

// The most a panel can fold either way, in degrees. (The first panel can't lie
// flat on the floor.)
function biggestAngle(panel) {
  return panel.attachedTo === undefined ? 80 : 90;
}

// The line where two panels would meet if they went on for ever, or null if
// they're parallel.
function lineBetween(panelA, panelB) {
  const direction = new THREE.Vector3().crossVectors(panelA.out, panelB.out);
  if (direction.length() < 0.01) {
    return null;
  }
  // Start on panel B, then go along B (away from the line's direction) to panel A.
  const onA = new THREE.Vector3(0, 0, front).applyMatrix4(panelA.matrix);
  const onB = new THREE.Vector3(0, 0, front).applyMatrix4(panelB.matrix);
  const along = new THREE.Vector3().crossVectors(direction, panelB.out);
  const distance = onA.clone().sub(onB).dot(panelA.out) / along.dot(panelA.out);
  const start = onB.addScaledVector(along, distance);
  return new THREE.Line3(start, start.clone().add(direction.normalize()));
}

// --- Clicking, while you fold a panel ---

// Is an edge of this panel (or of one attached after it) close enough to another
// edge to click? Gives back { panelWall, panelIds, edge } for the best fit, with
// the wall clicked together, or null. oldPairs were together already, so those
// don't count.
function clickEdges(panelWall, panelId, oldPairs) {
  const turningIds = panelAndAttached(panelWall, panelId);
  const edges = freeEdges(panelWall);
  const badBefore = findBadPanels(panelWall).length;
  let best = null;
  for (const moving of edges) {
    if (turningIds.includes(moving.panelId) === false) {
      continue;
    }
    for (const still of edges) {
      if (turningIds.includes(still.panelId) || isOldPair(oldPairs, moving, still) || areFarApart(moving, still)) {
        continue;
      }
      const fit = fitEdges(panelWall, panelId, moving, still);
      if (fit === null || fit.swing > clickSwing || fit.stretch > biggestStretch) {
        continue;
      }
      const score = fit.swing + fit.stretch; // smaller is better
      const isBest = best === null || score < best.score;
      if (isBest && findBadPanels(fit.panelWall).length <= badBefore) { // (never click panels through each other)
        best = { score: score, panelWall: fit.panelWall, moving: moving, still: still };
      }
    }
  }
  if (best === null) {
    return null;
  }
  return {
    panelWall: best.panelWall,
    panelIds: turningIds.concat([best.still.panelId]), // the panels that changed
    edge: sameEdge(freeEdges(best.panelWall), best.still)
  };
}

function isOldPair(oldPairs, edgeA, edgeB) {
  return oldPairs.some(function ([oldA, oldB]) {
    return (sameEdge([edgeA], oldA) && sameEdge([edgeB], oldB)) ||
      (sameEdge([edgeA], oldB) && sameEdge([edgeB], oldA));
  });
}

// A quick check, so we only try to fit edges that could click: their ends are
// close, and they point (almost) the same way.
function areFarApart(moving, still) {
  const furthest = clickSwing + biggestStretch;
  if (moving.spots[0].distanceTo(still.spots[1]) > furthest || moving.spots[1].distanceTo(still.spots[0]) > furthest) {
    return true;
  }
  const along = moving.spots[1].clone().sub(moving.spots[0]);
  const otherAlong = still.spots[0].clone().sub(still.spots[1]);
  return along.angleTo(otherAlong) > Math.PI / 4; // 45 degrees
}

// --- Staying together ---

// Some panels changed (changedIds), and these pairs of edges were together
// before. Fold and stretch the other panels, so the edges stay together. Gives
// back the new wall. A pair that can't fit any more just comes apart.
function followEdges(panelWall, changedIds, oldPairs) {
  let wall = panelWall;
  const changed = changedIds.slice(); // a copy, because it grows
  const waiting = oldPairs.slice();
  while (true) {
    const next = waiting.findIndex(function ([edgeA, edgeB]) {
      return changed.includes(edgeA.panelId) || changed.includes(edgeB.panelId);
    });
    if (next === -1) {
      return wall; // no pairs left on the panels that changed
    }
    const pair = waiting.splice(next, 1)[0]; // take it off the list
    const edges = freeEdges(wall);
    const areThere = sameEdge(edges, pair[0]) !== undefined && sameEdge(edges, pair[1]) !== undefined;
    if (areThere === false || areStillTogether(wall, pair)) {
      continue; // an edge is gone, or there's nothing to do
    }

    // The panel that didn't change follows the one that did.
    const [still, follower] = changed.includes(pair[0].panelId) ? pair : [pair[1], pair[0]];
    const swingsAlong = panelAndAttached(wall, follower.panelId);
    const canTurn = swingsAlong.some(function (id) { return changed.includes(id); }) === false;
    let fit = null;
    if (canTurn) {
      fit = fitEdges(wall, follower.panelId, follower, still);
      if (fit !== null && turnedTooFar(wall, fit.panelWall, follower.panelId)) {
        fit = null; // it would flip right over to the other side
      }
    }
    if (fit === null) {
      fit = fitEdges(wall, null, follower, still); // only move its corners
    }
    if (fit !== null) {
      wall = fit.panelWall;
      changed.push(...swingsAlong);
    }
  }
}

function turnedTooFar(oldWall, newWall, panelId) {
  return Math.abs(findPanel(newWall, panelId).angle - findPanel(oldWall, panelId).angle) > 90;
}

// --- Fixing a crack (the Fix crack button) ---

const angleStep = 5;       // degrees between the angles we try
const smallestCrack = 0.05; // edges closer than this aren't a crack

// Mend one crack: try bending the panels beside it (and the ones they hang on)
// to every angle, and moving corners so the edges meet. Gives back the new wall
// that changes the least, or null if nothing works.
function fixCrack(panelWall) {
  const oldPairs = edgesTogether(panelWall);
  const badBefore = findBadPanels(panelWall).length;
  const cracksBefore = findCracks(panelWall).length;

  const tries = [];
  for (const [edgeA, edgeB] of crackedPairs(panelWall)) {
    tries.push(...waysToFit(panelWall, edgeA, edgeB), ...waysToFit(panelWall, edgeB, edgeA));
  }
  for (const one of tries) {
    one.change = howMuchChanged(panelWall, one.panelWall);
  }
  tries.sort(function (a, b) { return a.change - b.change; }); // the smallest change first

  for (const one of tries) {
    const wall = followEdges(one.panelWall, one.changedIds, oldPairs);
    const staysTogether = oldPairs.every(function (pair) { return areStillTogether(wall, pair); });
    if (staysTogether && findBadPanels(wall).length <= badBefore && findCracks(wall).length < cracksBefore) {
      return wall;
    }
  }
  return null;
}

// Every way to bring "moving" onto "still", as a list of { panelWall, changedIds }.
function waysToFit(panelWall, moving, still) {
  const ways = [];
  function addWay(wall, turnId) {
    const fit = fitEdges(wall, turnId, moving, still);
    if (fit !== null) {
      ways.push({ panelWall: fit.panelWall, changedIds: [moving.panelId, still.panelId] });
    }
  }
  addWay(panelWall, null); // only move corners

  // The panel itself, then the one it's attached to, and so on. Stop at a panel
  // that would swing both edges, because that can't bring them together.
  let turning = findPanel(panelWall, moving.panelId);
  while (turning.attachedTo !== undefined && panelAndAttached(panelWall, turning.id).includes(still.panelId) === false) {
    addWay(panelWall, turning.id); // the exact angle where the edges meet
    const biggest = biggestAngle(turning);
    for (let angle = -biggest; angle <= biggest; angle = angle + angleStep) {
      const bent = copyWall(panelWall);
      findPanel(bent, turning.id).angle = angle;
      addWay(bent, null);
    }
    turning = findPanel(panelWall, turning.attachedTo);
  }
  return ways;
}

// How far all the corners of all the panels moved in 3D, added up.
function howMuchChanged(oldWall, newWall) {
  const newFolded = foldedPanelsOf(newWall, front);
  let total = 0;
  foldedPanelsOf(oldWall, front).forEach(function (folded, i) {
    for (const name of findPanel(oldWall, folded.id).points) {
      total = total + realSpot(oldWall, folded, name).distanceTo(realSpot(newWall, newFolded[i], name));
    }
  });
  return total;
}

// Every two edges with a crack between them: they touch on the flat map, but not
// in 3D.
function crackedPairs(panelWall) {
  const folded = foldedPanelsOf(panelWall, front);
  const edges = freeEdges(panelWall);
  const pairs = [];
  for (let i = 0; i < edges.length; i = i + 1) {
    for (let j = i + 1; j < edges.length; j = j + 1) {
      if (edges[i].panelId === edges[j].panelId) {
        continue;
      }
      const shared = sharedOnMap(panelWall, edges[i], edges[j]);
      const isCrack = shared.some(function (spot) {
        const [realA, realB] = [edges[i], edges[j]].map(function (edge) {
          const panel = folded.find(function (one) { return one.id === edge.panelId; });
          return new THREE.Vector3(spot.x, spot.y, front).applyMatrix4(panel.matrix);
        });
        return realA.distanceTo(realB) > smallestCrack;
      });
      if (isCrack) {
        pairs.push([edges[i], edges[j]]);
      }
    }
  }
  return pairs;
}

// The part where two edges touch on the flat map, as [one end, other end], or an
// empty list if they don't touch.
function sharedOnMap(panelWall, edgeA, edgeB) {
  const [start, end] = edgeA.names.map(function (name) { return panelWall.points[name]; });
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const along = { x: (end.x - start.x) / length, y: (end.y - start.y) / length };

  // Where B's ends are, measured along A from its start.
  const ends = [];
  for (const name of edgeB.names) {
    const x = panelWall.points[name].x - start.x;
    const y = panelWall.points[name].y - start.y;
    if (Math.abs(x * along.y - y * along.x) > touching) {
      return []; // this end isn't on A's line
    }
    ends.push(x * along.x + y * along.y);
  }
  const from = Math.max(0, Math.min(...ends));
  const to = Math.min(length, Math.max(...ends));
  if (to - from < smallestCrack) {
    return [];
  }
  return [from, to].map(function (distance) {
    return { x: start.x + along.x * distance, y: start.y + along.y * distance };
  });
}

export { fixCrack, copyWall, edgesTogether, areStillTogether, clickEdges, followEdges, biggestAngle };
