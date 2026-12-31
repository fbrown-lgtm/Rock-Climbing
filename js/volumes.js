// volumes.js (step 64): the shapes a volume can have, where letting go grabs
// it, and where on it a hand or foot goes. What a volume costs is the same for
// every shape, but hands can only hold on to the wedge (Amy).
//
// Every shape here is made of flat sides, like a real volume made of boards.
// So a shape is just a list of corners: "back" has the corners that touch the
// wall, and "front" has the corners that stick out. There are as many front
// corners as back corners, and each front one goes with the back one that has
// the same place in the list. They go round counterclockwise, seen from in front.
//
// A corner is [x, y, z] in hold sizes (1 = 0.15 m on a normal size hold):
// x is right, y is up, and z is how far it sticks out of the wall.
//
// "top" is the spot [x, y] on top of the shape where hands and feet go (Amy).

import * as THREE from "three";

// The corners of a shape with equal sides, like a triangle or a hexagon.
function evenCorners(count, radius, firstAngle, z) {
  const corners = [];
  for (let i = 0; i < count; i = i + 1) {
    const angle = firstAngle + (i / count) * Math.PI * 2;
    corners.push([radius * Math.cos(angle), radius * Math.sin(angle), z]);
  }
  return corners;
}

const straightUp = Math.PI / 2; // so the triangle's first corner is at the top

const volumeShapes = {
  // A three-sided pyramid with its tip cut flat.
  triangle: {
    back: evenCorners(3, 3.3, straightUp, 0),
    front: evenCorners(3, 1.3, straightUp, 1.25),
    top: [0, 1.3] // no side faces up, so it's the top corner of the flat tip
  },
  // Almost a cube (Amy). The top sticks out a bit more than the bottom,
  // so the front leans back a little on its way down.
  wedge: {
    back: [[2, 1.8, 0], [-2, 1.8, 0], [-2, -1.8, 0], [2, -1.8, 0]],
    front: [[2, 1.8, 2.8], [-2, 1.8, 2.8], [-2, -1.8, 2.2], [2, -1.8, 2.2]],
    top: [0, 1.8]
  },
  // Six sides and a big flat front.
  hexagon: {
    back: evenCorners(6, 3.1, 0, 0),
    front: evenCorners(6, 2, 0, 1.25),
    top: [0, 2.2] // on the slanted side at the top
  },
  // Long and low, like a roof. The front corners are in pairs at the same
  // spot, so the front is only a line: the top of the roof.
  ridge: {
    back: [[3.8, 1.5, 0], [-3.8, 1.5, 0], [-3.8, -1.5, 0], [3.8, -1.5, 0]],
    front: [[2.4, 0, 1.25], [-2.4, 0, 1.25], [-2.4, 0, 1.25], [2.4, 0, 1.25]],
    top: [0, 0.75] // halfway up the upper slope
  }
};

// The pyramid is drawn in holdshapes.js, but holds can go on it too (step 65),
// so its corners are here as well. (Its four front corners are all at the tip.)
const pyramid = {
  back: evenCorners(4, 1.5, 0, 0),
  front: [[0, 0, 1.25], [0, 0, 1.25], [0, 0, 1.25], [0, 0, 1.25]]
};

function shapeNamed(shapeName) {
  return shapeName === "pyramid" ? pyramid : volumeShapes[shapeName];
}

// The name of a volume's shape.
function shapeNameOf(volume) {
  return hasVolumeShape(volume) ? volume.shape : "pyramid";
}

// Does this hold have one of the shapes above? A volume with no shape is the
// pyramid from step 32 (see holdshapes.js), so older climbs stay the same.
function hasVolumeShape(hold) {
  return hold.type === "volume" && volumeShapes[hold.shape] !== undefined;
}

// Can a hand hold on to this volume? Only the wedge (Amy): its flat top works
// like an edge. On every other volume a hand counts as a hand in the air.
function isWedge(hold) {
  return hold.type === "volume" && hold.shape === "wedge";
}

// The graphics card can only draw triangles, so every flat side is cut into
// triangles. Gives back a list of them, each with three corners. (The list is
// used many times in every frame, so it's only made once for each shape.)
const savedTriangles = {};

