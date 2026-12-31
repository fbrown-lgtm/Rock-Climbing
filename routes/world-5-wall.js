// world-5-wall.js: World 5's wall (step 72). It's a round wall, like an island in
// the middle of the room: 12 flat sides that stand in a ring, 18 m high. As in
// World 4, the whole wall comes first, and the climbs go on it later (step 73).
//
// The sections are in order going round the island, and after number 12 comes
// number 1 again. It starts with gentle slabs, gets steeper until sections 7 and 8,
// and then goes back.
//
// Each section is written down as if it stood alone in front of you, just like a
// section of World 4 (see world-4-wall.js for what the words mean). The game
// turns it to its own place in the ring (see turnAroundRing in js/wall.js).
//
// Two sections side by side share a corner line: the "right" points of one are the
// same real spots as the "left" points of the next. A script worked out the numbers,
// so don't change them by hand, or gaps will show. And every section must be equally
// wide at the floor (sideWidth in js/worlds.js), or the ring won't close.
//
// Section 11 has a big crack (Amy): a V folded into the wall, from the floor to the
// top. It gets narrower and less deep going up. The map is the wall unfolded, so there
// the crack's two walls lie flat, and the section is wider than its 3.5 m.

// A bare section has no holds, but the game always wants to know where the climber
// is. So it stands on the bare wall. (You can't see it: the menu hides the climber.)
const bareWallStart = {
  leftFoot: "wall -0.3 0.4",
  rightFoot: "wall 0.3 0.5",
  leftHand: "wall -0.3 1.4",
  rightHand: "wall 0.3 1.5"
};

