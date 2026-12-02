// Draws one face as an SVG string: a fringe of hair, an eyebrow and the eye from iris.js.
//
// Hair colour follows the pigments. Keratin alone is pale yellow. Eumelanin absorbs all colours and darkens hair
// towards black. Pheomelanin absorbs blue and green more than red, and turns hair yellow, orange and red.
// The amounts and absorptions below are chosen to give the right colours. They are not measured.
(function () {
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const between = (rand, lo, hi) => lerp(lo, hi, rand());
  const hex = c => "#" + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0")).join("");

  const KERATIN = [0.97, 0.91, 0.76];
  const ABSORB_EU = [2.6, 2.9, 3.2];    // eumelanin: dark brown to black
  const ABSORB_PHEO = [0.25, 1.3, 2.6]; // pheomelanin: yellow to red

  // The pigment ranges of each look. eu: eumelanin; pheo: pheomelanin.
  const LOOKS = {
    "blond light": { eu: [0.0, 0.09], pheo: [0.02, 0.12] },
    "blond dark": { eu: [0.13, 0.24], pheo: [0.08, 0.2] },
    "red light": { eu: [0.0, 0.07], pheo: [0.45, 0.65] },
    "red dark": { eu: [0.12, 0.24], pheo: [0.65, 0.9] },
    "brown light": { eu: [0.3, 0.45], pheo: [0.1, 0.3] },
    "brown dark": { eu: [0.55, 0.75], pheo: [0.05, 0.25] },
    "black": { eu: [0.95, 1.15], pheo: [0.0, 0.1] },
  };

  // The colour of hair with these pigments, as RGB in [0, 1].
  function colour(eu, pheo) {
    return KERATIN.map((k, i) => k * Math.exp(-(eu * ABSORB_EU[i] + pheo * ABSORB_PHEO[i])));
  }

  // The traits of one head of hair. `rand` is a seeded random function.
  function traits(hair, shade, rand) {
    const look = LOOKS[hair === "black" ? "black" : hair + " " + shade];
    return {
      eu: between(rand, ...look.eu),
      pheo: between(rand, ...look.pheo),
      sweep: between(rand, -14, 26),  // how far the fringe sweeps sideways
      hem: between(rand, 26, 36),     // where the fringe ends, at its right side
      seed: Math.floor(rand() * 2 ** 31),
    };
  }

  let uid = 0;

  // Returns the SVG for one face. `strands` sets the detail: 380 for a big face, 130 for a small one.
  // eye: traits from Iris.traits; hair: traits from Hair.traits; opts.eyeOpts: passed to Iris.eyeMarkup.
  function faceSVG(eye, hair, opts = {}) {
    const rand = Iris.rng(hair.seed);
    const strands = opts.strands || 380;
    const id = "face" + uid++;
    const dy = 58; // the eye sits this far down
    const parts = [];

    parts.push(`<g transform="translate(0 ${dy})">${Iris.eyeMarkup(eye, opts.eyeOpts || {})}</g>`);

    // The eyebrow: a soft band, then short hairs along it, thick at the inner (left) end.
    // Brows are a little darker than the fringe.
    const brow = colour(hair.eu * 1.2 + 0.12, hair.pheo);
    const browAt = s => [lerp(26, 178, s), dy + 15 - 19 * Math.sin(Math.PI * Math.pow(s, 0.8)) + 5 * s];
    const thickAt = s => lerp(7.5, 1.8, Math.pow(s, 0.9));
    let top = "", bottom = "";
    for (let k = 0; k <= 24; k++) {
      const s = k / 24, [x, y] = browAt(s), h = thickAt(s) / 2;
      top += `${k ? " L" : "M"} ${x.toFixed(1)} ${(y - h).toFixed(1)}`;
      bottom = ` L ${x.toFixed(1)} ${(y + h).toFixed(1)}` + bottom;
    }
    parts.push(`<path d="${top}${bottom} Z" fill="${hex(brow)}" opacity="0.45"/>`);
    const browHairs = Math.round(strands * 0.6);
    for (let i = 0; i < browHairs; i++) {
      const s = Math.pow(rand(), 1.15);
      const [x, y] = browAt(s);
      const yy = y + (rand() - 0.5) * thickAt(s);
      const angle = lerp(-0.55, 0.2, s) + (rand() - 0.5) * 0.35;
      const len = between(rand, 4, 8);
      const f = between(rand, 0.75, 1.2);
      const c = brow.map(v => v * f);
      parts.push(`<line x1="${x.toFixed(1)}" y1="${yy.toFixed(1)}" x2="${(x + len * Math.cos(angle)).toFixed(1)}" y2="${(yy + len * Math.sin(angle)).toFixed(1)}" stroke="${hex(c)}" stroke-width="${between(rand, 0.5, 1).toFixed(2)}" stroke-linecap="round" opacity="0.9"/>`);
    }

    // The fringe sweeps from upper left to lower right of the forehead, lower on the left. Its strands gather
    // into locks that end in points. First the fringe's shadow on the skin and a base of its mean colour.
    const base = colour(hair.eu, hair.pheo);
    const hemAt = x => lerp(hair.hem + 20, hair.hem, x / 200) + 2.5 * Math.sin(x / 19 + hair.seed % 7);
    let hem = "";
    for (let x = -10; x <= 210; x += 5) hem += ` L ${x} ${(hemAt(x) - 12).toFixed(1)}`;
    parts.push(`<defs><filter id="${id}-soft" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>`);
    parts.push(`<path d="M -10 -5${hem} L 210 -5 Z" fill="#000" opacity="0.16" transform="translate(3 12)" filter="url(#${id}-soft)"/>`);
    parts.push(`<path d="M -10 -5${hem} L 210 -5 Z" fill="${hex(base.map(v => v * 0.78))}"/>`);
    const nLocks = Math.round(strands / 15);
    const locks = Array.from({ length: nLocks }, (_, j) => {
      const x = lerp(-15, 265, (j + rand() * 0.8) / nLocks);
      return { x, y: hemAt(x) + (rand() - 0.3) * 6 };
    });
    for (let i = 0; i < strands; i++) {
      const lock = locks[Math.floor(rand() * locks.length)];
      const x1 = lock.x + (rand() - 0.5) * 4, y1 = lock.y - Math.pow(rand(), 1.5) * 14;
      const x0 = x1 - 55 - hair.sweep + (rand() - 0.5) * 36;
      const own = rand() - 0.5; // this strand is a little darker or lighter
      const c = colour(clamp(hair.eu * (1 + 0.55 * own) + 0.03 * own, 0, 2), clamp(hair.pheo * (1 + 0.2 * own), 0, 1));
      const w = between(rand, 0.7, 1.8);
      parts.push(`<path d="M ${x0.toFixed(1)} -6 C ${(x0 + 14).toFixed(1)} ${(y1 * 0.4).toFixed(1)}, ${(x1 - 16 + (rand() - 0.5) * 8).toFixed(1)} ${(y1 * 0.72).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${hex(c)}" stroke-width="${w.toFixed(2)}" stroke-linecap="round"/>`);
    }
    // A band of shine across the fringe.
    parts.push(`<defs><linearGradient id="${id}-shine" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0.15" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.38" stop-color="#fff" stop-opacity="${hair.eu > 0.8 ? 0.2 : 0.14}"/>
      <stop offset="0.6" stop-color="#fff" stop-opacity="0"/>
    </linearGradient></defs>`);
    parts.push(`<path d="M -10 -5${hem} L 210 -5 Z" fill="url(#${id}-shine)"/>`);

    const label = opts.label ? ` aria-label="${opts.label}"` : ` aria-hidden="true"`;
    return `<svg viewBox="0 0 200 ${124 + dy}" role="img"${label} xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`;
  }

  window.Hair = { LOOKS, colour, traits, faceSVG };
})();
