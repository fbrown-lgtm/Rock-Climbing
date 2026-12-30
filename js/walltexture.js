// walltexture.js: the picture on the climbing wall (step 59, part 1): speckled
// tan paint with bolt holes, like in a real climbing gym.
//
// We draw ONE square picture, 3 m by 3 m, and Three.js repeats it across the
// whole wall like bathroom tiles. So the holes are only paint: there are
// no extra 3D shapes to draw, and the game rules don't know about them.
// Every spot on the wall already remembers its flat x and y in meters (its
// "uv"), and that tells Three.js which part of the picture goes there.

import * as THREE from "three";

const pictureSize = 2048;   // how many pixels wide and tall the picture is
const pictureMeters = 3;    // how much wall it covers. (Bigger: you notice the repeat less.)
const pixelsPerMeter = pictureSize / pictureMeters;
const holesPerMeter = 3;    // 3 holes in a row, so they are about 0.33 m apart
const mostOffGrid = 0.05;   // each hole moves up to this far off the even grid, in meters
const holeSize = 0.012;     // from a hole's middle to its edge, in meters
const speckleCount = 54000; // how many little dots of paint

const canvas = document.createElement("canvas");
canvas.width = pictureSize;
canvas.height = pictureSize;
const pen = canvas.getContext("2d");

function drawDot(x, y, radius, color) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, radius, 0, 2 * Math.PI);
  pen.fill();
}

// 1. The paint: plain tan, with see-through light and dark speckles on it.
pen.fillStyle = "tan";
pen.fillRect(0, 0, pictureSize, pictureSize);
for (let i = 0; i < speckleCount; i = i + 1) {
  const radius = (0.001 + Math.random() * 0.004) * pixelsPerMeter;
  // Stay a dot's size away from the edges, so no speckle is cut in half
  // where one tile meets the next.
  const x = radius + Math.random() * (pictureSize - 2 * radius);
  const y = radius + Math.random() * (pictureSize - 2 * radius);
  const color = i % 2 === 0 ? "rgba(255, 255, 255, 0.28)" : "rgba(70, 40, 10, 0.28)";
  drawDot(x, y, radius, color);
}

// 2. The bolt holes. The first one is half a gap in from the edge, so the gap
//    is also right between the last hole of one tile and the first of the next.
//    Amy: then each hole moves a little in a random direction.
function randomMove() {
  // Math.random() is from 0 to 1, so this is from -mostOffGrid to +mostOffGrid.
  return (Math.random() * 2 - 1) * mostOffGrid * pixelsPerMeter;
}

const holesInARow = holesPerMeter * pictureMeters;
const gap = pictureSize / holesInARow;
for (let row = 0; row < holesInARow; row = row + 1) {
  for (let column = 0; column < holesInARow; column = column + 1) {
    const x = (column + 0.5) * gap + randomMove();
    const y = (row + 0.5) * gap + randomMove();
    const radius = holeSize * pixelsPerMeter;
    drawDot(x, y, radius * 1.35, "#a08562"); // a worn ring round the hole
    drawDot(x, y, radius, "#2b2118");        // the dark hole
  }
}

// 3. Turn the drawing into a picture Three.js can put on the wall.
const wallPicture = new THREE.CanvasTexture(canvas);
wallPicture.wrapS = THREE.RepeatWrapping; // repeat it sideways...
wallPicture.wrapT = THREE.RepeatWrapping; // ...and upward
wallPicture.repeat.set(1 / pictureMeters, 1 / pictureMeters); // 1 m of wall is a third of the picture
wallPicture.colorSpace = THREE.SRGBColorSpace; // so "tan" comes out as the right tan
wallPicture.anisotropy = 8;                    // stays sharp when seen at an angle

// The picture for one lane of a strip, slid sideways by shiftX meters so the
// rows of holes line up along the whole wall. Each lane (0, 1, 2...) has its
// own copy. We keep the copies and use them again for the next wall, so the
// big picture is only sent to the graphics card once.
const lanePictures = [];

function wallPictureForLane(laneNumber, shiftX) {
  if (lanePictures[laneNumber] === undefined) {
    lanePictures[laneNumber] = wallPicture.clone(); // (the copies share the one drawing)
  }
  const picture = lanePictures[laneNumber];
  picture.offset.x = shiftX / pictureMeters; // offset counts in whole pictures, not meters
  return picture;
}

export { wallPicture, wallPictureForLane };
