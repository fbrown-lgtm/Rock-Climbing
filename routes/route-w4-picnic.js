// Route data for "Picnic" (step 67), in World 4.
// An easy climb: jugs all the way, with horns in between. The wall is straight at first,
// and then it leans back a little.
// (What each part of a hold means is explained in route-5-6.js.)

import { world4Sections } from "./world-4-wall.js";

// World 4's wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 9. (Lists count from 0, so section 9 is number 8.)
const section = world4Sections[8];

export const picnic = {
  id: "picnic",
  name: "Picnic",
  grade: "5.7",
  difficulty: 356, // the grading score, from the test climber in js/grader.js (2026-12-31)
  holdColor: "orange",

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
  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.3, y: 0.5 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.5 },
    { id: "h5", kind: "normal", type: "horn", x: -0.2, y: 2 },
    { id: "h6", kind: "normal", type: "jug", x: -0.3, y: 2.6 },
    { id: "h7", kind: "normal", type: "jug", x: 0.1, y: 2.9, scale: 1.5 },
    { id: "h8", kind: "normal", type: "jug", x: 0.5, y: 4.3 },
    { id: "h9", kind: "normal", type: "jug", x: 0, y: 4.7, scale: 1.5 },
    { id: "h10", kind: "normal", type: "horn", x: -0.3, y: 5.2 },
    { id: "h11", kind: "normal", type: "jug", x: 0.5, y: 5.6 },
    { id: "h12", kind: "normal", type: "jug", x: -0.3, y: 5.8 },
    { id: "h13", kind: "normal", type: "jug", x: 0.5, y: 6.9, scale: 1.5 },
    { id: "h14", kind: "normal", type: "jug", x: -0.5, y: 7.6 },
    { id: "h15", kind: "normal", type: "jug", x: 0.5, y: 8.3, scale: 1.5 },
    { id: "h16", kind: "normal", type: "horn", x: -0.2, y: 9 },
    { id: "h17", kind: "normal", type: "jug", x: 0.3, y: 9.7 },
    { id: "h18", kind: "normal", type: "jug", x: 0.5, y: 10.5, scale: 1.5 },
    { id: "h19", kind: "normal", type: "horn", x: 0.2, y: 11 },
    { id: "h20", kind: "normal", type: "jug", x: 0.5, y: 12.3, scale: 1.5 },
    { id: "h21", kind: "normal", type: "jug", x: -0.2, y: 13.1, scale: 1.5 },
    { id: "h22", kind: "normal", type: "horn", x: 0.2, y: 13.7 },
    { id: "h23", kind: "normal", type: "jug", x: 0.4, y: 14.9 },
    { id: "h24", kind: "normal", type: "horn", x: -0.1, y: 15.8 },
    { id: "h25", kind: "finish", type: "jug", x: 0, y: 17.4 }
  ]
};
