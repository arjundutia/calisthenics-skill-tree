# Calisthenics skill tree

An interactive map of 100 calisthenics skills. Click a skill to see what it unlocks, from an incline push-up to the planche, one-arm pull-up and human flag.

![The tree with Push-up selected, showing the four skills it leads to](docs/screenshot.png)

## Run it

There is nothing to install or build. It is plain HTML, CSS and JavaScript.

**Easiest:** download or clone the repo and double-click `index.html`.

**With a local server:**

```sh
git clone https://github.com/arjundutia/calisthenics-skill-tree.git
cd calisthenics-skill-tree
python3 -m http.server 8000
```

Then open <http://localhost:8000>. On Windows, use `python` instead of `python3`.

## Use it

- **Click a skill** to open it. The skills it leads to appear on the map, and the side panel shows how to do it, the goal to hit, and what else each next skill needs.
- **Click it again** to close that part of the tree.
- **+2** on a skill means two more skills are hidden behind it.
- **I can do this** marks a skill as done, along with everything before it. The start list then shows what you are ready to train. Progress is saved in your browser.
- **Find a skill** jumps to any skill and opens the path to it.
- **Show full tree** opens everything at once.
- Drag to move, scroll or pinch to zoom, press Esc to deselect.
- Each skill has its own link, such as `index.html#muscle-up`.

## Host it for free

In the repository's **Settings > Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`. On a free GitHub account the repository has to be public for this.

## Change the tree

All skills live in [`data/skills.js`](data/skills.js). To add one, copy a line and edit it:

```js
{ id: "ring-push-up", name: "Ring push-up", branch: "push", lane: 4,
  requires: ["push-up"], goal: "3 sets of 8", how: "Keep the rings close to your body.", source: null },
```

You only list what a skill `requires`. What it unlocks, its column and its lines are worked out for you.

Then check your edit (needs [Node.js](https://nodejs.org) 18 or later):

```sh
npm test
```

This catches unknown or circular prerequisites, duplicate ids and skills that would overlap on the map.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page structure |
| `css/style.css` | Styles |
| `data/skills.js` | Skills, branches and sources |
| `js/graph.js` | Works out unlocks, columns and visible skills |
| `js/app.js` | Map, side panel, search and saved progress |
| `tests/validate.js` | Checks the skill data |
| `fonts/` | Barlow, under the SIL Open Font License |

## Where the progressions come from

- [Fitness Volt skill bases](https://fitnessvolt.com/calisthenics/) and its step pages for the [handstand](https://fitnessvolt.com/calisthenics/handstand/), [planche](https://fitnessvolt.com/calisthenics/planche/), [front lever](https://fitnessvolt.com/calisthenics/front-lever/), [muscle-up](https://fitnessvolt.com/calisthenics/muscle-up/), [one-arm pull-up](https://fitnessvolt.com/calisthenics/one-arm-pull-up/) and [human flag](https://fitnessvolt.com/calisthenics/human-flag/): step order and most of the specific goals
- [r/bodyweightfitness Recommended Routine](https://www.reddit.com/r/bodyweightfitness/wiki/kb/recommended_routine/): the general rule of moving on at 3 sets of 8, or 30 seconds for holds
- [Bodyweight Fitness Progressions chart](https://studylib.net/doc/27324942/bwf-progressions-v2): which skills to include and their rough order
- [Antranik on the V-sit and manna](https://antranik.org/?p=5820), [BodyTree on the L-sit](https://bodytree-website.pages.dev/exercises/l-sit) and [GMB on the press to handstand](https://gmb.io/press/)

Coaches disagree on exact prerequisites. Where no source gave a number, the goal is an estimate and the side panel says so. Some links between branches, such as back lever before iron cross, are also judgment calls.

Goals are guidelines, not medical advice. Straight-arm skills load elbows and shoulders heavily, so build up slowly and stop if a joint hurts.
