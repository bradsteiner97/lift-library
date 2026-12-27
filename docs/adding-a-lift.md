# Adding a lift

**Owner:** tell Claude the name, for example "add the Pendlay row to the lift library". Claude does the rest and shows you the drawing before it goes live.

## Steps for the agent
1. Check that it isn't already there, including under `aka` and `variations`. A version people search for by name gets its own file. A tiny change, such as tempo, belongs in the main lift's `variations`.
2. Find the lift that looks most like it and copy it: `npm run new-lift -- "Name of the lift" similar-lift-file-name`
3. Rewrite the words: `group`, `equipment`, `muscles` (red on the drawing), `alsoWorks`, `setup`, 3 to 5 `steps`, one `cue`. Allowed values are in `src/data/schema.ts`.
4. Change the poses (below).
5. Look at it: `npm run sheet -- file-name`, then open or screenshot `.sheet/index.html`. It shows the card and the middle of the rep.
6. Run `npm test`. It catches impossible reaches, limbs through the floor and missing fields.
7. Show the owner the drawing. After a yes, add a changelog line and push to main.

## How a pose works
The picture is 200 by 200. `x` grows to the right, `y` grows downward, the floor is `y = 180`. In a side view the lifter faces right.

| Field | Meaning |
| --- | --- |
| `view` | `side`, `front`, `rear`, or `end` (someone lying on a bench, seen from behind the head) |
| `hip` | Where the hips are. Standing is about `[92, 102]` |
| `lean` | Torso angle: 0 upright, 90 face down with the head to the right, -90 on the back with the head to the left |
| `bend` | Extra curl of the upper back, for crunches |
| `arm`, `leg` | The near limb. Use `to` for a hand or ankle fixed at a point (planted feet, a gripped bar). Use `swing` for free limbs: angles of the upper and lower bone, 0 right, 90 down, -90 up |
| `mid`, `scale`, `flip` | Pin the elbow or knee, shorten a limb that points toward the viewer, or bend it the other way |
| `arm2`, `leg2` | The far limb (side view) or the one on the left of the screen (front view). Copied from the near one if left out |
| `toe` | Foot angle: 0 flat, about 45 for a raised heel, 80 for a push-up |

Bone lengths are fixed: upper arm 26, forearm 24, thigh 37, shin 37, torso 46. So a straight arm reaches 50 and a straight leg 74.

`gear` lists the equipment. Every type and its fields are in `src/figure/types.ts`. Items attached to `hand`, `back`, `foot` and so on move with the lifter; `frame`, `pad` and `box` stay still.

`track` is the point the dotted path follows, and `pathOffset` slides the path sideways so that it doesn't cover the figure. Leave out `finish` for a hold such as a plank.
