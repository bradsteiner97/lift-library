# Lift Library

**Live site:** https://lift-library-eight.vercel.app

A free, phone-first website that shows how to do gym lifts, with a drawing of each one. Pick a muscle group, filter by equipment or search, then open a lift to play the rep and read the steps.

- **Add a lift:** ask Claude for example "add the Pendlay row". See [docs/adding-a-lift.md](docs/adding-a-lift.md).
- **What it does and why:** [docs/PRD.md](docs/PRD.md)
- **What's next:** [docs/roadmap.md](docs/roadmap.md)
- **How it was built:** [docs/build-journal.md](docs/build-journal.md)
- **For AI coding agents:** [AGENTS.md](AGENTS.md)

## Run it on a computer
Needs [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install
npm run dev      # opens a local copy of the site
npm test         # checks every lift and drawing
npm run sheet    # draws every lift on one page: .sheet/index.html
npm run build    # makes the finished site in dist/
```

## Where things are
| Folder | What's in it |
| --- | --- |
| `src/data/lifts/` | One file per lift: words, muscles and pose numbers. The only folder that changes when a lift is added. |
| `src/figure/` | The code that turns pose numbers into a drawing |
| `src/pages/` | The web pages |
| `tests/` | Automatic checks |
| `docs/` | Plan, decisions, roadmap and journal |
