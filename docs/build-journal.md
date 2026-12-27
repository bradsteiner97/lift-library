# Build Journal

The story of how the Lift Library was built, one step at a time.

| Step | Date | What was done | Artifact |
| --- | --- | --- | --- |
| 1 | Dec 27, 2026 | Drew 7 sample lifts in two styles and wrote the plan before building | `docs/PRD.md` |
| 2 | Dec 27, 2026 | Chose files over a database, and code-made drawings over pictures | `docs/adr/` |
| 3 | Dec 27, 2026 | Built the drawing kit, 208 lifts, the site and the checks | This repository |
| 4 | Dec 27, 2026 | Researched about 25 sources and added 408 more lifts | `src/data/lifts/` |
| 5 | Dec 27, 2026 | Redesigned the figure, type and colours from mockups the owner chose between | `src/figure/`, `src/styles/` |

## Step 1: Test the riskiest part first
**What was done.** Seven lifts, one per muscle group, were drawn in two card styles and put in a tappable phone preview. The owner picked the motion path style.

**Why it is best practice.** The hard part was never the website. It was whether hundreds of clear drawings could be made for free. A small sample answered that before any time went into the rest.

## Step 2: Let the requirements choose the technology
**What was done.** A database was the default. The answers to a few questions changed that: only the owner adds lifts, by asking Claude, and nothing is logged. No database was needed.

**Why it is best practice.** The simplest design that meets the need has the fewest things to pay for, secure and repair.

## Step 3: Check what can be checked, and look at the rest
**What was done.** Automatic tests confirm that every lift is complete and that no arm or leg reaches farther than it can. Contact sheets (many drawings on one page) were reviewed by eye.

**What was learned.** The two catch different mistakes. Tests found reaches that were a few units too long, which the eye missed. The eye found crossed arms and a foot passing through the floor in the middle of a rep, which the tests missed.

## Step 4: Research wide, then write our own
**What was done.** Lift names were collected from a public domain exercise database, exercise directories, training articles, equipment makers' machine lists and lifting forums. Duplicates were merged, and each new lift got its own wording and drawing. Two sites did not allow automated reading (Reddit and ExRx), so they were not used.

**Why it is best practice.** Names of exercises are free to use, but other sites' text and pictures are not. Writing and drawing everything here keeps the library free to share.

**What was learned.** Most lifts are close relatives of another lift, so a new drawing often starts from an existing one. The middle of a rep needs its own look: a snatch can start and finish correctly and still swing the bar the wrong way in between.

## Step 5: Show the look before building it
**What was done.** The first design worked but looked like a standard app. Several rounds of mockups on real pages led to light pages, navy and a bold red. The lifter was redrawn with an athletic shape and real muscle outlines. Because drawings are made by code, one change updated all 616 lifts.

**What was learned.** Changing colours alone did not fix a dated look. The figure, the typeface and the empty space mattered more.
