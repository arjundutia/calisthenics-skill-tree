/*
 * The body diagram: a carved figure from the front and the back, with one plate per muscle.
 * drawBody(paint) asks paint(muscle) for { color, className } and returns an SVG string.
 */
const drawBody = (() => {
  // Right half of the figure, with x = 0 on the center line. The left half is a mirror image.
  // Shoulders reach x = 40 and the waist x = 21.6, a ratio of 1.85.
  const OUTLINE = "M0 27L5.500 29Q7.500 36 19 39.500Q36.500 39.500 40 56Q43.500 70 43 86Q48.500 106 47.500 125L50.500 135Q50.500 147 46 148Q41.500 146 41.500 136L39 126Q33.500 109 31.500 90L30.500 76Q23.500 88 21.600 99Q22.500 107 26.500 116Q35 134 33.500 158Q32.500 176 28 186Q34 202 28.500 222L24 239L31 249Q31 252 14 251L14 235Q9.500 209 12 187Q8.500 159 2 130L0 128Z";
  const SHARED = { forearms: "M33 94.500Q40.500 91.500 44 97.500Q47 110 45.500 125L40.500 126Q35 112 33 94.500Z" };
  const FRONT = {
    ...SHARED,
    upper: "M4 31L7.500 30Q10.500 36.500 18.500 40.500L6 42Z",
    front: "M21 42.500Q35 41 38.500 55Q39.500 63 35 67.500Q27.500 60 22 50.500Z",
    chest: "M1 46Q11 41.500 20 44.500Q22.500 54 31 63.500Q26 73.500 12.500 73Q3 72 1 67.500Z",
    biceps: "M35 69.500Q41 64 42 74Q43.500 86 40 92Q35.500 93 33.500 85Q32 76 35 69.500Z",
    serratus: "M20.500 75L29.500 67.500Q28.500 76 24.800 84L19.500 81.500Z",
    abs: "M1 75.500H10Q11.600 90 10 110Q6.500 120 1 122Z",
    obliques: "M12 76.500L18.500 83L23.800 86Q20.800 93 20.300 99Q21 106 23.800 112.500L12.500 117Q13.800 95 12 76.500Z",
    hips: "M12.500 119.500L24.800 114.500Q28 119 29 125L15.500 130Q10 126 12.500 119.500Z",
    quads: "M15 132.500L30.500 127.500Q34.500 143 32.500 159Q30.500 175 26 182H16Q12 160 15 132.500Z",
    inner: "M2 126L11.500 130Q12.700 146 12.200 163Q5 148 2 126Z",
    calves: "M15 190H26Q30.700 204 26.300 221L20 235H16.500Q12.700 210 15 190Z",
  };
  const BACK = {
    ...SHARED,
    upper: "M0 28L5 30Q8.500 37.500 20 42Q14.500 51 13 61Q7.500 75 0 88Z",
    rear: "M21.500 42.500Q36 41 39.500 55.500Q40 64 35 67.500Q25 60.500 17 54Q18 47 21.500 42.500Z",
    lats: "M14.500 62Q22.500 60 30.300 68.500Q28 80 21.500 91Q13 101 1.500 105V90Q10.500 77 14.500 62Z",
    triceps: "M35 69.500Q42 64 43 75Q44 87 40 92Q35.500 93 33.500 85Q32 76 35 69.500Z",
    lower: "M1 107.500Q7 106.500 12.500 103.500L11.500 116.500Q6 120.500 1 121.500Z",
    obliques: "M14 101.500L20.500 94.500Q20.500 103 23.600 111.500L13 115.500Z",
    glutes: "M1 123.500Q12 118.500 25 114Q33 125.500 30.500 138.500Q18 146.500 3 140.500Q1 134 1 123.500Z",
    hams: "M4 144.500Q18 150 32 141.500Q34.500 161 27.500 182H16Q12 163 4 144.500Z",
    calves: "M14.500 190Q20.500 186 27.500 190Q33 204 27.500 218L22 231H16.500Q11 206 14.500 190Z",
  };
  // Carved lines inside the bigger muscles.
  const CUTS = {
    Front: "M1.500 86.500Q6 88.500 10.800 86.500M1.500 98Q6 100 10.800 98M23.500 131Q27 150 21.500 176M20 192Q22.500 205 19.500 224",
    Back: "M17 147.500Q21 164 21 181M21 189.500Q22.500 204 20 216",
  };

  function side(plates, paint, x, label) {
    const half = (flip) => `<g${flip ? ' transform="scale(-1 1)"' : ""}>${Object.entries(plates).map(([id, d]) => {
      const { color, className = "" } = paint(id);
      return `<path class="plate ${className}" data-muscle="${id}" d="${d}" style="fill:${color}"><title>${MUSCLES[id]}</title></path>`;
    }).join("")}<path class="cut" d="${CUTS[label]}"/></g>`;
    return `<g transform="translate(${x} 6)">`
      + `<path class="wood" d="${OUTLINE}"/><path class="wood" d="${OUTLINE}" transform="scale(-1 1)"/>`
      + `<path class="fill" d="M-5 26H5V34H-5ZM-1.500 40H1.500V128H-1.500Z"/><ellipse class="wood" cy="14" rx="9.500" ry="12.500"/>`
      + (label === "Front" ? `<path class="grain" d="M-5 6Q0 2 5 6M-6 12Q0 7 6 12M-5 18Q0 14 5 18"/>` : `<path class="grain" d="M-6 9Q0 14 6 9M-6 15Q0 20 6 15"/>`)
      + half(false) + half(true) + `<text y="270">${label}</text></g>`;
  }

  return (paint, label) => `<svg class="body" viewBox="0 0 240 284" role="img" aria-label="${label}">${side(FRONT, paint, 60, "Front")}${side(BACK, paint, 180, "Back")}</svg>`;
})();

if (typeof module !== "undefined") module.exports = { drawBody };
