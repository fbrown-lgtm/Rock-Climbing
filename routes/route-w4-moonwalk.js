// Route data for "Moonwalk" (step 68), in World 4.
// The steepest climb in World 4: 60 degrees, almost a roof. It goes sideways across the
// steep part, so climb it fast. Then it goes back to the left on many kinds of holds.
// The straight end is easier, mostly on jugs (Amy).
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 7. (Lists count from 0, so section 7 is number 6.)
const section = world4Sections[6];

export const moonwalk = {
  id: "moonwalk",
  name: "Moonwalk",
  grade: "5.12",
  difficulty: 596, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "cyan",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  wallPanels: section.wallPanels,

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.9, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: -0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.9, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: -0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "volume", x: -0.5, y: 2.4, shape: "ridge" },
    { id: "h6", kind: "normal", type: "horn", x: -0.5, y: 2.4, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "sloper", x: -0.8, y: 2.9 },
    { id: "h8", kind: "normal", type: "rail", x: -0.9, y: 3.6 },
    { id: "h9", kind: "normal", type: "volume", x: -0.2, y: 3.5, shape: "wedge" },
    { id: "h10", kind: "normal", type: "edge", x: -0.3, y: 4.5 },
    { id: "h11", kind: "normal", type: "jug", x: -0.5, y: 5.3 },
    { id: "h12", kind: "normal", type: "edge", x: 0, y: 5.8 },
    { id: "h13", kind: "normal", type: "jug", x: -0.6, y: 6.3 },
    { id: "h14", kind: "normal", type: "rail", x: 0.5, y: 7.1 },
    { id: "h15", kind: "normal", type: "jug", x: 0, y: 7.7, scale: 1.5 },
    { id: "h16", kind: "normal", type: "jug", x: 0.5, y: 8.5 },
    { id: "h17", kind: "normal", type: "jug", x: 0.3, y: 9.1 },
    { id: "h18", kind: "normal", type: "rail", x: 0.7, y: 9.4 },
    { id: "h19", kind: "normal", type: "jug", x: 0.4, y: 9.8 },
    { id: "h20", kind: "normal", type: "jug", x: 0.3, y: 10.5 },
    { id: "h21", kind: "normal", type: "volume", x: 0.6, y: 11, shape: "hexagon" },
    { id: "h22", kind: "normal", type: "edge", x: 0.6, y: 11, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "gaston", x: 0.9, y: 11.6, side: "left" },
    { id: "h24", kind: "normal", type: "rail", x: 0.1, y: 12.1 },
    { id: "h25", kind: "normal", type: "volume", x: 0.4, y: 13.4, shape: "wedge" },
    { id: "h26", kind: "normal", type: "jug", x: -0.2, y: 14 },
    { id: "h27", kind: "normal", type: "jug", x: -0.4, y: 14.3 },
    { id: "h28", kind: "normal", type: "jug", x: -0.2, y: 14.6 },
    { id: "h29", kind: "normal", type: "sloper", x: -0.5, y: 15 },
    { id: "h30", kind: "normal", type: "jug", x: 0, y: 15.7 },
    { id: "h31", kind: "normal", type: "jug", x: -0.6, y: 16.6 },
    { id: "h32", kind: "normal", type: "jug", x: -0.1, y: 16.6 },
    { id: "h33", kind: "normal", type: "horn", x: -0.6, y: 17.2 },
    { id: "h34", kind: "finish", type: "jug", x: 0, y: 18.4 }
  ]
};
