/*
 * Every skill in the web. To add one, copy a line and edit it, then run `npm test`.
 *
 *   id        unique, used in the URL hash
 *   name      shown on the map
 *   branch    a key of BRANCHES
 *   lane      rough position across the branch's slice of the web, from 0
 *   level     difficulty from 1 to 10, never lower than a skill it requires. These are estimates
 *   requires  ids of the skills you should have first (all of them)
 *   how       what the skill is and the main cue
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

// Two levels per rank: 1-2 Beginner, 3-4 Novice and so on. Colors follow Fortnite item rarity: gray, green, blue, purple, gold.
const RANKS = [
  { name: "Beginner", color: "#b9bcc0" },
  { name: "Novice", color: "#4fbf45" },
  { name: "Intermediate", color: "#3fa4f0" },
  { name: "Advanced", color: "#b055ea" },
  { name: "Elite", color: "#f5b82e" },
];

const SKILLS = [
  // Handstand
  { id: "wall-handstand", name: "Wall handstand", branch: "handstand", lane: 1, level: 2, requires: ["plank"], how: "Walk your feet up a wall until your chest nearly touches it. Push the floor away and keep your ribs tucked." },
  { id: "kick-up", name: "Kick-up and bail", branch: "handstand", lane: 1, level: 3, requires: ["wall-handstand"], how: "Learn to enter softly and to turn out sideways when you tip over. Practice the exit before you leave the wall." },
  { id: "handstand", name: "Freestanding handstand", branch: "handstand", lane: 1, level: 5, requires: ["kick-up"], how: "Balance with your fingers: press the fingertips when you tip over, the heel of the hand when you fall back." },
  { id: "hs-shift", name: "Handstand weight shifts", branch: "handstand", lane: 0, level: 6, requires: ["handstand"], how: "Move your hips over one hand while both shoulders stay pushed tall, then return to center." },
  { id: "one-arm-handstand", name: "One-arm handstand", branch: "handstand", lane: 0, level: 9, requires: ["hs-shift"], how: "Usually learned with legs in a straddle. Shift fully over one hand before the other leaves the floor." },
  { id: "press-handstand", name: "Press to handstand", branch: "handstand", lane: 1, level: 7, requires: ["handstand", "l-sit"], how: "From a straddle stand, lean your shoulders forward and float your hips up over your hands with straight arms." },
  { id: "stalder-press", name: "Stalder press", branch: "handstand", lane: 1, level: 8, requires: ["press-handstand", "straddle-l-sit"], how: "The same press, started from a straddle L-sit instead of from your feet." },
  { id: "pike-push-up", name: "Pike push-up", branch: "handstand", lane: 2, level: 3, requires: ["push-up"], how: "Hips high, head travels forward of your hands to make a triangle, elbows point back." },
  { id: "elevated-pike", name: "Elevated pike push-up", branch: "handstand", lane: 2, level: 4, requires: ["pike-push-up"], how: "Put your feet on a box so more of your weight is over your hands." },
  { id: "wall-hspu", name: "Wall handstand push-up", branch: "handstand", lane: 2, level: 5, requires: ["elevated-pike", "wall-handstand"], how: "Lower with control until your head touches lightly, then press back up along the wall." },
  { id: "free-hspu", name: "Free handstand push-up", branch: "handstand", lane: 2, level: 8, requires: ["wall-hspu", "handstand"], how: "No wall. Your shoulders lean forward on the way down and your legs counterbalance." },
  { id: "ninety-push-up", name: "90-degree push-up", branch: "handstand", lane: 2, level: 9, requires: ["free-hspu", "adv-tuck-planche"], how: "Lower from a handstand to a horizontal bent-arm hold, then press back to the handstand." },

  // Planche
  { id: "planche-lean", name: "Planche lean", branch: "planche", lane: 1, level: 3, requires: ["push-up"], how: "From a push-up position, lean your shoulders past your hands and round your upper back." },
  { id: "frog-stand", name: "Frog stand", branch: "planche", lane: 0, level: 3, requires: ["push-up"], how: "Also called crow. Rest your knees on your elbows and tip forward until your feet float." },
  { id: "elbow-lever", name: "Elbow lever", branch: "planche", lane: 0, level: 4, requires: ["frog-stand"], how: "Dig your elbows into your hips and balance flat. More balance than strength." },
  { id: "tuck-planche", name: "Tuck planche", branch: "planche", lane: 1, level: 5, requires: ["planche-lean", "frog-stand"], how: "Knees to chest, feet off the floor, nothing resting on your arms." },
  { id: "adv-tuck-planche", name: "Advanced tuck planche", branch: "planche", lane: 1, level: 7, requires: ["tuck-planche"], how: "Move your knees away from your chest until your back is level with the floor." },
  { id: "straddle-planche", name: "Straddle planche", branch: "planche", lane: 1, level: 8, requires: ["adv-tuck-planche"], how: "Legs straight and wide. A wider straddle is a shorter lever, so it is easier." },
  { id: "planche", name: "Full planche", branch: "planche", lane: 1, level: 9, requires: ["straddle-planche"], how: "The whole body level with the floor on straight arms. Expect this to take years." },
  { id: "maltese", name: "Maltese", branch: "planche", lane: 1, level: 10, requires: ["planche"], how: "A planche with the hands wide of the body and close to hip height. Elite strength on rings." },
  { id: "pseudo-planche-push-up", name: "Pseudo planche push-up", branch: "planche", lane: 2, level: 4, requires: ["planche-lean"], how: "Do push-ups while holding the lean. Your shoulders stay in front of your hands the whole rep." },
  { id: "tuck-planche-push-up", name: "Tuck planche push-up", branch: "planche", lane: 2, level: 6, requires: ["pseudo-planche-push-up", "tuck-planche"], how: "Keep your hips level with your shoulders as you bend and press." },
  { id: "planche-push-up", name: "Planche push-up", branch: "planche", lane: 2, level: 10, requires: ["planche", "tuck-planche-push-up"], how: "Lower and press while the body stays level. Straddle reps come first." },

  // Push
  { id: "incline-push-up", name: "Incline push-up", branch: "push", lane: 0, level: 1, requires: [], how: "Hands on a bench, table or wall. The higher the surface, the easier it is." },
  { id: "push-up", name: "Push-up", branch: "push", lane: 0, level: 2, requires: ["incline-push-up"], how: "Body in one line from head to heel, chest to the floor, elbows locked at the top." },
  { id: "diamond-push-up", name: "Diamond push-up", branch: "push", lane: 0, level: 3, requires: ["push-up"], how: "Hands together under your chest, which shifts the work to your triceps." },
  { id: "archer-push-up", name: "Archer push-up", branch: "push", lane: 0, level: 4, requires: ["diamond-push-up"], how: "Hands wide. Lower toward one hand while the other arm stays straight." },
  { id: "one-arm-push-up", name: "One-arm push-up", branch: "push", lane: 0, level: 6, requires: ["archer-push-up"], how: "Feet wide, hips square to the floor. Use an incline to bridge the gap from archers." },
  { id: "support-hold", name: "Support hold", branch: "push", lane: 1, level: 1, requires: [], how: "Hold yourself up on parallel bars, shoulders pushed down away from your ears." },
  { id: "negative-dip", name: "Negative dip", branch: "push", lane: 1, level: 2, requires: ["support-hold"], how: "Jump or step to the top, then take several seconds to lower." },
  { id: "dip", name: "Dip", branch: "push", lane: 1, level: 3, requires: ["negative-dip"], how: "Lower until your shoulders pass just below your elbows, then lock out." },
  { id: "straight-bar-dip", name: "Straight bar dip", branch: "push", lane: 2, level: 4, requires: ["dip"], how: "A dip on top of a single bar. Lean over the bar as you lower: it is the top half of a muscle-up." },
  { id: "ring-support", name: "Ring support hold", branch: "push", lane: 3, level: 3, requires: ["support-hold"], how: "The rings will shake at first. Lock your elbows and turn your palms slightly forward." },
  { id: "ring-dip", name: "Ring dip", branch: "push", lane: 1, level: 5, requires: ["dip", "ring-support"], how: "Keep the rings close to your body and finish every rep in a steady support." },
  { id: "rto-dip", name: "Rings-turned-out dip", branch: "push", lane: 1, level: 6, requires: ["ring-dip"], how: "Finish each rep with palms turned forward and elbows locked." },
  { id: "iron-cross", name: "Iron cross", branch: "push", lane: 1, level: 10, requires: ["rto-dip", "back-lever"], how: "Arms straight out to the sides on rings. Build up with bands: elbows adapt slowly to this load." },

  // Pull
  { id: "active-hang", name: "Active hang", branch: "pull", lane: 1, level: 1, requires: [], how: "Hang from a bar with shoulders pulled slightly down instead of shrugged to your ears." },
  { id: "scap-pull", name: "Scapular pull", branch: "pull", lane: 1, level: 1, requires: ["active-hang"], how: "Hang with straight arms and lift your body a few centimeters using only your shoulder blades." },
  { id: "negative-pull-up", name: "Negative pull-up", branch: "pull", lane: 1, level: 2, requires: ["scap-pull"], how: "Jump to the top with your chin over the bar, then lower as slowly as you can." },
  { id: "pull-up", name: "Pull-up", branch: "pull", lane: 1, level: 3, requires: ["negative-pull-up"], how: "Start from straight arms every rep and finish with your chin over the bar. No kick." },
  { id: "l-sit-pull-up", name: "L-sit pull-up", branch: "pull", lane: 4, level: 5, requires: ["pull-up", "l-sit"], how: "Hold your legs straight out in front while you pull." },
  { id: "archer-pull-up", name: "Archer pull-up", branch: "pull", lane: 0, level: 5, requires: ["pull-up"], how: "Wide grip. Pull to one hand while the other arm stays straight." },
  { id: "assisted-oap", name: "Assisted one-arm pull-up", branch: "pull", lane: 0, level: 6, requires: ["archer-pull-up"], how: "Hold a towel over the bar with your free hand. Move that hand lower as you get stronger." },
  { id: "oa-negative", name: "One-arm negative", branch: "pull", lane: 0, level: 8, requires: ["assisted-oap"], how: "Start at the top with two hands, let go with one and lower. Stop the set before you lose control." },
  { id: "one-arm-pull-up", name: "One-arm pull-up", branch: "pull", lane: 0, level: 9, requires: ["oa-negative"], how: "Some rotation is normal. Keep the volume low, because elbows complain before muscles do." },
  { id: "chest-to-bar", name: "Chest-to-bar pull-up", branch: "pull", lane: 1, level: 4, requires: ["pull-up"], how: "Pull fast and high until your chest touches the bar." },
  { id: "muscle-up-transition", name: "Muscle-up transition", branch: "pull", lane: 1, level: 5, requires: ["chest-to-bar", "straight-bar-dip"], how: "Roll your chest over the bar with your feet helping. This is the part people miss." },
  { id: "muscle-up", name: "Bar muscle-up", branch: "pull", lane: 1, level: 6, requires: ["muscle-up-transition"], how: "Pull around the bar in a slight arc, get your chest over it, then dip out." },
  { id: "false-grip", name: "False grip hang", branch: "pull", lane: 2, level: 4, requires: ["pull-up"], how: "Set the rings across your wrists, not your palms, so your hands are already on top." },
  { id: "ring-muscle-up", name: "Ring muscle-up", branch: "pull", lane: 2, level: 6, requires: ["false-grip", "ring-dip"], how: "Pull the rings to your chest, keep them close, and roll through into the bottom of a dip." },
  { id: "l-sit-muscle-up", name: "L-sit muscle-up", branch: "pull", lane: 2, level: 8, requires: ["ring-muscle-up", "l-sit-pull-up"], how: "Holding the L takes away any swing, so every part has to be strong." },
  { id: "incline-row", name: "Incline row", branch: "pull", lane: 3, level: 1, requires: [], how: "Hold a bar or rings and lean back with straight legs. Walk your feet forward to make it harder." },
  { id: "row", name: "Horizontal row", branch: "pull", lane: 3, level: 2, requires: ["incline-row"], how: "Body level with the floor under a low bar. Pull the bar to your lower chest." },

  // Levers and flag
  { id: "tuck-front-lever", name: "Tuck front lever", branch: "lever", lane: 0, level: 4, requires: ["pull-up", "row"], how: "Hang with knees to chest and back level. Keep your arms straight and push the bar toward your hips." },
  { id: "adv-tuck-front-lever", name: "Advanced tuck front lever", branch: "lever", lane: 0, level: 5, requires: ["tuck-front-lever"], how: "Move your knees out over your hips without letting your back round." },
  { id: "one-leg-front-lever", name: "One-leg front lever", branch: "lever", lane: 0, level: 6, requires: ["adv-tuck-front-lever"], how: "One leg straight, one tucked. Swap which leg is out between sets." },
  { id: "straddle-front-lever", name: "Straddle front lever", branch: "lever", lane: 0, level: 7, requires: ["one-leg-front-lever"], how: "Both legs straight and wide, hips level with your shoulders." },
  { id: "front-lever", name: "Full front lever", branch: "lever", lane: 0, level: 8, requires: ["straddle-front-lever"], how: "Face up, body straight and level. If your hips drop, go back a step." },
  { id: "tuck-fl-row", name: "Tuck front lever row", branch: "lever", lane: 1, level: 5, requires: ["tuck-front-lever"], how: "Row from the tuck lever while your back stays level." },
  { id: "adv-tuck-fl-row", name: "Advanced tuck lever row", branch: "lever", lane: 1, level: 7, requires: ["tuck-fl-row", "adv-tuck-front-lever"], how: "The same row with a flat back and open hips." },
  { id: "front-lever-row", name: "Front lever row", branch: "lever", lane: 1, level: 9, requires: ["front-lever", "adv-tuck-fl-row"], how: "Pull the bar to your stomach without your body leaving level." },
  { id: "german-hang", name: "German hang", branch: "lever", lane: 2, level: 3, requires: ["pull-up"], how: "Hang with arms behind you, shoulders stretched. Ease in with feet on the floor." },
  { id: "skin-the-cat", name: "Skin the cat", branch: "lever", lane: 2, level: 4, requires: ["german-hang"], how: "From a hang, tuck and rotate back into a German hang, then reverse it." },
  { id: "tuck-back-lever", name: "Tuck back lever", branch: "lever", lane: 2, level: 4, requires: ["skin-the-cat"], how: "Face down, knees tucked, back level, arms straight behind you." },
  { id: "adv-tuck-back-lever", name: "Advanced tuck back lever", branch: "lever", lane: 2, level: 5, requires: ["tuck-back-lever"], how: "Open your hips to a right angle and flatten your back." },
  { id: "straddle-back-lever", name: "Straddle back lever", branch: "lever", lane: 2, level: 6, requires: ["adv-tuck-back-lever"], how: "Legs straight and wide. Squeeze your glutes so your hips do not pike." },
  { id: "back-lever", name: "Full back lever", branch: "lever", lane: 2, level: 7, requires: ["straddle-back-lever"], how: "Often the first full lever people get. A palms-down grip is easier on the elbows." },
  { id: "vertical-flag", name: "Vertical flag", branch: "lever", lane: 3, level: 4, requires: ["pull-up", "pike-push-up"], how: "Grip a pole with one hand high and one low, and hold yourself almost upside down beside it." },
  { id: "tuck-flag", name: "Tuck flag negative", branch: "lever", lane: 3, level: 5, requires: ["vertical-flag"], how: "Lower from vertical with knees tucked. Push with the bottom arm, pull with the top." },
  { id: "one-knee-flag", name: "One-knee flag", branch: "lever", lane: 3, level: 6, requires: ["tuck-flag"], how: "Straighten one leg and keep the other knee tucked." },
  { id: "straddle-flag", name: "Straddle flag", branch: "lever", lane: 3, level: 7, requires: ["one-knee-flag"], how: "Both legs straight and apart, chest turned to face forward." },
  { id: "human-flag", name: "Human flag", branch: "lever", lane: 3, level: 8, requires: ["straddle-flag"], how: "Body level with the ground, both arms straight." },

  // Core
  { id: "plank", name: "Plank", branch: "core", lane: 1, level: 1, requires: [], how: "Forearms or hands on the floor, glutes tight, no sag in the lower back." },
  { id: "tuck-l-sit", name: "Tuck L-sit", branch: "core", lane: 0, level: 2, requires: ["support-hold"], how: "In a support hold, lift your knees to hip height and keep pushing down." },
  { id: "one-leg-l-sit", name: "One-leg L-sit", branch: "core", lane: 0, level: 3, requires: ["tuck-l-sit"], how: "One leg straight out, one tucked. Lock the straight knee." },
  { id: "l-sit", name: "L-sit", branch: "core", lane: 0, level: 4, requires: ["one-leg-l-sit"], how: "Both legs straight out at hip height. If they drop, train seated leg lifts too." },
  { id: "straddle-l-sit", name: "Straddle L-sit", branch: "core", lane: 1, level: 6, requires: ["l-sit"], how: "Hands between your legs, legs wide. Needs an active straddle stretch." },
  { id: "tuck-v-sit", name: "Tucked V-sit", branch: "core", lane: 0, level: 6, requires: ["l-sit"], how: "Lean back and lift your hips and tucked knees higher than in an L-sit." },
  { id: "v-sit", name: "V-sit", branch: "core", lane: 0, level: 8, requires: ["tuck-v-sit"], how: "Straighten your legs from the tucked V. Tight hamstrings are the usual limit." },
  { id: "manna", name: "Manna", branch: "core", lane: 0, level: 10, requires: ["v-sit"], how: "Hips pressed up and forward until your legs pass vertical. A V-sit helps a lot here but some people go straight from the L-sit." },
  { id: "hollow-hold", name: "Hollow hold", branch: "core", lane: 2, level: 2, requires: ["plank"], how: "Lie on your back, press your lower back into the floor, and lift your legs and shoulders." },
  { id: "ab-wheel", name: "Kneeling ab wheel", branch: "core", lane: 1, level: 3, requires: ["hollow-hold"], how: "Roll out as far as you can without your lower back arching." },
  { id: "standing-ab-wheel", name: "Standing ab wheel", branch: "core", lane: 1, level: 7, requires: ["ab-wheel"], how: "Start on your feet. Roll toward a wall first so it stops you." },
  { id: "tuck-dragon-flag", name: "Tuck dragon flag", branch: "core", lane: 2, level: 5, requires: ["hollow-hold"], how: "Lie on a bench, hold it behind your head, and lower your tucked body in one piece." },
  { id: "dragon-flag", name: "Dragon flag", branch: "core", lane: 2, level: 6, requires: ["tuck-dragon-flag"], how: "Straight from shoulders to toes. Only your upper back touches the bench." },
  { id: "knee-raise", name: "Hanging knee raise", branch: "core", lane: 3, level: 2, requires: ["active-hang"], how: "Curl your pelvis up as your knees rise. Stop any swing before the next rep." },
  { id: "leg-raise", name: "Hanging leg raise", branch: "core", lane: 3, level: 4, requires: ["knee-raise", "hollow-hold"], how: "Same movement with straight legs, to hip height and then to the bar." },
  { id: "windshield-wiper", name: "Windshield wipers", branch: "core", lane: 3, level: 5, requires: ["leg-raise"], how: "Hold your legs up by the bar and rotate them from side to side." },

  // Legs
  { id: "squat", name: "Bodyweight squat", branch: "legs", lane: 1, level: 1, requires: [], how: "Heels down, hips below your knees, chest up." },
  { id: "split-squat", name: "Split squat", branch: "legs", lane: 1, level: 2, requires: ["squat"], how: "Long stance, back knee lowers to just above the floor." },
  { id: "bulgarian-squat", name: "Bulgarian split squat", branch: "legs", lane: 1, level: 3, requires: ["split-squat"], how: "Back foot up on a bench. Most of the work goes to the front leg." },
  { id: "assisted-pistol", name: "Assisted pistol squat", branch: "legs", lane: 0, level: 4, requires: ["bulgarian-squat"], how: "Hold a pole or sit back to a box, and use less help over time." },
  { id: "pistol", name: "Pistol squat", branch: "legs", lane: 0, level: 5, requires: ["assisted-pistol"], how: "One leg squats all the way down while the other stays straight in front. Needs ankle mobility." },
  { id: "easy-shrimp", name: "Beginner shrimp squat", branch: "legs", lane: 1, level: 4, requires: ["bulgarian-squat"], how: "Bend one leg behind you and lower until that knee and shin touch the floor. Often easier to learn than the pistol." },
  { id: "shrimp", name: "Shrimp squat", branch: "legs", lane: 1, level: 6, requires: ["easy-shrimp"], how: "Hold your back foot in your hand so only the knee touches down." },
  { id: "elevated-shrimp", name: "Elevated shrimp squat", branch: "legs", lane: 1, level: 7, requires: ["shrimp"], how: "Stand on a step so your back knee travels below your foot." },
  { id: "dragon-squat", name: "Dragon squat", branch: "legs", lane: 0, level: 8, requires: ["pistol", "shrimp"], how: "A pistol with the free leg threaded behind and across. Needs strong, mobile hips and knees." },
  { id: "single-leg-hinge", name: "Single-leg hinge", branch: "legs", lane: 2, level: 2, requires: [], how: "Stand on one leg and tip forward from the hip with a flat back." },
  { id: "nordic-negative", name: "Nordic curl negative", branch: "legs", lane: 2, level: 4, requires: ["single-leg-hinge"], how: "Kneel with your ankles held down and lower your body forward as slowly as you can." },
  { id: "nordic-curl", name: "Nordic curl", branch: "legs", lane: 2, level: 7, requires: ["nordic-negative"], how: "Lower and pull back up using your hamstrings, with hips straight." },
];

if (typeof module !== "undefined") module.exports = { BRANCHES, RANKS, SKILLS };
