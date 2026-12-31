/*
 * How the mannequin stands for each skill's picture. Drawn by js/figure.js on a 320 x 250 board
 * with the floor at y = 230.
 *
 * Angles: 0 right, 90 up, 180 left, -90 down.
 *
 *   t      torso, from hips to shoulders
 *   a, l   arms and legs: one value for both, or [near, far]
 *   pin    the joint that is held in place: hand, foot, knee, hip or shoulder
 *   from   the starting position, drawn faint behind the pose
 *   arrow  x0, y0, x1, y1, curve
 *   front  seen from the front instead of the side
 *   gear   bars, rings, boxes and so on
 *
 * dir(upper, lower, foot) sets a limb by angle. to(x, y, bend, foot) puts its end on a point.
 */
const POSES = (() => {
  const dir = (a, b = a, foot) => ({ dir: [a, b], foot });
  const to = (x, y, bend = 1, foot) => ({ to: [x, y], bend, foot });
  const F = 230;

  // Shapes that several skills share.
  const plankLine = (deg) => ({ t: deg, l: dir(180 + deg, 180 + deg, -75) });
  const handstand = { t: -90, a: dir(-90), l: dir(90) };
  const planche = { t: 0, a: dir(-120), l: dir(180), pin: ["hand", 185, F - 3] };
  const frontLever = { t: 180, a: dir(62), l: dir(0), pin: ["hand", 130, 62], gear: [["bar", 130, 62]] };
  const backLever = { t: 0, a: dir(118), l: dir(180), pin: ["hand", 190, 62], gear: [["bar", 190, 62]] };
  const flag = { front: true, t: 180, a: [to(82, 88), to(82, 166)], l: dir(0), pin: ["shoulder", 138, 127], gear: [["pole", 82]] };
  const lsit = { t: 90, a: dir(-90), l: dir(0), pin: ["hand", 120, F - 45], gear: [["rail", 45, 80, 165]] };
  const barHang = { front: true, t: 90, l: dir(-90), gear: [["barFront", 24]] };
  const pistol = { t: 58, a: dir(5), l: [dir(18, -112, 0), dir(4)], pin: ["foot", 150, F - 4] };
  const stand = { t: 90, a: dir(-85), l: dir(-90, -90, 0) };

  return {
    // Handstand
    "wall-handstand": { ...handstand, flip: true, t: -96, a: dir(-96), l: dir(84), pin: ["hand", 142, F - 3], gear: [["wall", 170]] },
    "kick-up": { ...handstand, t: -84, a: dir(-92), l: [dir(98), dir(150, 160)], pin: ["hand", 180, F - 3], gear: [["wall", 212]],
      from: { t: -38, a: dir(-75), l: [dir(-125, -125, -20), dir(-150, -150, -60)] }, arrow: [70, 150, 118, 62, -0.25] },
    handstand: { ...handstand, pin: ["hand", 160, F - 3] },
    "hs-shift": { ...handstand, front: true, t: -86, a: [dir(-93), to(190, F - 10, -1)], l: dir(92), pin: ["hand", 142, F - 3], arrow: [198, 206, 190, 178, 0.2] },
    "one-arm-handstand": { ...handstand, front: true, t: -86, a: [dir(-98), dir(-8)], l: [dir(130), dir(48)], pin: ["hand", 148, F - 3] },
    "press-handstand": { t: -78, a: dir(-103), l: dir(-128), pin: ["hand", 175, F - 3], from: { ...handstand }, arrow: [92, 160, 118, 60, -0.35] },
    "stalder-press": { front: true, t: -90, a: [to(148, F - 3, 1), to(172, F - 3, -1)], l: [dir(196), dir(-16)], pin: ["shoulder", 160, F - 62], legsOver: true, arrow: [262, 150, 226, 60, 0.3] },
    "pike-push-up": { t: -66, a: to(156, F - 3, -1), l: dir(-113, -113, -60), pin: ["foot", 108, F - 11], from: { t: -44, a: to(156, F - 3, -1) }, arrow: [226, 132, 218, 176, -0.15] },
    "elevated-pike": { t: -84, a: to(166, F - 3, -1), l: dir(-166, -166, -75), pin: ["foot", 88, F - 71], gear: [["box", 52, 52, 60]], from: { t: -84, l: dir(-150, -150, -75) }, arrow: [228, 118, 228, 166, 0] },
    "wall-hspu": { ...handstand, a: to(140, F - 3, -1), l: dir(89), pin: ["shoulder", 160, F - 38], gear: [["wall", 176]], arrow: [112, 140, 112, 84, 0] },
    "free-hspu": { ...handstand, t: -76, a: to(140, F - 3, -1), l: dir(106), pin: ["shoulder", 168, F - 38], arrow: [212, 150, 212, 92, 0] },
    "ninety-push-up": { t: 2, a: to(172, F - 3, -1), l: dir(180), pin: ["shoulder", 205, F - 42], from: { ...handstand, pin: ["hand", 172, F - 3] }, arrow: [72, 156, 128, 48, -0.35] },

    // Planche
    "planche-lean": { ...plankLine(18), a: dir(-116), pin: ["hand", 190, F - 3] },
    "frog-stand": { t: -14, a: to(178, F - 3, -1), l: dir(-38, 158), pin: ["shoulder", 196, F - 54], legsOver: true },
    "elbow-lever": { t: 2, a: to(164, F - 3, -1), l: dir(180), pin: ["shoulder", 200, F - 44] },
    "tuck-planche": { ...planche, t: -6, l: dir(-42, 172), pin: ["hand", 160, F - 3] },
    "adv-tuck-planche": { ...planche, l: dir(-98, 176), pin: ["hand", 165, F - 3] },
    "straddle-planche": { ...planche, l: [dir(193), dir(163)] },
    planche,
    maltese: { ...planche, a: dir(-142), pin: ["hand", 170, 158], gear: [["ring", 170, 166]] },
    "pseudo-planche-push-up": { ...plankLine(6), a: to(178, F - 3, -1), pin: ["foot", 70, F - 14], from: { ...plankLine(17) }, arrow: [252, 156, 252, 196, 0] },
    "tuck-planche-push-up": { ...planche, t: -4, a: to(164, F - 3, -1), l: dir(-60, 174), pin: ["shoulder", 198, F - 42], arrow: [244, 190, 244, 146, 0] },
    "planche-push-up": { ...planche, a: to(180, F - 3, -1), pin: ["shoulder", 212, F - 38], from: { a: dir(-120), pin: ["hand", 180, F - 3] }, arrow: [262, 196, 262, 152, 0] },

    // Push
    "incline-push-up": { ...plankLine(30), a: to(197, F - 53, -1), pin: ["foot", 66, F - 13], gear: [["box", 192, 70, 50]], from: { ...plankLine(41) }, arrow: [226, 86, 236, 122, -0.1] },
    "push-up": { ...plankLine(4), a: to(196, F - 3, -1), pin: ["foot", 70, F - 14], from: { ...plankLine(20) }, arrow: [246, 150, 246, 192, 0] },
    "diamond-push-up": { ...plankLine(9), a: to(186, F - 3, -1), pin: ["foot", 60, F - 14], gear: [["diamond"]], arrow: [232, 200, 232, 152, 0] },
    "archer-push-up": { front: true, short: { torso: 0.36, leg: 0.26 }, t: 90, a: [to(192, F - 3, 1), to(103, F - 3, -1)], l: dir(-90), pin: ["shoulder", 164, F - 44], arrow: [120, 132, 196, 132, 0] },
    "one-arm-push-up": { ...plankLine(17), a: [to(192, F - 3, -1), dir(-160, 160)], l: [dir(197, 197, -75), dir(200, 200, -75)], pin: ["foot", 62, F - 14], arrow: [246, 196, 246, 150, 0] },
    "support-hold": { t: 90, a: dir(-90), l: dir(-90), pin: ["hand", 160, F - 100], gear: [["rail", 100, 90, 230]] },
    "negative-dip": { t: 74, a: to(160, F - 100, -1), l: dir(-80, -140), pin: ["shoulder", 172, F - 130], gear: [["rail", 100, 90, 240]], from: { t: 90, a: dir(-90), pin: ["hand", 160, F - 100] }, arrow: [222, 48, 222, 104, 0] },
    dip: { t: 74, a: to(160, F - 100, -1), l: dir(-80, -140), pin: ["shoulder", 172, F - 130], gear: [["rail", 100, 90, 240]], from: { t: 90, a: dir(-90), pin: ["hand", 160, F - 100] }, arrow: [222, 104, 222, 48, 0] },
    "straight-bar-dip": { t: 62, a: to(172, 124, -1), l: dir(-72), pin: ["shoulder", 176, 98], gear: [["bar", 172, 124]], arrow: [226, 100, 226, 48, 0] },
    "ring-support": { front: true, t: 90, a: [dir(-82), dir(-98)], l: dir(-90), pin: ["shoulder", 160, 72], gear: [["ring", 136, 137], ["ring", 184, 137]] },
    "ring-dip": { front: true, t: 90, a: [to(192, 120, 1), to(128, 120, -1)], l: dir(-90, -90), pin: ["shoulder", 160, 84], gear: [["ring", 128, 126], ["ring", 192, 126]], arrow: [240, 128, 240, 72, 0] },
    "rto-dip": { front: true, t: 90, a: [dir(-58), dir(-122)], l: dir(-90), pin: ["shoulder", 160, 70], gear: [["ring", 113, 128], ["ring", 207, 128]] },
    "iron-cross": { front: true, t: 90, a: [dir(-3), dir(183)], l: dir(-90), pin: ["shoulder", 160, 78], gear: [["ring", 84, 88], ["ring", 236, 88]] },

    // Pull
    "active-hang": { ...barHang, a: [to(186, 20, -1), to(134, 20, 1)], pin: ["shoulder", 160, 80] },
    "scap-pull": { ...barHang, a: [to(203, 20, -1), to(117, 20, 1)], pin: ["shoulder", 160, 74], arrow: [226, 116, 226, 78, 0] },
    "negative-pull-up": { ...barHang, a: [to(200, 38, -1), to(120, 38, 1)], pin: ["shoulder", 160, 74], gear: [["barFront", 42]], arrow: [240, 72, 240, 132, 0] },
    "pull-up": { ...barHang, a: [to(200, 42, -1), to(120, 42, 1)], pin: ["shoulder", 160, 62], gear: [["barFront", 46]], arrow: [240, 132, 240, 72, 0] },
    "l-sit-pull-up": { t: 92, a: to(150, 40, -1), l: dir(0), pin: ["shoulder", 138, 64], gear: [["bar", 150, 40]], arrow: [204, 100, 204, 48, 0] },
    "archer-pull-up": { ...barHang, a: [to(214, 42, -1), to(108, 42, 1)], pin: ["shoulder", 144, 64], gear: [["barFront", 46]], arrow: [210, 128, 158, 128, 0] },
    "assisted-oap": { ...barHang, a: [to(196, 104, 1), to(132, 38, 1)], pin: ["shoulder", 158, 82], gear: [["barFront", 42], ["towel", 196, 42, 122]], arrow: [244, 136, 244, 78, 0] },
    "oa-negative": { ...barHang, a: [dir(-70, -100), to(140, 28, 1)], pin: ["shoulder", 158, 74], gear: [["barFront", 32]], arrow: [240, 66, 240, 128, 0] },
    "one-arm-pull-up": { ...barHang, a: [dir(-70, -100), to(136, 42, 1)], pin: ["shoulder", 158, 64], gear: [["barFront", 46]], arrow: [240, 128, 240, 66, 0] },
    "chest-to-bar": { t: 112, a: to(172, 76, -1), l: dir(-74), pin: ["shoulder", 148, 62], gear: [["bar", 172, 76]], arrow: [224, 130, 224, 70, 0] },
    "muscle-up-transition": { t: 62, a: to(178, 106, -1), l: to(133, F - 15, 1, -40), pin: ["shoulder", 180, 90], gear: [["bar", 178, 106]], arrow: [128, 62, 196, 38, 0.3] },
    "muscle-up": { t: 82, a: to(170, 106, -1), l: dir(-94), pin: ["shoulder", 168, 48], gear: [["bar", 170, 106]], from: { t: 96, a: dir(92), l: dir(8, -165), pin: ["hand", 170, 106] }, arrow: [232, 176, 232, 76, 0.15] },
    "false-grip": { front: true, t: 90, a: [dir(82), dir(98)], l: dir(-90, -90), pin: ["shoulder", 140, 86], gear: [["ring", 117, 30], ["ring", 163, 30], ["falseGrip"]] },
    "ring-muscle-up": { front: true, t: 90, a: [dir(-76), dir(-104)], l: dir(-90), pin: ["shoulder", 160, 56], gear: [["ring", 131, 120], ["ring", 189, 120]], from: { a: [to(189, 112, 1), to(131, 112, -1)], l: dir(-90, -90), short: { leg: 0.55 }, pin: ["shoulder", 160, 130] }, arrow: [238, 160, 238, 80, 0] },
    "l-sit-muscle-up": { t: 88, a: dir(-90), l: dir(2), pin: ["hand", 130, 118], gear: [["ring", 130, 124]], from: { t: 92, a: dir(90), l: dir(3), pin: ["hand", 130, 112] }, arrow: [238, 178, 238, 78, 0.15] },
    "incline-row": { t: 130, a: to(172, 108, -1), l: dir(-50, -50, 45), pin: ["foot", 232, F - 6], gear: [["bar", 172, 108]], from: { t: 143, a: to(172, 108, -1), l: dir(-37, -37, 58) }, arrow: [92, 120, 112, 76, -0.2] },
    row: { t: 160, a: to(140, 138, -1), l: dir(-20, -20, 70), pin: ["foot", 262, F - 6], gear: [["bar", 140, 138]], from: { t: 169, a: to(140, 138, -1), l: dir(-11, -11, 78) }, arrow: [84, 200, 84, 152, 0] },

    // Levers and flag
    "tuck-front-lever": { ...frontLever, l: dir(128, -14), pin: ["hand", 160, 62], gear: [["bar", 160, 62]] },
    "adv-tuck-front-lever": { ...frontLever, l: dir(86, 0), pin: ["hand", 155, 62], gear: [["bar", 155, 62]] },
    "one-leg-front-lever": { ...frontLever, l: [dir(0), dir(105, -5)] },
    "straddle-front-lever": { ...frontLever, l: [dir(-13), dir(15)] },
    "front-lever": frontLever,
    "tuck-fl-row": { ...frontLever, a: to(160, 78, -1), l: dir(128, -14), pin: ["shoulder", 134, 104], gear: [["bar", 160, 78]], arrow: [92, 158, 92, 108, 0] },
    "adv-tuck-fl-row": { ...frontLever, a: to(158, 78, -1), l: dir(86, 0), pin: ["shoulder", 130, 104], gear: [["bar", 158, 78]], arrow: [88, 158, 88, 108, 0] },
    "front-lever-row": { ...frontLever, a: to(134, 78, -1), pin: ["shoulder", 100, 102], gear: [["bar", 134, 78]], arrow: [60, 158, 60, 108, 0] },
    "german-hang": { t: 48, a: dir(112), l: dir(-104, -112), pin: ["hand", 158, 34], gear: [["bar", 158, 34]] },
    "skin-the-cat": { t: -58, a: dir(100), l: dir(-152, -100), pin: ["hand", 160, 62], legsOver: true, gear: [["bar", 160, 62]], arrow: [226, 156, 86, 70, 0.75] },
    "tuck-back-lever": { ...backLever, l: dir(-48, 172), pin: ["hand", 165, 62], gear: [["bar", 165, 62]] },
    "adv-tuck-back-lever": { ...backLever, l: dir(-94, 178), pin: ["hand", 168, 62], gear: [["bar", 168, 62]] },
    "straddle-back-lever": { ...backLever, l: [dir(193), dir(165)] },
    "back-lever": backLever,
    "vertical-flag": { ...flag, t: -112, a: [to(100, 112, 1), to(106, 198, 1)], l: [dir(74), dir(74)], pin: ["shoulder", 150, 166], gear: [["pole", 100]] },
    "tuck-flag": { ...flag, t: -150, a: [to(82, 78, 1), to(82, 154, 1)], l: dir(-20, 100), pin: ["shoulder", 134, 127], arrow: [246, 70, 262, 132, -0.25] },
    "one-knee-flag": { ...flag, l: [dir(0), dir(-52, 165)] },
    "straddle-flag": { ...flag, l: [dir(24), dir(-24)] },
    "human-flag": flag,

    // Core
    plank: { ...plankLine(9), a: dir(-90, 0), pin: ["foot", 82, F - 14] },
    "tuck-l-sit": { ...lsit, l: dir(24, -100), pin: ["hand", 145, F - 45], gear: [["rail", 45, 105, 190]] },
    "one-leg-l-sit": { ...lsit, l: [dir(0), dir(26, -100)] },
    "l-sit": lsit,
    "straddle-l-sit": { front: true, t: 90, a: [to(174, F - 28, 1), to(146, F - 28, -1)], l: [dir(8), dir(172)], pin: ["shoulder", 160, F - 88], gear: [["box", 138, 44, 25]] },
    "tuck-v-sit": { ...lsit, t: 112, a: dir(-80), l: dir(72, -30), pin: ["hand", 150, F - 45], gear: [["rail", 45, 105, 200]] },
    "v-sit": { ...lsit, t: 116, a: dir(-78), l: dir(54), pin: ["hand", 145, F - 45], gear: [["rail", 45, 105, 200]] },
    manna: { ...lsit, t: 186, a: dir(-72), l: dir(104), pin: ["hand", 150, F - 45], gear: [["rail", 45, 105, 200]] },
    "hollow-hold": { t: 162, head: 8, a: dir(158), l: dir(16), pin: ["hip", 160, F - 13] },
    "ab-wheel": { t: 4, a: to(234, F - 16, -1), l: dir(-128, 180, 180), pin: ["knee", 104, F - 8], gear: [["wheel", 234]], from: { t: -12, a: to(178, F - 16, -1), l: dir(-88, 180, 180) }, arrow: [196, 156, 246, 172, -0.2] },
    "standing-ab-wheel": { t: 3, a: to(247, F - 16, -1), l: dir(196, 196, -75), pin: ["foot", 60, F - 14], gear: [["wheel", 247]], from: { t: -44, a: to(170, F - 16, -1), l: dir(-112, -112, -60) }, arrow: [206, 134, 256, 164, -0.25] },
    "tuck-dragon-flag": { t: 208, head: -24, a: to(66, F - 50, -1), l: dir(142, 18), pin: ["shoulder", 104, F - 58], gear: [["box", 56, 92, 45]], arrow: [232, 74, 250, 128, -0.2] },
    "dragon-flag": { t: 205, head: -21, a: to(66, F - 50, -1), l: dir(25), pin: ["shoulder", 104, F - 58], gear: [["box", 56, 92, 45]], arrow: [206, 34, 250, 76, -0.2] },
    "knee-raise": { t: 90, a: dir(90), l: dir(28, -92), pin: ["hand", 145, 22], gear: [["bar", 145, 22]], from: { l: dir(-88) }, arrow: [206, 200, 214, 146, 0.2] },
    "leg-raise": { t: 92, a: dir(88), l: dir(4), pin: ["hand", 130, 22], gear: [["bar", 130, 22]], from: { l: dir(-88) }, arrow: [192, 206, 236, 150, 0.25] },
    "windshield-wiper": { front: true, t: -112, a: [to(125, 88, 1), to(179, 88, 1)], l: dir(58), pin: ["shoulder", 152, 146], gear: [["barFront", 92]], legsOver: true, from: { t: -68, a: [to(179, 88, 1), to(125, 88, 1)].reverse(), l: dir(122) }, arrow: [122, 24, 180, 24, -0.14] },

    // Legs
    squat: { t: 60, a: dir(4), l: dir(16, -112, 0), pin: ["foot", 148, F - 4], from: { ...stand, a: dir(-85) }, arrow: [232, 92, 232, 140, 0] },
    "split-squat": { t: 88, a: dir(-100, -60), l: [dir(-8, -92, 0), dir(-112, 184, -100)], pin: ["foot", 192, F - 4], arrow: [236, 92, 236, 140, 0] },
    "bulgarian-squat": { t: 80, a: dir(-100, -60), l: [dir(-4, -95, 0), dir(-126, 146, 190)], pin: ["foot", 192, F - 4], gear: [["box", 58, 46, 42]], arrow: [240, 92, 240, 140, 0] },
    "assisted-pistol": { ...pistol, t: 78, a: to(172, 128, -1), pin: ["foot", 132, F - 4], gear: [["pole", 172]] },
    pistol: { ...pistol, pin: ["foot", 138, F - 4] },
    "easy-shrimp": { t: 60, a: dir(4), l: [dir(8, -118, 0), dir(-104, 178, 178)], pin: ["foot", 158, F - 4] },
    shrimp: { t: 72, a: [to(122, 181, -1), dir(4)], l: [dir(8, -118, 0), dir(-106, 100, 80)], pin: ["foot", 160, F - 4] },
    "elevated-shrimp": { t: 72, a: [to(142, 162, -1), dir(4)], l: [dir(24, -118, 0), dir(-100, 100, 80)], pin: ["foot", 172, F - 32], gear: [["box", 158, 60, 28]] },
    "dragon-squat": { t: 56, a: dir(8), l: [dir(20, -116, 0), dir(-46, 4)], pin: ["foot", 140, F - 4] },
    "single-leg-hinge": { t: 6, a: dir(-88), l: [dir(-92, -90, 0), dir(180)], pin: ["foot", 165, F - 4], from: { ...stand, l: dir(-90, -90, 0) }, arrow: [236, 52, 262, 104, -0.25] },
    "nordic-negative": { t: 48, a: dir(-60, 10), l: dir(-132, 180, 180), pin: ["knee", 128, F - 8], gear: [["strap", 92, F - 8]], from: { t: 90, l: dir(-90, 180, 180) }, arrow: [190, 82, 236, 138, -0.2] },
    "nordic-curl": { t: 30, a: dir(-70, 0), l: dir(-150, 180, 180), pin: ["knee", 118, F - 8], gear: [["strap", 82, F - 8]], from: { t: 88, l: dir(-92, 180, 180) }, arrow: [238, 142, 190, 80, 0.2] },
  };
})();

if (typeof module !== "undefined") module.exports = { POSES };
