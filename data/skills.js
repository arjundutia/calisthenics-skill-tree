/*
 * Every skill in the web. To add one, copy a line and edit it, then run `npm test`.
 *
 *   id        unique, used in the URL hash
 *   name      shown on the map
 *   branch    a key of BRANCHES
 *   lane      rough position across the branch's slice of the web, from 0
 *   level     difficulty from 1 to 10, never lower than a skill it requires. These are estimates
 *   requires  ids of the skills you should have first (all of them)
 *   goal      the standard that counts as "got it"
 *   how       what the skill is and the main cue
 *   source    a key of SOURCES, or null if the goal is this project's own estimate
 *
 * What a skill unlocks is worked out from `requires`; never write it by hand.
 */
const BRANCHES = {
  handstand: { name: "Handstand" },
  planche: { name: "Planche" },
  push: { name: "Push" },
  pull: { name: "Pull" },
  lever: { name: "Levers and flag" },
  core: { name: "Core" },
  legs: { name: "Legs" },
};

// Two levels per rank: 1-2 Beginner, 3-4 Novice and so on. Colors are straw, honey, rust, berry and heather.
const RANKS = [
  { name: "Beginner", color: "#ece0a4" },
  { name: "Novice", color: "#e0a83a" },
  { name: "Intermediate", color: "#d2682a" },
  { name: "Advanced", color: "#c42f4b" },
  { name: "Elite", color: "#a765d6" },
];

const SOURCES = {
  rr: { name: "r/bodyweightfitness Recommended Routine", url: "https://www.reddit.com/r/bodyweightfitness/wiki/kb/recommended_routine/" },
  base: { name: "Fitness Volt: calisthenics skill bases", url: "https://fitnessvolt.com/calisthenics/" },
  handstand: { name: "Fitness Volt: handstand steps", url: "https://fitnessvolt.com/calisthenics/handstand/" },
  planche: { name: "Fitness Volt: planche steps", url: "https://fitnessvolt.com/calisthenics/planche/" },
  frontlever: { name: "Fitness Volt: front lever steps", url: "https://fitnessvolt.com/calisthenics/front-lever/" },
  muscleup: { name: "Fitness Volt: muscle-up steps", url: "https://fitnessvolt.com/calisthenics/muscle-up/" },
  oap: { name: "Fitness Volt: one-arm pull-up steps", url: "https://fitnessvolt.com/calisthenics/one-arm-pull-up/" },
  flag: { name: "Fitness Volt: human flag steps", url: "https://fitnessvolt.com/calisthenics/human-flag/" },
  lsit: { name: "BodyTree: L-sit prerequisites", url: "https://bodytree-website.pages.dev/exercises/l-sit" },
};

