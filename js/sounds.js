// Sound effects (step 40): grab, fall, finish, and (Amy) checkpoint, menu
// scrolling, resting, sliders, liking and starting a climb, then going back
// to the menu, the menu's bottom buttons and the route maker.
// There are no sound files. The browser's Web Audio makes each sound from
// simple waves (beeps) and noise (a "shhh" sound), the way old arcade games did.

// "Sound on" checkbox on the Settings screen, saved like the sensitivity.
const soundSaveKey = "summitSequenceSound";
const soundCheckbox = document.getElementById("sound-checkbox");
let soundIsOn = localStorage.getItem(soundSaveKey) !== "off"; // on unless you turned it off
soundCheckbox.checked = soundIsOn;

soundCheckbox.addEventListener("change", function () {
  soundIsOn = soundCheckbox.checked;
  if (soundIsOn) {
    localStorage.setItem(soundSaveKey, "on");
  } else {
    localStorage.setItem(soundSaveKey, "off");
  }
  soundCheckbox.blur(); // give the keyboard back to the game
});

// The browser's sound maker. Browsers only allow sound after you click
// something, so it's made the first time a sound plays (always after a click
// or key press in this game).
let audio = null;

function getAudio() {
  if (audio === null) {
    audio = new AudioContext();
  }
  if (audio.state === "suspended") {
    audio.resume();
  }
  return audio;
}

// One tone that slides from startPitch to endPitch (in Hz, higher = squeakier).
// "wave" is the kind of sound: "sine" is smooth, "triangle" is a bit brighter,
// "square" is buzzy. It starts "delay" seconds from now, lasts "seconds",
// and fades out so it doesn't click at the end.
function playTone(startPitch, endPitch, seconds, wave, volume, delay) {
  const sound = getAudio();
  const start = sound.currentTime + delay;
  const tone = sound.createOscillator();
  const loudness = sound.createGain();
  tone.type = wave;
  tone.frequency.setValueAtTime(startPitch, start);
  tone.frequency.exponentialRampToValueAtTime(endPitch, start + seconds);
  loudness.gain.setValueAtTime(volume, start);
  loudness.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  tone.connect(loudness);
  loudness.connect(sound.destination);
  tone.start(start);
  tone.stop(start + seconds);
}

// Noise (random "shhh"), through a filter that only lets through sounds
// lower than filterPitch. The filter slides from startFilter to endFilter,
// so the noise can sound like wind rushing past.
function playNoise(startFilter, endFilter, seconds, volume, delay) {
  const sound = getAudio();
  const start = sound.currentTime + delay;
  // Fill a buffer with random numbers between -1 and 1: that's noise.
  const buffer = sound.createBuffer(1, Math.ceil(sound.sampleRate * seconds), sound.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = Math.random() * 2 - 1;
  }
  const noise = sound.createBufferSource();
  noise.buffer = buffer;
  const filter = sound.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(startFilter, start);
  filter.frequency.exponentialRampToValueAtTime(endFilter, start + seconds);
  const loudness = sound.createGain();
  loudness.gain.setValueAtTime(volume, start);
  loudness.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  noise.connect(filter);
  filter.connect(loudness);
  loudness.connect(sound.destination);
  noise.start(start);
  noise.stop(start + seconds);
}

// A random number between low and high (for sounds that change a little each time).
function randomBetween(low, high) {
  return low + Math.random() * (high - low);
}

// A limb grabs a hold: a short, low "tock". Amy: it's slightly different
// every time (pitch, length, loudness and scrape), so moves don't all
// sound exactly the same.
function playGrab() {
  if (soundIsOn === false) {
    return;
  }
  const pitch = randomBetween(0.85, 1.15); // 1 = the normal pitch
  const length = randomBetween(0.07, 0.1);
  playTone(500 * pitch, 180 * pitch, length, "triangle", randomBetween(0.28, 0.4), 0);
  playNoise(randomBetween(2200, 3800), 500, 0.04, randomBetween(0.1, 0.2), 0); // a tiny scrape at the start
}

// Letting go: wind rushing past, with a falling tone.
function playFall() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(4000, 300, 0.7, 0.25, 0);
  playTone(700, 150, 0.6, "sine", 0.12, 0);
}

