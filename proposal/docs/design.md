# Summit Sequence Design

## Purpose

Summit Sequence is a small 3D browser game about planning individual hand and foot moves on a climbing route. The first playable version is intentionally small: three fixed 3D routes graded 5.6, 5.9, and 5.12; a four-limb climber; stamina; rest positions; route filtering; likes; and saved account statistics. The game should feel like a strategy puzzle rather than a realistic climbing simulator.

## What the player sees

The menu lists the available routes. Each route card shows a name, difficulty, completion state, liked state, and ascent count. The player can type a route name or filter by difficulty, liked routes, or completed ascents. Choosing **Start Climb** opens the climbing screen.

The climbing screen shows a 3D wall, route holds, the finish hold, four colored limb markers, the selected limb, camera controls, and the stamina bar. The game fills the whole browser window, with the stamina bar, status message, and buttons floating on top. The player moves a limb by dragging its colored cube onto a hold, or by pressing its number key (1 right hand, 2 left hand, 3 right foot, 4 left foot), which picks the limb up until the next click. Clicking the game turns on the game's own cursor (a dot); Esc gives the normal mouse back. Dragging on empty space rotates the camera around the climber, the scroll wheel zooms, and there is a reset-camera button. Other keys: R rest, X reset player, T save checkpoint, M menu, F fullscreen. While a limb is dragged, the body stretches toward it. A short status message explains every rejected move, rest, fall, and completed climb.

The Account screen summarizes total ascents, ascents at 5.6, 5.9, and 5.12, liked routes, completed routes, high points, total falls, time climbed, and fastest completion time.

## Movement and stamina rules

Each route describes the coordinates, kind (start, normal, finish), and type (jug, pocket, sloper, crimp) of every hold. The climber stores one hold ID for each limb: left hand, right hand, left foot, and right foot. When the player drops a limb on the wall, the game checks these rules in order:

1. There is a hold within 0.3 units of where the limb was dropped (otherwise "No hold there.").
2. After the move, every limb (including the three that didn't move) is within its reach (arms 1.1 units, legs 1.2 units) of where it joins the body: hands from the shoulders (0.24 above the middle of the body), feet from the hips (0.24 below). The body sits at the average of the four limbs, but if a limb can't reach from there it pushes off toward that limb (straightening the others) as far as the other limbs allow. While dragging, the body stretches toward the limb and the cube stops at that limit, so dropping it over a hold grabs it. (A hold just past the edge gives "That hold is just out of reach.") Two limbs may share a hold.
3. After the move, neither foot is higher than the higher hand; the same height is OK (otherwise "Feet can't go above your hands.").
4. The move has enough remaining stamina.
5. If every check passes, the limb moves and the game subtracts 5 stamina for a normal move or 8 for a long move (the limb travels more than 1.1 units), plus 1 for a pocket, 2 for a sloper, or 3 for a crimp. The game also subtracts 1 stamina every second, starting with the first move.
6. The player can rest anywhere. The game scores the position: each hand on a jug +4, pocket +2, sloper 0, crimp -2; each foot on a jug or sloper +1, pocket or crimp 0; each foot at least 1 m below the lower hand +1, at or above the lower hand -2, in between -1; the total is capped at +10. Over 3 seconds the game gives back that many stamina points (or takes them away if the score is negative), capped at 200, and stamina does not drain during the rest. A score of 0 does nothing, and each position (the same four holds) can be rested on at most twice per climb.
6b. The drain is 1 stamina per second at first and goes up by 1 every 75 seconds of climbing (counted from the first move, including rests).
7. If stamina reaches zero, the climber falls to the mat. Normal mode restarts the route from the ground; practice mode restarts from the latest checkpoint with full stamina.
8. If either hand is on the finish hold, the route is complete and the result is saved (normal mode only).

Reach is calculated from straight-line distances on the wall: the reach limit uses the distance from the new hold to the body's position after the move, and a move is "long" when the limb travels more than 1.1 units. This creates a clear, testable rule and avoids needing physics or full-body animation before the core game is reliable.

## Main parts and their responsibilities

| Part | Job | Data it receives or saves |
|---|---|---|
| Route menu | Lists routes, applies search and filters, starts a selected route | Route data; selected route ID; liked and completion data |
| 3D climbing screen | Renders the wall, manages camera rotation, accepts limb selections and moves, and shows stamina and messages | Selected route; limb positions; camera state; stamina; completion result |
| Rules engine | Validates 3D reach, calculates stamina, applies rests, and decides completion | Route holds; selected limb; old and new 3D positions; stamina |
| Account and save service | Calculates statistics, updates likes and ascent records, restores data at launch | `localStorage` account data; route-completion results |

## Data to save

The built-in route definitions can be plain JavaScript objects because they are included with the game. Player progress is stored under one `localStorage` key, such as `summitSequenceAccount`.

```json
{
  "likedRouteIds": ["warm-up-wall"],
  "completedRoutes": {
    "warm-up-wall": {
      "ascents": 1,
      "fastestTime": 54
    }
  },
  "highPoints": {
    "warm-up-wall": 9.5
  },
  "totalAscents": 1,
  "ascentsByDifficulty": {
    "5.6": 1,
    "5.9": 0,
    "5.12": 0
  },
  "totalFalls": 0,
  "timeClimbed": 120
}
```

The game will read this object when it starts. If the key is missing or malformed, it will use a new empty account instead of crashing. It will write the updated object after a route is liked, a normal-mode climb reaches a new high point, falls, or finishes, and once a second while climbing (to count time climbed).

## Error handling

An invalid hold click must not change limb positions, stamina, or saved data. The game will show a brief message such as "Too far to reach." and slide the limb back to its old hold. If saved data cannot be read, the game will show a message that a fresh local account was started; the built-in routes will still remain playable.

## First prototype boundary

The first prototype only needs one 5.6 3D wall, simple block or sphere holds, button-and-click movement, basic camera rotation, a stamina display, a rest position, a finish hold, and one completion message. It does not need full-body animation, realistic physics, large outdoor environments, sound, online accounts, leaderboards, or a route editor. Once that single route passes W1 and W2, the menu, saved account data, the 5.9 and 5.12 routes, and filters can be added one piece at a time.

## Diagram files

- [User flow diagram](diagrams/climb-user-flow.svg)
- [Connected parts diagram](diagrams/game-block-diagram.svg)
