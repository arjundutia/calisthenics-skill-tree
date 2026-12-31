# Calisthenics skill web

An interactive web of 100 calisthenics skills, grown out of an old mossy stump. Click a skill to see what branches off it, from an incline push-up to the planche, one-arm pull-up and human flag.

**Live site:** <https://arjundutia.github.io/calisthenics-skill-tree/>

![The web with Pull-up selected, showing its difficulty, its picture and the skills that branch off it](docs/screenshot.png)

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

- **Click a skill** to grow the skills that follow it. The side panel shows a picture, how to do it, and what else each next skill needs.
- **Click off it** (on another skill, on the bare ground, or on the skill again) and it folds away, unless you've marked it as done. Done skills stay open until you've done everything they lead to.
- **The small knots** are skills you haven't opened yet. Hover to see a name, or click one to grow the path to it.
- **The rim shows difficulty:** the colors follow Fortnite item rarity: gray for Beginner, green for Novice, blue for Intermediate, purple for Advanced, and gold for Elite. Open a skill to see its exact rank from 1 to 10.
- **The wood shows your progress:** faded, see-through wood needs earlier skills, pale fresh-cut wood is ready to train, and solid moss with a sprout on top means you can do it.
- **Finished skills tidy themselves away.** Once you've done everything a skill leads to, it shrinks to a small mossy knot. **Show whole web** brings them all back.
- **Dashed lines** join skills that help each other without being required, such as the bar and ring muscle-up. The side panel says why under "Helps with".
- **I can do this** marks a skill as done, along with everything before it. The side panel has one tab for what you are ready to train and one for what you have done. The sort button in either tab switches both between easiest first and hardest first. Progress is saved in your browser.
- **Find a skill** jumps to any skill and opens the path to it.
- **Click a section name**, such as Legs or Pull, to zoom to that part of the web. Its color is your level there: the difficulty color of the hardest skill you've done in it, or faded brown if you haven't done any.
- **The Muscles tab** colors a body diagram by how far you've come: each muscle takes the difficulty color of the hardest skill you've done with it. Muscles that only help in a skill count two levels lower. Click a muscle to see what to train for it. Each skill's page also shows the muscles it works.
- **My progress** centers the map on the skills you've marked as done and what grows from them.
- **Show whole web** opens everything at once, finished skills included. Click it again to fold it back up. Neither moves the view. **See all** zooms out to fit it. **Start here**, on the stump, takes you back to the middle.
- **The handle on the edge of the side panel** hides or shows it, and your choice is saved.
- Drag to move, scroll or pinch to zoom, press Esc to deselect. The web always stays on screen.
- Each skill has its own link, such as `index.html#muscle-up`.

## Publishing

GitHub Pages serves the live site from the `main` branch, so anything pushed to `main` goes live within a couple of minutes.

## Change the web

All skills live in [`data/skills.js`](data/skills.js). To add one, copy a line and edit it:

```js
{ id: "ring-push-up", name: "Ring push-up", branch: "push", lane: 4, level: 3,
  requires: ["push-up"], how: "Keep the rings close to your body." },
```

Every skill also needs its muscles, on one line in [`data/muscles.js`](data/muscles.js), and a picture. Add a pose under the same id in [`data/poses.js`](data/poses.js): you set the angles of the body, arms and legs, and the site draws the same wooden mannequin for it. The top of that file explains how.

You only list what a skill `requires`. What it unlocks, where it sits and how it connects are worked out for you.

To say that one skill makes another easier without being required, add a line to [`data/helps.js`](data/helps.js).

Then check your edit (needs [Node.js](https://nodejs.org) 18 or later):

```sh
npm run stamp
npm test
```

`stamp` updates the version tags in `index.html`, so visitors get your new files instead of cached old ones.

This catches a skill ranked easier than one it requires, unknown or circular prerequisites, duplicate ids, missing or broken pictures, and circles that would overlap on the map.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page structure |
| `css/style.css` | Styles |
| `data/skills.js` | Skills, branches and difficulty ranks |
| `data/helps.js` | Which skills help others without being required |
| `data/muscles.js` | The muscles each skill works |
| `data/poses.js` | The mannequin's pose in each picture |
| `js/figure.js`, `css/figure.css` | Draw the pictures |
| `js/body.js` | Draws the body diagram |
| `js/graph.js` | Works out unlocks and which skills are open |
| `js/layout.js` | Arranges the circles and roots |
| `js/app.js` | Map, side panel, search and saved progress |
| `tools/stamp.js` | Updates the version tags in `index.html` |
| `tests/validate.js` | Checks the skill data |
| `img/` | Wood, bark and moss textures |
| `tools/make_textures.py` | Draws those textures. You only need it to change them |
| `fonts/` | Young Serif and Alegreya Sans, under the SIL Open Font License |

## Where the progressions come from

- [Fitness Volt skill bases](https://fitnessvolt.com/calisthenics/) and its step pages for the [handstand](https://fitnessvolt.com/calisthenics/handstand/), [planche](https://fitnessvolt.com/calisthenics/planche/), [front lever](https://fitnessvolt.com/calisthenics/front-lever/), [muscle-up](https://fitnessvolt.com/calisthenics/muscle-up/), [one-arm pull-up](https://fitnessvolt.com/calisthenics/one-arm-pull-up/) and [human flag](https://fitnessvolt.com/calisthenics/human-flag/): the order of the steps
- [r/bodyweightfitness Recommended Routine](https://www.reddit.com/r/bodyweightfitness/wiki/kb/recommended_routine/): the beginner progressions
- [Bodyweight Fitness Progressions chart](https://studylib.net/doc/27324942/bwf-progressions-v2): which skills to include and their rough order
- [Antranik on the V-sit and manna](https://antranik.org/?p=5820), [BodyTree on the L-sit](https://bodytree-website.pages.dev/exercises/l-sit) and [GMB on the press to handstand](https://gmb.io/press/)

The "helps with" links draw on [GymnasticBodies on dragon flags](https://gymnasticbodies.com/?p=77737), [Breaking Muscle on dragon flags](https://breakingmuscle.com/?p=59295), [GMB on the pistol and shrimp squat](https://gmb.io/pistol/), and [Awesome Ninja Fitness on the false grip](https://www.skool.com/awesome-ninja-fitness/false-grip-for-muscle-ups-start-building-it-now). The rest are judgment calls about skills that share a position or muscles.

Coaches disagree on exact prerequisites. Some links between branches, such as back lever before iron cross, are also judgment calls.

The muscle lists are a simplified summary based on how each movement works, not measurements.

Difficulty ranks are this project's own estimates. They compare skills across the whole web, so your own order will differ with your build, flexibility and training background.

This is a guide, not medical advice. Straight-arm skills load elbows and shoulders heavily, so build up slowly and stop if a joint hurts.
