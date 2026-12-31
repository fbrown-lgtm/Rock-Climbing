// world-4-wall.js: World 4's wall (step 66). In the other worlds, the climbs came
// first. Here the whole wall comes first, and the climbs go on it later (steps 67
// and 68). It goes from slab to very steep and back to slab.
//
// The wall is a list of sections, from left to right, with room for one climb on
// each. The sections stand side by side, just like the climbs of the other worlds
// (see buildWall in js/wall.js).
//
// A section is a lot like a route. It has an id, holds, and a wall:
//   edges       where its left and right side are, measured from its own middle
//   wallPanels  panels stacked from the bottom up (below 0 = slab, above 0 = overhang)
//   panelWall   connected panels (see js/panels.js). These sections are turned, to
//               reach from the edge of the section on their left ("left" points) to
//               the edge of the section on their right ("right" points). A script
//               worked out the numbers, so don't change them by hand, or gaps will
//               show. If you change a section with wallPanels, the turned sections
//               next to it need new numbers too.

// isBareSection: true means it has no name or grade to show. A climb whose sectionId
// is this section's id takes its place on the wall (step 67).

// A bare section has no holds, but the game always wants to know where the climber
// is. So it stands on the bare wall. (You can't see it: the menu hides the climber.)
const bareWallStart = {
  leftFoot: "wall -0.3 0.4",
  rightFoot: "wall 0.3 0.5",
  leftHand: "wall -0.3 1.4",
  rightHand: "wall 0.3 1.5"
};