// Hitting the mat: a deep thump.
function playLanding() {
  if (soundIsOn === false) {
    return;
  }
  playTone(140, 40, 0.3, "sine", 0.7, 0);
  playNoise(600, 100, 0.2, 0.4, 0);
}

// Reaching the top: four notes going up (C, E, G, high C).
function playFinish() {
  if (soundIsOn === false) {
    return;
  }
  const notes = [523, 659, 784, 1047]; // pitches in Hz
  for (let i = 0; i < notes.length; i++) {
    let length = 0.15;
    if (i === notes.length - 1) {
      length = 0.6; // hold the last note longer
    }
    playTone(notes[i], notes[i], length, "triangle", 0.3, i * 0.13);
  }
}

// Saving a checkpoint: two quick bright "ding-ding" notes.
function playCheckpoint() {
  if (soundIsOn === false) {
    return;
  }
  playTone(880, 880, 0.12, "sine", 0.3, 0);
  playTone(1320, 1320, 0.25, "sine", 0.3, 0.1);
}

// Starting a rest: a slow breath (soft noise), then a calm low note for a
// good rest, or a sad falling note for a bad rest spot.
function playRest(isGoodRest) {
  if (soundIsOn === false) {
    return;
  }
  playNoise(1200, 300, 0.8, 0.12, 0);
  if (isGoodRest) {
    playTone(392, 523, 0.5, "sine", 0.2, 0.1);
  } else {
    playTone(330, 196, 0.5, "sine", 0.2, 0.1);
  }
}

// Each point of stamina a rest gives or takes: a tiny blip. The blips go up
// in pitch as the rest goes on (or down, for a bad rest).
function playRestTick(stepNumber, isGoodRest) {
  if (soundIsOn === false) {
    return;
  }
  let pitch = 600 + stepNumber * 40;
  if (isGoodRest === false) {
    pitch = 500 - stepNumber * 25;
  }
  playTone(pitch, pitch, 0.05, "sine", 0.08, 0);
}

// Moving any slider: a tiny click. The higher the slider, the higher the
// click, so you can "hear" where it is. "fraction" is 0 at the left end and
// 1 at the right end.
function playSlide(fraction) {
  if (soundIsOn === false) {
    return;
  }
  const pitch = 300 + fraction * 900;
  playTone(pitch, pitch, 0.03, "square", 0.05, 0);
}

// Every slider on every screen: one listener on the whole page hears them
// all (an "input" event bubbles up from the slider to the document).
document.addEventListener("input", function (event) {
  const slider = event.target;
  if (slider.type !== "range") {
    return; // a text box or checkbox, not a slider
  }
  const min = parseFloat(slider.min);
  const max = parseFloat(slider.max);
  playSlide((parseFloat(slider.value) - min) / (max - min));
});

// Liking a climb: a happy "pop" going up. Unliking: the same pop going down.
function playLike(isNowLiked) {
  if (soundIsOn === false) {
    return;
  }
  if (isNowLiked) {
    playTone(500, 1000, 0.12, "triangle", 0.3, 0);
  } else {
    playTone(700, 350, 0.12, "triangle", 0.2, 0);
  }
}

// Scrolling the menu's route list: a soft tick every scrollTickGap pixels.
// Switching worlds with the arrows: a quick swish.
const scrollTickGap = 40;
let lastTickScroll = 0; // where the list was the last time it ticked

function playScrollTick() {
  if (soundIsOn === false) {
    return;
  }
  playTone(1000, 800, 0.02, "sine", 0.06, 0);
}

document.getElementById("menu-panel").addEventListener("scroll", function (event) {
  const scroll = event.target.scrollTop;
  if (Math.abs(scroll - lastTickScroll) >= scrollTickGap) {
    lastTickScroll = scroll;
    playScrollTick();
  }
});

function playSwitchWorld() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(800, 4000, 0.2, 0.15, 0);
  playTone(400, 700, 0.15, "triangle", 0.12, 0);
}

// Starting a climb: a rising "whoosh" while the camera zooms in, then a
// "go!" note.
function playStartClimb() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(300, 3000, 0.7, 0.18, 0);
  playTone(300, 600, 0.7, "sine", 0.12, 0);
  playTone(784, 784, 0.2, "triangle", 0.25, 0.75);
}

// Going back to the menu: a falling swish.
function playBackToMenu() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(3000, 400, 0.3, 0.15, 0);
  playTone(700, 350, 0.25, "triangle", 0.15, 0);
}

