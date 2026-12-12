// Route data for the first route: "Warm-Up Wall", graded 5.6.
// Each hold has an x (left/right, 0 is the middle of the wall)
// and a y (height above the floor). The wall is 6 wide (x from -3 to 3)
// and 10 tall (y from 0 to 10).
// Holds are listed from bottom to top, and each one is within 1 unit of the next.

export const warmUpWall = {
  name: "Warm-Up Wall",
  grade: "5.6",
  holdColor: "orange",
  holds: [
    { x: -0.5, y: 0.4 },
    { x: 0.4, y: 0.6 },
    { x: -0.3, y: 1.3 },
    { x: 0.5, y: 1.6 },
    { x: -0.3, y: 2.2 },
    { x: 0.3, y: 2.7 },
    { x: -0.4, y: 3.4 },
    { x: 0.5, y: 3.8 },
    { x: -0.2, y: 4.5 },
    { x: 0.6, y: 5.0 },
    { x: -0.2, y: 5.6 },
    { x: 0.4, y: 6.2 },
    { x: -0.4, y: 6.8 },
    { x: 0.3, y: 7.3 },
    { x: -0.3, y: 8.0 },
    { x: 0.5, y: 8.5 },
    { x: -0.2, y: 9.0 },
    { x: 0.2, y: 9.5 }
  ]
};
