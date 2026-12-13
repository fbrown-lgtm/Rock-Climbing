// Route data for the first route: "Warm-Up Wall", graded 5.6.
// Each hold has:
//   id   - a short name, so the game can remember which hold a limb is on
//   kind - "start", "finish", "rest", or "normal"
//          (the rest hold looks like a normal hold, so the player has to find it)
//   type - the hold's shape: "jug", "pocket", "sloper", or "crimp".
//          Harder shapes cost more stamina. This easy route is all jugs.
//   x    - left/right position (0 is the middle of the wall)
//   y    - height above the floor
// The wall is 6 wide (x from -3 to 3) and 10 tall (y from 0 to 10).
// Holds are listed from bottom to top, and each one is within 1 unit of the next.

export const warmUpWall = {
  id: "warm-up-wall",
  name: "Warm-Up Wall",
  grade: "5.6",
  holdColor: "orange",

  // Which hold each limb starts on.
  startPositions: {
    leftFoot: "h1",
    rightFoot: "h2",
    leftHand: "h3",
    rightHand: "h4"
  },

  holds: [
    { id: "h1", kind: "start", type: "jug", x: -0.5, y: 0.4 },
    { id: "h2", kind: "start", type: "jug", x: 0.4, y: 0.6 },
    { id: "h3", kind: "start", type: "jug", x: -0.3, y: 1.3 },
    { id: "h4", kind: "start", type: "jug", x: 0.5, y: 1.6 },
    { id: "h5", kind: "normal", type: "jug", x: -0.3, y: 2.2 },
    { id: "h6", kind: "normal", type: "jug", x: 0.3, y: 2.7 },
    { id: "h7", kind: "normal", type: "jug", x: -0.4, y: 3.4 },
    { id: "h8", kind: "normal", type: "jug", x: 0.5, y: 3.8 },
    { id: "h9", kind: "normal", type: "jug", x: -0.2, y: 4.5 },
    { id: "h10", kind: "rest", type: "jug", x: 0.6, y: 5.0 },
    { id: "h11", kind: "normal", type: "jug", x: -0.2, y: 5.6 },
    { id: "h12", kind: "normal", type: "jug", x: 0.4, y: 6.2 },
    { id: "h13", kind: "normal", type: "jug", x: -0.4, y: 6.8 },
    { id: "h14", kind: "normal", type: "jug", x: 0.3, y: 7.3 },
    { id: "h15", kind: "normal", type: "jug", x: -0.3, y: 8.0 },
    { id: "h16", kind: "normal", type: "jug", x: 0.5, y: 8.5 },
    { id: "h17", kind: "normal", type: "jug", x: -0.2, y: 9.0 },
    { id: "h18", kind: "finish", type: "jug", x: 0.2, y: 9.5 }
  ]
};