// The buttons on the menu's bottom bar (Account, Settings, Route maker):
// a short "click-up".
function playMenuButton() {
  if (soundIsOn === false) {
    return;
  }
  playTone(600, 900, 0.08, "square", 0.08, 0);
}

for (const button of document.querySelectorAll("#menu-bar button")) {
  button.addEventListener("click", playMenuButton);
}
// The Back buttons on the Account and Settings screens go back to the menu too.
document.getElementById("account-back").addEventListener("click", playBackToMenu);
document.getElementById("settings-back").addEventListener("click", playBackToMenu);

// Route maker: placing a hold. A "clunk", like bolting a hold onto the
// wall, a little different each time.
function playPlaceHold() {
  if (soundIsOn === false) {
    return;
  }
  const pitch = randomBetween(0.9, 1.1);
  playTone(260 * pitch, 120 * pitch, 0.12, "square", 0.12, 0);
  playNoise(2000, 300, 0.08, 0.2, 0);
}

// Route maker: adding a wall panel. A deep wooden thud, then a rising note.
function playAddPanel() {
  if (soundIsOn === false) {
    return;
  }
  playTone(110, 55, 0.35, "sine", 0.6, 0);
  playNoise(500, 100, 0.25, 0.3, 0);
  playTone(392, 587, 0.2, "triangle", 0.15, 0.15);
}

// Route maker: setting the finish or a start hold. The finish gets a little
// two-note fanfare. A new start hold gets a note going up, and taking a
// start away gets a note going down.
function playSetHold(what) {
  if (soundIsOn === false) {
    return;
  }
  if (what === "finish") {
    playTone(784, 784, 0.12, "triangle", 0.25, 0);
    playTone(1047, 1047, 0.3, "triangle", 0.25, 0.12);
  } else if (what === "start") {
    playTone(587, 784, 0.15, "sine", 0.25, 0);
  } else {
    playTone(784, 587, 0.15, "sine", 0.2, 0); // "startOff"
  }
}

// Route maker: deleting a hold. A "pop" going down.
function playDeleteHold() {
  if (soundIsOn === false) {
    return;
  }
  playTone(600, 150, 0.12, "triangle", 0.25, 0);
  playNoise(1500, 200, 0.06, 0.15, 0);
}

// Route maker: removing a panel. The add-panel sound backwards: a falling
// note, then the thud.
function playRemovePanel() {
  if (soundIsOn === false) {
    return;
  }
  playTone(587, 392, 0.2, "triangle", 0.15, 0);
  playTone(110, 45, 0.35, "sine", 0.6, 0.15);
  playNoise(500, 100, 0.25, 0.3, 0.15);
}

// Settings: a key was changed. A "click-clack", like pressing a key.
function playKeyChanged() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(5000, 2000, 0.03, 0.2, 0);
  playTone(1200, 900, 0.04, "square", 0.08, 0);
  playNoise(4000, 1500, 0.03, 0.15, 0.07);
  playTone(1000, 700, 0.04, "square", 0.06, 0.07);
}

// Settings: Reset keys. Three notes going down (back to the start).
function playResetKeys() {
  if (soundIsOn === false) {
    return;
  }
  const notes = [784, 659, 523];
  for (let i = 0; i < notes.length; i++) {
    playTone(notes[i], notes[i], 0.12, "triangle", 0.2, i * 0.1);
  }
}

// Settings: hitting the target in the sensitivity test. A bright "pop".
// Each hit is a little higher than the last, and it starts over every 8 hits.
function playTargetHit(hitNumber) {
  if (soundIsOn === false) {
    return;
  }
  const pitch = 700 + (hitNumber % 8) * 80;
  playTone(pitch, pitch * 1.5, 0.1, "sine", 0.3, 0);
}

// Reset account: everything is wiped. A long sweep down to a low hum.
function playResetAccount() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(5000, 100, 1.0, 0.25, 0);
  playTone(800, 60, 1.0, "sawtooth", 0.12, 0);
}

// Typing in the search box: a soft typewriter tick, a bit different each key.
function playSearchType() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(randomBetween(3000, 6000), 1500, 0.03, 0.12, 0);
}