export const world5Sections = [
  // 1. A gentle slab.
  {
    id: "world-5-section-1",
    name: "Section 1",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.2324, y: 12.1545 },
        left1: { x: -1.2324, y: 12.1545 },
        right2: { x: 1.2324, y: 18.1545 },
        left2: { x: -1.2324, y: 18.1545 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: -9.1454 },
        { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 9.1454, attachedTo: "panel1" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 2. A gentle slab.
  {
    id: "world-5-section-2",
    name: "Section 2",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.2324, y: 12.1545 },
        left1: { x: -1.2324, y: 12.1545 },
        right2: { x: 1.2324, y: 18.1545 },
        left2: { x: -1.2324, y: 18.1545 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: -9.1454 },
        { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 9.1454, attachedTo: "panel1" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 3. Turned: from slab to straight.
  {
    id: "world-5-section-3",
    name: "Section 3",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.75, y: 12 },
        left1: { x: -1.7995, y: 12.1654 },
        right2: { x: 2.0293, y: 17.9935 },
        left2: { x: -1.5202, y: 18.1589 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: 0 },
        { id: "panel2", points: ["left0", "right1", "left1"], angle: -34.0095, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "right2", "left2"], angle: 9.0103, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 4. Straight up and down.
  {
    id: "world-5-section-4",
    name: "Section 4",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.75, y: 18 },
        left1: { x: -1.75, y: 18 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 5. Turned: from straight to overhang.
  {
    id: "world-5-section-5",
    name: "Section 5",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.75, y: 6 },
        left1: { x: -1.75, y: 6 },
        right2: { x: 2.6559, y: 12.8869 },
        left2: { x: -2.8102, y: 11.9056 },
        right3: { x: 1.5956, y: 18.7925 },
        left3: { x: -3.8704, y: 17.8112 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
        { id: "panel2", points: ["left1", "right1", "right2"], angle: 29.3994, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right2", "left2"], angle: -46.276, attachedTo: "panel2" },
        { id: "panel4", points: ["left2", "right2", "right3", "left3"], angle: 0, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 6. Turned: a steeper overhang.
  {
    id: "world-5-section-6",
    name: "Section 6",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 2.0088, y: 6.0773 },
        left1: { x: -1.8713, y: 5.9988 },
        right2: { x: 4.3138, y: 13.5396 },
        left2: { x: -2.0878, y: 12.9416 },
        right3: { x: 3.7557, y: 19.5136 },
        left3: { x: -2.6459, y: 18.9156 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: 9.1454 },
        { id: "panel2", points: ["left0", "right1", "left1"], angle: -17.0166, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "right2"], angle: 35.9769, attachedTo: "panel2" },
        { id: "panel4", points: ["left1", "right2", "left2"], angle: -8.7152, attachedTo: "panel3" },
        { id: "panel5", points: ["left2", "right2", "right3", "left3"], angle: -30.067, attachedTo: "panel4" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 7. The steepest side.
  {
    id: "world-5-section-7",
    name: "Section 7",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 2.0088, y: 6.0773 },
        left1: { x: -2.0088, y: 6.0773 },
        right2: { x: 3.3029, y: 13.7795 },
        left2: { x: -3.3029, y: 13.7795 },
        right3: { x: 3.3029, y: 19.7795 },
        left3: { x: -3.3029, y: 19.7795 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 9.1454 },
        { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 29.6865, attachedTo: "panel1" },
        { id: "panel3", points: ["left2", "right2", "right3", "left3"], angle: -38.8319, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 8. The steepest side.
  {
    id: "world-5-section-8",
    name: "Section 8",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 2.0088, y: 6.0773 },
        left1: { x: -2.0088, y: 6.0773 },
        right2: { x: 3.3029, y: 13.7795 },
        left2: { x: -3.3029, y: 13.7795 },
        right3: { x: 3.3029, y: 19.7795 },
        left3: { x: -3.3029, y: 19.7795 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 9.1454 },
        { id: "panel2", points: ["left1", "right1", "right2", "left2"], angle: 29.6865, attachedTo: "panel1" },
        { id: "panel3", points: ["left2", "right2", "right3", "left3"], angle: -38.8319, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 9. Turned: back to a smaller overhang.
  {
    id: "world-5-section-9",
    name: "Section 9",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.75, y: 6 },
        left1: { x: -2.1303, y: 6.0709 },
        right2: { x: 1.9128, y: 12.9443 },
        left2: { x: -4.4913, y: 13.5157 },
        right3: { x: 2.446, y: 18.9206 },
        left3: { x: -3.9581, y: 19.492 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: 0 },
        { id: "panel2", points: ["left0", "right1", "left1"], angle: 16.5678, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "right2"], angle: 21.9943, attachedTo: "panel2" },
        { id: "panel4", points: ["left1", "right2", "left2"], angle: 7.3098, attachedTo: "panel3" },
        { id: "panel5", points: ["left2", "right2", "right3", "left3"], angle: -33.6239, attachedTo: "panel4" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 10. Turned: from overhang to straight.
  {
    id: "world-5-section-10",
    name: "Section 10",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.75, y: 6 },
        left1: { x: -1.75, y: 6 },
        right2: { x: 1.75, y: 12 },
        left2: { x: -3.7656, y: 12.6474 },
        right3: { x: 2.4494, y: 17.9591 },
        left3: { x: -3.0662, y: 18.6064 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
        { id: "panel2", points: ["left1", "right1", "right2"], angle: 0, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right2", "left2"], angle: 41.6159, attachedTo: "panel2" },
        { id: "panel4", points: ["left2", "right2", "right3", "left3"], angle: -19.5505, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 11. Straight up and down, with a big crack.
  {
    id: "world-5-section-11",
    name: "Section 11",
    isBareSection: true,
    edges: { left: -1.75, right: 2.1206 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        crackLeft0: { x: -0.85, y: 0 },
        crackLeft1: { x: 0, y: 18 },
        left1: { x: -1.75, y: 18 },
        crackMiddle0: { x: 0.3704, y: -0.0246 },
        crackMiddle1: { x: 0.4359, y: 17.9912 },
        crackRight0: { x: 1.5902, y: 0.0222 },
        crackRight1: { x: 0.8715, y: 18.0079 },
        right0: { x: 2.7893, y: 0.0668 },
        right1: { x: 2.1206, y: 18.0544 }
      },
      panels: [
        { id: "panel1", points: ["left0", "crackLeft0", "crackLeft1", "left1"], angle: 0 },
        { id: "panel2", points: ["crackLeft1", "crackLeft0", "crackMiddle0", "crackMiddle1"], angle: -55.038, attachedTo: "panel1" },
        { id: "panel3", points: ["crackMiddle1", "crackMiddle0", "crackRight0", "crackRight1"], angle: 109.9949, attachedTo: "panel2" },
        { id: "panel4", points: ["crackRight1", "crackRight0", "right0", "right1"], angle: -55.0081, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 12. Turned: from straight to slab.
  {
    id: "world-5-section-12",
    name: "Section 12",
    isBareSection: true,
    edges: { left: -1.75, right: 1.75 },
    panelWall: {
      points: {
        left0: { x: -1.75, y: 0 },
        right0: { x: 1.75, y: 0 },
        right1: { x: 1.2324, y: 12.1545 },
        left1: { x: -2.3171, y: 11.9866 },
        right2: { x: 0.9488, y: 18.1478 },
        left2: { x: -2.6006, y: 17.9799 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: -9.1454 },
        { id: "panel2", points: ["left0", "right1", "left1"], angle: 34.0414, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "right2", "left2"], angle: 0, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  }
];
