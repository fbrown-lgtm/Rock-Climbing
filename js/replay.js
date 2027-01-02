// replay.js: the Watch button (Amy). The climber goes up a climb the way the
// grader found, one move after another, so you can see why it got its grade.
//
// A way up is a list of positions, like ["h3|h4|h1|h2", "h5|h4|h1|h2", ...]
// (see grader.js). For each move, the cubes and the body glide from where they
// are to where the next position puts them.

import { body, limbNames, limbMarkers, updateClimber } from "./climber.js";
import { putClimberIn, saveClimber, putClimberBack } from "./grader.js";

const glideTime = 0.6; // seconds for the cubes and body to glide to the next position
const moveTime = 1;    // seconds from the start of one move to the start of the next
const lastWait = 2;    // seconds to stay at the finish before it's over

// The replay that's going on (null = none):
//   wayUp        the list of positions
//   moveNumber   which move it's doing (0 = still at the start)
//   seconds      how long this move has been going on
//   from, to     where the body and cubes were, and where they're going
//   before       the climber from before the replay, to put back afterwards
//   showMove     called at the start of each move, with its number
//   whenDone     called when the replay is over
let replay = null;

// How fast to watch (Amy): 1 is the normal speed, 2 is twice as fast. The camera
// uses it too (followClimber in main.js). Every replay starts at 1 again.
const replaySpeeds = [1, 2, 4];
let replaySpeed = 1;

// Go to the next speed in the list. After the last one comes the first one again.
function nextReplaySpeed() {
  let place = replaySpeeds.indexOf(replaySpeed) + 1;
  if (place === replaySpeeds.length) {
    place = 0;
  }
  replaySpeed = replaySpeeds[place];
}

function startReplay(wayUp, showMove, whenDone) {
  replay = {
    wayUp: wayUp,
    moveNumber: 0,
    seconds: 0,
    from: null,
    to: null,
    before: saveClimber(),
    showMove: showMove,
    whenDone: whenDone
  };
  putClimberIn(wayUp[0]);
  updateClimber();
  replay.from = spotsNow();
  replay.to = spotsNow(); // the first second, it just stands at the start
  showMove(0);
}

// Also what the Stop button does.
function stopReplay() {
  if (replay === null) {
    return;
  }
  const whenDone = replay.whenDone;
  replaySpeed = 1;
  putClimberBack(replay.before);
  replay = null;
  whenDone();
}

// Where the body and the four cubes are now.
function spotsNow() {
  const spots = { body: body.position.clone() };
  for (const limb of limbNames) {
    spots[limb] = limbMarkers[limb].position.clone();
  }
  return spots;
}

function startNextMove() {
  replay.moveNumber = replay.moveNumber + 1;
  replay.seconds = 0;
  replay.from = spotsNow();
  // Put the climber in the next position to see where everything goes.
  // (moveReplay puts it back at "from" before the page draws it.)
  putClimberIn(replay.wayUp[replay.moveNumber]);
  updateClimber();
  replay.to = spotsNow();
  replay.showMove(replay.moveNumber);
}

// Called every frame (by animate in main.js).
function moveReplay(seconds) {
  if (replay === null) {
    return;
  }
  // At 2x, every second counts as two, so everything happens twice as fast.
  replay.seconds = replay.seconds + seconds * replaySpeed;
  const isLastMove = replay.moveNumber === replay.wayUp.length - 1;
  if (isLastMove && replay.seconds >= glideTime + lastWait) {
    stopReplay();
    return;
  }
  if (isLastMove === false && replay.seconds >= moveTime) {
    startNextMove();
  }

  const t = Math.min(replay.seconds / glideTime, 1); // 0 at the start of the glide, 1 at the end
  const smooth = t * t * (3 - 2 * t); // start slowly, speed up, slow down at the end
  body.position.lerpVectors(replay.from.body, replay.to.body, smooth);
  for (const limb of limbNames) {
    limbMarkers[limb].position.lerpVectors(replay.from[limb], replay.to[limb], smooth);
  }
}

export { startReplay, stopReplay, moveReplay, nextReplaySpeed, replaySpeed };
