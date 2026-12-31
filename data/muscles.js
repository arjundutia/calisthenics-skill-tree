/*
 * The muscles each skill works.
 *
 * SKILL_MUSCLES has one line per skill: the main muscles, a slash, then the ones that help.
 * Names are the keys of MUSCLES.
 */
const MUSCLES = {
  chest: "Chest",
  front: "Front shoulders",
  rear: "Rear shoulders",
  upper: "Upper back",
  serratus: "Serratus",
  lats: "Lats",
  biceps: "Biceps",
  triceps: "Triceps",
  forearms: "Forearms and grip",
  abs: "Abs",
  obliques: "Obliques",
  lower: "Lower back",
  hips: "Hip flexors",
  glutes: "Glutes",
  quads: "Quads",
  hams: "Hamstrings",
  inner: "Inner thighs",
  calves: "Calves",
};

const SKILL_MUSCLES = Object.fromEntries(`
wall-handstand: front upper / triceps serratus abs forearms
kick-up: front upper / triceps abs forearms
handstand: front upper forearms / triceps serratus abs
hs-shift: front upper forearms / obliques triceps serratus
one-arm-handstand: front upper forearms / obliques triceps serratus
press-handstand: front serratus upper / hips abs forearms
stalder-press: front serratus hips / upper abs triceps
pike-push-up: front triceps / upper chest serratus
elevated-pike: front triceps / upper chest serratus
wall-hspu: front triceps / upper chest serratus
free-hspu: front triceps / upper chest forearms abs
ninety-push-up: front triceps chest / upper serratus biceps abs

planche-lean: front serratus / chest biceps forearms abs
frog-stand: front forearms / serratus chest triceps
elbow-lever: lower front / glutes hams forearms
tuck-planche: front serratus / chest biceps abs forearms
adv-tuck-planche: front serratus / chest biceps abs forearms
straddle-planche: front serratus / chest biceps glutes lower abs
planche: front serratus chest / biceps glutes lower abs
maltese: chest front biceps / serratus lats glutes abs
pseudo-planche-push-up: front chest triceps / serratus biceps abs
tuck-planche-push-up: front chest triceps / serratus biceps abs
planche-push-up: front chest triceps / serratus glutes lower abs

incline-push-up: chest triceps / front serratus abs
push-up: chest triceps / front serratus abs
diamond-push-up: triceps chest / front serratus abs
archer-push-up: chest triceps / front serratus obliques
one-arm-push-up: chest triceps / front obliques abs glutes
support-hold: triceps / chest lats front forearms
negative-dip: triceps chest / front
dip: triceps chest / front
straight-bar-dip: chest triceps / front abs
ring-support: triceps chest / front biceps forearms
ring-dip: triceps chest / front biceps
rto-dip: triceps chest / front biceps
iron-cross: chest lats / biceps triceps front forearms

active-hang: forearms / lats upper
scap-pull: lats upper / forearms
negative-pull-up: lats biceps / upper forearms
pull-up: lats biceps / upper rear forearms
l-sit-pull-up: lats biceps hips / abs quads upper forearms
archer-pull-up: lats biceps / upper rear forearms
assisted-oap: lats biceps forearms / upper rear obliques
oa-negative: lats biceps forearms / upper rear obliques
one-arm-pull-up: lats biceps forearms / upper rear obliques
chest-to-bar: lats biceps upper / rear forearms
muscle-up-transition: lats triceps / chest biceps front
muscle-up: lats triceps biceps / chest upper front forearms
false-grip: forearms / biceps lats
ring-muscle-up: lats triceps biceps / chest front forearms
l-sit-muscle-up: lats triceps biceps hips / chest abs quads forearms
incline-row: upper lats / rear biceps forearms
row: upper lats / rear biceps forearms

tuck-front-lever: lats abs / upper rear triceps forearms
adv-tuck-front-lever: lats abs / upper rear triceps forearms
one-leg-front-lever: lats abs / upper rear triceps glutes
straddle-front-lever: lats abs / upper rear triceps glutes
front-lever: lats abs / upper rear triceps glutes
tuck-fl-row: lats upper / biceps rear abs forearms
adv-tuck-fl-row: lats upper / biceps rear abs forearms
front-lever-row: lats upper abs / biceps rear glutes forearms
german-hang: front biceps / chest forearms
skin-the-cat: lats abs / front biceps forearms
tuck-back-lever: chest front biceps / lats forearms
adv-tuck-back-lever: chest front biceps / lats lower forearms
straddle-back-lever: chest front biceps / lower glutes lats
back-lever: chest front biceps / lower glutes lats
vertical-flag: front lats / obliques triceps forearms
tuck-flag: obliques lats front / triceps forearms abs
one-knee-flag: obliques lats front / triceps forearms glutes
straddle-flag: obliques lats front / triceps forearms glutes
human-flag: obliques lats front / triceps forearms glutes

plank: abs / obliques glutes front serratus
tuck-l-sit: abs hips / triceps
one-leg-l-sit: hips abs / quads triceps
l-sit: hips abs / quads triceps
straddle-l-sit: hips abs / inner quads triceps
tuck-v-sit: hips abs / triceps rear
v-sit: hips abs / triceps rear quads
manna: hips rear triceps / upper abs quads
hollow-hold: abs / hips obliques
ab-wheel: abs / lats obliques triceps
standing-ab-wheel: abs lats / obliques triceps hips
tuck-dragon-flag: abs / obliques lats hips
dragon-flag: abs obliques / lats hips glutes
knee-raise: abs hips / forearms
leg-raise: abs hips / quads forearms
windshield-wiper: obliques abs / hips lats forearms

squat: quads glutes / hams inner calves
split-squat: quads glutes / hams inner
bulgarian-squat: quads glutes / hams inner
assisted-pistol: quads glutes / hams calves hips
pistol: quads glutes / hams calves hips inner
easy-shrimp: quads glutes / hams calves
shrimp: quads glutes / hams calves inner
elevated-shrimp: quads glutes / hams calves inner
dragon-squat: quads glutes / inner calves hips
single-leg-hinge: hams glutes / lower calves
nordic-negative: hams / glutes calves lower
nordic-curl: hams / glutes calves lower
`.trim().split(/\n+/).map((line) => {
  const [id, list] = line.split(":"), [main, also] = list.split("/").map((part) => part.trim().split(/\s+/));
  return [id, { main, also }];
}));

if (typeof module !== "undefined") module.exports = { MUSCLES, SKILL_MUSCLES };