export const world4Sections = [
  // 1. A hard slab.
  {
    id: "world-4-section-1",
    name: "Section 1",
    isBareSection: true,
    edges: { left: -1.1, right: 1.1 },
    wallPanels: [
      { height: 15, angle: -20 },
      { height: 4, angle: -10 }
    ],
    startPositions: bareWallStart,
    holds: []
  },
  // 2. Wide, for a climb that goes sideways.
  {
    id: "world-4-section-2",
    name: "Section 2",
    isBareSection: true,
    edges: { left: -2.25, right: 2.25 },
    panelWall: {
      points: {
        left0: { x: -2.25, y: 0 },
        right0: { x: 2.25, y: 0 },
        left1: { x: -2.25, y: 15 },
        right1: { x: 4.79, y: 15.7971 },
        left2: { x: -2.1432, y: 18.9986 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "left1"], angle: -20 },
        { id: "panel2", points: ["left1", "right0", "right1"], angle: 51.7095, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "left2"], angle: -6.6399, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 3. Straight up and down, for an easy climb.
  {
    id: "world-4-section-3",
    name: "Section 3",
    isBareSection: true,
    edges: { left: -1.1, right: 1.1 },
    wallPanels: [
      { height: 16, angle: 0 }
    ],
    startPositions: bareWallStart,
    holds: []
  },
  // 4. Wide, for a climb that goes sideways.
  {
    id: "world-4-section-4",
    name: "Section 4",
    isBareSection: true,
    edges: { left: -2.25, right: 2.25 },
    panelWall: {
      points: {
        left0: { x: -2.25, y: 0 },
        right0: { x: 2.25, y: 0 },
        right1: { x: 2.25, y: 4 },
        right2: { x: 0.367, y: 11.7752 },
        left1: { x: -8.8306, y: 14.5841 },
        right3: { x: -2.1007, y: 17.2443 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: 0 },
        { id: "panel2", points: ["left0", "right1", "right2"], angle: 53.2252, attachedTo: "panel1" },
        { id: "panel3", points: ["left0", "right2", "right3", "left1"], angle: -92.5078, attachedTo: "panel2" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 5. Very overhanging: 45 degrees.
  {
    id: "world-4-section-5",
    name: "Section 5",
    isBareSection: true,
    edges: { left: -1.2, right: 1.2 },
    wallPanels: [
      { height: 4, angle: 0 },
      { height: 8, angle: 45 },
      { height: 6, angle: 0 }
    ],
    startPositions: bareWallStart,
    holds: []
  },
  // 6. Very overhanging: from 45 over to 60 degrees.
  {
    id: "world-4-section-6",
    name: "Section 6",
    isBareSection: true,
    edges: { left: -1.3, right: 1.3 },
    panelWall: {
      points: {
        left0: { x: -1.3, y: 0 },
        right0: { x: 1.3, y: 0 },
        left1: { x: -1.3, y: 4 },
        right1: { x: 1.3, y: 4 },
        right2: { x: 1.3, y: 10 },
        left2: { x: -1.8804, y: 11.9789 },
        right3: { x: -0.7683, y: 18.7591 },
        left3: { x: -3.2593, y: 17.8183 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
        { id: "panel2", points: ["left1", "right1", "right2"], angle: 60, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right2", "left2"], angle: -33.9762, attachedTo: "panel2" },
        { id: "panel4", points: ["left2", "right2", "right3", "left3"], angle: -59.45, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 7. Very overhanging: 60 degrees, almost a roof.
  {
    id: "world-4-section-7",
    name: "Section 7",
    isBareSection: true,
    edges: { left: -1.2, right: 1.2 },
    wallPanels: [
      { height: 4, angle: 0 },
      { height: 6, angle: 60 },
      { height: 9, angle: 0 }
    ],
    startPositions: bareWallStart,
    holds: []
  },
  // 8. Wide, for a climb that goes sideways.
  {
    id: "world-4-section-8",
    name: "Section 8",
    isBareSection: true,
    edges: { left: -2.25, right: 2.25 },
    panelWall: {
      points: {
        left0: { x: -2.25, y: 0 },
        right0: { x: 2.25, y: 0 },
        left1: { x: -2.25, y: 4 },
        right1: { x: 2.25, y: 8 },
        left2: { x: -4.5202, y: 9.5539 },
        left3: { x: -1.2649, y: 17.9446 },
        right2: { x: 7.1175, y: 16.7354 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1", "left1"], angle: 0 },
        { id: "panel2", points: ["left1", "right1", "left2"], angle: 66.659, attachedTo: "panel1" },
        { id: "panel3", points: ["left2", "right1", "left3"], angle: -43.9052, attachedTo: "panel2" },
        { id: "panel4", points: ["left3", "right1", "right2"], angle: -8.7177, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 9. Straight, then a gentle slab, for an easy climb.
  {
    id: "world-4-section-9",
    name: "Section 9",
    isBareSection: true,
    edges: { left: -1.1, right: 1.1 },
    wallPanels: [
      { height: 8, angle: 0 },
      { height: 10, angle: -10 }
    ],
    startPositions: bareWallStart,
    holds: []
  },
  // 10. Wide, for a climb that goes sideways.
  {
    id: "world-4-section-10",
    name: "Section 10",
    isBareSection: true,
    edges: { left: -2.25, right: 2.25 },
    panelWall: {
      points: {
        left0: { x: -2.25, y: 0 },
        right0: { x: 2.25, y: 0 },
        right1: { x: 2.25, y: 4 },
        left1: { x: -2.3574, y: 7.9993 },
        right2: { x: 3.57, y: 18.9418 },
        left2: { x: -2.4392, y: 17.9989 }
      },
      panels: [
        { id: "panel1", points: ["left0", "right0", "right1"], angle: -10 },
        { id: "panel2", points: ["left0", "right1", "left1"], angle: 13.2744, attachedTo: "panel1" },
        { id: "panel3", points: ["left1", "right1", "right2"], angle: -24.6665, attachedTo: "panel2" },
        { id: "panel4", points: ["left1", "right2", "left2"], angle: 19.0916, attachedTo: "panel3" }
      ]
    },
    startPositions: bareWallStart,
    holds: []
  },
  // 11. A hard slab.
  {
    id: "world-4-section-11",
    name: "Section 11",
    isBareSection: true,
    edges: { left: -1.1, right: 1.1 },
    wallPanels: [
      { height: 4, angle: -10 },
      { height: 15, angle: -20 }
    ],
    startPositions: bareWallStart,
    holds: []
  }
];
