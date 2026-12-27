# ADR 0002: Drawings are made by code from poses

**Status:** Accepted, Dec 27, 2026, by the owner (chose the motion path style from samples).

**Context.** The library needs about 200 matching drawings, cheaply, plus one for every lift added later.

| Option | Why not |
| --- | --- |
| Photos from open exercise lists | [free-exercise-db](https://github.com/yuhonas/free-exercise-db) warns that its photos may not be free to reuse |
| AI-generated pictures | Cost per picture, a figure that changes from one to the next, and mistakes with hands and equipment |
| **Code that draws from poses** | Chosen |

**Decision.** Each lift stores a start pose, a finish pose and a list of equipment. `src/figure/` works out the joints, draws the figure and fills in the movement between the two.

**Consequences.** All drawings match, stay sharp at any size and load quickly. The rep can be played because the in-between positions are calculated. New equipment types need a small code change. Poses are simplified, so movements toward the viewer are only suggested.
