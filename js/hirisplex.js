// The HIrisPlex models of eye and hair colour, as the HIrisPlex-S web tool (hirisplex.erasmusmc.nl) runs them in December 2026.
// The tool does not publish its numbers. They were fitted to its answers for made-up genotypes, saved in data/.
// scripts/check_model.py refits them and checks them; `--write` rewrites the JSON below.
// The page reads this as window.HIRISPLEX. The check reads the JSON between the two markers.
//
// variants: alleles are on the forward strand. `counted` is the allele the weights count. `tool` is the tool's name for it;
//   the tool names eight on the other strand (its T at rs12913832 is A here). `share` is the share of the counted allele
//   among about 34,000 non-Finnish Europeans in gnomAD v4 genomes. At rs312262906, "-" is the usual allele and "A" the inserted base.
// eye:   log(p_blue / p_brown) and log(p_intermediate / p_brown) = alpha + sum of beta x copies of the counted allele.
// hair:  the same, for blond, red and black against brown.
// shade: log(p_light / p_dark).
// bounded: weights the tool's answers only limit; the stored weight is the value closest to zero that reproduces them.
window.HIRISPLEX =
/* JSON-START */
{
  "name": "HIrisPlex (HIrisPlex-S web tool)",
  "variants": [
    {"rsid": "rs12913832", "gene": "HERC2", "change": "", "alleles": ["A", "G"], "counted": "A", "tool": "rs12913832_T", "share": 0.2364},
    {"rsid": "rs312262906", "gene": "MC1R", "change": "N29insA", "alleles": ["-", "A"], "counted": "A", "tool": "rs312262906_A", "share": 0.0039},
    {"rsid": "rs1805005", "gene": "MC1R", "change": "V60L", "alleles": ["G", "T"], "counted": "T", "tool": "rs1805005_T", "share": 0.1174},
    {"rsid": "rs1805006", "gene": "MC1R", "change": "D84E", "alleles": ["C", "A"], "counted": "A", "tool": "rs1805006_A", "share": 0.0098},
    {"rsid": "rs2228479", "gene": "MC1R", "change": "V92M", "alleles": ["G", "A"], "counted": "A", "tool": "rs2228479_A", "share": 0.0895},
    {"rsid": "rs11547464", "gene": "MC1R", "change": "R142H", "alleles": ["G", "A"], "counted": "A", "tool": "rs11547464_A", "share": 0.0069},
    {"rsid": "rs1805007", "gene": "MC1R", "change": "R151C", "alleles": ["C", "T"], "counted": "T", "tool": "rs1805007_T", "share": 0.0741},
    {"rsid": "rs201326893", "gene": "MC1R", "change": "Y152OCH", "alleles": ["C", "A"], "counted": "A", "tool": "rs201326893_A", "share": 0.0004},
    {"rsid": "rs1110400", "gene": "MC1R", "change": "I155T", "alleles": ["T", "C"], "counted": "C", "tool": "rs1110400_C", "share": 0.0106},
    {"rsid": "rs1805008", "gene": "MC1R", "change": "R160W", "alleles": ["C", "T"], "counted": "T", "tool": "rs1805008_T", "share": 0.0772},
    {"rsid": "rs885479", "gene": "MC1R", "change": "R163Q", "alleles": ["G", "A"], "counted": "A", "tool": "rs885479_T", "share": 0.0486},
    {"rsid": "rs1805009", "gene": "MC1R", "change": "D294H", "alleles": ["G", "C"], "counted": "C", "tool": "rs1805009_C", "share": 0.0182},
    {"rsid": "rs1800407", "gene": "OCA2", "change": "R419Q", "alleles": ["C", "T"], "counted": "T", "tool": "rs1800407_A", "share": 0.071},
    {"rsid": "rs16891982", "gene": "SLC45A2", "change": "L374F", "alleles": ["G", "C"], "counted": "C", "tool": "rs16891982_C", "share": 0.038},
    {"rsid": "rs28777", "gene": "SLC45A2", "change": "", "alleles": ["A", "C"], "counted": "C", "tool": "rs28777_C", "share": 0.0316},
    {"rsid": "rs12896399", "gene": "SLC24A4", "change": "", "alleles": ["G", "T"], "counted": "T", "tool": "rs12896399_T", "share": 0.4405},
    {"rsid": "rs2402130", "gene": "SLC24A4", "change": "", "alleles": ["A", "G"], "counted": "G", "tool": "rs2402130_G", "share": 0.1967},
    {"rsid": "rs1393350", "gene": "TYR", "change": "", "alleles": ["G", "A"], "counted": "A", "tool": "rs1393350_T", "share": 0.2658},
    {"rsid": "rs1042602", "gene": "TYR", "change": "S192Y", "alleles": ["C", "A"], "counted": "A", "tool": "rs1042602_T", "share": 0.3651},
    {"rsid": "rs683", "gene": "TYRP1", "change": "", "alleles": ["A", "C"], "counted": "C", "tool": "rs683_G", "share": 0.3399},
    {"rsid": "rs12203592", "gene": "IRF4", "change": "", "alleles": ["C", "T"], "counted": "T", "tool": "rs12203592_T", "share": 0.1683},
    {"rsid": "rs4959270", "gene": "EXOC2", "change": "", "alleles": ["C", "A"], "counted": "A", "tool": "rs4959270_A", "share": 0.488},
    {"rsid": "rs12821256", "gene": "KITLG", "change": "", "alleles": ["T", "C"], "counted": "C", "tool": "rs12821256_G", "share": 0.1089},
    {"rsid": "rs2378249", "gene": "PIGU", "change": "", "alleles": ["A", "G"], "counted": "G", "tool": "rs2378249_C", "share": 0.1587}
  ],
  "eye": {
    "classes": ["blue", "intermediate", "brown"], "reference": "brown",
    "alpha": {"blue": 2.5721, "intermediate": 0.3047},
    "beta": {
      "rs12913832": {"blue": -5.3849, "intermediate": -2.2987},
      "rs1800407": {"blue": 1.3309, "intermediate": 0.9768},
      "rs16891982": {"blue": -1.5294, "intermediate": -0.9324},
      "rs12896399": {"blue": 0.7645, "intermediate": 0.2519},
      "rs1393350": {"blue": 0.4344, "intermediate": 0.2086},
      "rs12203592": {"blue": 0.6547, "intermediate": 0.6452}
    }
  },
  "hair": {
    "classes": ["blond", "red", "brown", "black"], "reference": "brown",
    "alpha": {"blond": 1.0205, "red": -4.8326, "black": -1.9057},
    "beta": {
      "rs12913832": {"blond": -1.225, "red": -1.3116, "black": 0.7291},
      "rs312262906": {"blond": -8.4, "red": 6.1002, "black": -7.0},
      "rs1805005": {"blond": -0.3138, "red": 0.7976, "black": -0.4107},
      "rs1805006": {"blond": -2.0258, "red": 1.912, "black": -1.2644},
      "rs2228479": {"blond": 0.1372, "red": 0.6544, "black": 0.4828},
      "rs11547464": {"blond": 0.7109, "red": 3.4339, "black": -0.7579},
      "rs1805007": {"blond": 0.2707, "red": 3.9616, "black": -1.3147},
      "rs201326893": {"blond": 0.0, "red": 18.4905, "black": 2.4303},
      "rs1110400": {"blond": 0.5499, "red": 2.366, "black": 0.5827},
      "rs1805008": {"blond": 0.5636, "red": 3.618, "black": -0.3224},
      "rs885479": {"blond": -0.197, "red": -0.488, "black": 0.5911},
      "rs1805009": {"blond": -0.507, "red": 4.8407, "black": -0.8847},
      "rs1800407": {"blond": 0.3738, "red": 0.1249, "black": -0.1781},
      "rs16891982": {"blond": -1.2433, "red": -1.4112, "black": 0.8633},
      "rs28777": {"blond": -0.1473, "red": 0.4141, "black": -0.2805},
      "rs2402130": {"blond": -0.2717, "red": -0.0309, "black": -0.0499},
      "rs1042602": {"blond": -0.1104, "red": 0.1285, "black": -0.3132},
      "rs683": {"blond": -0.1696, "red": -0.2836, "black": 0.0841},
      "rs12203592": {"blond": -1.5188, "red": -0.6344, "black": 0.283},
      "rs4959270": {"blond": 0.1202, "red": 0.4899, "black": -0.0986},
      "rs12821256": {"blond": 0.3097, "red": -0.0206, "black": -0.6515},
      "rs2378249": {"blond": -0.0833, "red": 0.6542, "black": -0.2766}
    }
  },
  "shade": {
    "classes": ["light", "dark"], "reference": "dark",
    "alpha": {"light": 2.9265},
    "beta": {
      "rs12913832": {"light": -1.9761},
      "rs312262906": {"light": -0.0012},
      "rs1805005": {"light": 0.3094},
      "rs1805006": {"light": -0.5976},
      "rs2228479": {"light": -0.1314},
      "rs11547464": {"light": 12.2349},
      "rs1805007": {"light": 2.0967},
      "rs201326893": {"light": 0.0003},
      "rs1110400": {"light": 0.3677},
      "rs1805008": {"light": 0.9661},
      "rs885479": {"light": -0.362},
      "rs1805009": {"light": 0.3913},
      "rs1800407": {"light": 0.5502},
      "rs16891982": {"light": -1.2828},
      "rs28777": {"light": -0.792},
      "rs2402130": {"light": -0.3404},
      "rs1042602": {"light": 0.0895},
      "rs683": {"light": -0.2872},
      "rs12203592": {"light": -1.825},
      "rs4959270": {"light": 0.3043},
      "rs12821256": {"light": 0.979},
      "rs2378249": {"light": -0.191}
    }
  },
  "bounded": {"hair": {"rs312262906": {"blond": -8.3, "black": -6.92}, "rs201326893": {"blond": 4.86}}}
}
/* JSON-END */
;
