# js

JavaScript game logic goes here. index.html loads main.js, and main.js loads the other files with `import`.

- `main.js`: the game itself: choosing limbs, dragging, stamina, resting, falling, practice mode, finishing, starting a climb, and the animation loop.
- `scene.js`: the 3D world: scene, camera, renderer, lights, and floor.
- `state.js`: values more than one file changes (`game.route`, `game.practiceMode`, `game.isInMenu`) and the list of every route.
- `wall.js`: building the wall's panels (straight, slab, or overhang) for the route, and the world strip (step 38: every climb of a world in its own lane, side by side, joined by smooth bent strips, with name signs), and `wallPoint`, which turns a spot on the flat (unfolded) wall into its real 3D spot.
- `panels.js`: walls made of connected panels, where a panel can be attached to any side of another one. It folds them from a flat map into 3D, and works out which panel a spot is on, where the wall's edges are, and where a click lands. (Being built: only the route maker's panel wall drafts use it so far.)
- `shaper.js`: changing a wall of connected panels in the route maker: attaching and deleting panels, finding problems, and drawing the yellow picked panel, the + buttons and the red.
- `bend.js`: the shown copies of the climber's parts, moved onto the bent wall every frame (`bendEverything`).
- `holds.js`: building the holds, finding a hold by id, and each hold type's extra stamina cost.
- `climber.js`: the climber's data and 3D parts, drawing limbs (lean and sag too), and the reach math.
- `account.js`: saving the account in localStorage, recording climbs, likes, and the Account screen.
- `menu.js`: the menu screen: route cards, search, grade buttons, and the Liked / Completed filters.
- `maker.js`: the route maker: placing and deleting holds, picking starts and the finish, changing wall panels, and Try it.
- `worlds.js`: the worlds (step 37): which routes are in each world, and how many finished climbs unlock the next one.
- `settings.js`: the Settings screen and the list of every key (`keyBindings`).
- `sounds.js`: sound effects made with Web Audio (grab, fall, landing, finish, checkpoint, rest, sliders, likes, menu scrolling and world switching, starting a climb) and the "Sound on" checkbox.
