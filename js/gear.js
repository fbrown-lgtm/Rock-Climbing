// gear.js: the climbing gear: harnesses, the chalk bag, the belay device and the figure
// eight knot. Looks only: nothing here changes how the climber moves or falls.
//
// The climber and the belayer each get their gear as a part of their body (body.add),
// so it moves and turns with them, and we never have to move it ourselves.
//
// In these shapes x is to the right, y is up, and - z is toward the wall. So the front of
// a harness is at - z, and the chalk bag is at + z, behind the climber.

import * as THREE from "three";
import { spinOutline } from "./outfit.js";

const harnessMaterial = new THREE.MeshStandardMaterial({ color: "#9b1c2e" }); // dark red
const bagMaterial = new THREE.MeshStandardMaterial({ color: "#7b3fb5" });     // purple
const chalkMaterial = new THREE.MeshStandardMaterial({ color: "white" });
const metalMaterial = new THREE.MeshStandardMaterial({ color: "#8a8f98", metalness: 0.6, roughness: 0.4 });
const deviceMaterial = new THREE.MeshStandardMaterial({ color: "#2f6fde", metalness: 0.4, roughness: 0.4 });

// --- The harness ---

// The belt is made like the shirt (see outfit.js): the outline of one side, as
// [distance from the middle, height], spun all the way round. It's a bit wider than
// the clothes, so it goes around them.
const beltOutline = [[0.150, -0.235], [0.176, -0.23], [0.172, -0.145], [0.150, -0.14]];
const loopRadius = 0.035;                                 // the loop at the front, in meters
const loopSpot = new THREE.Vector3(0, -0.15, -0.135);

// The belt, and the small loop at the front that the rope or the belay device goes on.
function addHarness(body, size) {
  body.add(new THREE.Mesh(spinOutline(beltOutline, size), harnessMaterial));
  const loop = new THREE.Mesh(new THREE.TorusGeometry(loopRadius, 0.009, 8, 20), harnessMaterial);
  loop.rotation.y = Math.PI / 2; // stand it up, pointing away from the body
  loop.position.copy(loopSpot);
  body.add(loop);
}

// The loop around a thigh. thigh is the top piece of a leg (see limbs.js). That piece is
// 1 long and gets stretched, so heights here are parts of the thigh: -0.5 is the hip and
// 0.5 is the knee.
function addLegLoop(thigh) {
  const legLoop = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.1, 16), harnessMaterial);
  legLoop.position.y = -0.2;
  thigh.add(legLoop);
}

// --- The chalk bag ---

// It hangs from the back of the belt. The chalk is a flat white ball sticking out of the top.
function addChalkBag(body, size) {
  const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * size, 0.06 * size, 0.17 * size, 18), bagMaterial);
  bag.position.set(0, -0.27 * size, 0.185 * size);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.075 * size, 0.012 * size, 8, 24), bagMaterial);
  rim.rotation.x = Math.PI / 2; // lay the ring down flat
  rim.position.y = 0.085 * size;
  const chalk = new THREE.Mesh(new THREE.SphereGeometry(0.07 * size, 16, 10), chalkMaterial);
  chalk.scale.y = 0.4;
  chalk.position.y = 0.085 * size;
  bag.add(rim, chalk);
  body.add(bag);
}

// --- The belay device ---

// A small metal block with a metal clip (a carabiner) that joins it to the loop on the
// harness. spot is where the rope comes down to, compared to the body.
function addBelayDevice(body, spot) {
  const device = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.05), deviceMaterial);
  device.position.copy(spot);
  const carabiner = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 8, 20), metalMaterial);
  carabiner.scale.y = 1.4; // longer than it's wide
  carabiner.rotation.x = Math.PI / 2; // lay it down: one end in the loop, the other in the device
  carabiner.position.copy(loopSpot).lerp(spot, 0.5);
  body.add(device, carabiner);
}

// --- The figure eight knot ---

const knotLength = 0.15;
const knotWidth = 0.04;    // how far each side of the 8 sticks out
const knotRope = 0.013;    // a bit thinner than the rope, so you can see the 8

// Going once around, the height goes up and down once (cos) while the side goes left and
// right twice (sin of 2 x the angle). That draws an 8. In the middle, where the rope
// crosses itself, "out" makes one side go over and the other go under.
function makeEightCurve(wide) {
  const spots = [];
  for (let i = 0; i < 40; i = i + 1) {
    const angle = 2 * Math.PI * i / 40;
    const side = wide * Math.sin(2 * angle);
    const height = knotLength / 2 + knotLength / 2 * Math.cos(angle);
    const out = knotRope * 1.1 * Math.sin(angle);
    spots.push(new THREE.Vector3(side, height, out));
  }
  return new THREE.CatmullRomCurve3(spots, true); // true: the end joins the start
}

// Climbers follow the 8 back with the end of the rope, so there are two ropes side by side.
// The bottom of the knot is at (0, 0, 0), and it points up.
function makeKnot(ropeMaterial) {
  const knot = new THREE.Group();
  for (const wide of [knotWidth, knotWidth + knotRope * 2]) {
    knot.add(new THREE.Mesh(new THREE.TubeGeometry(makeEightCurve(wide), 80, knotRope, 8, true), ropeMaterial));
  }
  return knot;
}

export { addHarness, addLegLoop, addChalkBag, addBelayDevice, makeKnot, knotLength };