// Menu: the mouse moves onto a climb's card. A very soft, short tick.
function playHoverClimb() {
  if (soundIsOn === false) {
    return;
  }
  playTone(1400, 1400, 0.03, "sine", 0.05, 0);
}

// Menu: picking a grade button. Each grade has its own note: "All" is the
// lowest and harder grades are higher. "place" is the button's number in
// the row (0 for All, 1 for 5.6, ...).
function playGradeButton(place) {
  if (soundIsOn === false) {
    return;
  }
  const pitch = 400 * Math.pow(2, place / 12 * 2); // two half-steps higher for each grade
  playTone(pitch, pitch, 0.1, "triangle", 0.2, 0);
}

// Menu: ticking (on) or unticking (off) the Liked or Completed box.
function playCheckbox(isTicked) {
  if (soundIsOn === false) {
    return;
  }
  if (isTicked) {
    playTone(600, 900, 0.06, "square", 0.08, 0);
  } else {
    playTone(900, 600, 0.06, "square", 0.08, 0);
  }
}

// Route maker: Try it or Save to menu when the route isn't ready. A low
// "uh-oh": two buzzy notes going down.
function playNotReady() {
  if (soundIsOn === false) {
    return;
  }
  playTone(330, 330, 0.15, "sawtooth", 0.12, 0);
  playTone(220, 220, 0.3, "sawtooth", 0.12, 0.15);
}

// Route maker: changing the hold color. One smooth tone that keeps playing
// while you drag in the color picker: its pitch glides to follow the color's
// hue (red low, through green, to purple high), and it fades away a moment
// after you stop.
let colorTone = null; // { tone, loudness } once it has been made
const colorToneVolume = 0.1;
const colorFadeDelay = 0.15; // seconds after the last change before it fades
const colorLowPitch = 150;  // the pitch for red (Hz)
const colorHighPitch = 500; // the pitch for purple (Amy: lowered from 300-1200)

// A color like "#ff8800" -> its hue, from 0 to 1 around the color wheel.
function hueOf(color) {
  const red = parseInt(color.slice(1, 3), 16) / 255;
  const green = parseInt(color.slice(3, 5), 16) / 255;
  const blue = parseInt(color.slice(5, 7), 16) / 255;
  const biggest = Math.max(red, green, blue);
  const smallest = Math.min(red, green, blue);
  if (biggest === smallest) {
    return 0; // a gray: no hue
  }
  const range = biggest - smallest;
  let hue = 0;
  if (biggest === red) {
    hue = ((green - blue) / range + 6) % 6;
  } else if (biggest === green) {
    hue = (blue - red) / range + 2;
  } else {
    hue = (red - green) / range + 4;
  }
  return hue / 6;
}

function playColorChange(color) {
  if (soundIsOn === false) {
    return;
  }
  const sound = getAudio();
  if (colorTone === null) {
    // One sine tone that never stops; it's silent until a color changes.
    const tone = sound.createOscillator();
    tone.type = "sine";
    const loudness = sound.createGain();
    loudness.gain.value = 0;
    tone.connect(loudness);
    loudness.connect(sound.destination);
    tone.start();
    colorTone = { tone: tone, loudness: loudness };
  }
  const now = sound.currentTime;
  const pitch = colorLowPitch + hueOf(color) * (colorHighPitch - colorLowPitch);
  // Glide to the new pitch (setTargetAtTime slides there smoothly).
  colorTone.tone.frequency.cancelScheduledValues(now);
  colorTone.tone.frequency.setTargetAtTime(pitch, now, 0.05);
  // Fade in now, then fade out a moment later. Every new change cancels the
  // old fade-out, so the tone keeps going while you keep dragging.
  colorTone.loudness.gain.cancelScheduledValues(now);
  colorTone.loudness.gain.setTargetAtTime(colorToneVolume, now, 0.03);
  colorTone.loudness.gain.setTargetAtTime(0, now + colorFadeDelay, 0.08);
}

// Route maker: a quiet wind while you fly around. It's one long, looping
// "shhh" that fades in while you move and fades out when you stop.
let flyWind = null; // { loudness, wanted } once it has been made
const flyWindVolume = 0.05; // quiet!

