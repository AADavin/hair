// The builder: holds the genotype, draws the faces, fills the panel.
(function () {
  const { M, variants, byId, probabilities, categoryAt, oddsFactor, uses } = window.Model;
  const T = window.TEXTS;

  const GROUPS = [
    { cls: "switch", title: "The switch for OCA2", rsids: ["rs12913832"] },
    { cls: "mc1r", title: "MC1R, the red hair gene", rsids: variants.filter(v => v.gene === "MC1R").map(v => v.rsid) },
    { cls: "other", title: "Other melanin genes", rsids: variants.filter(v => v.gene !== "MC1R" && v.rsid !== "rs12913832").map(v => v.rsid) },
  ];
  const EYE = { blue: "Blue", intermediate: "Intermediate", brown: "Brown" };
  const HAIR = { blond: "Blond", red: "Red", brown: "Brown", black: "Black" };
  const SHADE = { light: "Light", dark: "Dark" };
  const EYE_WORDS = { blue: "blue eyes", intermediate: "intermediate eyes, green or hazel,", brown: "brown eyes" };
  const CROWD = 10;

  // The most common genotype in Europeans at each variant, except A/G at rs12913832, which gives mixed odds.
  const DEFAULT = Object.fromEntries(variants.map(v => {
    const other = v.alleles.find(a => a !== v.counted);
    const q = v.share;
    const pair = q > 2 / 3 ? [v.counted, v.counted] : q > 1 / 3 ? [other, v.counted] : [other, other];
    return [v.rsid, pair];
  }));
  DEFAULT.rs12913832 = ["A", "G"];

  // Each person holds three fixed random numbers (their eye category, hair colour and shade) and a seed (their texture).
  function newPeople() {
    return Array.from({ length: CROWD + 1 }, () => ({
      eye: Math.random(), hair: Math.random(), shade: Math.random(), seed: Math.floor(Math.random() * 2 ** 31),
    }));
  }

  // The link holds the genotype: two alleles per variant, in the order of js/hirisplex.js, joined by dots.
  // Links from the first version hold six eye variants joined by dashes; the rest take the default.
  const OLD_ORDER = ["rs12913832", "rs1800407", "rs16891982", "rs12896399", "rs1393350", "rs12203592"];
  function readHash() {
    const h = location.hash.replace(/^#/, "");
    const old = !h.includes(".") && h.split("-").length === OLD_ORDER.length;
    const order = old ? OLD_ORDER : variants.map(v => v.rsid);
    const parts = h.split(old ? "-" : ".");
    if (parts.length !== order.length) return null;
    const g = structuredClone(DEFAULT);
    for (let i = 0; i < order.length; i++) {
      const pair = parts[i].split("");
      if (pair.length !== 2 || !pair.every(a => byId[order[i]].alleles.includes(a))) return null;
      g[order[i]] = pair;
    }
    return g;
  }
  function writeHash() {
    history.replaceState(null, "", "#" + variants.map(v => genotype[v.rsid].join("")).join("."));
  }

  let genotype = readHash() || structuredClone(DEFAULT);
  let people = newPeople();
  let shown = null; // the rsid in the panel, or null for the general text

  const pct = p => (p > 0.995 ? ">99%" : p < 0.005 ? "<1%" : Math.round(p * 100) + "%");
  const share = s => {
    const d = s >= 0.9995 || s < 0.0095 ? 2 : s >= 0.995 || s < 0.095 ? 1 : 0;
    return (s * 100).toFixed(d) + "%";
  };
  const times = f => (f >= 1000 ? "more than 1,000" : f >= 10 ? Math.round(f).toString() : f.toFixed(1));
  const show = a => (a === "-" ? "–" : a);
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const paragraphs = s => s.split("\n\n").map(p => `<p>${esc(p)}</p>`).join("");

  // ---- The faces, the odds and the crowd ----

  function look(person, p) {
    const eye = categoryAt("eye", p.eye, person.eye);
    const hair = categoryAt("hair", p.hair, person.hair);
    const shade = categoryAt("shade", p.shade, person.shade);
    const words = hair === "black" ? "black" : `${shade} ${hair}`;
    return { eye, hair, shade, words, key: `${person.seed}:${eye}:${hair === "black" ? "black" : words}` };
  }

  // A face is redrawn only when its person changes look, or when the button draws new people.
  const drawnAs = new Map(); // element -> the key of the look it shows now

  function paintFace(el, person, l, opts) {
    if (drawnAs.get(el) === l.key) return;
    const rand = Iris.rng(person.seed);
    const eye = Iris.traits(l.eye, rand);
    const hair = Hair.traits(l.hair, l.shade, rand);
    el.innerHTML = Hair.faceSVG(eye, hair, opts);
    el.title = `${EYE[l.eye]} eyes, ${l.words} hair`;
    drawnAs.set(el, l.key);
  }

  function oddsBlock(id, p, labels, cssPrefix) {
    const order = Object.keys(labels);
    document.getElementById(id + "-bar").innerHTML = order
      .map(c => `<span style="width:${(p[c] * 100).toFixed(2)}%;background:var(--${cssPrefix}${c})"></span>`).join("");
    document.getElementById(id + "-list").innerHTML = order
      .map(c => `<li><span class="dot" style="background:var(--${cssPrefix}${c})"></span>${labels[c]} ${pct(p[c])}</li>`).join("");
  }

  function drawFaces() {
    const p = { eye: probabilities("eye", genotype), hair: probabilities("hair", genotype), shade: probabilities("shade", genotype) };
    const main = look(people[0], p);
    const sentence = `This person has ${EYE_WORDS[main.eye]} and ${main.words} hair.`;
    paintFace(document.getElementById("face"), people[0], main, { strands: 380, eyeOpts: { fibres: 220 }, label: sentence });
    document.getElementById("drawn").textContent = sentence;

    oddsBlock("odds-eye", p.eye, EYE, "eye-");
    oddsBlock("odds-hair", p.hair, HAIR, "hair-");
    oddsBlock("odds-shade", p.shade, SHADE, "shade-");

    const crowd = document.getElementById("crowd");
    if (!crowd.children.length) {
      crowd.innerHTML = people.slice(1).map(() => `<div class="person"></div>`).join("");
    }
    people.slice(1).forEach((person, k) => {
      const l = look(person, p);
      paintFace(crowd.children[k], person, l, { strands: 130, eyeOpts: { fibres: 90, steps: 5 }, label: `${EYE[l.eye]} eyes, ${l.words} hair` });
    });
  }

  // ---- The genotype editor ----
  function buildEditor() {
    const root = document.getElementById("genotype");
    root.innerHTML = GROUPS.map(g => `
      <div class="group ${g.cls}" role="group" aria-label="${g.title}">
        <h3>${g.title}</h3>
        ${g.rsids.map(rs => {
          const v = byId[rs];
          const name = v.gene === "MC1R" ? v.change : v.gene;
          const chips = ["eye", "hair"].filter(t => uses(t, rs)).map(t => `<span class="chip ${t}">${t}</span>`).join("");
          return `<div class="row" data-rs="${rs}">
            <div class="locus"><span class="name">${name}</span><span class="rs">${rs}</span>${chips}</div>
            <div class="alleles">
              <button type="button" class="allele" data-i="0"></button>/<button type="button" class="allele" data-i="1"></button>
            </div>
            <button type="button" class="info" aria-label="About ${v.gene} ${rs}" aria-pressed="false">i</button>
          </div>`;
        }).join("")}
      </div>`).join("");

    root.addEventListener("click", e => {
      const row = e.target.closest(".row");
      if (!row) return;
      const rs = row.dataset.rs;
      if (e.target.classList.contains("allele")) {
        flip(rs, Number(e.target.dataset.i));
        showGene(rs);
      } else if (e.target.classList.contains("info")) {
        shown === rs ? showGeneral() : showGene(rs);
      }
    });
    root.addEventListener("keydown", e => {
      if (!e.target.classList.contains("allele")) return;
      const rs = e.target.closest(".row").dataset.rs;
      const i = Number(e.target.dataset.i);
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        flip(rs, i);
        showGene(rs);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const all = [...root.querySelectorAll(".allele")];
        const k = all.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1);
        if (all[k]) all[k].focus();
      }
    });
  }

  function flip(rs, i) {
    const v = byId[rs];
    const a = genotype[rs][i];
    genotype[rs][i] = v.alleles[1 - v.alleles.indexOf(a)];
    update();
  }

  function paintEditor() {
    for (const row of document.querySelectorAll("#genotype .row")) {
      const rs = row.dataset.rs;
      const v = byId[rs];
      row.classList.toggle("changed", genotype[rs].join("") !== DEFAULT[rs].join(""));
      row.querySelectorAll(".allele").forEach((b, i) => {
        const a = genotype[rs][i];
        b.textContent = show(a);
        b.classList.toggle("variant", a === v.counted && v.gene === "MC1R");
        const other = v.alleles[1 - v.alleles.indexOf(a)];
        const say = x => (x === "-" ? "no insertion" : x);
        b.setAttribute("aria-label", `${v.gene} ${rs}, ${i ? "second" : "first"} allele: ${say(a)}. Press to change to ${say(other)}.`);
      });
      row.querySelector(".info").setAttribute("aria-pressed", String(shown === rs));
    }
  }

  // ---- The panel ----
  function showGeneral() {
    shown = null;
    document.getElementById("panel").innerHTML =
      `<h3>Where eye colour comes from</h3>${paragraphs(T.intro)}
       <h3>Where hair colour comes from</h3>${paragraphs(T.hairIntro)}
       <h3>The model</h3>${paragraphs(T.model)}
       <p class="this">Click an allele, or the <span class="i-mark" aria-hidden="true">i</span> button, to read about its gene here.</p>`;
    paintEditor();
  }

  // One more copy of the counted allele: what it does to each odds the models use.
  function effects(v) {
    const rows = [];
    const add = (name, cls, label) => {
      if (!uses(name, v.rsid)) return;
      const lim = M.bounded[name] && M.bounded[name][v.rsid] && M.bounded[name][v.rsid][cls];
      let text;
      if (lim !== undefined) {
        const f = Math.exp(-lim);
        text = lim >= 0 ? "not known" : f >= 1000 ? "divides by more than 1,000" : `divides by at least ${times(f)}`;
      }
      else {
        const f = oddsFactor(name, v, v.counted, cls);
        text = f > 0.97 && f < 1.03 ? "barely changes" : f >= 1 ? `multiplies by ${times(f)}` : `divides by ${times(1 / f)}`;
      }
      rows.push(`<tr><td>${label}</td><td>${text}</td></tr>`);
    };
    add("eye", "blue", "Blue eyes against brown");
    add("hair", "blond", "Blond hair against brown");
    add("hair", "red", "Red hair against brown");
    add("hair", "black", "Black hair against brown");
    add("shade", "light", "Light shade against dark");
    return `<h4>What each copy of ${show(v.counted)} does to the odds</h4><table class="effects">${rows.join("")}</table>`;
  }

  function showGene(rs) {
    shown = rs;
    const v = byId[rs];
    const t = T.genes[rs];
    const pair = genotype[rs];
    const notes = v.alleles.map(a => {
      const copies = pair.filter(x => x === a).length;
      const tag = copies === 2 ? "two copies in this person" : copies === 1 ? "one copy in this person" : "";
      const s = a === v.counted ? v.share : 1 - v.share;
      return `<div class="allele-note">
        <strong>${show(a)}</strong>${tag ? `<span class="tag">${tag}</span>` : ""}
        <p>${esc(t.alleles[a])}</p>
        <p class="num">Share of copies in Europeans: ${share(s)}.</p>
      </div>`;
    }).join("");
    const gene = v.gene === "MC1R" ? T.mc1r + "\n\n" + t.gene : t.gene;
    document.getElementById("panel").innerHTML =
      `<h3>${v.gene}${v.change ? " " + v.change : ""} · ${rs}</h3>
       <p class="this">${esc(t.title)}. This person: ${pair.map(show).join("/")}.</p>
       ${paragraphs(gene)}
       <h4>The alleles</h4>${notes}
       ${effects(v)}
       <button type="button" class="back" id="back">Back to the general text</button>`;
    document.getElementById("back").addEventListener("click", showGeneral);
    paintEditor();
  }

  function update() {
    paintEditor();
    drawFaces();
    writeHash();
    if (shown) showGene(shown);
  }

  document.getElementById("why").innerHTML = paragraphs(T.why);
  document.getElementById("again").addEventListener("click", () => {
    people = newPeople();
    drawFaces();
  });
  document.getElementById("reset").addEventListener("click", () => {
    genotype = structuredClone(DEFAULT);
    update();
  });
  window.addEventListener("hashchange", () => {
    const g = readHash();
    if (g) { genotype = g; update(); } else writeHash();
  });

  buildEditor();
  showGeneral();
  update();
})();
