// The page's texts. Drafted by ChatGPT from fact sheets, then checked and corrected against the sources in README.md.
// Numbers about the model (odds, allele shares) are not here: app.js prints them from js/hirisplex.js.
window.TEXTS = {
  intro:
    "The iris has no blue pigment. Melanin is the only pigment that shapes normal eye colour. Melanosomes are the small sacs where melanocytes make melanin. Everyone has a dark iris back layer. The front layers, the anterior border layer and the stroma, create the differences.\n\n" +
    "Loose collagen fibres in the stroma scatter blue light more than red, like the sky. Little melanin lets the scattered blue light show. Abundant melanin absorbs the light and makes the eye brown. A small amount over the blue scattering gives green. A moderate amount in the front layer gives hazel. The model calls both intermediate. Melanin often forms a brown ring around the pupil.",

  hairIntro:
    "Hair colour comes from two melanins in the hair shaft: eumelanin, dark brown to black, and pheomelanin, yellow to red. Black hair has the most eumelanin. Brown hair has less. Blond hair has little. All three hold a small, steady amount of pheomelanin. Red hair holds about equal amounts of both melanins.\n\n" +
    "Pigment cells, called melanocytes, carry the receptor MC1R. When the hormone alpha-MSH binds MC1R, the cell makes eumelanin. Without MC1R signalling, the cell makes pheomelanin by default. The protein ASIP blocks MC1R. The hair model gives four colours: blond, red, brown and black. It gives a separate shade: light or dark.",

  why:
    "The eye model reads six variants. A 2021 study of 192,986 Europeans linked 61 genome regions to eye colour. Common variants explain 53% of the variation.\n\n" +
    "The hair model reads 22 variants. A 2018 study of 290,891 Europeans linked 124 genome regions to hair colour.\n\n" +
    "Among people with red hair, 93% carry two MC1R variants. Only 15% of people with two MC1R variants have red hair. Another 15% have blond hair. Another 41% have light brown hair.\n\n" +
    "Blond hair often darkens in childhood. In a Polish study, 70.8% of children with blond hair at two or three had brown hair by six to thirteen.\n\n" +
    "So the page gives odds. The button draws a person from those odds.",

  model:
    "Walsh and colleagues introduced IrisPlex in 2011. They first fitted this multinomial logistic regression on 3,804 Dutch people. It gives blue, intermediate and brown probabilities. Among 105 Slovenians, it identified 44 of 47 blue eyes. It called none of 27 intermediate eyes intermediate. Researchers built IrisPlex using European data. G at rs12913832 occurs almost only in people of European descent. So elsewhere, nearly everyone gets brown.\n\n" +
    "Branicki and colleagues tested 45 variants in 385 southern Polish people in 2011. Their hair model kept 22 variants in 11 genes. In 2013, Walsh and colleagues joined both models into HIrisPlex. They refitted hair colour on 1,551 Europeans. They added light or dark shade. On people outside the fit, hair colour accuracy reached 69.5% for blond, 78.5% for brown, 80% for red and 87.5% for black.\n\n" +
    "This page follows today's HIrisPlex-S tool. The tool does not publish its weights. Its answers let us recover them. Each model weighs variants together. Weights can differ from effects studied alone.\n\n" +
    "The models give categories. The drawing randomly chooses eye shade, eye texture and hair texture within categories. It draws black hair black, whatever the shade.",

  mc1r:
    "MC1R makes the receptor on the surface of melanocytes. Many variants weaken this receptor. The cell then makes more pheomelanin. The hair turns red. Researchers group variants as strong (R) or weak (r) alleles. Red hair usually needs two variants, one on each copy of the gene. The share with red hair ranges from under 1% to over 90%, depending on the variants. The model reads 11 MC1R variants. Most are rare.",

  genes: {
    rs12913832: {
      title: "The switch for OCA2",
      gene: "HERC2 is not a melanin gene. This variant sits in intron 86, within an enhancer that controls the neighbouring gene OCA2, only in melanocytes. OCA2 makes the P protein, which helps melanin production. With A, the DNA loops towards the OCA2 promoter and switches OCA2 on. With G, the loop forms less often. The hair model links A to lower odds of blond hair and higher odds of black hair.",
      alleles: {
        "A": "A helps switch on OCA2, increasing melanin and giving brown eyes.",
        "G": "G weakens the loop, leaving little melanin in the iris front layers and giving blue eyes.",
      },
    },
    rs312262906: {
      title: "MC1R: an extra A",
      gene: "An extra A after codon 29 shifts the reading frame. The cell cannot make a working receptor. dbSNP now lists rs312262906 as rs796296176. HIrisPlex keeps the older name.",
      alleles: {
        "-": "This allele gives the usual sequence, with no extra A.",
        "A": "A inserts an extra base. It is a strong (R) allele.",
      },
    },
    rs1805005: {
      title: "MC1R: V60L",
      gene: "This variant changes valine 60 to leucine in the receptor. Two copies rarely give red hair.",
      alleles: {
        "G": "G gives the usual receptor.",
        "T": "T gives the V60L receptor. It is a weak (r) allele.",
      },
    },
    rs1805006: {
      title: "MC1R: D84E",
      gene: "This variant changes aspartic acid 84 to glutamic acid in the receptor.",
      alleles: {
        "C": "C gives the usual receptor.",
        "A": "A gives the D84E receptor. It is a strong (R) allele.",
      },
    },
    rs2228479: {
      title: "MC1R: V92M",
      gene: "This variant changes valine 92 to methionine in the receptor. Two copies rarely give red hair.",
      alleles: {
        "G": "G gives the usual receptor.",
        "A": "A gives the V92M receptor. It is a weak (r) allele.",
      },
    },
    rs11547464: {
      title: "MC1R: R142H",
      gene: "This variant changes arginine 142 to histidine in the receptor.",
      alleles: {
        "G": "G gives the usual receptor.",
        "A": "A gives the R142H receptor. It is a strong (R) allele.",
      },
    },
    rs1805007: {
      title: "MC1R: R151C",
      gene: "This variant changes arginine 151 to cysteine in the receptor.",
      alleles: {
        "C": "C gives the usual receptor.",
        "T": "T gives the R151C receptor. It is a strong (R) allele.",
      },
    },
    rs201326893: {
      title: "MC1R: an early stop",
      gene: "This very rare variant turns codon 152, which normally gives tyrosine, into a stop signal. The cell makes a shorter receptor.",
      alleles: {
        "C": "C gives the usual receptor.",
        "A": "A gives the Y152OCH receptor. It is a strong (R) allele.",
      },
    },
    rs1110400: {
      title: "MC1R: I155T",
      gene: "This variant changes isoleucine 155 to threonine in the receptor. Some studies class it as weak. Cell tests show behaviour like a strong allele.",
      alleles: {
        "T": "T gives the usual receptor.",
        "C": "C gives the I155T receptor. Studies disagree about its strength.",
      },
    },
    rs1805008: {
      title: "MC1R: R160W",
      gene: "This variant changes arginine 160 to tryptophan in the receptor.",
      alleles: {
        "C": "C gives the usual receptor.",
        "T": "T gives the R160W receptor. It is a strong (R) allele.",
      },
    },
    rs885479: {
      title: "MC1R: R163Q",
      gene: "This variant changes arginine 163 to glutamine in the receptor.",
      alleles: {
        "G": "G gives the usual receptor.",
        "A": "A gives the R163Q receptor. It is a weak (r) allele.",
      },
    },
    rs1805009: {
      title: "MC1R: D294H",
      gene: "This variant changes aspartic acid 294 to histidine in the receptor. Most people who carry it with another MC1R variant have red hair.",
      alleles: {
        "G": "G gives the usual receptor.",
        "C": "C gives the D294H receptor. It is a strong (R) allele.",
      },
    },
    rs1800407: {
      title: "The OCA2 protein",
      gene: "OCA2 makes the P protein, which sits in the melanosome membrane and helps melanin production. The T allele changes amino acid 419 from arginine to glutamine, changing the protein itself. Variants that break OCA2 cause oculocutaneous albinism type 2. Researchers propose that T acts mainly alongside A at rs12913832, but this remains a hypothesis. T also lightens hair a little in the hair model.",
      alleles: {
        "C": "C gives the usual P protein.",
        "T": "T changes the P protein and lightens eyes towards intermediate.",
      },
    },
    rs16891982: {
      title: "A melanosome transporter",
      gene: "SLC45A2 makes a transporter protein in the melanosome membrane. This variant changes amino acid 374: C gives leucine, while G gives phenylalanine. The same variant also affects skin colour. Variants that break SLC45A2 cause oculocutaneous albinism type 4. C also darkens hair in the hair model.",
      alleles: {
        "C": "C gives leucine at amino acid 374 and goes with darker eyes.",
        "G": "G gives phenylalanine at amino acid 374 and goes with lighter eyes.",
      },
    },
    rs28777: {
      title: "SLC45A2: another hair colour variant",
      gene: "SLC45A2 makes a transporter in the melanosome membrane. This variant sits in a part of the gene that does not code for protein. Researchers also link C to skin colour and tanning.",
      alleles: {
        "A": "A is common in Europe. It goes with lighter hair.",
        "C": "C goes with black hair.",
      },
    },
    rs12896399: {
      title: "An ion exchanger",
      gene: "SLC24A4 makes a protein that exchanges sodium, potassium and calcium across membranes. Researchers do not know its exact role in melanin production. This variant sits about 15,000 bases before the start of the gene. Its effect appears mainly with G/G at rs12913832; an A allele there hides it.",
      alleles: {
        "G": "G is linked to darker eyes.",
        "T": "T is linked to lighter eyes.",
      },
    },
    rs2402130: {
      title: "SLC24A4: lighter or darker hair",
      gene: "SLC24A4 makes an ion exchanger. Researchers do not know its exact role in melanin production.",
      alleles: {
        "A": "A goes with lighter hair.",
        "G": "G goes with darker hair.",
      },
    },
    rs1393350: {
      title: "Tyrosinase, the first enzyme",
      gene: "TYR makes tyrosinase, an enzyme that performs the first, slowest steps of melanin production. Tyrosinase turns tyrosine into DOPA, then DOPAquinone. This variant sits in an intron and almost always travels with a nearby change in the protein, Arg402Gln (rs1126809). Variants that break TYR cause oculocutaneous albinism type 1.",
      alleles: {
        "G": "G is the usual allele and goes with darker eyes.",
        "A": "A is linked to blue eyes, blond hair and skin that burns in sunlight.",
      },
    },
    rs1042602: {
      title: "TYR: a change in tyrosinase",
      gene: "TYR makes tyrosinase, an enzyme for the first steps of melanin production. This variant changes serine 192 to tyrosine. Researchers link changes in tyrosinase to eye colour and freckles.",
      alleles: {
        "C": "C gives serine at position 192 in tyrosinase.",
        "A": "A gives tyrosine at position 192 in tyrosinase. A goes with lighter hair.",
      },
    },
    rs683: {
      title: "TYRP1: a weak hair colour link",
      gene: "TYRP1 makes an enzyme for one step of eumelanin production. This variant sits after the protein-coding part, in the gene's 3' untranslated region. Its effect on hair colour is weak. Alone, it did not reach statistical significance in Branicki's study.",
      alleles: {
        "A": "A is the more common allele in Europe.",
        "C": "C is the less common allele in Europe.",
      },
    },
    rs12203592: {
      title: "A switch for tyrosinase",
      gene: "IRF4 makes a transcription factor that works with MITF to switch on the tyrosinase gene. This variant sits in intron 4, within an enhancer that works only in melanocytes. T weakens TFAP2A binding there, so melanocytes make less IRF4 and less tyrosinase. Researchers find no link between this variant and eye colour in people with G/G at rs12913832. T goes with lighter eyes, darker hair, fairer skin, weaker tanning and freckles. In a large study, T/T carriers had blond hair less often than C/C carriers.",
      alleles: {
        "C": "C allows stronger TFAP2A binding than T.",
        "T": "T weakens TFAP2A binding, reducing IRF4 and tyrosinase production.",
      },
    },
    rs4959270: {
      title: "Between IRF4 and EXOC2",
      gene: "This variant sits between IRF4 and EXOC2, inside neither gene. Researchers link this region to freckles, hair colour and sun sensitivity. Nobody knows how it acts.",
      alleles: {
        "C": "C goes with black hair more often than A.",
        "A": "A lowers the model's odds of black hair.",
      },
    },
    rs12821256: {
      title: "KITLG: the blond allele",
      gene: "KITLG makes a signalling protein that melanocytes need. This variant sits in a switch for KITLG, 355,000 bases before the gene. The switch works in hair follicles. Mice given the human C version made 21% less KITLG in their skin. They had lighter coats. C is common in northern Europe, almost absent in Africa and Asia.",
      alleles: {
        "T": "T is the usual allele in Europe.",
        "C": "C is the blond allele. It lowers the switch's activity by about 20%.",
      },
    },
    rs2378249: {
      title: "PIGU: a variant near ASIP",
      gene: "This variant sits inside PIGU, about 360,000 bases from ASIP. ASIP makes the protein that blocks MC1R. Nobody has shown that this variant changes ASIP.",
      alleles: {
        "A": "A is the usual allele in Europe.",
        "G": "G raises the model's odds of red hair.",
      },
    },
  },
};