function setFlyWind(isMoving) {
  if (flyWind === null) {
    if (isMoving === false || soundIsOn === false) {
      return; // no wind made yet, and none needed
    }
    // Make 2 seconds of noise that loops forever, through a filter that
    // keeps only the low "whoosh".
    const sound = getAudio();
    const buffer = sound.createBuffer(1, sound.sampleRate * 2, sound.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.random() * 2 - 1;
    }
    const noise = sound.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = sound.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 600;
    const loudness = sound.createGain();
    loudness.gain.value = 0;
    noise.connect(filter);
    filter.connect(loudness);
    loudness.connect(sound.destination);
    noise.start();
    flyWind = { loudness: loudness, wanted: 0 };
  }
  // Glide toward the wanted loudness (setTargetAtTime makes a smooth fade).
  // This runs every frame, so only change it when the loudness should change.
  let wanted = 0;
  if (isMoving && soundIsOn) {
    wanted = flyWindVolume;
  }
  if (wanted !== flyWind.wanted) {
    flyWind.wanted = wanted;
    flyWind.loudness.gain.setTargetAtTime(wanted, audio.currentTime, 0.1);
  }
}

// Route maker: picking a hold type. Each type has its own sound that
// matches its shape: big holds sound low and round, small sharp holds high
// and buzzy. [start pitch, end pitch, wave]
const holdTypeSounds = {
  jug: [220, 260, "sine"],          // big and friendly
  crimp: [1100, 1000, "square"],    // tiny and sharp
  sloper: [500, 300, "sine"],       // slides down, like a slopey hold
  pocket: [700, 500, "triangle"],   // a hollow "pok"
  pinch: [800, 900, "triangle"],    // a quick squeeze
  undercling: [300, 600, "sine"],   // goes UP (it's upside down)
  volume: [110, 90, "triangle"],    // huge and deep
  edge: [600, 560, "triangle"],     // a solid flat "tok" (step 45)
  sidepull: [450, 650, "sawtooth"], // slides sideways
  footchip: [1500, 1600, "sine"],   // a tiny "tink"
  gaston: [650, 450, "sawtooth"],   // slides the other way (step 48)
  rail: [350, 330, "triangle"],     // a long, solid "thunk"
  horn: [900, 1200, "triangle"]     // a sharp little point
};

function playHoldType(type) {
  if (soundIsOn === false) {
    return;
  }
  const sound = holdTypeSounds[type];
  playTone(sound[0], sound[1], 0.15, sound[2], 0.2, 0);
}

// Route maker: OK on the "Your route isn't ready yet" screen. A soft,
// short note going down, like closing the pop-up.
function playCheckOk() {
  if (soundIsOn === false) {
    return;
  }
  playTone(660, 440, 0.12, "sine", 0.2, 0);
}

// Route maker drafts (step 41). New draft: two notes going up, like a fresh
// page. Open: a paper "shff" and one note, like turning to another page.
function playNewDraft() {
  if (soundIsOn === false) {
    return;
  }
  playTone(523, 523, 0.1, "triangle", 0.2, 0);
  playTone(784, 784, 0.18, "triangle", 0.2, 0.1);
}

function playOpenDraft() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(5000, 1500, 0.15, 0.15, 0);
  playTone(659, 659, 0.15, "sine", 0.2, 0.08);
}

// Copying a draft: the same note twice (a copy!).
function playCopyDraft() {
  if (soundIsOn === false) {
    return;
  }
  playTone(659, 659, 0.1, "triangle", 0.2, 0);
  playTone(659, 659, 0.1, "triangle", 0.2, 0.13);
}

// Deleting a draft: a crumple (noise) and a note going down, like throwing
// a page away.
function playDeleteDraft() {
  if (soundIsOn === false) {
    return;
  }
  playNoise(3000, 400, 0.25, 0.2, 0);
  playTone(500, 200, 0.25, "triangle", 0.2, 0.05);
}

export {
  playCopyDraft, playDeleteDraft,
  playNewDraft, playOpenDraft,
  playHoldType, playCheckOk,
  playHoverClimb, playGradeButton, playCheckbox, playNotReady, playColorChange, setFlyWind,
  playDeleteHold, playRemovePanel, playKeyChanged, playResetKeys, playTargetHit, playResetAccount, playSearchType,
  playBackToMenu, playPlaceHold, playAddPanel, playSetHold,
  playGrab, playFall, playLanding, playFinish, playCheckpoint, playRest, playRestTick,
  playLike, playSwitchWorld, playStartClimb
};
