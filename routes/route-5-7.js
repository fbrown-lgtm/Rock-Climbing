// Graded 5.9 on 2026-12-27 by the test climber (js/grader.js), so all climbs are graded the same way.
// Regraded to 5.9 on 2026-12-22 (Amy): difficulty = stamina + 20 x (10 - average position score) + 3 x average wall angle.
// Route data for "Mixed Bag" (first called "Hold Sampler"), graded 5.8 (was 5.7; Amy regraded after the climbs got longer) (step 32).
// A short route to try the three new holds:
//   pinch      - a tall thin block you squeeze from both sides
//   undercling - a ledge you grab from underneath; best when your hand
//                is LOW (below your body's middle), so you pull up on it
//   volume     - a big shape on the wall; great for feet, but a hand on it
//                counts as a hand in the air
// (See routes/route-5-6.js for what each part of a hold means.)

export const holdSampler = {
  id: "hold-sampler",
  name: "Mixed Bag",
  grade: "5.9",
  difficulty: 407, // the grading score, from the test climber in js/grader.js (2026-12-27)
  holdColor: "purple",

  // The wall: one straight panel, 15 tall (Amy made every climb 5 longer).
  wallPanels: [
    { height: 15, angle: 0 }
  ],

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "volume", x: -0.4, y: 0.5 },
    { id: "h2", kind: "start", type: "volume", x: 0.5, y: 0.3 },
    { id: "h3", kind: "start", type: "pinch", x: -0.5, y: 1.5 },
    { id: "h4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
    { id: "h5", kind: "normal", type: "volume", x: 0.0, y: 2.2 },
    { id: "h6", kind: "normal", type: "pinch", x: -0.5, y: 2.7 },
    { id: "h7", kind: "normal", type: "undercling", x: 0.4, y: 2.9 },
    { id: "h8", kind: "normal", type: "jug", x: -0.2, y: 3.6 },
    { id: "h9", kind: "normal", type: "volume", x: 0.6, y: 4.0 },
    { id: "h10", kind: "normal", type: "pinch", x: -0.5, y: 4.5 },
    { id: "h11", kind: "normal", type: "undercling", x: 0.2, y: 4.9 },
    { id: "h12", kind: "normal", type: "jug", x: 0.5, y: 5.6 },
    { id: "h13", kind: "normal", type: "volume", x: -0.4, y: 6.0 },
    { id: "h14", kind: "normal", type: "pinch", x: 0.1, y: 6.6 },
    { id: "h15", kind: "normal", type: "undercling", x: -0.4, y: 7.1 },
    { id: "h16", kind: "normal", type: "jug", x: 0.4, y: 7.7 },
    { id: "h17", kind: "normal", type: "pinch", x: -0.2, y: 8.4 },
    { id: "h18", kind: "normal", type: "volume", x: 0.2, y: 9.3 },
    { id: "h19", kind: "normal", type: "pinch", x: -0.5, y: 9.5 },
    { id: "h20", kind: "normal", type: "undercling", x: 0.2, y: 9.9 },
    { id: "h21", kind: "normal", type: "jug", x: 0.5, y: 10.6 },
    { id: "h22", kind: "normal", type: "volume", x: -0.4, y: 11.0 },
    { id: "h23", kind: "normal", type: "pinch", x: 0.1, y: 11.6 },
    { id: "h24", kind: "normal", type: "undercling", x: -0.4, y: 12.1 },
    { id: "h25", kind: "normal", type: "jug", x: 0.4, y: 12.7 },
    { id: "h26", kind: "normal", type: "pinch", x: -0.2, y: 13.4 },
    { id: "h27", kind: "finish", type: "jug", x: 0.2, y: 14.3 }
  ]
};
