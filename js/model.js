// Turns a genotype into the HIrisPlex probabilities, and draws a category from them.
// Three models: "eye" (blue, intermediate, brown), "hair" (blond, red, brown, black) and "shade" (light, dark).
(function () {
  const M = window.HIRISPLEX;
  const byId = Object.fromEntries(M.variants.map(v => [v.rsid, v]));

  // genotype: {rsid: [allele, allele]}. Returns the number of copies of the counted allele.
  function copies(genotype, rsid) {
    return genotype[rsid].filter(a => a === byId[rsid].counted).length;
  }

  function probabilities(name, genotype) {
    const m = M[name];
    const z = {};
    for (const c in m.alpha) {
      z[c] = m.alpha[c];
      for (const rs in m.beta) z[c] += m.beta[rs][c] * copies(genotype, rs);
    }
    const top = Math.max(0, ...Object.values(z));
    const p = {};
    let total = Math.exp(-top);
    for (const c in z) {
      p[c] = Math.exp(z[c] - top);
      total += p[c];
    }
    for (const c in p) p[c] /= total;
    p[m.reference] = Math.exp(-top) / total;
    return p;
  }

  // u is a number in [0, 1). The same u always lands on the same category for the same odds,
  // so changing one allele changes only some of the drawn people. Categories are taken in the model's order.
  function categoryAt(name, p, u) {
    const classes = M[name].classes;
    let sum = 0;
    for (const c of classes) {
      sum += p[c];
      if (u < sum) return c;
    }
    return classes[classes.length - 1];
  }

  // How much one more copy of `allele` multiplies the odds of `cls` against the model's reference.
  function oddsFactor(name, variant, allele, cls) {
    const b = M[name].beta[variant.rsid];
    if (!b) return 1;
    return Math.exp(allele === variant.counted ? b[cls] : -b[cls]);
  }

  const uses = (name, rsid) => rsid in M[name].beta;

  window.Model = { M, variants: M.variants, byId, probabilities, categoryAt, oddsFactor, uses };
})();
