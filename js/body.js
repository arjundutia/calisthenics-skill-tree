/*
 * The body diagram: a carved figure from the front and the back, with one plate per muscle.
 * drawBody(paint) asks paint(muscle) for { color, className } and returns an SVG string.
 */
const drawBody = (() => {
  // Right half of the figure, with x = 0 on the center line. The left half is a mirror image.
  const OUTLINE = "M0 27L6 29Q8 37 20 40Q35 41 36 58Q41 72 41 88Q46 108 45 127L48 137Q48 149 43 150Q38 148 38 138L36 128Q31 111 28 93L27 88Q25 101 27 113Q35 134 33 160Q32 178 28 187Q33 204 28 224L24 240L31 250Q31 253 14 252L14 236Q10 210 12 188Q9 160 2 130L0 128Z";
  const SHARED = { forearms: "M30 95Q37 92 41 98Q44 111 43 126L38 127Q32 113 30 95Z" };
  const FRONT = {
    ...SHARED,
    upper: "M4 31L8 30Q11 37 19 41.500L6 42Z",
    front: "M20 43Q32 42 34 56Q34.500 62 31 66Q25 60 21 51Z",
    chest: "M1 46Q10 42.500 19 45Q21 54 28 63Q23 72 11 72Q3 71 1 67Z",
    biceps: "M31 68Q37 63 38 73Q40 85 37 92Q32 93 30 85Q28 75 31 68Z",
    serratus: "M20 73L27.500 67Q28 77 26 87L20 81Z",
    abs: "M1 74H11Q13.500 90 11 111Q7 121 1 123Z",
    obliques: "M13 75L18.500 82L25 89Q23.500 101 25 111L13.500 117Q15.500 94 13 75Z",
    hips: "M13 119.500L25.500 113.500Q28 119 28 125L15 130Q10 126 13 119.500Z",
    quads: "M14.500 132.500L28.500 127.500Q32.500 143 31 160Q29 176 25 183H15.500Q12 160 14.500 132.500Z",
    inner: "M2 126L11.500 130Q12.500 146 12 163Q5 148 2 126Z",
    calves: "M15 191L25.500 191Q29.500 205 25.500 222L20 236H16.500Q13 211 15 191Z",
  };
  const BACK = {
    ...SHARED,
    upper: "M0 28L5.500 30Q9 38 19.500 42.500Q14 51 12.500 61Q7 74 0 87Z",
    rear: "M21 43Q33 42 35 56Q35 63 31 66Q22 60 16.500 54Q17.500 47 21 43Z",
    lats: "M14 62Q21 60 27.500 67Q28.500 80 23.500 93Q14 103 1.500 106V89Q10 77 14 62Z",
    triceps: "M31 68Q38 63 39 74Q41 86 37 92Q32 93 30 85Q28 75 31 68Z",
    lower: "M1 108.500Q7 107.500 12.500 104.500L11.500 117Q6 121 1 122Z",
    obliques: "M14.500 103.500L23.500 96Q23 104 25.500 111.500L13.500 116Z",
    glutes: "M1 124Q12 118.500 26 114Q32.500 126 29.500 139Q17 147 3 141Q1 134 1 124Z",
    hams: "M4 145Q17 150.500 30.500 142Q33 162 26.500 183H15.500Q12 164 4 145Z",
    calves: "M14.500 191Q20 187 26.500 191Q32 205 26.500 219L21.500 232H16.500Q11.500 207 14.500 191Z",
  };

  function side(plates, paint, x, label) {
    const half = (flip) => `<g${flip ? ' transform="scale(-1 1)"' : ""}>${Object.entries(plates).map(([id, d]) => {
      const { color, className = "" } = paint(id);
      return `<path class="plate ${className}" data-muscle="${id}" d="${d}" style="fill:${color}"><title>${MUSCLES[id]}</title></path>`;
    }).join("")}</g>`;
    return `<g transform="translate(${x} 6)">`
      + `<path class="wood" d="${OUTLINE}"/><path class="wood" d="${OUTLINE}" transform="scale(-1 1)"/>`
      + `<path class="fill" d="M-5 26H5V34H-5ZM-1.500 40H1.500V128H-1.500Z"/><ellipse class="wood" cy="14" rx="10" ry="13"/>`
      + (label === "Front" ? `<path class="grain" d="M-5 6Q0 2 5 6M-6 12Q0 7 6 12M-5 18Q0 14 5 18"/>` : `<path class="grain" d="M-6 9Q0 14 6 9M-6 15Q0 20 6 15"/>`)
      + half(false) + half(true) + `<text y="270">${label}</text></g>`;
  }

  return (paint, label) => `<svg class="body" viewBox="0 0 240 284" role="img" aria-label="${label}">${side(FRONT, paint, 60, "Front")}${side(BACK, paint, 180, "Back")}</svg>`;
})();

if (typeof module !== "undefined") module.exports = { drawBody };
