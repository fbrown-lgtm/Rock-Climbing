// Sound effects (step 40): grab, fall, finish.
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

// A limb grabs a hold: a short, low "tock".
function playGrab() {
  if (soundIsOn === false) {
    return;
  }
  playTone(500, 180, 0.08, "triangle", 0.35, 0);
  playNoise(3000, 500, 0.04, 0.15, 0); // a tiny scrape at the start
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

export { playGrab, playFall, playLanding, playFinish };