function trianglesOf(shapeName) {
  if (savedTriangles[shapeName] === undefined) {
    savedTriangles[shapeName] = makeTriangles(shapeName);
  }
  return savedTriangles[shapeName];
}

function makeTriangles(shapeName) {
  const { back, front } = shapeNamed(shapeName);
  const triangles = [];
  // The sides: each one goes from two back corners to their two front corners.
  for (let i = 0; i < back.length; i = i + 1) {
    const next = (i + 1) % back.length; // after the last corner comes the first
    triangles.push([back[i], back[next], front[next]]);
    triangles.push([back[i], front[next], front[i]]);
  }
  // The front: triangles that all start at its first corner, like a fan.
  for (let i = 1; i < front.length - 1; i = i + 1) {
    triangles.push([front[0], front[i], front[i + 1]]);
  }
  return triangles;
}

// Build the 3D shape.
function makeVolumeShape(shapeName, size) {
  const numbers = []; // x, y, z of every triangle's corners, one after another
  for (const triangle of trianglesOf(shapeName)) {
    for (const corner of triangle) {
      numbers.push(corner[0] * size, corner[1] * size, corner[2] * size);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(numbers, 3));
  shape.computeVertexNormals(); // which way each side faces, for the light
  return shape;
}

// Is this spot on the shape, seen from in front? x and y are from the volume's
// middle, in hold sizes. "room" is how far past the edge still counts.
function isOnVolumeShape(shapeName, x, y, room) {
  const corners = shapeNamed(shapeName).back;
  for (let i = 0; i < corners.length; i = i + 1) {
    const [startX, startY] = corners[i];
    const [endX, endY] = corners[(i + 1) % corners.length];
    const length = Math.hypot(endX - startX, endY - startY);
    // How far outside this edge the spot is (less than 0 = on the inside).
    const outside = ((endY - startY) * (x - startX) - (endX - startX) * (y - startY)) / length;
    if (outside > room) {
      return false;
    }
  }
  return true; // it's inside every edge
}

// The part of the shape you see at this spot: { depth, triangle }. depth is how
// far it sticks out of the wall there, in hold sizes, and triangle is the
// piece of its surface that's there. null = the spot isn't on the shape.
function volumeSurfaceAt(shapeName, x, y) {
  if (isOnVolumeShape(shapeName, x, y, 0) === false) {
    return null;
  }
  let surface = null;
  for (const [a, b, c] of trianglesOf(shapeName)) {
    // Seen from in front, the spot is a mix of the triangle's three corners:
    // this much of b, this much of c, and the rest of a. If a part is less
    // than 0, the spot is outside this triangle.
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 0.0001) {
      continue; // it's seen from its side, so it's only a line
    }
    const partB = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / area;
    const partC = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / area;
    const partA = 1 - partB - partC;
    if (partA > -0.001 && partB > -0.001 && partC > -0.001) {
      // The depth there is the same mix of the three corners' depths.
      const depth = partA * a[2] + partB * b[2] + partC * c[2];
      if (surface === null || depth > surface.depth) {
        surface = { depth: depth, triangle: [a, b, c] };
      }
    }
  }
  return surface;
}

// Just how far out it is (0 = the spot isn't on the shape).
function volumeDepthAt(shapeName, x, y) {
  const surface = volumeSurfaceAt(shapeName, x, y);
  return surface === null ? 0 : surface.depth;
}

// The arrow straight out from a triangle: which way that side faces (step 65).
function facingOf(triangle) {
  const [a, b, c] = triangle.map(function (corner) { return new THREE.Vector3(...corner); });
  const facing = b.sub(a).cross(c.sub(a)).normalize(); // at a right angle to both sides
  return facing.z < 0 ? facing.negate() : facing; // away from the wall, not into it
}

// How far the furthest corner is from the middle, in hold sizes.
function volumeReach(shapeName) {
  return Math.max(...volumeShapes[shapeName].back.map(function (corner) { return Math.hypot(corner[0], corner[1]); }));
}

export { volumeShapes, hasVolumeShape, isWedge, makeVolumeShape, isOnVolumeShape, volumeDepthAt, volumeReach, volumeSurfaceAt, facingOf, shapeNameOf };
