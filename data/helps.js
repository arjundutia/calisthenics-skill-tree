/*
 * Skills that make another one easier without being required for it.
 *
 *   [skill, skill it helps, why]
 *
 * If two skills help each other, list the pair both ways. Leave out anything that is already on
 * the required path, since the web shows that: `npm test` checks for it.
 */
const HELPS = [
  // Muscle-ups
  ["muscle-up", "ring-muscle-up", "The same pull into a dip"],
  ["ring-muscle-up", "muscle-up", "The same pull into a dip"],
  ["false-grip", "muscle-up", "Your wrists start closer to the top position"],
  ["ring-dip", "muscle-up", "Extra strength to press out at the top"],
  ["chest-to-bar", "ring-muscle-up", "A higher pull makes the turnover shorter"],

  // Pulling and front lever
  ["row", "pull-up", "Builds the same back muscles with less weight"],
  ["one-arm-pull-up", "front-lever", "Raises your overall pulling strength"],
  ["front-lever", "one-arm-pull-up", "Trains your lats very hard"],
  ["tuck-fl-row", "adv-tuck-front-lever", "Adds pulling strength in the lever position"],
  ["adv-tuck-fl-row", "straddle-front-lever", "Adds pulling strength in the lever position"],
  ["hollow-hold", "tuck-front-lever", "The same braced body shape"],
  ["dragon-flag", "front-lever", "Holds the same straight line against gravity"],
  ["leg-raise", "l-sit-pull-up", "Strength to keep your legs up while you pull"],

  // Planche
  ["hollow-hold", "planche-lean", "The same braced body shape"],
  ["elbow-lever", "tuck-planche", "Teaches you to balance with your feet off the floor"],
  ["pseudo-planche-push-up", "tuck-planche", "Builds strength in the forward lean"],
  ["tuck-planche-push-up", "adv-tuck-planche", "Builds strength in the planche position"],
  ["back-lever", "straddle-planche", "Straight-arm strength in the front of the shoulder"],
  ["straddle-planche", "ninety-push-up", "Control through the flat part of the rep"],
  ["rto-dip", "maltese", "Steady straight arms on rings"],
  ["iron-cross", "maltese", "Straight-arm ring strength with wide hands"],
  ["maltese", "iron-cross", "Straight-arm ring strength with wide hands"],

  // Handstand
  ["frog-stand", "handstand", "Teaches you to balance through your fingers"],
  ["hollow-hold", "handstand", "Keeps your body in one straight line"],
  ["dip", "wall-hspu", "Stronger triceps and shoulders"],
  ["straddle-l-sit", "press-handstand", "Strength to pull your legs close as you lift"],

  // Push
  ["plank", "push-up", "Stops your hips from sagging"],
  ["diamond-push-up", "dip", "Stronger triceps"],
  ["dragon-flag", "one-arm-push-up", "Teaches full-body tension"],

  // Flag
  ["handstand", "vertical-flag", "Straight-arm pushing while upside down"],
  ["windshield-wiper", "tuck-flag", "Trains the sides of your core"],

  // Core
  ["knee-raise", "tuck-l-sit", "Hip strength to lift your knees"],
  ["leg-raise", "l-sit", "Hip strength to hold your legs up"],
  ["ab-wheel", "tuck-dragon-flag", "Teaches your lower back not to arch"],
  ["straddle-l-sit", "manna", "Flexibility and strength with your legs wide"],

  // Legs
  ["easy-shrimp", "assisted-pistol", "Single-leg strength that needs less ankle mobility"],
  ["pistol", "shrimp", "Single-leg strength and balance"],
  ["shrimp", "pistol", "Single-leg strength and balance"],
];

if (typeof module !== "undefined") module.exports = { HELPS };
