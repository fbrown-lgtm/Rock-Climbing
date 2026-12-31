// shadows.js: the shadows (step 59, part 3). Looks only.
//
// How shadows work: before each frame, the computer draws the scene once more
// from the LAMP's view, into a hidden picture called a shadow map. A spot that
// the lamp can't see, because something is in front of it, is in shadow.
//
// That picture has only so many pixels. Spread over a 45 m wall, every shadow
// would be blurry. So it covers only the part of the wall near the climber, and
// it moves along when the climber gets higher.

import * as THREE from "three";
import { scene, renderer, lamp } from "./scene.js";
import { game } from "./state.js";

const shadowRoom = 10;       // shadows reach this far around the climber, in meters
const shadowPixels = 2048;   // the shadow map's width and height. Less is faster but blurrier.
const shadowDarkness = 0.7;  // 0 = no shadows, 1 = the lamp's light is all gone in a shadow
const lampDistance = 40;     // how far away the lamp is, so tall overhangs fit in front of it
const moveAfter = 1.5;       // the shadow area moves once the climber is this far from its middle

renderer.shadowMap.enabled = true;
lamp.castShadow = true;
lamp.shadow.mapSize.set(shadowPixels, shadowPixels);
lamp.shadow.normalBias = 0.03; // stops things from putting thin dark stripes on themselves

// The box the lamp looks at: this far to each side, and this near and far.
const lampView = lamp.shadow.camera;
lampView.left = -shadowRoom;
lampView.right = shadowRoom;
lampView.top = shadowRoom;
lampView.bottom = -shadowRoom;
lampView.near = 1;
lampView.far = lampDistance * 2;

// Which way the lamp is from the climber. It always stays the same, so the
// light on the wall doesn't change when the lamp moves along.
const lampDirection = lamp.position.clone().normalize();
scene.add(lamp.target); // the spot the lamp points at

// Only in the menu of a round wall does the lamp go around with you (step 72):
// this is how far it's turned, in radians. (0 = its normal place.)
let lampTurn = 0;
const straightUp = new THREE.Vector3(0, 1, 0);

function moveLampTo(spot) {
  const direction = lampDirection.clone().applyAxisAngle(straightUp, lampTurn);
  lamp.target.position.copy(spot);
  lamp.position.copy(spot).addScaledVector(direction, lampDistance);
}

function turnLamp(turn) {
  if (turn !== lampTurn) {
    lampTurn = turn;
    moveLampTo(lamp.target.position); // the same spot, but from the new side
  }
}
moveLampTo(new THREE.Vector3(0, 0, 0));

// Called every frame. bodySpot is where the climber is in the real 3D world.
function updateShadows(bodySpot) {
  // No shadows in the menu or the route maker: there you look at whole walls,
  // and you'd see where the shadow area ends.
  const isClimbing = game.isInMenu === false && game.isInMaker === false;
  lamp.shadow.intensity = isClimbing ? shadowDarkness : 0;
  lamp.shadow.autoUpdate = isClimbing; // false: don't draw the lamp's view, to save time

  // Only move now and then. Moving a tiny bit every frame makes the edges of
  // the shadows shimmer.
  if (isClimbing && bodySpot.distanceTo(lamp.target.position) > moveAfter) {
    moveLampTo(bodySpot);
  }
}

// Let a thing (and everything that's part of it, like the climber's head) make shadows.
function makesShadows(thing) {
  thing.traverse(function (part) {
    part.castShadow = true;
  });
}

export { updateShadows, turnLamp, makesShadows };