const SKILLS = [
  // Handstand
  { id: "wall-handstand", name: "Wall handstand", branch: "handstand", lane: 1, level: 2, requires: ["plank"], goal: "Hold 30 seconds, chest facing the wall", how: "Walk your feet up a wall until your chest nearly touches it. Push the floor away and keep your ribs tucked.", source: "handstand" },
  { id: "kick-up", name: "Kick-up and bail", branch: "handstand", lane: 1, level: 3, requires: ["wall-handstand"], goal: "5 kick-ups in a row with heels only tapping the wall, plus a safe cartwheel exit", how: "Learn to enter softly and to turn out sideways when you tip over. Practice the exit before you leave the wall.", source: "handstand" },
  { id: "handstand", name: "Freestanding handstand", branch: "handstand", lane: 1, level: 5, requires: ["kick-up"], goal: "Hold 30 seconds", how: "Balance with your fingers: press the fingertips when you tip over, the heel of the hand when you fall back.", source: "handstand" },
  { id: "hs-shift", name: "Handstand weight shifts", branch: "handstand", lane: 0, level: 6, requires: ["handstand"], goal: "10 slow shifts, lifting the free hand to fingertips each time", how: "Move your hips over one hand while both shoulders stay pushed tall, then return to center.", source: null },
  { id: "one-arm-handstand", name: "One-arm handstand", branch: "handstand", lane: 0, level: 9, requires: ["hs-shift"], goal: "Hold 5 seconds on each arm", how: "Usually learned with legs in a straddle. Shift fully over one hand before the other leaves the floor.", source: null },
  { id: "press-handstand", name: "Press to handstand", branch: "handstand", lane: 1, level: 7, requires: ["handstand", "l-sit"], goal: "1 press from standing, no jump", how: "From a straddle stand, lean your shoulders forward and float your hips up over your hands with straight arms.", source: null },
  { id: "stalder-press", name: "Stalder press", branch: "handstand", lane: 1, level: 8, requires: ["press-handstand", "straddle-l-sit"], goal: "1 press from straddle L-sit to handstand", how: "The same press, started from a straddle L-sit instead of from your feet.", source: null },
  { id: "pike-push-up", name: "Pike push-up", branch: "handstand", lane: 2, level: 3, requires: ["push-up"], goal: "10 reps", how: "Hips high, head travels forward of your hands to make a triangle, elbows point back.", source: "base" },
  { id: "elevated-pike", name: "Elevated pike push-up", branch: "handstand", lane: 2, level: 4, requires: ["pike-push-up"], goal: "3 sets of 8", how: "Put your feet on a box so more of your weight is over your hands.", source: "rr" },
  { id: "wall-hspu", name: "Wall handstand push-up", branch: "handstand", lane: 2, level: 5, requires: ["elevated-pike", "wall-handstand"], goal: "3 sets of 5", how: "Lower with control until your head touches lightly, then press back up along the wall.", source: null },
  { id: "free-hspu", name: "Free handstand push-up", branch: "handstand", lane: 2, level: 8, requires: ["wall-hspu", "handstand"], goal: "3 reps in a row", how: "No wall. Your shoulders lean forward on the way down and your legs counterbalance.", source: null },
  { id: "ninety-push-up", name: "90-degree push-up", branch: "handstand", lane: 2, level: 9, requires: ["free-hspu", "adv-tuck-planche"], goal: "1 rep", how: "Lower from a handstand to a horizontal bent-arm hold, then press back to the handstand.", source: null },

  // Planche
  { id: "planche-lean", name: "Planche lean", branch: "planche", lane: 1, level: 3, requires: ["push-up"], goal: "Hold 30 seconds with elbows locked", how: "From a push-up position, lean your shoulders past your hands and round your upper back.", source: "planche" },
  { id: "frog-stand", name: "Frog stand", branch: "planche", lane: 0, level: 3, requires: ["push-up"], goal: "Hold 20 seconds", how: "Also called crow. Rest your knees on your elbows and tip forward until your feet float.", source: "planche" },
  { id: "elbow-lever", name: "Elbow lever", branch: "planche", lane: 0, level: 4, requires: ["frog-stand"], goal: "Hold 10 seconds with straight legs", how: "Dig your elbows into your hips and balance flat. More balance than strength.", source: null },
  { id: "tuck-planche", name: "Tuck planche", branch: "planche", lane: 1, level: 5, requires: ["planche-lean", "frog-stand"], goal: "Hold 30 seconds with straight arms", how: "Knees to chest, feet off the floor, nothing resting on your arms.", source: "planche" },
  { id: "adv-tuck-planche", name: "Advanced tuck planche", branch: "planche", lane: 1, level: 7, requires: ["tuck-planche"], goal: "Hold 10 seconds with a flat back", how: "Move your knees away from your chest until your back is level with the floor.", source: "planche" },
  { id: "straddle-planche", name: "Straddle planche", branch: "planche", lane: 1, level: 8, requires: ["adv-tuck-planche"], goal: "Hold 5 seconds", how: "Legs straight and wide. A wider straddle is a shorter lever, so it is easier.", source: "planche" },
  { id: "planche", name: "Full planche", branch: "planche", lane: 1, level: 9, requires: ["straddle-planche"], goal: "Hold 5 seconds with legs together", how: "The whole body level with the floor on straight arms. Expect this to take years.", source: "planche" },
  { id: "maltese", name: "Maltese", branch: "planche", lane: 1, level: 10, requires: ["planche"], goal: "Hold 2 seconds", how: "A planche with the hands wide of the body and close to hip height. Elite strength on rings.", source: null },
  { id: "pseudo-planche-push-up", name: "Pseudo planche push-up", branch: "planche", lane: 2, level: 4, requires: ["planche-lean"], goal: "3 sets of 8", how: "Do push-ups while holding the lean. Your shoulders stay in front of your hands the whole rep.", source: "rr" },
  { id: "tuck-planche-push-up", name: "Tuck planche push-up", branch: "planche", lane: 2, level: 6, requires: ["pseudo-planche-push-up", "tuck-planche"], goal: "3 sets of 5", how: "Keep your hips level with your shoulders as you bend and press.", source: null },
  { id: "planche-push-up", name: "Planche push-up", branch: "planche", lane: 2, level: 10, requires: ["planche", "tuck-planche-push-up"], goal: "1 full rep", how: "Lower and press while the body stays level. Straddle reps come first.", source: null },

  // Push
  { id: "incline-push-up", name: "Incline push-up", branch: "push", lane: 0, level: 1, requires: [], goal: "3 sets of 8", how: "Hands on a bench, table or wall. The higher the surface, the easier it is.", source: "rr" },
  { id: "push-up", name: "Push-up", branch: "push", lane: 0, level: 2, requires: ["incline-push-up"], goal: "20 strict reps", how: "Body in one line from head to heel, chest to the floor, elbows locked at the top.", source: "planche" },
  { id: "diamond-push-up", name: "Diamond push-up", branch: "push", lane: 0, level: 3, requires: ["push-up"], goal: "3 sets of 8", how: "Hands together under your chest, which shifts the work to your triceps.", source: "rr" },
  { id: "archer-push-up", name: "Archer push-up", branch: "push", lane: 0, level: 4, requires: ["diamond-push-up"], goal: "3 sets of 5 on each side", how: "Hands wide. Lower toward one hand while the other arm stays straight.", source: null },
  { id: "one-arm-push-up", name: "One-arm push-up", branch: "push", lane: 0, level: 6, requires: ["archer-push-up"], goal: "3 reps on each arm", how: "Feet wide, hips square to the floor. Use an incline to bridge the gap from archers.", source: null },
  { id: "support-hold", name: "Support hold", branch: "push", lane: 1, level: 1, requires: [], goal: "Hold 30 seconds with straight arms", how: "Hold yourself up on parallel bars, shoulders pushed down away from your ears.", source: "base" },
  { id: "negative-dip", name: "Negative dip", branch: "push", lane: 1, level: 2, requires: ["support-hold"], goal: "3 sets of 8 slow lowers", how: "Jump or step to the top, then take several seconds to lower.", source: "rr" },
  { id: "dip", name: "Dip", branch: "push", lane: 1, level: 3, requires: ["negative-dip"], goal: "3 sets of 8", how: "Lower until your shoulders pass just below your elbows, then lock out.", source: "rr" },
  { id: "straight-bar-dip", name: "Straight bar dip", branch: "push", lane: 2, level: 4, requires: ["dip"], goal: "5 reps", how: "A dip on top of a single bar. Lean over the bar as you lower: it is the top half of a muscle-up.", source: "muscleup" },
  { id: "ring-support", name: "Ring support hold", branch: "push", lane: 3, level: 3, requires: ["support-hold"], goal: "Hold 30 seconds, arms off the straps", how: "The rings will shake at first. Lock your elbows and turn your palms slightly forward.", source: "rr" },
  { id: "ring-dip", name: "Ring dip", branch: "push", lane: 1, level: 5, requires: ["dip", "ring-support"], goal: "3 sets of 8", how: "Keep the rings close to your body and finish every rep in a steady support.", source: "rr" },
  { id: "rto-dip", name: "Rings-turned-out dip", branch: "push", lane: 1, level: 6, requires: ["ring-dip"], goal: "3 sets of 5", how: "Finish each rep with palms turned forward and elbows locked.", source: null },
  { id: "iron-cross", name: "Iron cross", branch: "push", lane: 1, level: 10, requires: ["rto-dip", "back-lever"], goal: "Hold 2 seconds", how: "Arms straight out to the sides on rings. Build up with bands: elbows adapt slowly to this load.", source: null },

  // Pull
  { id: "active-hang", name: "Active hang", branch: "pull", lane: 1, level: 1, requires: [], goal: "Hold 30 seconds", how: "Hang from a bar with shoulders pulled slightly down instead of shrugged to your ears.", source: "rr" },
  { id: "scap-pull", name: "Scapular pull", branch: "pull", lane: 1, level: 1, requires: ["active-hang"], goal: "3 sets of 8", how: "Hang with straight arms and lift your body a few centimeters using only your shoulder blades.", source: "rr" },
  { id: "negative-pull-up", name: "Negative pull-up", branch: "pull", lane: 1, level: 2, requires: ["scap-pull"], goal: "3 sets of 8 slow lowers", how: "Jump to the top with your chin over the bar, then lower as slowly as you can.", source: "rr" },
  { id: "pull-up", name: "Pull-up", branch: "pull", lane: 1, level: 3, requires: ["negative-pull-up"], goal: "8 strict reps", how: "Start from straight arms every rep and finish with your chin over the bar. No kick.", source: "frontlever" },
  { id: "l-sit-pull-up", name: "L-sit pull-up", branch: "pull", lane: 4, level: 5, requires: ["pull-up", "l-sit"], goal: "3 sets of 5", how: "Hold your legs straight out in front while you pull.", source: null },
  { id: "archer-pull-up", name: "Archer pull-up", branch: "pull", lane: 0, level: 5, requires: ["pull-up"], goal: "5 reps on each side, plus 15 strict pull-ups", how: "Wide grip. Pull to one hand while the other arm stays straight.", source: "oap" },
  { id: "assisted-oap", name: "Assisted one-arm pull-up", branch: "pull", lane: 0, level: 6, requires: ["archer-pull-up"], goal: "3 reps on each side, helping hand on a towel at eye level or lower", how: "Hold a towel over the bar with your free hand. Move that hand lower as you get stronger.", source: "oap" },
  { id: "oa-negative", name: "One-arm negative", branch: "pull", lane: 0, level: 8, requires: ["assisted-oap"], goal: "Lower for 10 seconds on each arm", how: "Start at the top with two hands, let go with one and lower. Stop the set before you lose control.", source: "oap" },
  { id: "one-arm-pull-up", name: "One-arm pull-up", branch: "pull", lane: 0, level: 9, requires: ["oa-negative"], goal: "1 strict rep on each arm from a still hang", how: "Some rotation is normal. Keep the volume low, because elbows complain before muscles do.", source: "oap" },
  { id: "chest-to-bar", name: "Chest-to-bar pull-up", branch: "pull", lane: 1, level: 4, requires: ["pull-up"], goal: "5 strict reps, plus 10 regular pull-ups", how: "Pull fast and high until your chest touches the bar.", source: "muscleup" },
  { id: "muscle-up-transition", name: "Muscle-up transition", branch: "pull", lane: 1, level: 5, requires: ["chest-to-bar", "straight-bar-dip"], goal: "3 low-bar transitions and 3 jumping muscle-ups", how: "Roll your chest over the bar with your feet helping. This is the part people miss.", source: "muscleup" },
  { id: "muscle-up", name: "Bar muscle-up", branch: "pull", lane: 1, level: 6, requires: ["muscle-up-transition"], goal: "1 strict rep from a still hang", how: "Pull around the bar in a slight arc, get your chest over it, then dip out.", source: "muscleup" },
  { id: "false-grip", name: "False grip hang", branch: "pull", lane: 2, level: 4, requires: ["pull-up"], goal: "Hold 20 seconds on rings", how: "Set the rings across your wrists, not your palms, so your hands are already on top.", source: null },
  { id: "ring-muscle-up", name: "Ring muscle-up", branch: "pull", lane: 2, level: 6, requires: ["false-grip", "ring-dip"], goal: "1 strict rep", how: "Pull the rings to your chest, keep them close, and roll through into the bottom of a dip.", source: null },
  { id: "l-sit-muscle-up", name: "L-sit muscle-up", branch: "pull", lane: 2, level: 8, requires: ["ring-muscle-up", "l-sit-pull-up"], goal: "1 rep with legs level throughout", how: "Holding the L takes away any swing, so every part has to be strong.", source: null },
  { id: "incline-row", name: "Incline row", branch: "pull", lane: 3, level: 1, requires: [], goal: "3 sets of 8", how: "Hold a bar or rings and lean back with straight legs. Walk your feet forward to make it harder.", source: "rr" },
  { id: "row", name: "Horizontal row", branch: "pull", lane: 3, level: 2, requires: ["incline-row"], goal: "3 sets of 8", how: "Body level with the floor under a low bar. Pull the bar to your lower chest.", source: "rr" },

  // Levers and flag
  { id: "tuck-front-lever", name: "Tuck front lever", branch: "lever", lane: 0, level: 4, requires: ["pull-up", "row"], goal: "Hold 30 seconds", how: "Hang with knees to chest and back level. Keep your arms straight and push the bar toward your hips.", source: "frontlever" },
  { id: "adv-tuck-front-lever", name: "Advanced tuck front lever", branch: "lever", lane: 0, level: 5, requires: ["tuck-front-lever"], goal: "Hold 10 seconds with a flat back", how: "Move your knees out over your hips without letting your back round.", source: "frontlever" },
  { id: "one-leg-front-lever", name: "One-leg front lever", branch: "lever", lane: 0, level: 6, requires: ["adv-tuck-front-lever"], goal: "Hold 10 seconds on each side", how: "One leg straight, one tucked. Swap which leg is out between sets.", source: "frontlever" },
  { id: "straddle-front-lever", name: "Straddle front lever", branch: "lever", lane: 0, level: 7, requires: ["one-leg-front-lever"], goal: "Hold 5 seconds", how: "Both legs straight and wide, hips level with your shoulders.", source: "frontlever" },
  { id: "front-lever", name: "Full front lever", branch: "lever", lane: 0, level: 8, requires: ["straddle-front-lever"], goal: "Hold 5 seconds with legs together", how: "Face up, body straight and level. If your hips drop, go back a step.", source: "frontlever" },
  { id: "tuck-fl-row", name: "Tuck front lever row", branch: "lever", lane: 1, level: 5, requires: ["tuck-front-lever"], goal: "3 sets of 8", how: "Row from the tuck lever while your back stays level.", source: "rr" },
  { id: "adv-tuck-fl-row", name: "Advanced tuck lever row", branch: "lever", lane: 1, level: 7, requires: ["tuck-fl-row", "adv-tuck-front-lever"], goal: "3 sets of 8", how: "The same row with a flat back and open hips.", source: "rr" },
  { id: "front-lever-row", name: "Front lever row", branch: "lever", lane: 1, level: 9, requires: ["front-lever", "adv-tuck-fl-row"], goal: "1 full rep", how: "Pull the bar to your stomach without your body leaving level.", source: null },
  { id: "german-hang", name: "German hang", branch: "lever", lane: 2, level: 3, requires: ["pull-up"], goal: "Hold 30 seconds", how: "Hang with arms behind you, shoulders stretched. Ease in with feet on the floor.", source: "base" },
  { id: "skin-the-cat", name: "Skin the cat", branch: "lever", lane: 2, level: 4, requires: ["german-hang"], goal: "5 slow reps", how: "From a hang, tuck and rotate back into a German hang, then reverse it.", source: null },
  { id: "tuck-back-lever", name: "Tuck back lever", branch: "lever", lane: 2, level: 4, requires: ["skin-the-cat"], goal: "Hold 30 seconds", how: "Face down, knees tucked, back level, arms straight behind you.", source: "rr" },
  { id: "adv-tuck-back-lever", name: "Advanced tuck back lever", branch: "lever", lane: 2, level: 5, requires: ["tuck-back-lever"], goal: "Hold 10 seconds", how: "Open your hips to a right angle and flatten your back.", source: null },
  { id: "straddle-back-lever", name: "Straddle back lever", branch: "lever", lane: 2, level: 6, requires: ["adv-tuck-back-lever"], goal: "Hold 5 seconds", how: "Legs straight and wide. Squeeze your glutes so your hips do not pike.", source: null },
  { id: "back-lever", name: "Full back lever", branch: "lever", lane: 2, level: 7, requires: ["straddle-back-lever"], goal: "Hold 5 seconds with legs together", how: "Often the first full lever people get. A palms-down grip is easier on the elbows.", source: null },
  { id: "vertical-flag", name: "Vertical flag", branch: "lever", lane: 3, level: 4, requires: ["pull-up", "pike-push-up"], goal: "Hold 20 seconds on each side", how: "Grip a pole with one hand high and one low, and hold yourself almost upside down beside it.", source: "flag" },
  { id: "tuck-flag", name: "Tuck flag negative", branch: "lever", lane: 3, level: 5, requires: ["vertical-flag"], goal: "3 lowers of 3 seconds on each side", how: "Lower from vertical with knees tucked. Push with the bottom arm, pull with the top.", source: "flag" },
  { id: "one-knee-flag", name: "One-knee flag", branch: "lever", lane: 3, level: 6, requires: ["tuck-flag"], goal: "Hold 5 seconds on each side", how: "Straighten one leg and keep the other knee tucked.", source: "flag" },
  { id: "straddle-flag", name: "Straddle flag", branch: "lever", lane: 3, level: 7, requires: ["one-knee-flag"], goal: "Hold 5 seconds on each side", how: "Both legs straight and apart, chest turned to face forward.", source: "flag" },
  { id: "human-flag", name: "Human flag", branch: "lever", lane: 3, level: 8, requires: ["straddle-flag"], goal: "Hold 5 seconds on each side with legs together", how: "Body level with the ground, both arms straight.", source: "flag" },

  // Core
  { id: "plank", name: "Plank", branch: "core", lane: 1, level: 1, requires: [], goal: "Hold 30 seconds", how: "Forearms or hands on the floor, glutes tight, no sag in the lower back.", source: "handstand" },
  { id: "tuck-l-sit", name: "Tuck L-sit", branch: "core", lane: 0, level: 2, requires: ["support-hold"], goal: "Hold 30 seconds", how: "In a support hold, lift your knees to hip height and keep pushing down.", source: "rr" },
  { id: "one-leg-l-sit", name: "One-leg L-sit", branch: "core", lane: 0, level: 3, requires: ["tuck-l-sit"], goal: "3 holds of 30 seconds", how: "One leg straight out, one tucked. Lock the straight knee.", source: "lsit" },
  { id: "l-sit", name: "L-sit", branch: "core", lane: 0, level: 4, requires: ["one-leg-l-sit"], goal: "Hold 30 seconds", how: "Both legs straight out at hip height. If they drop, train seated leg lifts too.", source: "rr" },
  { id: "straddle-l-sit", name: "Straddle L-sit", branch: "core", lane: 1, level: 6, requires: ["l-sit"], goal: "Hold 15 seconds", how: "Hands between your legs, legs wide. Needs an active straddle stretch.", source: null },
  { id: "tuck-v-sit", name: "Tucked V-sit", branch: "core", lane: 0, level: 6, requires: ["l-sit"], goal: "Hold 15 seconds", how: "Lean back and lift your hips and tucked knees higher than in an L-sit.", source: null },
  { id: "v-sit", name: "V-sit", branch: "core", lane: 0, level: 8, requires: ["tuck-v-sit"], goal: "Hold 10 seconds", how: "Straighten your legs from the tucked V. Tight hamstrings are the usual limit.", source: null },
  { id: "manna", name: "Manna", branch: "core", lane: 0, level: 10, requires: ["v-sit"], goal: "Hold 2 seconds", how: "Hips pressed up and forward until your legs pass vertical. A V-sit helps a lot here but some people go straight from the L-sit.", source: null },
  { id: "hollow-hold", name: "Hollow hold", branch: "core", lane: 2, level: 2, requires: ["plank"], goal: "Hold 30 seconds", how: "Lie on your back, press your lower back into the floor, and lift your legs and shoulders.", source: "rr" },
  { id: "ab-wheel", name: "Kneeling ab wheel", branch: "core", lane: 1, level: 3, requires: ["hollow-hold"], goal: "3 sets of 8", how: "Roll out as far as you can without your lower back arching.", source: "rr" },
  { id: "standing-ab-wheel", name: "Standing ab wheel", branch: "core", lane: 1, level: 7, requires: ["ab-wheel"], goal: "3 sets of 5", how: "Start on your feet. Roll toward a wall first so it stops you.", source: null },
  { id: "tuck-dragon-flag", name: "Tuck dragon flag", branch: "core", lane: 2, level: 5, requires: ["hollow-hold"], goal: "3 sets of 5 slow lowers", how: "Lie on a bench, hold it behind your head, and lower your tucked body in one piece.", source: null },
  { id: "dragon-flag", name: "Dragon flag", branch: "core", lane: 2, level: 6, requires: ["tuck-dragon-flag"], goal: "5 reps", how: "Straight from shoulders to toes. Only your upper back touches the bench.", source: null },
  { id: "knee-raise", name: "Hanging knee raise", branch: "core", lane: 3, level: 2, requires: ["active-hang"], goal: "3 sets of 8", how: "Curl your pelvis up as your knees rise. Stop any swing before the next rep.", source: "rr" },
  { id: "leg-raise", name: "Hanging leg raise", branch: "core", lane: 3, level: 4, requires: ["knee-raise", "hollow-hold"], goal: "3 sets of 8", how: "Same movement with straight legs, to hip height and then to the bar.", source: "rr" },
  { id: "windshield-wiper", name: "Windshield wipers", branch: "core", lane: 3, level: 5, requires: ["leg-raise"], goal: "5 reps on each side", how: "Hold your legs up by the bar and rotate them from side to side.", source: null },

  // Legs
  { id: "squat", name: "Bodyweight squat", branch: "legs", lane: 1, level: 1, requires: [], goal: "20 deep reps", how: "Heels down, hips below your knees, chest up.", source: "base" },
  { id: "split-squat", name: "Split squat", branch: "legs", lane: 1, level: 2, requires: ["squat"], goal: "3 sets of 8 on each leg", how: "Long stance, back knee lowers to just above the floor.", source: "rr" },
  { id: "bulgarian-squat", name: "Bulgarian split squat", branch: "legs", lane: 1, level: 3, requires: ["split-squat"], goal: "8 reps on each leg", how: "Back foot up on a bench. Most of the work goes to the front leg.", source: "base" },
  { id: "assisted-pistol", name: "Assisted pistol squat", branch: "legs", lane: 0, level: 4, requires: ["bulgarian-squat"], goal: "3 sets of 8 on each leg", how: "Hold a pole or sit back to a box, and use less help over time.", source: "rr" },
  { id: "pistol", name: "Pistol squat", branch: "legs", lane: 0, level: 5, requires: ["assisted-pistol"], goal: "3 sets of 5 on each leg", how: "One leg squats all the way down while the other stays straight in front. Needs ankle mobility.", source: null },
  { id: "easy-shrimp", name: "Beginner shrimp squat", branch: "legs", lane: 1, level: 4, requires: ["bulgarian-squat"], goal: "3 sets of 8 on each leg", how: "Bend one leg behind you and lower until that knee and shin touch the floor. Often easier to learn than the pistol.", source: "rr" },
  { id: "shrimp", name: "Shrimp squat", branch: "legs", lane: 1, level: 6, requires: ["easy-shrimp"], goal: "3 sets of 5 on each leg", how: "Hold your back foot in your hand so only the knee touches down.", source: null },
  { id: "elevated-shrimp", name: "Elevated shrimp squat", branch: "legs", lane: 1, level: 7, requires: ["shrimp"], goal: "3 sets of 5 on each leg", how: "Stand on a step so your back knee travels below your foot.", source: null },
  { id: "dragon-squat", name: "Dragon squat", branch: "legs", lane: 0, level: 8, requires: ["pistol", "shrimp"], goal: "1 rep on each leg", how: "A pistol with the free leg threaded behind and across. Needs strong, mobile hips and knees.", source: null },
  { id: "single-leg-hinge", name: "Single-leg hinge", branch: "legs", lane: 2, level: 2, requires: [], goal: "3 sets of 8 on each leg", how: "Stand on one leg and tip forward from the hip with a flat back.", source: "rr" },
  { id: "nordic-negative", name: "Nordic curl negative", branch: "legs", lane: 2, level: 4, requires: ["single-leg-hinge"], goal: "3 sets of 5, lowering for 5 seconds", how: "Kneel with your ankles held down and lower your body forward as slowly as you can.", source: null },
  { id: "nordic-curl", name: "Nordic curl", branch: "legs", lane: 2, level: 7, requires: ["nordic-negative"], goal: "3 reps", how: "Lower and pull back up using your hamstrings, with hips straight.", source: null },
];

if (typeof module !== "undefined") module.exports = { BRANCHES, RANKS, SOURCES, SKILLS };
