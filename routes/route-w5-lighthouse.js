// Route data for "Lighthouse" (step 73), in World 5.
// It's on section 9. Mostly wedges: hands can hold their flat tops. Some have a jug on
// them, and those are good places to rest.
// (What each part of a hold means is explained in route-5-6.js.)

import { world5Sections } from "./world-5-wall.js";

// World 5's round wall came before its climbs, so this climb doesn't have its own
// wall. It goes on section 9. (Lists count from 0, so section 9 is number 8.)
const section = world5Sections[8];

export const lighthouse = {
  id: "lighthouse",
  name: "Lighthouse",
  grade: "5.7",
  difficulty: 340, // the grading score, from the test climber in js/grader.js (2027-01-01)
  holdColor: "crimson",

  // Which section it stands on (see stripRoutesFor in js/wall.js), and that
  // section's sides and shape.
  sectionId: section.id,
  edges: section.edges,
  panelWall: section.panelWall,

  // Lead clips can go right beside the volumes (see js/clips.js).
  clipsBesideVolumes: true,

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h4",
    rightHand: "h6"
  },

  // x and y are spots on the wall's flat map (the wall unfolded).
  // onVolume: this hold is on the volume with that id, not on the wall (step 65).
  holds: [
    { id: "h1", kind: "start", type: "jug", x: 0.04, y: 0.45, scale: 1.5 },
    { id: "h2", kind: "start", type: "jug", x: 0.93, y: 0.54, scale: 1.5 },
    { id: "h3", kind: "normal", type: "volume", shape: "wedge", x: -0.1, y: 1.45 },
    { id: "h4", kind: "start", type: "jug", x: -0.1, y: 1.45, scale: 1.5, onVolume: "h3" },
    { id: "h5", kind: "normal", type: "volume", shape: "wedge", x: 1, y: 1.53 },
    { id: "h6", kind: "start", type: "jug", x: 1, y: 1.53, scale: 1.5, onVolume: "h5" },
    { id: "h7", kind: "normal", type: "volume", shape: "hexagon", x: 0.42, y: 2.38, scale: 1.2 },
    { id: "h8", kind: "normal", type: "jug", x: 0.42, y: 2.38, scale: 1.5, onVolume: "h7" },
    { id: "h9", kind: "normal", type: "volume", shape: "wedge", x: -0.59, y: 2.92, scale: 1.3 },
    { id: "h10", kind: "normal", type: "jug", x: -0.59, y: 2.92, scale: 1.9, onVolume: "h9" },
    { id: "h11", kind: "normal", type: "volume", shape: "hexagon", x: -0.92, y: 3.93, scale: 1.2 },
    { id: "h12", kind: "normal", type: "jug", x: -0.92, y: 3.93, scale: 1.5, onVolume: "h11" },
    { id: "h13", kind: "normal", type: "volume", shape: "ridge", x: -0.06, y: 4.89, scale: 1.1 },
    { id: "h14", kind: "normal", type: "jug", x: -0.06, y: 4.83, scale: 1.9, onVolume: "h13" },
    { id: "h15", kind: "normal", type: "volume", shape: "wedge", x: -0.28, y: 5.6, scale: 1.5 },
    { id: "h16", kind: "normal", type: "jug", x: -0.28, y: 5.6, scale: 2.5, onVolume: "h15" },
    { id: "h17", kind: "normal", type: "volume", shape: "wedge", x: -0.37, y: 6.49, scale: 1.3 },
    { id: "h18", kind: "normal", type: "jug", x: -0.37, y: 6.49, scale: 1.9, onVolume: "h17" },
    { id: "h19", kind: "normal", type: "volume", shape: "hexagon", x: 0.28, y: 7.41, scale: 1.2 },
    { id: "h20", kind: "normal", type: "jug", x: 0.28, y: 7.41, scale: 1.5, onVolume: "h19" },
    { id: "h21", kind: "normal", type: "volume", shape: "wedge", x: 0.05, y: 8.3, scale: 1.3 },
    { id: "h22", kind: "normal", type: "jug", x: 0.05, y: 8.3, scale: 1.9, onVolume: "h21" },
    { id: "h23", kind: "normal", type: "volume", shape: "ridge", x: 0.45, y: 8.96, scale: 1.1 },
    { id: "h24", kind: "normal", type: "jug", x: 0.45, y: 8.9, scale: 1.9, onVolume: "h23" },
    { id: "h25", kind: "normal", type: "volume", shape: "wedge", x: -1.43, y: 9.64, scale: 1.3 },
    { id: "h26", kind: "normal", type: "jug", x: -1.43, y: 9.64, scale: 1.9, onVolume: "h25" },
    { id: "h27", kind: "normal", type: "volume", shape: "wedge", x: -1.06, y: 10.49, scale: 1.5 },
    { id: "h28", kind: "normal", type: "jug", x: -1.06, y: 10.49, scale: 2.5, onVolume: "h27" },
    { id: "h29", kind: "normal", type: "volume", shape: "wedge", x: -1.28, y: 11.96, scale: 1.5 },
    { id: "h30", kind: "normal", type: "jug", x: -1.28, y: 11.96, scale: 2.5, onVolume: "h29" },
    { id: "h31", kind: "normal", type: "volume", shape: "wedge", x: -2.16, y: 11.9, scale: 1.3 },
    { id: "h32", kind: "normal", type: "jug", x: -2.16, y: 11.9, scale: 1.9, onVolume: "h31" },
    { id: "h33", kind: "normal", type: "volume", shape: "wedge", x: -2.1, y: 12.87, scale: 1.5 },
    { id: "h34", kind: "normal", type: "volume", shape: "wedge", x: -1.43, y: 13.92, scale: 1.2 },
    { id: "h35", kind: "normal", type: "volume", shape: "wedge", x: -2.43, y: 13.97, scale: 1.5 },
    { id: "h36", kind: "normal", type: "jug", x: -2.43, y: 13.97, scale: 2.5, onVolume: "h35" },
    { id: "h37", kind: "normal", type: "volume", shape: "wedge", x: -1.31, y: 15.21, scale: 1.3 },
    { id: "h38", kind: "normal", type: "jug", x: -1.31, y: 15.21, scale: 1.9, onVolume: "h37" },
    { id: "h39", kind: "normal", type: "volume", shape: "wedge", x: -1.73, y: 16.14, scale: 1.2 },
    { id: "h40", kind: "normal", type: "volume", shape: "wedge", x: -0.75, y: 16.98, scale: 1.5 },
    { id: "h41", kind: "normal", type: "volume", shape: "ridge", x: -1.28, y: 17.82, scale: 1.1 },
    { id: "h42", kind: "normal", type: "jug", x: -1.28, y: 17.76, scale: 1.9, onVolume: "h41" },
    { id: "h43", kind: "finish", type: "jug", x: -0.81, y: 18.59 }
  ]
};
