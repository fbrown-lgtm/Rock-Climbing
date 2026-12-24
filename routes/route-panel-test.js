// A climb for testing connected panels (see js/panels.js). It isn't in the
// menu: the route maker's "New draft on the panel wall" button starts a new
// draft with a COPY of it. So if you change the numbers here, refresh and click
// that button again to see what happens (older drafts keep their old copy).
export const panelTest = {
  id: "panel-test",
  name: "Panel Test",
  grade: "test",
  holdColor: "teal",
  panelWall: {
    points: {
      // The main panel's four points.
      a: { x: -1.5, y: 0 },
      b: { x: 1.5, y: 0 },
      c: { x: 1.5, y: 3 },
      d: { x: -1, y: 3 },
      // The right panel's other two.
      e: { x: 3.5, y: 0 },
      f: { x: 3.5, y: 2.5 },
      // The left panel's other two.
      g: { x: -3, y: 3.2 },
      h: { x: -3.3, y: 0.1 },
      // The overhang's other two.
      i: { x: 1.2, y: 5 },
      j: { x: -1.2, y: 5 },
      // The top panel's other three.
      k: { x: 1.6, y: 6 },
      l: { x: 0, y: 7 },
      m: { x: -1.6, y: 6 },
      // The triangle's last one.
      n: { x: 2.8, y: 4.2 }
    },
    panels: [
      { id: "main", points: ["a", "b", "c", "d"], angle: 0 },
      { id: "right", points: ["c", "b", "e", "f"], angle: 45, attachedTo: "main" },
      { id: "left", points: ["a", "d", "g", "h"], angle: 30, attachedTo: "main" },       // folds along a slanted side
      { id: "overhang", points: ["d", "c", "i", "j"], angle: 35, attachedTo: "main" },
      { id: "top", points: ["j", "i", "k", "l", "m"], angle: -35, attachedTo: "overhang" }, // straight up again, with 5 points
      { id: "triangle", points: ["c", "f", "n"], angle: -20, attachedTo: "right" }        // leans back, with 3 points
    ]
  },
  // The 4 start holds and the finish (the route maker works out which limb
  // starts on which hold).
  startIds: ["m1", "m2", "m3", "m4"],
  finishId: "m17",
  // x and y are on the flat map, just like the points.
  holds: [
    // Starts, on the main panel.
    { id: "m1", type: "jug", x: -0.4, y: 0.5 },
    { id: "m2", type: "jug", x: 0.4, y: 0.5 },
    { id: "m3", type: "jug", x: -0.3, y: 1.6 },
    { id: "m4", type: "jug", x: 0.4, y: 1.7 },
    // Up the main panel.
    { id: "m5", type: "jug", x: -0.4, y: 1.1 },
    { id: "m6", type: "jug", x: 0.5, y: 1.1 },
    { id: "m7", type: "jug", x: -0.4, y: 2.2 },
    { id: "m8", type: "jug", x: 0.3, y: 2.3 },
    { id: "m9", type: "jug", x: -0.3, y: 2.8 },
    // Over the overhang.
    { id: "m10", type: "jug", x: 0.4, y: 3.2 },
    { id: "m11", type: "jug", x: -0.4, y: 3.5 },
    { id: "m12", type: "jug", x: 0.3, y: 3.9 },
    { id: "m13", type: "jug", x: -0.3, y: 4.3 },
    { id: "m14", type: "jug", x: 0.4, y: 4.7 },
    // The top panel.
    { id: "m15", type: "jug", x: -0.3, y: 5.2 },
    { id: "m16", type: "jug", x: 0.3, y: 5.7 },
    { id: "m17", type: "jug", x: 0, y: 6.3 },
    // Off to the right, then up onto the triangle.
    { id: "m18", type: "jug", x: 1.1, y: 1.6 },
    { id: "m19", type: "jug", x: 1.1, y: 0.8 },
    { id: "m20", type: "jug", x: 1.8, y: 1.8 },
    { id: "m21", type: "jug", x: 1.9, y: 0.9 },
    { id: "m22", type: "jug", x: 2.4, y: 2.2 },
    { id: "m23", type: "jug", x: 2.5, y: 1.2 },
    { id: "m24", type: "jug", x: 2.6, y: 3.2 },
    // Off to the left.
    { id: "m25", type: "jug", x: -1, y: 1.7 },
    { id: "m26", type: "jug", x: -1, y: 0.8 },
    { id: "m27", type: "jug", x: -1.8, y: 1.8 },
    { id: "m28", type: "jug", x: -1.9, y: 0.9 },
    { id: "m29", type: "jug", x: -2.4, y: 2.3 }
  ]
};
