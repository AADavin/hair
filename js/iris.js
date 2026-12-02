// Draws one eye as an SVG string.
//
// The colour follows the physics in two layers. The stroma scatters blue light. Melanin in front of it
// filters that light towards yellow and brown, and with enough melanin its own brown takes over.
// Little melanin gives blue, a little more gives green, a lot gives brown.
(function () {
  // Seeded random numbers (mulberry32): one seed always gives the same eye.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => c1.map((v, i) => lerp(v, c2[i], t));
  const smooth = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const hex = c => "#" + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
  const between = (rand, lo, hi) => lerp(lo, hi, rand());

  // Colours, as RGB in [0, 1].
  const STROMA_BLUE = [0.34, 0.54, 0.80];
  const STROMA_GREY = [0.56, 0.62, 0.68];
  const FILTER_LIGHT = [1.0, 0.84, 0.30];  // a thin layer of light melanin passes yellow light
  const FILTER_DARK = [0.55, 0.36, 0.20];
  const MELANIN_LIGHT = [0.70, 0.50, 0.20]; // amber
  const MELANIN_DARK = [0.22, 0.12, 0.06];  // dark brown

  // The traits of one eye inside its category. `rand` is a seeded random function.
  // melaninIn: melanin inside the collarette (the ring around the pupil); melaninOut: outside it.
  // darkness: how dark the melanin is. grey: how grey the stroma is.
  function traits(category, rand) {
    const t = {
      grey: Math.pow(rand(), 1.6) * 0.8,
      collarette: between(rand, 0.32, 0.5),
      pupil: between(rand, 0.3, 0.42),
      seed: Math.floor(rand() * 2 ** 31),
    };
    if (category === "blue") {
      t.melaninOut = between(rand, 0, 0.05);
      t.melaninIn = between(rand, 0.02, 0.2);
      t.darkness = between(rand, 0.1, 0.5);
    } else if (category === "intermediate") {
      t.melaninOut = between(rand, 0.18, 0.5);
      t.melaninIn = between(rand, 0.5, 0.92);
      t.darkness = between(rand, 0.05, 0.5);
      t.collarette = between(rand, 0.32, 0.62);
    } else {
      t.melaninOut = between(rand, 0.8, 1.0);
      t.melaninIn = between(rand, 0.9, 1.0);
      t.darkness = between(rand, 0.45, 1.0);
    }
    return t;
  }

  // The colour at radius r, from 0 at the pupil edge to 1 at the outer rim. `noise` is about -1..1.
  function colourAt(t, r, noise) {
    const edge = smooth(t.collarette - 0.07, t.collarette + 0.07, r);
    const melanin = clamp(lerp(t.melaninIn, t.melaninOut, edge) * (1 + 0.22 * noise), 0, 1);
    const stroma = mix(STROMA_BLUE, STROMA_GREY, t.grey).map(v => v * (0.92 + 0.18 * noise + 0.1 * Math.sin(r * 3)));
    const filter = mix(FILTER_LIGHT, FILTER_DARK, t.darkness);
    const filtered = stroma.map((v, i) => v * Math.pow(filter[i], melanin * 1.7));
    const own = mix(MELANIN_LIGHT, MELANIN_DARK, t.darkness).map(v => v * (0.9 + 0.2 * noise));
    let c = mix(filtered, own, Math.pow(melanin, 1.5));
    c = c.map(v => v * lerp(1, 0.5, smooth(0.84, 1.0, r)));  // the dark limbal ring
    c = c.map(v => v * lerp(0.7, 1, smooth(0, 0.06, r)));    // the dark rim at the pupil
    return c;
  }

  let uid = 0;

  // Returns the inner markup of one eye, in a 200 x 124 box. `fibres` and `steps` set the detail:
  // 220 and 7 for a big eye, 90 and 5 for a small one.
  function eyeMarkup(t, opts = {}) {
    const fibres = opts.fibres || 220;
    const id = "eye" + uid++;
    const rand = rng(t.seed);
    const cx = 100, cy = 62, R = 35;
    const rp = R * t.pupil;
    const parts = [];

    const lids = "M 18 62 Q 100 -6 182 62 Q 100 128 18 62 Z";
    parts.push(`<defs>
      <clipPath id="${id}-clip"><path d="${lids}"/></clipPath>
      <clipPath id="${id}-iris"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
      <radialGradient id="${id}-white" cx="50%" cy="50%" r="60%">
        <stop offset="55%" stop-color="#f6f1eb"/><stop offset="100%" stop-color="#d9cfc5"/>
      </radialGradient>
      <linearGradient id="${id}-lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0.38"/>
        <stop offset="35%" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>`);

    parts.push(`<g clip-path="url(#${id}-clip)">`);
    parts.push(`<rect x="0" y="0" width="200" height="124" fill="url(#${id}-white)"/>`);

    // The iris: a base disc, then radial fibres, then crypts, all cut to the iris circle.
    parts.push(`<g clip-path="url(#${id}-iris)">`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${hex(colourAt(t, 0.6, 0))}"/>`);
    const steps = opts.steps || 7;
    const width = ((2 * Math.PI * R) / fibres) * 1.9;
    for (let i = 0; i < fibres; i++) {
      const base = (i / fibres) * 2 * Math.PI + (rand() - 0.5) * 0.03;
      const wobble = (rand() - 0.5) * 0.12;
      const shade = (rand() - 0.5) * 1.6;
      for (let s = 0; s < steps; s++) {
        const r0 = s / steps, r1 = (s + 1) / steps;
        const a0 = base + wobble * Math.sin(r0 * 5), a1 = base + wobble * Math.sin(r1 * 5);
        const d0 = rp + (R - rp) * r0, d1 = rp + (R - rp) * r1;
        const noise = clamp(shade + (rand() - 0.5) * 0.8, -1.4, 1.4);
        const c = colourAt(t, (r0 + r1) / 2, noise);
        parts.push(`<line x1="${(cx + d0 * Math.cos(a0)).toFixed(2)}" y1="${(cy + d0 * Math.sin(a0)).toFixed(2)}" x2="${(cx + d1 * Math.cos(a1)).toFixed(2)}" y2="${(cy + d1 * Math.sin(a1)).toFixed(2)}" stroke="${hex(c)}" stroke-width="${width.toFixed(2)}" stroke-linecap="round"/>`);
      }
    }
    const crypts = Math.floor(between(rand, 3, 10));
    for (let k = 0; k < crypts; k++) {
      const a = rand() * 2 * Math.PI;
      const r = between(rand, 0.3, 0.75);
      const d = rp + (R - rp) * r;
      const c = colourAt(t, r, -1.4).map(v => v * 0.6);
      parts.push(`<ellipse cx="${(cx + d * Math.cos(a)).toFixed(2)}" cy="${(cy + d * Math.sin(a)).toFixed(2)}" rx="${between(rand, 1.2, 2.6).toFixed(2)}" ry="${between(rand, 0.6, 1.1).toFixed(2)}" transform="rotate(${((a * 180) / Math.PI).toFixed(1)} ${(cx + d * Math.cos(a)).toFixed(2)} ${(cy + d * Math.sin(a)).toFixed(2)})" fill="${hex(c)}" opacity="0.55"/>`);
    }

    parts.push(`</g>`);

    // The limbal ring, the pupil, the shadow of the upper lid, the reflections.
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${R - 0.8}" fill="none" stroke="#000" stroke-opacity="0.35" stroke-width="2"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rp.toFixed(2)}" fill="#0a0807"/>`);
    parts.push(`<rect x="0" y="0" width="200" height="124" fill="url(#${id}-lid)"/>`);
    parts.push(`<ellipse cx="${cx - R * 0.33}" cy="${cy - R * 0.38}" rx="${R * 0.13}" ry="${R * 0.09}" fill="#fff" opacity="0.85" transform="rotate(-25 ${cx - R * 0.33} ${cy - R * 0.38})"/>`);
    parts.push(`<ellipse cx="${cx + R * 0.3}" cy="${cy + R * 0.42}" rx="${R * 0.08}" ry="${R * 0.04}" fill="#fff" opacity="0.25"/>`);
    parts.push(`</g>`);

    // Lids and crease.
    parts.push(`<path d="M 30 40 Q 100 -14 172 42" fill="none" stroke="#8a7f76" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>`);
    parts.push(`<path d="${lids}" fill="none" stroke="#3a302a" stroke-width="1.6" stroke-linejoin="round"/>`);
    parts.push(`<path d="M 18 62 Q 100 -6 182 62" fill="none" stroke="#2a221d" stroke-width="3.2" stroke-linecap="round"/>`);

    return parts.join("");
  }

  // Returns the SVG for one eye.
  function eyeSVG(t, opts = {}) {
    const label = opts.label ? ` aria-label="${opts.label}"` : ` aria-hidden="true"`;
    return `<svg viewBox="0 0 200 124" role="img"${label} xmlns="http://www.w3.org/2000/svg">${eyeMarkup(t, opts)}</svg>`;
  }

  window.Iris = { rng, traits, eyeMarkup, eyeSVG };
})();
