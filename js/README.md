# js

JavaScript game logic goes here. index.html loads main.js, and main.js loads the other files with `import`.

- `main.js`: the game itself: choosing limbs, dragging, stamina, resting, falling, finishing, starting a climb, and the animation loop.
- `scene.js`: the 3D world: scene, camera, renderer, lights, and floor.
- `holdshapes.js`: the 3D shape of every type of hold (rounded in step 60). Looks only.
- `volumes.js`: the volume shapes from step 64 (triangle, wedge, hexagon, ridge), each a list of corners, which spots are on them, where on top hands and feet go, and which way each side faces (for holds on volumes, step 65).
- `outfit.js`: the shapes and colors of the climber's shirt, shorts, hands and climbing shoes (step 60). Looks only.
- `gear.js`: the climbing gear: harnesses, the chalk bag, the belay device and the figure eight knot. Looks only.
- `limbs.js`: the solid arms and legs you see (step 60), drawn on the climber's lines every frame. Looks only.
- `shadows.js`: the shadows (step 59): the lamp makes shadows near the climber while you climb. Looks only.
- `state.js`: values more than one file changes (`game.route`, `game.rope`, `game.isInMenu`) and the list of every route.
- `wall.js`: placing the mat under the wall (`placeFloor`), and building the wall's panels (straight, slab, or overhang) for the route, and the world strip (step 38: every climb of a world in its own lane, side by side, joined by smooth bent strips, with name signs; your own climbs on connected panels stand in the My climbs row the same way), and `wallPoint`, which turns a spot on the flat (unfolded) wall into its real 3D spot.
- `walltexture.js`: the picture on the wall (step 59): speckled tan paint and bolt holes, repeated like tiles. Looks only.
- `panels.js`: walls made of connected panels, where a panel can be attached to any side of another one. It folds them from a flat map into 3D, and works out which panel a spot is on, where the wall's edges are, and where a click lands. Every climb you make in the route maker uses these.
- `shaper.js`: changing a wall of connected panels in the route maker: attaching and deleting panels, moving, adding and removing their corners, finding problems, and drawing the yellow picked panel, the + buttons, the corner dots, the purple and blue rings and the red.
- `puzzle.js`: pulling a connected panel off the wall in the route maker, and clicking it onto another side. Also the loose pieces that float beside the wall.
- `edges.js`: clicking the edges of two panels together in the route maker when a fold brings them close, keeping them together when one of the panels changes, and mending cracks (the Fix crack button).
- `turns.js`: turning panels the second way in the route maker (not round the side they're attached by): attached panels, the whole wall, and loose pieces.
- `olddrafts.js`: turning route maker drafts from before connected panels (rows with a height, an angle and corners) into connected panels.
- `bend.js`: the shown copies of the climber's parts, moved onto the bent wall every frame (`bendEverything`).
- `fall.js`: falling off a wall of connected panels: the climber you see drops straight down in the real 3D world and stays out of the panels.
- `rope.js`: the rope: on a toprope (step 69) up to the clip at the top, on lead (step 70) through the clips you clipped. It draws the rope (it bends around the wall) and the clip at the top, and making a loose rope sag (`saggingSpots`) and a tight one stretch (`stretchRope`), working out how far you fall on lead (`leadFallLength`), and moving the climber you see when they fall, hang on it, and get lowered (part of the way with T, or to the ground with Reset player).
- `clips.js`: the clips for lead climbing (step 70): picking a spot for each one beside the holds, farther apart the higher you are, drawing them, and remembering which ones the rope is in. (Pressing C and dragging a hand is in `main.js`, part 17d.) When you fall, a clip can break (`breakClips`).
- `boulderpicker.js`: the "Pick a boulder" pop-up, for when you have full stamina.
- `stamina.js`: the stamina you lose by hitting the ground on lead or with no rope (step 71): how much a fall costs, starting climbs with less, getting it back in the menu and the route maker, or by climbing a boulder (`routes/boulders.js`), and what the menu shows about it.
- `belayer.js`: the person who stands on the mat and holds the other end of the rope. Looks only.
- `holds.js`: building the holds, finding a hold by id, where you grab each hold (big wide holds have a left, middle and right spot), and each hold type's extra stamina cost. It also puts holds on volumes, and finds where a hand or foot on one of those is drawn (step 65).
- `climber.js`: the climber's data and 3D parts, drawing limbs (lean and sag too), and the reach math.
- `account.js`: saving the account in localStorage, recording climbs, likes, and the Account screen.
- `accountcode.js`: turning the account into a long code you can copy to another computer, and linking an account from a code you paste in.
- `tracker.js`: the Completions screen (steps 61 and 62): a column of climbs for each world or each grade (the Sort button) with a progress bar, the grade when you point at a climb, your total progress, and the hardest climb you've finished.
- `menu.js`: the menu screen: route cards, search, grade buttons, and the Liked / Completed filters.
- `maker.js`: the route maker: placing, moving and deleting holds, picking starts and the finish, shaping the wall, keeping your drafts, Try it, Save to menu, and opening a saved climb again (the Edit button).
- `grader.js`: grading a climb with Amy's formula. A test climber finds the way up that uses the least stamina, with the game's own rules (and jumps or cuts feet if there's no other way). On a climb longer than 14 m, each extra meter counts as half. A climb taller than 15 m gets height points. Every angle change on the way up adds 5 points. Every move where the climber goes red adds 15 points (a flash too quick to see doesn't count). Good holds take points off: 30 for jugs, 10 for crimps. A long grade tries every move the game allows, for up to 10 minutes. If there's no way up, it says where it got stuck (the Show problem button).
- `replay.js`: the Watch button: the climber goes up a climb the way the grader found, one move a second.
- `worlds.js`: the worlds (step 37): which routes are in each world, and how many finished climbs unlock the next one. World 4 also needs a finished climb of exactly 5.10. World 4's wall came before its climbs (step 66): its sections are in `routes/world-4-wall.js`, and each climb names the section it stands on (step 67). Two climbs can share a section: Crab Walk and Hermit Crab have the same start, and then the path splits. World 5 (step 72) is a round wall: its sections are in `routes/world-5-wall.js`, and `wall.js` turns each one to its place in the ring. Its climbs (step 73) work like World 4's: each one names its section. Pointing at a card spins the island to that climb (`spinIslandTo` in `main.js`). World 5 opens after 15 climbs from any world, with two of exactly 5.10 and one of exactly 5.11 (`gradesToUnlock`). Ten of its climbs have volumes on them: their routes have `clipsBesideVolumes`, so `clips.js` puts lead clips right beside the volumes.
- `settings.js`: the Settings screen and the list of every key (`keyBindings`).
- `sounds.js`: sound effects made with Web Audio (grab, fall, landing, finish, rest, sliders, likes, menu scrolling and world switching, starting a climb) and the "Sound on" checkbox.
