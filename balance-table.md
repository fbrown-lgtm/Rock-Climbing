# Balance table (step 54)

Measured on 2026-12-27 with the test climber, which plans the cheapest way up. Maximum stamina is 500.

Updated later the same day (step 56): Sidewinder and The Long Haul are new, and the three Tall Walls were measured again after they got new holds and wall shapes.

## Paces

- **2.5 seconds per move**: the common pace. This is Amy's estimate, not a measurement.
- **1.2 seconds per move**: Amy's own pace, measured on one climb (Bend in the Wall: 58 seconds, 43 moves, 2 rests). (58 - 6) / 42 = 1.24.
- **3 seconds per move**: the pace the grader uses (`secondsPerMove` in `js/grader.js`).

## What each climb costs

Sorted by the cost at 2.5 seconds per move. "Cost" is the stamina used by the cheapest way up without resting.

| Climb | Grade | Wall height | Moves | Cost at 1.2 s | **Cost at 2.5 s** | Cost at 3 s |
|---|---|---|---|---|---|---|
| Warm-Up Wall | 5.6 | 15 m | 22 | 165 | **201** | 216 |
| Bend in the Wall | 5.7 | 15 m | 26 | 187 | **230** | 247 |
| Mixed Bag | 5.9 | 15 m | 27 | 236 | **292** | 314 |
| Sloper Slab | 5.10 | 15 m | 29 | 249 | **299** | 328 |
| Slab Dance | 5.9 | 15 m | 32 | 262 | **303** | 334 |
| Tall Wall 20 | 5.8 | 20 m | 33 | 253 | **311** | 347 |
| The Prow | 5.10 | 15 m | 27 | 250 | **323** | 355 |
| Pocket Line | 5.9 | 15 m | 33 | 262 | **326** | 364 |
| Undercling Roof | 5.10 | 15 m | 31 | 275 | **330** | 367 |
| Cave Roof | 5.12 | 15 m | 30 | 264 | **356** | 405 |
| Sidewinder | 5.9 | 22 m | 47 | 336 | **438** | 484 |
| Crimp Tower | 5.13 | 15 m | 37 | 367 | **457** | 504 |
| Tall Wall 25 | 5.10 | 25 m | 47 | 363 | **484** | 539 |
| Tall Wall 30 | 5.11 | 30 m | 55 | 411 | **540** | 607 |
| The Long Haul | 5.12 | 35 m | 62 | 474 | **625** | 716 |

The World 3 grades use the rule from step 55: past 14 m, each extra meter counts as half for the grade.

"Moves" is for 2.5 seconds per move. At the other paces it changes by 1 at most.

## With the best rests, at 2.5 seconds per move

"Slowest pace" is the most seconds per move you can take and still finish, with the best rests.

| Climb | Can it be finished? | Rests used | Rests allowed | Stamina left | Slowest pace |
|---|---|---|---|---|---|
| Warm-Up Wall | Yes | 5 | 5 | 375 | 8.9 s |
| Bend in the Wall | Yes | 5 | 5 | 358 | 7.7 s |
| Mixed Bag | Yes | 5 | 5 | 270 | 6.1 s |
| Sloper Slab | Yes | 5 | 5 | 263 | 5.8 s |
| Slab Dance | Yes | 5 | 5 | 256 | 6.0 s |
| Tall Wall 20 | Yes | 7 | 7 | 264 | 5.5 s |
| The Prow | Yes | 5 | 5 | 238 | 5.4 s |
| Pocket Line | Yes | 5 | 5 | 241 | 5.2 s |
| Undercling Roof | Yes | 5 | 5 | 204 | 5.1 s |
| Cave Roof | Yes | 5 | 5 | 199 | 4.5 s |
| Sidewinder | Yes | 7 | 7 | 157 | 3.7 s |
| Crimp Tower | Yes | 4 | 5 | 59 | 3.1 s |
| Tall Wall 25 | Yes | 8 | 8 | 146 | 3.4 s |
| Tall Wall 30 | Yes | 10 | 10 | 106 | 3.1 s |
| The Long Haul | Yes | 12 | 12 | 80 | 2.9 s |

All 15 of these plans were also climbed in a copy of the real game at 2.5 seconds per move. All 15 finished, and the stamina left was within 11 points of this table.

## What to be careful about

- Real players don't climb the cheapest way. On Bend in the Wall, Amy made 43 moves. The test climber needed 25 at the same pace.
- That climb cost Amy between about 256 and 288 stamina, against 187 for the test climber, so about 40 to 50% more. (It's a range because we don't know how much the 2 rests gave back.)
- That is one climb by one player, so it's a clue and not a rule.

## New climbs from step 58

World 1's five new climbs, World 2's three (Lean Back, Halfway Roof, Underdog) and World 3's four (Long Stroll, Stair Master, Switchback, Skyline), measured the same way on 2026-12-27. They were also climbed in a copy of the real game at 2.5 seconds per move, and all twelve finished.

| Climb | Grade | Wall height | Moves | Cost at 1.2 s | **Cost at 2.5 s** | Cost at 3 s |
|---|---|---|---|---|---|---|
| Edge Walk | 5.8 | 15 m | 26 | 180 | **219** | 234 |
| First Steps | 5.7 | 15 m | 29 | 206 | **254** | 282 |
| Horn Section | 5.8 | 15 m | 29 | 221 | **269** | 297 |
| Side Street | 5.11 | 15 m | 33 | 277 | **339** | 377 |
| Tight Squeeze | 5.12 | 15 m | 34 | 282 | **346** | 385 |
| Lean Back | 5.8 | 15 m | 26 | 198 | **236** | 252 |
| Halfway Roof | 5.10 | 15 m | 32 | 255 | **327** | 369 |
| Underdog | 5.11 | 15 m | 30 | 253 | **327** | 369 |
| Long Stroll | 5.8 | about 21 m | 40 | 286 | **371** | 415 |
| Stair Master | 5.10 | about 26 m | 39 | 308 | **391** | 435 |
| Switchback | 5.11 | about 27.5 m | 43 | 356 | **462** | 513 |
| Skyline | 5.12 | about 30 m | 54 | 436 | **584** | 654 |

With the best rests, at 2.5 seconds per move:

| Climb | Can it be finished? | Rests used | Rests allowed | Stamina left | Slowest pace |
|---|---|---|---|---|---|
| Edge Walk | Yes | 5 | 5 | 337 | 7.6 s |
| First Steps | Yes | 5 | 5 | 313 | 6.6 s |
| Horn Section | Yes | 5 | 5 | 289 | 6.4 s |
| Side Street | Yes | 5 | 5 | 196 | 4.9 s |
| Tight Squeeze | Yes | 5 | 5 | 194 | 4.7 s |
| Lean Back | Yes | 5 | 5 | 319 | 7.5 s |
| Halfway Roof | Yes | 5 | 5 | 229 | 5.0 s |
| Underdog | Yes | 5 | 5 | 220 | 5.0 s |
| Long Stroll | Yes | 7 | 7 | 234 | 4.6 s |
| Stair Master | Yes | 8 | 8 | 168 | 4.0 s |
| Switchback | Yes | 9 | 9 | 137 | 3.5 s |
| Skyline | Yes | 10 | 10 | 65 | 2.9 s |
