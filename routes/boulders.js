// The boulders (Amy): really short climbs that give stamina back after you've hit the
// ground. There are 4 easy, 5 medium, 5 hard, 3 expert and 1 impossible one. You get a
// random one, but with full stamina you can pick (see js/boulderpicker.js).
// They aren't in any world, and they don't count as ascents.
// (What each part of a hold means is explained in route-5-6.js.)

// What each difficulty is like. Change a number to change all of its boulders.
// (staminaBack = how much lost stamina you get back at the top.)
export const difficulties = {
  easy: { staminaBack: 25, holdColor: "limegreen" },
  medium: { staminaBack: 50, holdColor: "deepskyblue" },
  hard: { staminaBack: 75, holdColor: "darkorange" },
  expert: { staminaBack: 100, holdColor: "mediumpurple" },
  impossible: { staminaBack: 500, holdColor: "black" } // all of it (Amy)
};

// Every boulder's own wall and holds. The finish is never higher than about 3 m (10 feet),
// and the climbs go sideways, or you could reach the finish in one or two moves.
// "stamina" is the boulder's own small bar, and it decides how fast you have to climb (Amy):
// about 1 move a second on a hard boulder, 2 on an expert one and 2 and a half on the
// impossible one, with no extra moves. Slower, and you run out
// before the top. More stamina gives you more time.
// The number after each score is how many moves the test climber in js/grader.js needed.
export const boulders = [
  {
    id: "boulder-easy-1",
    grade: "easy", // score 11, 5 moves
    stamina: 60,
    wallPanels: [{ height: 3.5, angle: 0 }],
    holds: [
      { id: "b1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "jug", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "jug", x: 0.5, y: 2 },
      { id: "b6", kind: "normal", type: "rail", x: 1.2, y: 2.1 },
      { id: "b7", kind: "normal", type: "horn", x: 2, y: 2.7 },
      { id: "b8", kind: "normal", type: "footchip", x: 0.7, y: 0.7 },
      { id: "b9", kind: "normal", type: "jug", x: 1.4, y: 1.1 },
      { id: "b10", kind: "normal", type: "rail", x: 2.4, y: 1.2 },
      { id: "b11", kind: "finish", type: "jug", x: 2.5, y: 3 }
    ]
  },
  {
    id: "boulder-easy-2",
    grade: "easy", // score 34, 5 moves
    stamina: 60,
    wallPanels: [{ height: 3.5, angle: -10 }], // a slab
    holds: [
      { id: "b1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "jug", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "horn", x: -1.3, y: 1.8 },
      { id: "b6", kind: "normal", type: "jug", x: -1.4, y: 2.5 },
      { id: "b7", kind: "normal", type: "jug", x: -1.9, y: 2.7 },
      { id: "b8", kind: "normal", type: "rail", x: -0.8, y: 0.6 },
      { id: "b9", kind: "normal", type: "jug", x: -1.4, y: 0.9 },
      { id: "b10", kind: "normal", type: "footchip", x: -2.3, y: 1.3 },
      { id: "b11", kind: "finish", type: "jug", x: -2.4, y: 3 }
    ]
  },
  {
    id: "boulder-easy-3",
    grade: "easy", // score 13, 5 moves
    stamina: 60,
    wallPanels: [{ height: 3.5, angle: 0 }],
    holds: [
      { id: "b1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "jug", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "rail", x: 0.6, y: 1.8 },
      { id: "b6", kind: "normal", type: "jug", x: 1.3, y: 1.8 },
      { id: "b7", kind: "normal", type: "horn", x: 1.8, y: 2.3 },
      { id: "b8", kind: "normal", type: "rail", x: 2.2, y: 2.3 },
      { id: "b9", kind: "normal", type: "jug", x: 1.2, y: 0.8 },
      { id: "b10", kind: "normal", type: "footchip", x: 1.9, y: 1 },
      { id: "b11", kind: "finish", type: "jug", x: 2.5, y: 3 }
    ]
  },
  {
    id: "boulder-easy-4",
    grade: "easy", // score 5, 5 moves
    stamina: 60,
    wallPanels: [{ height: 3.5, angle: -10 }], // a slab
    holds: [
      { id: "b1", kind: "start", type: "jug", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "jug", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "horn", x: -0.4, y: 2 },
      { id: "b6", kind: "normal", type: "horn", x: -1.1, y: 2.1 },
      { id: "b7", kind: "normal", type: "jug", x: -1.7, y: 2.4 },
      { id: "b8", kind: "normal", type: "jug", x: -0.7, y: 0.8 },
      { id: "b9", kind: "normal", type: "jug", x: -1.7, y: 1.1 },
      { id: "b10", kind: "normal", type: "footchip", x: -2.2, y: 1.3 },
      { id: "b11", kind: "finish", type: "jug", x: -2.4, y: 3 }
    ]
  },
  {
    id: "boulder-medium-1",
    grade: "medium", // score 147, 6 moves
    stamina: 70,
    wallPanels: [{ height: 3.6, angle: 15 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "sidepull", x: 0.5, y: 1.7, side: "right" },
      { id: "b6", kind: "normal", type: "horn", x: 1.4, y: 1.9 },
      { id: "b7", kind: "normal", type: "gaston", x: 1.7, y: 2.7, side: "right" },
      { id: "b8", kind: "normal", type: "sloper", x: 2.3, y: 2.8 },
      { id: "b9", kind: "normal", type: "footchip", x: 1, y: 0.6 },
      { id: "b10", kind: "normal", type: "edge", x: 1.6, y: 0.9 },
      { id: "b11", kind: "normal", type: "crimp", x: 2.1, y: 1.1 },
      { id: "b12", kind: "finish", type: "jug", x: 2.5, y: 3.1 }
    ]
  },
  {
    id: "boulder-medium-2",
    grade: "medium", // score 164, 6 moves
    stamina: 70,
    wallPanels: [{ height: 3.6, angle: 15 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "gaston", x: -1.2, y: 2.1, side: "right" },
      { id: "b6", kind: "normal", type: "pocket", x: -1.7, y: 2.5 },
      { id: "b7", kind: "normal", type: "horn", x: -1.7, y: 2.9 },
      { id: "b8", kind: "normal", type: "footchip", x: -1, y: 0.7 },
      { id: "b9", kind: "normal", type: "crimp", x: -1.4, y: 1.1 },
      { id: "b10", kind: "normal", type: "edge", x: -2, y: 1.2 },
      { id: "b11", kind: "finish", type: "jug", x: -2.3, y: 3.1 }
    ]
  },
  {
    id: "boulder-medium-3",
    grade: "medium", // score 175, 6 moves
    stamina: 70,
    wallPanels: [{ height: 3.7, angle: 20 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "pocket", x: 0.8, y: 1.9 },
      { id: "b6", kind: "normal", type: "horn", x: 1.8, y: 2.2 },
      { id: "b7", kind: "normal", type: "pocket", x: 2, y: 2.8 },
      { id: "b8", kind: "normal", type: "edge", x: 0.7, y: 0.8 },
      { id: "b9", kind: "normal", type: "crimp", x: 1.3, y: 1.1 },
      { id: "b10", kind: "normal", type: "footchip", x: 2.4, y: 1.3 },
      { id: "b11", kind: "finish", type: "jug", x: 2.4, y: 3.2 }
    ]
  },
  {
    id: "boulder-medium-4",
    grade: "medium", // score 161, 6 moves
    stamina: 70,
    wallPanels: [{ height: 3.7, angle: 20 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "pocket", x: -0.4, y: 1.8 },
      { id: "b6", kind: "normal", type: "gaston", x: -1.1, y: 1.8, side: "right" },
      { id: "b7", kind: "normal", type: "sidepull", x: -1.9, y: 2.6, side: "left" },
      { id: "b8", kind: "normal", type: "edge", x: -1.1, y: 0.6 },
      { id: "b9", kind: "normal", type: "crimp", x: -1.4, y: 0.9 },
      { id: "b10", kind: "normal", type: "crimp", x: -2.4, y: 1.1 },
      { id: "b11", kind: "finish", type: "jug", x: -2.5, y: 3.2 }
    ]
  },
  {
    id: "boulder-medium-5",
    grade: "medium", // score 172, 6 moves
    stamina: 70,
    wallPanels: [{ height: 3.7, angle: 20 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "edge", x: 1.2, y: 1.9 },
      { id: "b6", kind: "normal", type: "sloper", x: 1.4, y: 2.2 },
      { id: "b7", kind: "normal", type: "pocket", x: 1.9, y: 2.9 },
      { id: "b8", kind: "normal", type: "footchip", x: 1, y: 0.7 },
      { id: "b9", kind: "normal", type: "edge", x: 2, y: 1.2 },
      { id: "b10", kind: "finish", type: "jug", x: 2.2, y: 3.2 }
    ]
  },
  {
    id: "boulder-hard-1",
    grade: "hard", // score 299, 7 moves
    stamina: 74,
    wallPanels: [{ height: 4.1, angle: 35 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "edge", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "pocket", x: 0.7, y: 1.6 },
      { id: "b6", kind: "normal", type: "sloper", x: 1, y: 1.9 },
      { id: "b7", kind: "normal", type: "pocket", x: 1.2, y: 2.2 },
      { id: "b8", kind: "normal", type: "sidepull", x: 1.7, y: 2.7, side: "left" },
      { id: "b9", kind: "normal", type: "pocket", x: 2, y: 2.9 },
      { id: "b10", kind: "normal", type: "horn", x: 2.5, y: 3.3 },
      { id: "b11", kind: "normal", type: "edge", x: 0.7, y: 0.8 },
      { id: "b12", kind: "normal", type: "crimp", x: 1.5, y: 1 },
      { id: "b13", kind: "normal", type: "crimp", x: 2.2, y: 1 },
      { id: "b14", kind: "finish", type: "jug", x: 2.5, y: 3.6 }
    ]
  },
  {
    id: "boulder-hard-2",
    grade: "hard", // score 323, 9 moves
    stamina: 90,
    wallPanels: [{ height: 3.7, angle: 20 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "edge", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "sidepull", x: -0.7, y: 2.1, side: "left" },
      { id: "b6", kind: "normal", type: "pinch", x: -1.6, y: 2.7 },
      { id: "b7", kind: "normal", type: "crimp", x: -2.2, y: 2.6 },
      { id: "b8", kind: "normal", type: "footchip", x: -0.6, y: 0.7 },
      { id: "b9", kind: "normal", type: "crimp", x: -1.7, y: 0.9 },
      { id: "b10", kind: "finish", type: "jug", x: -2.3, y: 3.2 }
    ]
  },
  {
    id: "boulder-hard-3",
    grade: "hard", // score 371, 8 moves
    stamina: 88,
    wallPanels: [{ height: 4.1, angle: 35 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "pocket", x: 0.6, y: 1.7 },
      { id: "b6", kind: "normal", type: "sloper", x: 1.1, y: 2.4 },
      { id: "b7", kind: "normal", type: "sloper", x: 1.4, y: 2.7 },
      { id: "b8", kind: "normal", type: "gaston", x: 1.9, y: 3, side: "left" },
      { id: "b9", kind: "normal", type: "pinch", x: 2.2, y: 3.4 },
      { id: "b10", kind: "normal", type: "crimp", x: 1, y: 0.6 },
      { id: "b11", kind: "normal", type: "footchip", x: 2, y: 1 },
      { id: "b12", kind: "finish", type: "jug", x: 2.4, y: 3.6 }
    ]
  },
  {
    id: "boulder-hard-4",
    grade: "hard", // score 345, 8 moves
    stamina: 83,
    wallPanels: [{ height: 4.1, angle: 35 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "horn", x: -0.8, y: 1.5 },
      { id: "b6", kind: "normal", type: "pinch", x: -0.7, y: 2.1 },
      { id: "b7", kind: "normal", type: "sloper", x: -1.2, y: 2.2 },
      { id: "b8", kind: "normal", type: "gaston", x: -1.6, y: 2.5, side: "left" },
      { id: "b9", kind: "normal", type: "sidepull", x: -2.2, y: 2.8, side: "left" },
      { id: "b10", kind: "normal", type: "edge", x: -0.8, y: 0.8 },
      { id: "b11", kind: "normal", type: "edge", x: -1.7, y: 0.9 },
      { id: "b12", kind: "normal", type: "footchip", x: -2.3, y: 1.3 },
      { id: "b13", kind: "finish", type: "jug", x: -2.4, y: 3.6 }
    ]
  },
  {
    id: "boulder-hard-5",
    grade: "hard", // score 322, 8 moves
    stamina: 83,
    wallPanels: [{ height: 4.1, angle: 35 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "jug", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "jug", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "sidepull", x: -0.3, y: 2, side: "left" },
      { id: "b6", kind: "normal", type: "sloper", x: -0.9, y: 1.9 },
      { id: "b7", kind: "normal", type: "pinch", x: -1.5, y: 2.4 },
      { id: "b8", kind: "normal", type: "pocket", x: -2.3, y: 3.3 },
      { id: "b9", kind: "normal", type: "edge", x: -0.6, y: 0.6 },
      { id: "b10", kind: "normal", type: "edge", x: -1.5, y: 0.9 },
      { id: "b11", kind: "normal", type: "crimp", x: -1.8, y: 1.1 },
      { id: "b12", kind: "normal", type: "edge", x: -2.5, y: 1.1 },
      { id: "b13", kind: "finish", type: "jug", x: -2.6, y: 3.6 }
    ]
  },
  {
    id: "boulder-expert-1",
    grade: "expert", // score 388, 9 moves
    stamina: 78,
    wallPanels: [{ height: 4.4, angle: 40 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "edge", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "horn", x: -0.6, y: 1.6 },
      { id: "b6", kind: "normal", type: "gaston", x: -1.1, y: 1.9, side: "right" },
      { id: "b7", kind: "normal", type: "undercling", x: -1.6, y: 2.7 },
      { id: "b8", kind: "normal", type: "pocket", x: -2.3, y: 3.5 },
      { id: "b9", kind: "normal", type: "crimp", x: -1, y: 0.8 },
      { id: "b10", kind: "normal", type: "footchip", x: -1.7, y: 1.1 },
      { id: "b11", kind: "normal", type: "sloper", x: -2.4, y: 1.3 },
      { id: "b12", kind: "finish", type: "jug", x: -2.5, y: 3.9 }
    ]
  },
  {
    id: "boulder-expert-2",
    grade: "expert", // score 390, 11 moves
    stamina: 91,
    wallPanels: [{ height: 4.4, angle: 40 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "edge", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "undercling", x: 1, y: 2.1 },
      { id: "b6", kind: "normal", type: "gaston", x: 1.3, y: 2.5, side: "right" },
      { id: "b7", kind: "normal", type: "horn", x: 1.8, y: 2.9 },
      { id: "b8", kind: "normal", type: "crimp", x: 1.8, y: 3.3 },
      { id: "b9", kind: "normal", type: "crimp", x: 2.3, y: 3.5 },
      { id: "b10", kind: "normal", type: "crimp", x: 0.6, y: 0.7 },
      { id: "b11", kind: "normal", type: "footchip", x: 1.3, y: 0.8 },
      { id: "b12", kind: "normal", type: "sloper", x: 2.1, y: 1.1 },
      { id: "b13", kind: "finish", type: "jug", x: 2.4, y: 3.9 }
    ]
  },
  {
    id: "boulder-expert-3",
    grade: "expert", // score 400, 12 moves
    stamina: 94,
    wallPanels: [{ height: 4.7, angle: 45 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -0.3, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: 0.3, y: 0.4 },
      { id: "b3", kind: "start", type: "edge", x: -0.3, y: 1.4 },
      { id: "b4", kind: "start", type: "edge", x: 0.3, y: 1.4 },
      { id: "b5", kind: "normal", type: "pocket", x: 0.5, y: 1.8 },
      { id: "b6", kind: "normal", type: "undercling", x: 0.2, y: 2.1 },
      { id: "b7", kind: "normal", type: "undercling", x: 0.7, y: 2.4 },
      { id: "b8", kind: "normal", type: "pinch", x: 1.3, y: 3 },
      { id: "b9", kind: "normal", type: "pocket", x: 2.1, y: 3.8 },
      { id: "b10", kind: "normal", type: "sloper", x: 1, y: 0.9 },
      { id: "b11", kind: "normal", type: "crimp", x: 1.8, y: 1.2 },
      { id: "b12", kind: "finish", type: "jug", x: 1.9, y: 4.2 }
    ]
  },
  {
    id: "boulder-impossible-1",
    grade: "impossible", // score 571, 14 moves
    stamina: 123,
    wallPanels: [{ height: 5.1, angle: 50 }], // an overhang
    holds: [
      { id: "b1", kind: "start", type: "edge", x: -2.4, y: 0.4 },
      { id: "b2", kind: "start", type: "edge", x: -1.8, y: 0.4 },
      { id: "b3", kind: "start", type: "rail", x: -2.4, y: 1.4 },
      { id: "b4", kind: "start", type: "rail", x: -1.8, y: 1.4 },
      { id: "b5", kind: "normal", type: "sloper", x: -1.5, y: 1.7 },
      { id: "b6", kind: "normal", type: "crimp", x: -0.9, y: 2 },
      { id: "b7", kind: "normal", type: "sidepull", x: -0.7, y: 2.7, side: "right" },
      { id: "b8", kind: "normal", type: "horn", x: -0.2, y: 2.6 },
      { id: "b9", kind: "normal", type: "sloper", x: 0.1, y: 3 },
      { id: "b10", kind: "normal", type: "undercling", x: 0.9, y: 3.2 },
      { id: "b11", kind: "normal", type: "gaston", x: 1.1, y: 3.7, side: "right" },
      { id: "b12", kind: "normal", type: "edge", x: 1.5, y: 3.6 },
      { id: "b13", kind: "normal", type: "horn", x: 1.7, y: 4.3 },
      { id: "b14", kind: "normal", type: "footchip", x: -1.3, y: 0.8 },
      { id: "b15", kind: "normal", type: "crimp", x: -0.6, y: 0.7 },
      { id: "b16", kind: "normal", type: "edge", x: -0.2, y: 0.8 },
      { id: "b17", kind: "normal", type: "footchip", x: 0.4, y: 0.9 },
      { id: "b18", kind: "normal", type: "footchip", x: 1.3, y: 1.2 },
      { id: "b19", kind: "normal", type: "crimp", x: 2.1, y: 1.3 },
      { id: "b20", kind: "finish", type: "jug", x: 2.1, y: 4.6 }
    ]
  }
];

// The parts that are the same for every boulder, so we don't have to write them every time.
for (const boulder of boulders) {
  const difficulty = difficulties[boulder.grade];
  boulder.name = "Boulder";
  boulder.isBoulder = true; // the game checks this to know it's a boulder
  boulder.staminaBack = difficulty.staminaBack;
  boulder.holdColor = difficulty.holdColor;
  boulder.startPositions = { leftFoot: "b1", rightFoot: "b2", leftHand: "b3", rightHand: "b4" };
}
